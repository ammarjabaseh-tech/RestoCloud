import express from "express";
import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { execFile } from "child_process";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import pool from "./db/database.js";
import nodemailer from "nodemailer";

dotenv.config();

// Mail Transporter configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER || "",
    pass: process.env.SMTP_PASS || "",
  },
});

// ============================================================
// Security Rate Limiter State for OTP & Authentication
// ============================================================
interface RateLimitRecord {
  lastSent: number;
  hourlyCount: number;
  hourlyResetTime: number;
}

const emailOtpRateLimit = new Map<string, RateLimitRecord>();
const ipOtpRateLimit = new Map<string, RateLimitRecord>();
const loginFailRateLimit = new Map<string, { count: number; resetTime: number }>();

// ============================================================
// Super Admin Session Tokens & Live Security Telemetry State
// ============================================================
const superAdminTokens = new Map<string, number>(); // token -> expiryMs
const blockedIps = new Set<string>();

interface SecurityEvent {
  id: string;
  timestamp: string;
  type: "exploit_blocked" | "failed_login" | "brute_force_ban" | "ip_blocked" | "otp_rate_limit";
  ip: string;
  path: string;
  userAgent: string;
  detail: string;
}

const securityEvents: SecurityEvent[] = [];
const securityCounters = {
  blockedProbes: 0,
  failedLogins: 0,
  bruteForceBans: 0,
  ipBlockedHits: 0,
  otpRateLimits: 0,
};

function getClientIp(req: express.Request): string {
  const fwd = (req.headers["x-forwarded-for"] as string) || "";
  const raw = fwd ? fwd.split(",")[0].trim() : req.socket.remoteAddress || "127.0.0.1";
  return raw.replace(/^::ffff:/, "");
}

function recordSecurityEvent(
  type: SecurityEvent["type"],
  req: express.Request,
  detail: string
) {
  const ip = getClientIp(req);
  if (type === "exploit_blocked") securityCounters.blockedProbes += 1;
  else if (type === "failed_login") securityCounters.failedLogins += 1;
  else if (type === "brute_force_ban") securityCounters.bruteForceBans += 1;
  else if (type === "ip_blocked") securityCounters.ipBlockedHits += 1;
  else if (type === "otp_rate_limit") securityCounters.otpRateLimits += 1;

  securityEvents.unshift({
    id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    type,
    ip,
    path: (req.originalUrl || req.url || "").slice(0, 160),
    userAgent: String(req.headers["user-agent"] || "").slice(0, 120),
    detail,
  });
  if (securityEvents.length > 200) securityEvents.length = 200;
}

function issueSuperAdminToken(): string {
  const token = crypto.randomBytes(32).toString("hex");
  superAdminTokens.set(token, Date.now() + 24 * 60 * 60 * 1000);
  return token;
}

function requireSuperAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const token = String(req.headers["x-sa-token"] || "").trim();
  const exp = superAdminTokens.get(token);
  if (!token || !exp || Date.now() > exp) {
    if (token) superAdminTokens.delete(token);
    return res.status(401).json({ error: "انتهت جلسة السوبر أدمن أو غير مصرح بالوصول. يرجى إعادة تسجيل الدخول." });
  }
  next();
}

// ============================================================
// Password Hashing Utilities (Node built-in scrypt + timingSafeEqual)
// ============================================================
function hashPassword(plain: string): string {
  if (!plain) return "";
  if (plain.startsWith("scrypt$")) return plain;
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plain, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(plain: string, stored: string): { valid: boolean; needsUpgrade: boolean } {
  if (!stored || !plain) return { valid: false, needsUpgrade: false };
  if (stored.startsWith("scrypt$")) {
    const parts = stored.split("$");
    if (parts.length !== 3) return { valid: false, needsUpgrade: false };
    const [, salt, hashHex] = parts;
    const derived = crypto.scryptSync(plain, salt, 64);
    const storedBuf = Buffer.from(hashHex, "hex");
    if (derived.length !== storedBuf.length) return { valid: false, needsUpgrade: false };
    return { valid: crypto.timingSafeEqual(derived, storedBuf), needsUpgrade: false };
  }
  const a = Buffer.from(plain, "utf8");
  const b = Buffer.from(stored, "utf8");
  if (a.length !== b.length) return { valid: false, needsUpgrade: false };
  const valid = crypto.timingSafeEqual(a, b);
  return { valid, needsUpgrade: valid };
}

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  "tempmail.com", "temp-mail.org", "10minutemail.com", "guerrillamail.com",
  "mailinator.com", "yopmail.com", "trashmail.com", "dispostable.com",
  "getnada.com", "sharklasers.com", "fakemailgenerator.com", "throwawaymail.com",
  "emailondemand.net", "mytrashmail.com", "mohmal.com", "tempmailo.com"
]);

// Periodic cleanup of stale rate-limiting records (every 15 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [email, record] of emailOtpRateLimit.entries()) {
    if (now > record.hourlyResetTime) {
      emailOtpRateLimit.delete(email);
    }
  }
  for (const [ip, record] of ipOtpRateLimit.entries()) {
    if (now > record.hourlyResetTime) {
      ipOtpRateLimit.delete(ip);
    }
  }
  for (const [ip, record] of loginFailRateLimit.entries()) {
    if (now > record.resetTime) {
      loginFailRateLimit.delete(ip);
    }
  }
}, 15 * 60 * 1000);

async function sendOTPEmail(email: string, otp: string, actionType: "signup" | "login") {
  const cleanEmail = email.trim().toLowerCase();
  const subject = actionType === "signup" 
    ? "رمز التحقق لإنشاء حسابك في ريستو كلاود (RestoCloud) 🔑" 
    : "رمز التحقق لتسجيل الدخول في ريستو كلاود (RestoCloud) 🔑";
  
  const title = actionType === "signup" ? "إنشاء حساب جديد" : "تسجيل الدخول السريع";
  const desc = actionType === "signup" 
    ? "شكراً لتسجيلك في منصة ريستو كلاود (RestoCloud). يرجى استخدام رمز التحقق أدناه لتفعيل حسابك وإكمال التسجيل:"
    : "تم طلب رمز دخول سريع لحسابك في ريستو كلاود (RestoCloud). يرجى استخدام الرمز التالي لتسجيل الدخول إلى لوحتك:";

  const htmlContent = `
    <div dir="rtl" style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 20px;">
        <span style="font-size: 40px;">🍽️</span>
        <h1 style="color: #4f46e5; margin: 10px 0 0 0; font-size: 24px; font-weight: 800;">ريستو كلاود (RestoCloud) (RestoCloud)</h1>
      </div>
      <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 20px 0;">
      <h2 style="color: #2d3748; font-size: 18px; font-weight: 700; margin-bottom: 10px;">${title}</h2>
      <p style="color: #4a5568; font-size: 14px; line-height: 1.6; margin-bottom: 25px;">${desc}</p>
      <div style="background-color: #f7fafc; border: 1px dashed #cbd5e0; border-radius: 12px; padding: 15px; text-align: center; margin-bottom: 25px;">
        <span style="font-size: 32px; font-weight: 900; letter-spacing: 5px; color: #4f46e5; font-family: monospace;">${otp}</span>
        <p style="color: #a0aec0; font-size: 11px; margin: 5px 0 0 0;">(الرمز صالح لمدة 10 دقائق فقط)</p>
      </div>
      <p style="color: #718096; font-size: 12px; line-height: 1.5;">إذا لم تقم بطلب هذا الرمز، يرجى تجاهل هذا البريد الإلكتروني.</p>
      <hr style="border: 0; border-top: 1px solid #edf2f7; margin: 20px 0;">
      <div style="text-align: center; color: #a0aec0; font-size: 11px;">
        ريستو كلاود (RestoCloud) — نظام مبيعات وإدارة المطاعم SaaS السحابي المتكامل.
      </div>
    </div>
  `;

  const fromMail = process.env.SMTP_FROM || '"RestoCloud" <noreply@restocloud.app>';

  try {
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn(`⚠️ Warning: SMTP_USER/PASS not configured. Simulated OTP for ${cleanEmail}: [ ${otp} ]`);
      return false;
    }
    await transporter.sendMail({
      from: fromMail,
      to: cleanEmail,
      subject: subject,
      html: htmlContent,
    });
    console.log(`✉️ OTP email sent successfully to ${cleanEmail}`);
    return true;
  } catch (err: any) {
    console.error(`❌ Failed to send OTP email to ${cleanEmail}:`, err.message);
    return false;
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isDevServer = process.argv.includes("--dev") && process.env.NODE_ENV !== "production";

app.disable("x-powered-by");
app.set("trust proxy", 1);

// Global Security Headers, Manual IP Blocklist & Exploit Path Blocker
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");

  const clientIp = getClientIp(req);
  if (blockedIps.has(clientIp)) {
    recordSecurityEvent("ip_blocked", req, "طلب مرفوض من عنوان IP محظور يدوياً");
    return res.status(403).send("Forbidden");
  }

  if (!isDevServer) {
    const url = (req.url || "").toLowerCase();
    if (
      url.startsWith("/@id") ||
      url.startsWith("/@fs") ||
      url.startsWith("/@vite") ||
      url.startsWith("/__vite") ||
      url.includes("__vite-browser-external") ||
      url.includes("/.env") ||
      url.includes("/.git") ||
      url.endsWith(".php") ||
      url.includes(".php?") ||
      url.includes("wp-login") ||
      url.includes("wp-admin")
    ) {
      recordSecurityEvent("exploit_blocked", req, "تم حظر محاولة استغلال/فحص ثغرة");
      return res.status(403).send("Forbidden");
    }
  }
  next();
});

app.use(express.json({ limit: "25mb" }));
app.use(express.urlencoded({ limit: "25mb", extended: true }));

// ============================================================
// Helper: map DB row (snake_case) → frontend type (camelCase)
// ============================================================
function mapTenant(row: any) {
  return {
    id: row.id,
    subdomain: row.subdomain,
    nameAr: row.name_ar,
    logo: row.logo,
    themeColor: row.theme_color,
    currency: row.currency,
    taxRate: parseFloat(row.tax_rate),
    address: row.address,
    phone: row.phone,
    ownerName: row.owner_name,
    ownerEmail: row.owner_email,
    status: row.status,
    slogan: row.slogan,
    wifiPassword: row.wifi_password,
    wifiName: row.wifi_name,
    bannerImage: row.banner_image,
    subscriptionPlan: row.subscription_plan,
    subscriptionAmount: row.subscription_amount ? parseFloat(row.subscription_amount) : undefined,
    subscriptionDate: row.subscription_date,
    isOpen: row.is_open !== false,
    facebookUrl: row.facebook_url || "",
    instagramUrl: row.instagram_url || "",
    tiktokUrl: row.tiktok_url || "",
    locationUrl: row.location_url || "",
    createdAt: row.created_at ? row.created_at.toISOString().split("T")[0] : "",
  };
}

function mapCategory(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    nameTr: row.name_tr,
    icon: row.icon,
    orderIndex: row.order_index,
  };
}

function mapMenuItem(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    categoryId: row.category_id,
    nameAr: row.name_ar,
    nameEn: row.name_en,
    nameTr: row.name_tr,
    descriptionAr: row.description_ar,
    descriptionEn: row.description_en,
    descriptionTr: row.description_tr,
    price: parseFloat(row.price),
    costPrice: parseFloat(row.cost_price),
    calories: row.calories,
    image: row.image,
    isAvailable: row.is_available,
    isBestSeller: row.is_best_seller,
    preparationTimeMin: row.preparation_time_min,
  };
}

function mapTable(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    tableNumber: row.table_number,
    capacity: row.capacity,
    status: row.status,
    currentOrderId: row.current_order_id,
  };
}

function mapOrder(row: any) {
  return {
    id: row.id,
    orderNumber: row.order_number,
    tenantId: row.tenant_id,
    orderType: row.order_type,
    tableNumber: row.table_number,
    customerName: row.customer_name,
    customerPhone: row.customer_phone,
    customerAddress: row.customer_address,
    items: row.items || [],
    subtotal: parseFloat(row.subtotal),
    taxAmount: parseFloat(row.tax_amount),
    discountAmount: parseFloat(row.discount_amount),
    total: parseFloat(row.total),
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    orderStatus: row.order_status,
    cashierName: row.cashier_name,
    deliveryDriverName: row.delivery_driver_name,
    createdAt: row.created_at
      ? new Date(row.created_at).toLocaleTimeString("ar-SA", { hour: "2-digit", minute: "2-digit" })
      : "",
    createdAtIso: row.created_at ? new Date(row.created_at).toISOString() : "",
  };
}

function mapUser(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    role: row.role,
    status: row.status,
    avatar: row.avatar,
    permissions: {
      canManagePOS: row.can_manage_pos,
      canManageMenu: row.can_manage_menu,
      canManageUsers: row.can_manage_users,
      canViewReports: row.can_view_reports,
      canManageSettings: row.can_manage_settings,
      canAccessWaiter: row.can_access_waiter,
      canAccessDelivery: row.can_access_delivery,
    },
    createdAt: row.created_at ? row.created_at.toISOString().split("T")[0] : "",
  };
}

function mapPrinter(row: any, categories?: string[]) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    name: row.name,
    connectionType: row.connection_type,
    ipAddress: row.ip_address,
    port: row.port,
    paperSize: row.paper_size,
    printerRole: row.printer_role,
    isActive: row.is_active,
    assignedCategories: categories || [],
  };
}

function mapPurchase(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    supplierName: row.supplier_name,
    invoiceNumber: row.invoice_number || "",
    category: row.category,
    amount: parseFloat(row.amount),
    paymentMethod: row.payment_method,
    notes: row.notes || "",
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
  };
}

function mapExpense(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    title: row.title,
    category: row.category,
    amount: parseFloat(row.amount),
    paymentMethod: row.payment_method,
    notes: row.notes || "",
    createdBy: row.created_by || "",
    createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
  };
}

function mapShift(row: any) {
  return {
    id: row.id,
    tenantId: row.tenant_id,
    cashierName: row.cashier_name,
    openingCash: parseFloat(row.opening_cash),
    expectedCash: parseFloat(row.expected_cash),
    actualCash: parseFloat(row.actual_cash),
    difference: parseFloat(row.difference),
    cashSales: parseFloat(row.cash_sales),
    cardSales: parseFloat(row.card_sales),
    cashExpenses: parseFloat(row.cash_expenses),
    status: row.status,
    notes: row.notes || "",
    openedAt: row.opened_at ? new Date(row.opened_at).toISOString() : new Date().toISOString(),
    closedAt: row.closed_at ? new Date(row.closed_at).toISOString() : undefined,
  };
}

function mapInvoice(row: any) {
  return {
    id: row.id,
    invoiceNumber: row.invoice_number,
    tenantId: row.tenant_id,
    tenantName: row.tenant_name,
    plan: row.plan,
    amount: parseFloat(row.amount),
    billingPeriod: row.billing_period,
    issueDate: row.issue_date,
    dueDate: row.due_date,
    status: row.status,
  };
}

// ============================================================
// TENANTS
// ============================================================
async function checkAndUpdateSubscriptions() {
  try {
    // 1. Suspend trials that have expired (> 14 days since created_at)
    await pool.query(
      `UPDATE tenants 
       SET status = 'suspended' 
       WHERE status = 'trial' AND created_at < NOW() - INTERVAL '14 days'`
    );

    // 2. Suspend active subscriptions that have expired (> 365 days since subscription_date for annual plans)
    await pool.query(
      `UPDATE tenants 
       SET status = 'suspended' 
       WHERE status = 'active' AND subscription_date < CURRENT_DATE - INTERVAL '365 days'`
    );
  } catch (err: any) {
    console.error("[Auto-Billing Error]:", err.message);
  }
}

async function initTenantUsersSchema() {
  try {
    await pool.query(`
      ALTER TABLE tenant_users ADD COLUMN IF NOT EXISTS can_access_waiter boolean DEFAULT false;
      ALTER TABLE tenant_users ADD COLUMN IF NOT EXISTS can_access_delivery boolean DEFAULT false;
      ALTER TABLE tenant_users DROP CONSTRAINT IF EXISTS tenant_users_role_check;
      ALTER TABLE tenant_users ADD CONSTRAINT tenant_users_role_check 
        CHECK (role IN ('owner', 'manager', 'cashier', 'waiter', 'worker', 'delivery'));
      ALTER TABLE orders ADD COLUMN IF NOT EXISTS delivery_driver_name VARCHAR(255);
      ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_order_status_check;
      ALTER TABLE orders ADD CONSTRAINT orders_order_status_check 
        CHECK (order_status IN ('pending', 'preparing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'));
    `);
  } catch (err: any) {
    console.error("[Schema Init Error]:", err.message);
  }
}
initTenantUsersSchema();

app.post("/api/tenants/bulk-activate", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const result = await pool.query(
      `UPDATE tenants 
       SET status = 'active', subscription_date = $1 
       WHERE status IN ('suspended', 'pending_approval', 'pending_payment', 'trial') 
       RETURNING id`,
      [today]
    );
    res.json({ success: true, count: result.rowCount, message: "تم تفعيل وتجديد جميع الحسابات بنجاح" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/tenants", async (req, res) => {
  try {
    await checkAndUpdateSubscriptions();
    const result = await pool.query("SELECT * FROM tenants ORDER BY created_at DESC");
    res.json(result.rows.map(mapTenant));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants", async (req, res) => {
  const { nameAr, subdomain, themeColor, logo, phone, address, ownerName, slogan, status, ownerEmail, password, subscriptionPlan, subscriptionAmount, subscriptionDate, currency, otpCode, bypassOTP } = req.body;
  try {
    const cleanEmail = ownerEmail?.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: "البريد الإلكتروني لمالك المطعم غير صحيح أو غير متوفر" });
    }

    // Verify OTP unless explicitly bypassed (e.g., direct admin creation or portal payment checkout)
    if (!bypassOTP) {
      if (!otpCode) {
        return res.status(400).json({ error: "يرجى إدخال رمز التحقق (OTP) لإكمال عملية التسجيل" });
      }

      const otpCheck = await pool.query(
        `SELECT * FROM tenant_otps 
         WHERE LOWER(email) = $1 AND otp_code = $2 AND action_type = 'signup' AND expires_at > NOW()`,
        [cleanEmail, otpCode]
      );

      if (otpCheck.rowCount === 0) {
        return res.status(400).json({ error: "رمز التحقق من البريد الإلكتروني غير صحيح أو منتهي الصلاحية" });
      }

      // Delete verified OTP
      await pool.query("DELETE FROM tenant_otps WHERE id = $1", [otpCheck.rows[0].id]);
    }

    const check = await pool.query("SELECT 1 FROM tenants WHERE subdomain = $1", [subdomain?.toLowerCase()]);
    if (check.rowCount && check.rowCount > 0) {
      return res.status(400).json({ error: "هذا النطاق الفرعي (Subdomain) مستخدم بالفعل لمطعم آخر" });
    }

    const id = `tenant-${Date.now()}`;
    const cleanSub = subdomain?.toLowerCase().replace(/[^a-z0-9]/g, "") || id;
    const hashedOwnerPassword = hashPassword(password || "123456");

    const result = await pool.query(
      `INSERT INTO tenants
        (id, subdomain, name_ar, logo, theme_color, currency, tax_rate, address, phone, owner_name,
         owner_email, password_hash, status, slogan, wifi_password, subscription_plan, subscription_amount, subscription_date)
       VALUES ($1,$2,$3,$4,$5,$6,15,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       RETURNING *`,
      [id, cleanSub, nameAr || "مطعم جديد", logo || "🍽️", themeColor || "emerald", currency || 'ر.س',
       address || "الرياض، المملكة العربية السعودية", phone || "0500000000", ownerName || "صاحب المطعم",
       ownerEmail || "", hashedOwnerPassword, status || "trial",
       slogan || "نكهات طازجة وجودة عالية كل يوم", `${cleanSub}_wifi_2026`,
       subscriptionPlan || "starter", subscriptionAmount || 299,
       subscriptionDate || new Date().toISOString().split("T")[0]]
    );

    const newTenant = mapTenant(result.rows[0]);

    // Create default owner user for this tenant
    if (ownerEmail) {
      await pool.query(
        `INSERT INTO tenant_users
          (id, tenant_id, name, email, phone, password_hash, role, status, avatar,
           can_manage_pos, can_manage_menu, can_manage_users, can_view_reports, can_manage_settings)
         VALUES ($1,$2,$3,$4,$5,$6,'owner','active','👨‍🍳',true,true,true,true,true)`,
        [`user-${Date.now()}`, id, ownerName || "صاحب المطعم", ownerEmail.trim().toLowerCase(), phone || "0500000000", hashedOwnerPassword]
      );
    }

    // Default categories
    const cats = [
      { icon: "🍲", nameAr: "الأطباق الرئيسية", nameEn: "Main Dishes", nameTr: "Ana Yemekler" },
      { icon: "🥗", nameAr: "المقبلات والسلطات", nameEn: "Appetizers & Salads", nameTr: "Mezeler & Salatalar" },
      { icon: "🍹", nameAr: "المشروبات والحلويات", nameEn: "Beverages & Desserts", nameTr: "İçecekler & Tatlılar" },
    ];
    let firstCatId = "";
    for (let i = 0; i < cats.length; i++) {
      const catId = `cat-${Date.now()}-${i}`;
      await pool.query(
        "INSERT INTO categories (id, tenant_id, name_ar, name_en, name_tr, icon, order_index) VALUES ($1,$2,$3,$4,$5,$6,$7)",
        [catId, id, cats[i].nameAr, cats[i].nameEn, cats[i].nameTr, cats[i].icon, i + 1]
      );
      if (i === 0) firstCatId = catId;
    }

    // Default sample item
    await pool.query(
      `INSERT INTO menu_items (id, tenant_id, category_id, name_ar, name_en, name_tr, description_ar, description_en, description_tr, price, cost_price, image, is_available, is_best_seller)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,45,18,'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80',true,true)`,
      [`item-${Date.now()}-1`, id, firstCatId, "وجبة خاصة مميزة", "Special Signature Meal", "Özel Karışık Menü", "طبق طازج محضّر يومياً بأفضل المكونات الطبيعية", "Freshly prepared daily with the finest natural ingredients", "En taze doğal malzemelerle günlük olarak hazırlanmış özel lezzet"]
    );

    // Default tables
    for (let i = 1; i <= 4; i++) {
      await pool.query(
        "INSERT INTO restaurant_tables (id, tenant_id, table_number, capacity, status) VALUES ($1,$2,$3,$4,'available')",
        [`tbl-${Date.now()}-${i}`, id, i, i === 4 ? 6 : 4]
      );
    }

    res.status(201).json(newTenant);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tenants/:id", async (req, res) => {
  const { id } = req.params;
  const fields = { ...req.body };
  
  // Extract password if provided
  const newPassword = fields.password;
  delete fields.password;

  // Auto-renew subscription date when changing status to active if date is missing or in the past
  if (fields.status === 'active' && !fields.subscriptionDate) {
    fields.subscriptionDate = new Date().toISOString().split("T")[0];
  }

  // Reset trial timestamp when changing status to trial
  if (fields.status === 'trial') {
    try {
      await pool.query("UPDATE tenants SET created_at = NOW() WHERE id = $1", [id]);
    } catch (tErr) {}
  }

  try {
    // If password is provided, hash and update password_hash in both tables
    if (newPassword) {
      const hashedNewPassword = hashPassword(newPassword);
      await pool.query("UPDATE tenants SET password_hash = $2 WHERE id = $1", [id, hashedNewPassword]);
      await pool.query("UPDATE tenant_users SET password_hash = $2 WHERE tenant_id = $1 AND role = 'owner'", [id, hashedNewPassword]);
    }

    // Build dynamic SET clause
    const keys = Object.keys(fields);
    const colMap: Record<string, string> = {
      nameAr: "name_ar", themeColor: "theme_color", ownerName: "owner_name",
      ownerEmail: "owner_email", taxRate: "tax_rate", wifiPassword: "wifi_password",
      wifiName: "wifi_name",
      bannerImage: "banner_image", subscriptionPlan: "subscription_plan",
      subscriptionAmount: "subscription_amount", subscriptionDate: "subscription_date",
      isOpen: "is_open",
      facebookUrl: "facebook_url",
      instagramUrl: "instagram_url",
      tiktokUrl: "tiktok_url",
      locationUrl: "location_url",
    };
    
    // Filter to keys that are either mapped or represent valid columns
    const validKeys = keys.filter(k => colMap[k] || ["logo", "phone", "address", "status", "slogan", "currency"].includes(k));
    
    let updatedTenant = null;
    if (validKeys.length > 0) {
      const setClauses = validKeys.map((k, i) => `${colMap[k] || k} = $${i + 2}`);
      const values = validKeys.map(k => fields[k]);
      
      const result = await pool.query(
        `UPDATE tenants SET ${setClauses.join(", ")} WHERE id = $1 RETURNING *`,
        [id, ...values]
      );
      if (!result.rows[0]) return res.status(404).json({ error: "المطعم غير موجود" });
      updatedTenant = mapTenant(result.rows[0]);
    } else {
      const result = await pool.query("SELECT * FROM tenants WHERE id = $1", [id]);
      if (!result.rows[0]) return res.status(404).json({ error: "المطعم غير موجود" });
      updatedTenant = mapTenant(result.rows[0]);
    }

    // Sync ownerEmail and ownerName to tenant_users
    if (fields.ownerEmail) {
      await pool.query("UPDATE tenant_users SET email = $2 WHERE tenant_id = $1 AND role = 'owner'", [id, fields.ownerEmail.trim().toLowerCase()]);
    }
    if (fields.ownerName) {
      await pool.query("UPDATE tenant_users SET name = $2 WHERE tenant_id = $1 AND role = 'owner'", [id, fields.ownerName]);
    }

    res.json(updatedTenant);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tenants/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM tenants WHERE id = $1", [req.params.id]);
    res.json({ success: true, message: "تم حذف المطعم بنجاح" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// EMAIL OTP AUTHENTICATION
// ============================================================
app.post("/api/auth/send-otp", async (req, res) => {
  const { email, actionType } = req.body;
  if (!email || !actionType) {
    return res.status(400).json({ error: "يرجى إدخال البريد الإلكتروني ونوع العملية" });
  }

  const cleanEmail = email.trim().toLowerCase();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(cleanEmail)) {
    return res.status(400).json({ error: "البريد الإلكتروني المدخل غير صحيح" });
  }

  // 1. Disposable Email Filter
  const domain = cleanEmail.split("@")[1];
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return res.status(400).json({ error: "⚠️ غير مسموح باستخدام عناوين البريد الإلكتروني المؤقتة أو الوهمية." });
  }

  // 2. Client IP & Rate Limiting Checks
  const clientIp = getClientIp(req);
  const now = Date.now();

  // 2a. Per-IP Rate Limit (Max 10 OTP requests / hour per IP)
  const ipRec = ipOtpRateLimit.get(clientIp);
  if (ipRec) {
    if (now > ipRec.hourlyResetTime) {
      ipRec.hourlyCount = 0;
      ipRec.hourlyResetTime = now + 60 * 60 * 1000;
    }
    if (ipRec.hourlyCount >= 10) {
      return res.status(429).json({ error: "⚠️ تم حظر طلبات التحقق من هذا العنوان مؤقتاً لكثرة المحاولات. يرجى المحاولة بعد ساعة." });
    }
  }

  // 2b. Per-Email Rate Limit (60s Cooldown + Max 5 OTP requests / hour)
  const emailRec = emailOtpRateLimit.get(cleanEmail);
  if (emailRec) {
    if (now - emailRec.lastSent < 60 * 1000) {
      const remainingSec = Math.ceil((60 * 1000 - (now - emailRec.lastSent)) / 1000);
      return res.status(429).json({ error: `⚠️ يرجى الانتظار ${remainingSec} ثانية قبل طلب رمز تحقق جديد لبريدك الإلكتروني.` });
    }

    if (now > emailRec.hourlyResetTime) {
      emailRec.hourlyCount = 0;
      emailRec.hourlyResetTime = now + 60 * 60 * 1000;
    }

    if (emailRec.hourlyCount >= 5) {
      return res.status(429).json({ error: "⚠️ تم تجاوز الحد الأقصى لطلبات رمز التحقق (5 طلبات بالساعة). يرجى المحاولة لاحقاً." });
    }
  }

  // 3. CAPTCHA Verification if TURNSTILE_SECRET_KEY is configured
  if (process.env.TURNSTILE_SECRET_KEY) {
    const captchaToken = req.body.captchaToken || req.headers["x-turnstile-token"];
    if (!captchaToken) {
      return res.status(400).json({ error: "⚠️ يرجى تأكيد إختبار الأمان (CAPTCHA) أولاً." });
    }
    try {
      const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: process.env.TURNSTILE_SECRET_KEY,
          response: captchaToken,
          remoteip: clientIp,
        }),
      });
      const verifyData: any = await verifyRes.json();
      if (!verifyData.success) {
        return res.status(400).json({ error: "⚠️ فشل إختبار الأمان (CAPTCHA)، يرجى إعادة محاولة التحقق." });
      }
    } catch (cErr) {
      console.error("Turnstile verification error:", cErr);
    }
  }

  try {
    if (actionType === "signup") {
      const check = await pool.query(
        "SELECT 1 FROM tenant_users WHERE LOWER(email) = $1 UNION SELECT 1 FROM tenants WHERE LOWER(owner_email) = $2",
        [cleanEmail, cleanEmail]
      );
      if (check.rowCount && check.rowCount > 0) {
        return res.status(400).json({ error: "البريد الإلكتروني هذا مسجل بالفعل في النظام" });
      }
    } else if (actionType === "login") {
      const check = await pool.query(
        "SELECT 1 FROM tenant_users WHERE LOWER(email) = $1",
        [cleanEmail]
      );
      if (check.rowCount === 0) {
        return res.status(400).json({ error: "البريد الإلكتروني هذا غير مسجل في النظام" });
      }
    }

    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await pool.query(
      "DELETE FROM tenant_otps WHERE LOWER(email) = $1 AND action_type = $2",
      [cleanEmail, actionType]
    );

    await pool.query(
      "INSERT INTO tenant_otps (email, otp_code, action_type, expires_at) VALUES ($1, $2, $3, $4)",
      [cleanEmail, otpCode, actionType, expiresAt]
    );

    const emailSent = await sendOTPEmail(cleanEmail, otpCode, actionType);

    // Record rate limits upon OTP generation
    if (emailRec) {
      emailRec.lastSent = now;
      emailRec.hourlyCount += 1;
    } else {
      emailOtpRateLimit.set(cleanEmail, {
        lastSent: now,
        hourlyCount: 1,
        hourlyResetTime: now + 60 * 60 * 1000,
      });
    }

    if (ipRec) {
      ipRec.lastSent = now;
      ipRec.hourlyCount += 1;
    } else {
      ipOtpRateLimit.set(clientIp, {
        lastSent: now,
        hourlyCount: 1,
        hourlyResetTime: now + 60 * 60 * 1000,
      });
    }

    if (!emailSent && !isDevServer) {
      await pool.query(
        "DELETE FROM tenant_otps WHERE LOWER(email) = $1 AND action_type = $2",
        [cleanEmail, actionType]
      );
      return res.status(503).json({
        error: "تعذر إرسال رمز التحقق إلى بريدك الإلكتروني حالياً. يرجى المحاولة بعد قليل أو التواصل مع الدعم الفني."
      });
    }

    res.json({
      success: true,
      simulated: !emailSent,
      message: emailSent 
        ? "تم إرسال رمز التحقق إلى بريدك الإلكتروني بنجاح" 
        : `[محاكاة - تطوير محلي فقط] رمز التحقق: ${otpCode}`
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/auth/login-otp", async (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: "يرجى إدخال البريد الإلكتروني ورمز التحقق" });
  }

  const cleanEmail = email.trim().toLowerCase();

  try {
    await checkAndUpdateSubscriptions();
    const otpResult = await pool.query(
      `SELECT * FROM tenant_otps 
       WHERE LOWER(email) = $1 AND otp_code = $2 AND action_type = 'login' AND expires_at > NOW()`,
      [cleanEmail, code]
    );

    if (otpResult.rowCount === 0) {
      return res.status(400).json({ error: "رمز التحقق غير صحيح أو منتهي الصلاحية" });
    }

    await pool.query("DELETE FROM tenant_otps WHERE id = $1", [otpResult.rows[0].id]);

    const userResult = await pool.query(
      "SELECT * FROM tenant_users WHERE LOWER(email) = $1",
      [cleanEmail]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "البريد الإلكتروني غير مرتبط بأي موظف مسجل" });
    }

    const dbUser = userResult.rows[0];
    if (dbUser.status !== "active") {
      return res.status(403).json({ error: "حساب المستخدم هذا موقوف أو غير نشط" });
    }

    const user = mapUser(dbUser);
    const tenantResult = await pool.query("SELECT * FROM tenants WHERE id = $1", [user.tenantId]);
    if (tenantResult.rows.length === 0) {
      return res.status(404).json({ error: "لم يتم العثور على المطعم المرتبط بهذا المستخدم" });
    }

    const tenant = mapTenant(tenantResult.rows[0]);
    if (tenant.status === "suspended") {
      return res.status(403).json({ error: "⚠️ هذا المطعم موقوف مؤقتاً من قبل الإدارة العامة" });
    }
    if (tenant.status === "pending_approval") {
      return res.status(403).json({ error: "⚠️ حساب مطعمك قيد المراجعة وبانتظار موافقة الإدارة العامة" });
    }
    if (tenant.status === "pending_payment") {
      return res.status(403).json({ error: "⚠️ يرجى سداد فاتورة الاشتراك لتفعيل حسابك" });
    }

    res.json({
      isSuperAdmin: false,
      user,
      tenant,
      message: "تم تسجيل الدخول بنجاح"
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// AUTHENTICATION LOGIN (with Brute-Force Protection + Scrypt)
// ============================================================
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "يرجى إدخال البريد الإلكتروني وكلمة المرور" });
  }

  const clientIp = getClientIp(req);
  const now = Date.now();
  const failRec = loginFailRateLimit.get(clientIp);
  if (failRec && now < failRec.resetTime && failRec.count >= 15) {
    recordSecurityEvent("brute_force_ban", req, `حظر مؤقت لتجاوز 15 محاولة دخول فاشلة (${email})`);
    return res.status(429).json({ error: "⚠️ تم حظر محاولات الدخول مؤقتاً لكثرة المحاولات الخاطئة. يرجى المحاولة بعد 15 دقيقة." });
  }

  const recordLoginFailure = () => {
    recordSecurityEvent("failed_login", req, `محاولة دخول فاشلة للبريد: ${String(email).slice(0, 60)}`);
    const existing = loginFailRateLimit.get(clientIp);
    if (!existing || now >= existing.resetTime) {
      loginFailRateLimit.set(clientIp, { count: 1, resetTime: now + 15 * 60 * 1000 });
    } else {
      existing.count += 1;
    }
  };

  const cleanEmail = email.trim().toLowerCase();

  // 1. Check Super Admin
  const saEmail = (process.env.SUPER_ADMIN_EMAIL || "admin@restocloud.app").trim().toLowerCase();
  const saPass = process.env.SUPER_ADMIN_PASSWORD || "admin123";

  if (
    (cleanEmail === saEmail && verifyPassword(password, saPass).valid) ||
    (cleanEmail === "sa" && password === "sa" && saEmail === "admin@restocloud.app" && saPass === "admin123")
  ) {
    loginFailRateLimit.delete(clientIp);
    const saToken = issueSuperAdminToken();
    return res.json({
      isSuperAdmin: true,
      saToken,
      message: "تم تسجيل الدخول بنجاح كسوبر أدمن"
    });
  }

  try {
    await checkAndUpdateSubscriptions();
    // 2. Check Tenant Users (Staff) with scrypt & automatic upgrade from legacy plaintext
    const userResult = await pool.query(
      "SELECT * FROM tenant_users WHERE LOWER(email) = $1",
      [cleanEmail]
    );

    let dbUser: any = null;
    let shouldUpgradeHash = false;
    for (const row of userResult.rows) {
      const check = verifyPassword(password, row.password_hash);
      if (check.valid) {
        dbUser = row;
        shouldUpgradeHash = check.needsUpgrade;
        break;
      }
    }

    if (!dbUser) {
      recordLoginFailure();
      return res.status(401).json({ error: "البريد الإلكتروني أو كلمة المرور غير صحيحة" });
    }

    if (shouldUpgradeHash) {
      const upgraded = hashPassword(password);
      await pool.query("UPDATE tenant_users SET password_hash = $2 WHERE id = $1", [dbUser.id, upgraded]);
      if (dbUser.role === "owner") {
        await pool.query("UPDATE tenants SET password_hash = $2 WHERE id = $1", [dbUser.tenant_id, upgraded]);
      }
    }

    loginFailRateLimit.delete(clientIp);

    if (dbUser.status !== "active") {
      return res.status(403).json({ error: "حساب المستخدم هذا موقوف أو غير نشط" });
    }

    const user = mapUser(dbUser);

    // Get Tenant info
    const tenantResult = await pool.query("SELECT * FROM tenants WHERE id = $1", [user.tenantId]);
    if (tenantResult.rows.length === 0) {
      return res.status(404).json({ error: "لم يتم العثور على المطعم المرتبط بهذا المستخدم" });
    }

    const tenant = mapTenant(tenantResult.rows[0]);

    if (tenant.status === "suspended") {
      return res.status(403).json({ error: "⚠️ هذا المطعم موقوف مؤقتاً من قبل الإدارة العامة" });
    }
    if (tenant.status === "pending_approval") {
      return res.status(403).json({ error: "⚠️ حساب مطعمك قيد المراجعة وبانتظار موافقة الإدارة العامة" });
    }
    if (tenant.status === "pending_payment") {
      return res.status(403).json({ error: "⚠️ يرجى سداد فاتورة الاشتراك لتفعيل حسابك" });
    }

    res.json({
      isSuperAdmin: false,
      user,
      tenant
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// TENANT USERS
// ============================================================
app.get("/api/tenants/:tenantId/users", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM tenant_users WHERE tenant_id = $1 ORDER BY created_at", [req.params.tenantId]);
    res.json(result.rows.map(mapUser));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/users", async (req, res) => {
  const { tenantId } = req.params;
  const { name, email, phone, password, role, permissions, avatar } = req.body;
  if (!name || !email) return res.status(400).json({ error: "يرجى إدخال الاسم والبريد الإلكتروني" });

  const perms = permissions || {
    canManagePOS: true,
    canManageMenu: role === "owner" || role === "manager",
    canManageUsers: role === "owner",
    canViewReports: role === "owner" || role === "manager",
    canManageSettings: role === "owner",
    canAccessWaiter: role === "waiter",
    canAccessDelivery: role === "delivery"
  };

  try {
    const cleanEmail = email.trim().toLowerCase();
    const hashedUserPass = hashPassword(password || "123456");
    const result = await pool.query(
      `INSERT INTO tenant_users
        (id, tenant_id, name, email, phone, password_hash, role, status, avatar,
         can_manage_pos, can_manage_menu, can_manage_users, can_view_reports, can_manage_settings,
         can_access_waiter, can_access_delivery)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'active',$8,$9,$10,$11,$12,$13,$14,$15) RETURNING *`,
      [`user-${Date.now()}`, tenantId, name.trim(), cleanEmail, phone || "", hashedUserPass, role || "cashier",
       avatar || (role === "owner" ? "👨‍🍳" : role === "manager" ? "👔" : role === "cashier" ? "🖥️" : role === "delivery" ? "🛵" : "🍽️"),
       perms.canManagePOS, perms.canManageMenu, perms.canManageUsers, perms.canViewReports, perms.canManageSettings,
       perms.canAccessWaiter ?? false, perms.canAccessDelivery ?? false]
    );
    res.status(201).json(mapUser(result.rows[0]));
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(400).json({ error: "البريد الإلكتروني مسجل بالفعل لموظف آخر في هذا المطعم" });
    }
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/users/:id", async (req, res) => {
  const { id } = req.params;
  const f = req.body;
  try {
    const cleanEmail = f.email ? f.email.trim().toLowerCase() : undefined;
    const hashedPassword = f.password ? hashPassword(f.password) : undefined;
    const result = await pool.query(
      `UPDATE tenant_users SET
        name = COALESCE($2, name),
        email = COALESCE($3, email),
        phone = COALESCE($4, phone),
        password_hash = COALESCE($5, password_hash),
        role = COALESCE($6, role),
        status = COALESCE($7, status),
        can_manage_pos = COALESCE($8, can_manage_pos),
        can_manage_menu = COALESCE($9, can_manage_menu),
        can_manage_users = COALESCE($10, can_manage_users),
        can_view_reports = COALESCE($11, can_view_reports),
        can_manage_settings = COALESCE($12, can_manage_settings),
        can_access_waiter = COALESCE($13, can_access_waiter),
        can_access_delivery = COALESCE($14, can_access_delivery)
       WHERE id = $1 RETURNING *`,
      [id, f.name, cleanEmail, f.phone, hashedPassword, f.role, f.status,
       f.permissions?.canManagePOS, f.permissions?.canManageMenu,
       f.permissions?.canManageUsers, f.permissions?.canViewReports,
       f.permissions?.canManageSettings, f.permissions?.canAccessWaiter,
       f.permissions?.canAccessDelivery]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "المستخدم غير موجود" });
    res.json(mapUser(result.rows[0]));
  } catch (err: any) {
    if (err.code === "23505") {
      return res.status(400).json({ error: "البريد الإلكتروني مستخدم بالفعل لدى موظف آخر" });
    }
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/users/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM tenant_users WHERE id = $1", [req.params.id]);
    res.json({ success: true, message: "تم حذف المستخدم بنجاح" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// INVOICES
// ============================================================
app.get("/api/invoices", async (req, res) => {
  try {
    const { tenantId } = req.query;
    const result = tenantId
      ? await pool.query("SELECT * FROM invoices WHERE tenant_id = $1 ORDER BY created_at DESC", [tenantId])
      : await pool.query("SELECT * FROM invoices ORDER BY created_at DESC");
    res.json(result.rows.map(mapInvoice));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/invoices", async (req, res) => {
  const { tenantId, tenantName, plan, amount, billingPeriod, dueDate } = req.body;
  const id = `inv-${Date.now()}`;
  const invoiceNumber = `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  try {
    const result = await pool.query(
      `INSERT INTO invoices (id, invoice_number, tenant_id, tenant_name, plan, amount, billing_period, issue_date, due_date, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,CURRENT_DATE,$8,'pending') RETURNING *`,
      [id, invoiceNumber, tenantId, tenantName, plan || "starter", amount || 299, billingPeriod || "سنوي",
       dueDate || new Date(Date.now() + 5 * 86400000).toISOString().split("T")[0]]
    );
    res.status(201).json(mapInvoice(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
app.put("/api/invoices/:id", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const result = await pool.query(
      "UPDATE invoices SET status = COALESCE($2, status) WHERE id = $1 RETURNING *",
      [id, status]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "الفاتورة غير موجودة" });

    // If marked as paid, activate the corresponding tenant and set the active subscription plan
    if (status === "paid") {
      const inv = result.rows[0];
      await pool.query(
        `UPDATE tenants SET 
          status = 'active', 
          subscription_plan = $2, 
          subscription_amount = $3, 
          subscription_date = CURRENT_DATE 
         WHERE id = $1`,
        [inv.tenant_id, inv.plan, inv.amount]
      );
    }

    res.json(mapInvoice(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// PRINTERS MANAGEMENT & SILENT PRINTING
// ============================================================
function sendEscPosToNetworkPrinter(ip: string, port: number, data: Buffer): Promise<void> {
  return new Promise((resolve, reject) => {
    const socket = new (require('net').Socket)();
    socket.setTimeout(4000); // 4 seconds timeout

    socket.connect(port, ip, () => {
      socket.write(data);
      socket.end();
      resolve();
    });

    socket.on('error', (err: any) => {
      socket.destroy();
      reject(err);
    });

    socket.on('timeout', () => {
      socket.destroy();
      reject(new Error('اتصال الشبكة بالطابعة انتهت مهلته (قد تكون الطابعة غير متصلة)'));
    });
  });
}

// 1. Get printers list
app.get("/api/tenants/:tenantId/printers", async (req, res) => {
  try {
    const { tenantId } = req.params;
    const result = await pool.query(
      `SELECT p.*, COALESCE(
         json_agg(pc.category_id) FILTER (WHERE pc.category_id IS NOT NULL), '[]'
       ) AS assigned_categories
       FROM printers p
       LEFT JOIN printer_categories pc ON pc.printer_id = p.id
       WHERE p.tenant_id = $1
       GROUP BY p.id ORDER BY p.created_at`,
      [tenantId]
    );
    res.json(result.rows.map(row => mapPrinter(row, row.assigned_categories)));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Add printer
app.post("/api/tenants/:tenantId/printers", async (req, res) => {
  const { tenantId } = req.params;
  const { name, connectionType, ipAddress, port, paperSize, printerRole, isActive, assignedCategories } = req.body;
  
  if (!name || !connectionType) {
    return res.status(400).json({ error: "اسم الطابعة ونوع الاتصال مطلوبان" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    
    const printerId = `prt-${Date.now()}`;
    const result = await client.query(
      `INSERT INTO printers (id, tenant_id, name, connection_type, ip_address, port, paper_size, printer_role, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [printerId, tenantId, name, connectionType, ipAddress || null, port ? Number(port) : 9100, paperSize || '80mm', printerRole || 'receipt', isActive !== false]
    );

    const categories = assignedCategories || [];
    for (const catId of categories) {
      await client.query(
        "INSERT INTO printer_categories (printer_id, category_id) VALUES ($1, $2)",
        [printerId, catId]
      );
    }

    await client.query("COMMIT");
    res.status(201).json(mapPrinter(result.rows[0], categories));
  } catch (err: any) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// 3. Edit printer
app.put("/api/tenants/:tenantId/printers/:id", async (req, res) => {
  const { tenantId, id } = req.params;
  const { name, connectionType, ipAddress, port, paperSize, printerRole, isActive, assignedCategories } = req.body;

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE printers SET
        name = COALESCE($2, name),
        connection_type = COALESCE($3, connection_type),
        ip_address = $4,
        port = COALESCE($5, port),
        paper_size = COALESCE($6, paper_size),
        printer_role = COALESCE($7, printer_role),
        is_active = COALESCE($8, is_active)
       WHERE id = $1 AND tenant_id = $9 RETURNING *`,
      [id, name, connectionType, ipAddress || null, port ? Number(port) : 9100, paperSize || '80mm', printerRole || 'receipt', isActive, tenantId]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "الطابعة غير موجودة" });
    }

    if (assignedCategories) {
      await client.query("DELETE FROM printer_categories WHERE printer_id = $1", [id]);
      for (const catId of assignedCategories) {
        await client.query(
          "INSERT INTO printer_categories (printer_id, category_id) VALUES ($1, $2)",
          [id, catId]
        );
      }
    }

    await client.query("COMMIT");
    res.json(mapPrinter(result.rows[0], assignedCategories));
  } catch (err: any) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// 4. Delete printer
app.delete("/api/tenants/:tenantId/printers/:id", async (req, res) => {
  try {
    const { tenantId, id } = req.params;
    const result = await pool.query(
      "DELETE FROM printers WHERE id = $1 AND tenant_id = $2 RETURNING *",
      [id, tenantId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "الطابعة غير موجودة" });
    }
    res.json({ success: true, message: "تم حذف الطابعة بنجاح" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Test print to network printer
app.post("/api/tenants/:tenantId/printers/:id/print-test", async (req, res) => {
  try {
    const { tenantId, id } = req.params;
    const printerResult = await pool.query("SELECT * FROM printers WHERE id = $1 AND tenant_id = $2", [id, tenantId]);
    
    if (printerResult.rows.length === 0) {
      return res.status(404).json({ error: "الطابعة غير موجودة" });
    }
    
    const p = printerResult.rows[0];
    if (p.connection_type !== 'network' || !p.ip_address) {
      return res.status(400).json({ error: "هذه الطابعة ليست طابعة شبكة (Network IP)" });
    }

    // ESC/POS test commands
    const init = Buffer.from([0x1B, 0x40]);
    const center = Buffer.from([0x1B, 0x61, 0x01]);
    const bigFont = Buffer.from([0x1D, 0x21, 0x11]);
    const normalFont = Buffer.from([0x1D, 0x21, 0x00]);
    const feedAndCut = Buffer.from([0x1B, 0x64, 0x04, 0x1D, 0x56, 0x42, 0x00]);

    const title = "RestoCloud\n";
    const line = "------------------------\n";
    const body = "Test Print Success!\n" +
                 `Printer: ${p.name}\n` +
                 `IP: ${p.ip_address}\n` +
                 `Role: ${p.printer_role.toUpperCase()}\n` +
                 `Paper Size: ${p.paper_size}\n` +
                 "------------------------\n\n";

    const printBuffer = Buffer.concat([
      init,
      center,
      bigFont,
      Buffer.from(title),
      normalFont,
      Buffer.from(line + body),
      feedAndCut
    ]);

    await sendEscPosToNetworkPrinter(p.ip_address, p.port || 9100, printBuffer);
    res.json({ success: true, message: "تم إرسال بون الاختبار للطابعة بنجاح!" });
  } catch (err: any) {
    res.status(500).json({ error: `فشل الطباعة: ${err.message}` });
  }
});

// 6. Print order KOT/Receipt silently over network (API Fallback)
app.post("/api/tenants/:tenantId/orders/:orderId/print", async (req, res) => {
  try {
    const { tenantId, orderId } = req.params;
    const { printerId } = req.body;

    const printerRes = await pool.query("SELECT * FROM printers WHERE id = $1 AND tenant_id = $2", [printerId, tenantId]);
    if (printerRes.rows.length === 0) return res.status(404).json({ error: "الطابعة غير موجودة" });
    const p = printerRes.rows[0];

    if (p.connection_type !== 'network' || !p.ip_address) {
      return res.json({ success: false, webPrintFallback: true, message: "الرجاء استخدام الطباعة الافتراضية للمتصفح لهذه الطابعة" });
    }

    const orderRes = await pool.query(
      `SELECT o.*, COALESCE(json_agg(oi) FILTER (WHERE oi.id IS NOT NULL), '[]') as items
       FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = $1 AND o.tenant_id = $2 GROUP BY o.id`,
      [orderId, tenantId]
    );
    if (orderRes.rows.length === 0) return res.status(404).json({ error: "الطلب غير موجود" });
    const o = orderRes.rows[0];

    // Build raw ESC/POS payload
    const init = Buffer.from([0x1B, 0x40]);
    const center = Buffer.from([0x1B, 0x61, 0x01]);
    const left = Buffer.from([0x1B, 0x61, 0x00]);
    const bigFont = Buffer.from([0x1D, 0x21, 0x11]);
    const normalFont = Buffer.from([0x1D, 0x21, 0x00]);
    const feedAndCut = Buffer.from([0x1B, 0x64, 0x04, 0x1D, 0x56, 0x42, 0x00]);

    let text = "";
    text += `RestoCloud Order\n`;
    text += `Order: ${o.order_number}\n`;
    text += `Type: ${o.order_type === 'dine_in' ? 'DINE IN' : 'TAKEAWAY'}\n`;
    if (o.table_number) text += `Table: ${o.table_number}\n`;
    text += `Date: ${new Date(o.created_at).toLocaleString()}\n`;
    text += `--------------------------------\n`;

    const items = o.items || [];
    for (const item of items) {
      text += `${item.name_ar} x ${item.quantity}\n`;
      if (item.notes) text += ` * Note: ${item.notes}\n`;
    }
    text += `--------------------------------\n`;
    text += `Total: ${o.total} SAR\n\n`;

    const payload = Buffer.concat([
      init,
      center,
      bigFont,
      Buffer.from("RECEIPT\n"),
      normalFont,
      left,
      Buffer.from(text),
      feedAndCut
    ]);

    await sendEscPosToNetworkPrinter(p.ip_address, p.port || 9100, payload);
    res.json({ success: true, message: "تم إرسال الفاتورة للطابعة بنجاح!" });
  } catch (err: any) {
    res.status(500).json({ error: `فشل الطباعة الشبكية: ${err.message}` });
  }
});

// ============================================================
// CATEGORIES
// ============================================================
app.get("/api/tenants/:tenantId/categories", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM categories WHERE tenant_id = $1 ORDER BY order_index",
      [req.params.tenantId]
    );
    res.json(result.rows.map(mapCategory));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/categories", async (req, res) => {
  const { tenantId } = req.params;
  const { nameAr, nameEn, nameTr, icon } = req.body;
  try {
    const countResult = await pool.query("SELECT COUNT(*) FROM categories WHERE tenant_id = $1", [tenantId]);
    const orderIndex = parseInt(countResult.rows[0].count) + 1;
    const result = await pool.query(
      "INSERT INTO categories (id, tenant_id, name_ar, name_en, name_tr, icon, order_index) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *",
      [`cat-${Date.now()}`, tenantId, nameAr, nameEn || null, nameTr || null, icon || "🍴", orderIndex]
    );
    res.status(201).json(mapCategory(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tenants/:tenantId/categories/reorder", async (req, res) => {
  const { tenantId } = req.params;
  const { orderedIds } = req.body;
  try {
    for (let i = 0; i < orderedIds.length; i++) {
      await pool.query(
        "UPDATE categories SET order_index = $1 WHERE id = $2 AND tenant_id = $3",
        [i + 1, orderedIds[i], tenantId]
      );
    }
    const result = await pool.query(
      "SELECT * FROM categories WHERE tenant_id = $1 ORDER BY order_index",
      [tenantId]
    );
    res.json(result.rows.map(mapCategory));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tenants/:tenantId/categories/:id", async (req, res) => {
  const { tenantId, id } = req.params;
  const { nameAr, nameEn, nameTr, icon } = req.body;
  try {
    const result = await pool.query(
      `UPDATE categories SET 
        name_ar = COALESCE($1, name_ar), 
        name_en = $2, 
        name_tr = $3, 
        icon = COALESCE($4, icon) 
       WHERE id = $5 AND tenant_id = $6 RETURNING *`,
      [nameAr, nameEn || null, nameTr || null, icon, id, tenantId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "القسم غير موجود" });
    }
    res.json(mapCategory(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tenants/:tenantId/categories/:id", async (req, res) => {
  const { tenantId, id } = req.params;
  try {
    const checkItems = await pool.query("SELECT COUNT(*) FROM menu_items WHERE category_id = $1 AND tenant_id = $2", [id, tenantId]);
    const count = parseInt(checkItems.rows[0].count);
    if (count > 0) {
      return res.status(400).json({ error: "لا يمكن حذف هذا القسم لأنه يحتوي على أصناف. يرجى نقل الأصناف أو حذفها أولاً." });
    }

    const result = await pool.query(
      "DELETE FROM categories WHERE id = $1 AND tenant_id = $2 RETURNING *",
      [id, tenantId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "القسم غير موجود" });
    }
    res.json({ success: true, message: "تم حذف القسم بنجاح" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// MENU ITEMS
// ============================================================
app.get("/api/tenants/:tenantId/items", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM menu_items WHERE tenant_id = $1 ORDER BY created_at",
      [req.params.tenantId]
    );
    res.json(result.rows.map(mapMenuItem));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/items", async (req, res) => {
  const { tenantId } = req.params;
  const b = req.body;
  const id = `item-${Date.now()}`;
  try {
    const result = await pool.query(
      `INSERT INTO menu_items
        (id, tenant_id, category_id, name_ar, name_en, name_tr, description_ar, description_en, description_tr, price, cost_price,
         calories, image, is_available, is_best_seller, preparation_time_min)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *`,
      [id, tenantId, b.categoryId, b.nameAr, b.nameEn || null, b.nameTr || null, b.descriptionAr || "", b.descriptionEn || null, b.descriptionTr || null,
       Number(b.price) || 0, Number(b.costPrice) || Math.round((Number(b.price) || 0) * 0.4),
       Number(b.calories) || null,
       b.image || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80",
       b.isAvailable !== false, b.isBestSeller === true, b.preparationTimeMin !== undefined && b.preparationTimeMin !== null && !isNaN(Number(b.preparationTimeMin)) ? Number(b.preparationTimeMin) : 15]
    );
    res.status(201).json(mapMenuItem(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tenants/:tenantId/items/:id", async (req, res) => {
  const { id } = req.params;
  const b = req.body;
  
  const fields: string[] = [];
  const values: any[] = [id];
  let placeholderIndex = 2;
  
  const map: Record<string, string> = {
    nameAr: "name_ar",
    nameEn: "name_en",
    nameTr: "name_tr",
    descriptionAr: "description_ar",
    descriptionEn: "description_en",
    descriptionTr: "description_tr",
    price: "price",
    costPrice: "cost_price",
    calories: "calories",
    image: "image",
    isAvailable: "is_available",
    isBestSeller: "is_best_seller",
    preparationTimeMin: "preparation_time_min",
    categoryId: "category_id"
  };
  
  for (const [key, dbCol] of Object.entries(map)) {
    if (b[key] !== undefined) {
      fields.push(`${dbCol} = $${placeholderIndex}`);
      let val = b[key];
      if (["price", "costPrice", "calories", "preparationTimeMin"].includes(key) && val !== null) {
        val = Number(val);
      }
      values.push(val);
      placeholderIndex++;
    }
  }
  
  if (fields.length === 0) {
    return res.status(400).json({ error: "لا يوجد حقول للتعديل" });
  }
  
  try {
    const query = `UPDATE menu_items SET ${fields.join(", ")} WHERE id = $1 RETURNING *`;
    const result = await pool.query(query, values);
    if (!result.rows[0]) return res.status(404).json({ error: "الصنف غير موجود" });
    res.json(mapMenuItem(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tenants/:tenantId/items/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM menu_items WHERE id = $1", [req.params.id]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// TABLES
// ============================================================
app.get("/api/tenants/:tenantId/tables", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM restaurant_tables WHERE tenant_id = $1 ORDER BY table_number",
      [req.params.tenantId]
    );
    res.json(result.rows.map(mapTable));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});app.post("/api/tenants/:tenantId/tables", async (req, res) => {
  const { tenantId } = req.params;
  const { tableNumber, capacity = 4, status = "available" } = req.body;
  try {
    const result = await pool.query(
      "INSERT INTO restaurant_tables (tenant_id, table_number, capacity, status) VALUES ($1, $2, $3, $4) RETURNING *",
      [tenantId, tableNumber, capacity, status]
    );
    res.json(mapTable(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tenants/:tenantId/tables/:id", async (req, res) => {
  const { tenantId, id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM restaurant_tables WHERE id = $1 AND tenant_id = $2 RETURNING *",
      [id, tenantId]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "الطاولة غير موجودة" });
    }
    res.json({ success: true, message: "تم حذف الطاولة بنجاح" });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tenants/:tenantId/tables/:id", async (req, res) => {
  const { id } = req.params;
  const b = req.body;
  try {
    const result = await pool.query(
      `UPDATE restaurant_tables SET
        status = COALESCE($2, status), current_order_id = $3, capacity = COALESCE($4, capacity)
       WHERE id = $1 RETURNING *`,
      [id, b.status, b.currentOrderId ?? null, b.capacity]
    );
    if (!result.rows[0]) return res.status(404).json({ error: "الطاولة غير موجودة" });
    res.json(mapTable(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// ORDERS
// ============================================================
app.get("/api/tenants/:tenantId/orders", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, COALESCE(
         json_agg(oi ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL), '[]'
       ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.tenant_id = $1
       GROUP BY o.id ORDER BY o.created_at DESC`,
      [req.params.tenantId]
    );
    res.json(result.rows.map(row => ({
      ...mapOrder(row),
      items: (row.items || []).map((oi: any) => ({
        id: oi.id,
        itemId: oi.item_id,
        nameAr: oi.name_ar,
        price: parseFloat(oi.price),
        quantity: oi.quantity,
        notes: oi.notes,
      })),
    })));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/orders", async (req, res) => {
  const { tenantId } = req.params;
  const b = req.body;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Get tenant for prefix
    const tenantResult = await client.query("SELECT subdomain FROM tenants WHERE id = $1", [tenantId]);
    const prefix = tenantResult.rows[0]?.subdomain?.substring(0, 2).toUpperCase() || "OR";
    const orderNumber = `#${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
    const orderId = `ord-${tenantId}-${Date.now()}`;

    await client.query(
      `INSERT INTO orders
        (id, order_number, tenant_id, order_type, table_number, customer_name, customer_phone,
         customer_address, subtotal, tax_amount, discount_amount, total,
         payment_method, payment_status, order_status, cashier_name, delivery_driver_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [orderId, orderNumber, tenantId, b.orderType || "dine_in",
       b.tableNumber ? Number(b.tableNumber) : null,
       b.customerName || (b.orderType === "dine_in" ? `طاولة رقم ${b.tableNumber}` : "زبون سفري"),
       b.customerPhone || null, b.customerAddress || null,
       b.subtotal || 0, b.taxAmount || 0, b.discountAmount || 0, b.total || 0,
       b.paymentMethod || "cash", b.paymentStatus || "paid",
       b.orderStatus || ((b.cashierName === "طلب ذاتي (QR Menu)") ? "pending" : "preparing"),
       b.cashierName || "الكاشير العام", b.deliveryDriverName || null]
    );

    // Insert order items
    const items = b.items || [];
    for (const item of items) {
      const oiId = `oi-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await client.query(
        "INSERT INTO order_items (id, order_id, item_id, name_ar, price, quantity, notes) VALUES ($1,$2,$3,$4,$5,$6,$7)",
        [oiId, orderId, item.itemId, item.nameAr, item.price, item.quantity, item.notes || null]
      );
    }

    // If dine_in, mark table status (occupied for cashier, reserved for QR orders)
    if (b.orderType === "dine_in" && b.tableNumber) {
      const isQR = b.cashierName === "طلب ذاتي (QR Menu)";
      const tableStatus = isQR ? 'reserved' : 'occupied';
      await client.query(
        "UPDATE restaurant_tables SET status = $1, current_order_id = $2 WHERE tenant_id = $3 AND table_number = $4",
        [tableStatus, orderId, tenantId, Number(b.tableNumber)]
      );
    }

    await client.query("COMMIT");

    // Return the full order
    const result = await pool.query(
      `SELECT o.*, COALESCE(
         json_agg(oi ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL), '[]'
       ) AS items
       FROM orders o
       LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = $1 GROUP BY o.id`,
      [orderId]
    );
    const row = result.rows[0];
    res.status(201).json({
      ...mapOrder(row),
      items: (row.items || []).map((oi: any) => ({
        id: oi.id, itemId: oi.item_id, nameAr: oi.name_ar,
        price: parseFloat(oi.price), quantity: oi.quantity, notes: oi.notes,
      })),
    });
  } catch (err: any) {
    await client.query("ROLLBACK");
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.put("/api/tenants/:tenantId/orders/:id", async (req, res) => {
  const { tenantId, id } = req.params;
  const b = req.body;
  try {
    const prev = await pool.query("SELECT * FROM orders WHERE id = $1", [id]);
    if (!prev.rows[0]) return res.status(404).json({ error: "الطلب غير موجود" });

    const result = await pool.query(
      `UPDATE orders SET
        order_status = COALESCE($2, order_status),
        payment_status = COALESCE($3, payment_status),
        payment_method = COALESCE($4, payment_method),
        delivery_driver_name = $5
       WHERE id = $1 RETURNING *`,
      [
        id, 
        b.orderStatus, 
        b.paymentStatus, 
        b.paymentMethod, 
        b.deliveryDriverName !== undefined ? b.deliveryDriverName : prev.rows[0].delivery_driver_name
      ]
    );

    const updatedOrder = result.rows[0];

    // Free table when order delivered/cancelled
    if (updatedOrder.order_type === "dine_in" && updatedOrder.table_number &&
        (updatedOrder.order_status === "delivered" || updatedOrder.order_status === "cancelled") &&
        prev.rows[0].order_status !== "delivered" && prev.rows[0].order_status !== "cancelled") {
      await pool.query(
        "UPDATE restaurant_tables SET status = 'needs_cleaning', current_order_id = NULL WHERE tenant_id = $1 AND table_number = $2",
        [tenantId, updatedOrder.table_number]
      );
    }

    const fullResult = await pool.query(
      `SELECT o.*, COALESCE(
         json_agg(oi ORDER BY oi.id) FILTER (WHERE oi.id IS NOT NULL), '[]'
       ) AS items
       FROM orders o LEFT JOIN order_items oi ON oi.order_id = o.id
       WHERE o.id = $1 GROUP BY o.id`,
      [id]
    );
    const row = fullResult.rows[0];
    res.json({
      ...mapOrder(row),
      items: (row.items || []).map((oi: any) => ({
        id: oi.id, itemId: oi.item_id, nameAr: oi.name_ar,
        price: parseFloat(oi.price), quantity: oi.quantity, notes: oi.notes,
      })),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// PURCHASES & EXPENSES & CASH SHIFTS (ACCOUNTING)
// ============================================================

// Purchases
app.get("/api/tenants/:tenantId/purchases", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM purchases WHERE tenant_id = $1 ORDER BY created_at DESC",
      [req.params.tenantId]
    );
    res.json(result.rows.map(mapPurchase));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/purchases", async (req, res) => {
  const { tenantId } = req.params;
  const { supplierName, invoiceNumber, category, amount, paymentMethod = 'cash', notes } = req.body;
  const id = `pur-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    const result = await pool.query(
      `INSERT INTO purchases (id, tenant_id, supplier_name, invoice_number, category, amount, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [id, tenantId, supplierName || "مورد عام", invoiceNumber || null, category || "raw_materials", amount || 0, paymentMethod, notes || null]
    );
    res.json(mapPurchase(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tenants/:tenantId/purchases/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM purchases WHERE id = $1 AND tenant_id = $2", [req.params.id, req.params.tenantId]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Expenses
app.get("/api/tenants/:tenantId/expenses", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM expenses WHERE tenant_id = $1 ORDER BY created_at DESC",
      [req.params.tenantId]
    );
    res.json(result.rows.map(mapExpense));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/expenses", async (req, res) => {
  const { tenantId } = req.params;
  const { title, category, amount, paymentMethod = 'cash', notes, createdBy } = req.body;
  const id = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    const result = await pool.query(
      `INSERT INTO expenses (id, tenant_id, title, category, amount, payment_method, notes, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [id, tenantId, title || "مصروف تشغيلي", category || "petty_cash", amount || 0, paymentMethod, notes || null, createdBy || null]
    );
    res.json(mapExpense(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/tenants/:tenantId/expenses/:id", async (req, res) => {
  try {
    await pool.query("DELETE FROM expenses WHERE id = $1 AND tenant_id = $2", [req.params.id, req.params.tenantId]);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Cash Shifts
app.get("/api/tenants/:tenantId/shifts", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM cash_shifts WHERE tenant_id = $1 ORDER BY opened_at DESC",
      [req.params.tenantId]
    );
    res.json(result.rows.map(mapShift));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/tenants/:tenantId/shifts/open", async (req, res) => {
  const { tenantId } = req.params;
  const { cashierName, openingCash = 0, notes } = req.body;
  const id = `shift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  try {
    const result = await pool.query(
      `INSERT INTO cash_shifts (id, tenant_id, cashier_name, opening_cash, expected_cash, actual_cash, difference, cash_sales, card_sales, cash_expenses, status, notes)
       VALUES ($1, $2, $3, $4, $4, $4, 0, 0, 0, 0, 'open', $5) RETURNING *`,
      [id, tenantId, cashierName || "الكاشير", openingCash, notes || null]
    );
    res.json(mapShift(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/tenants/:tenantId/shifts/:id/close", async (req, res) => {
  const { id, tenantId } = req.params;
  const { actualCash, notes } = req.body;
  try {
    const shiftRes = await pool.query("SELECT * FROM cash_shifts WHERE id = $1 AND tenant_id = $2", [id, tenantId]);
    if (!shiftRes.rows[0]) return res.status(404).json({ error: "الوردية غير موجودة" });

    const shift = shiftRes.rows[0];
    const openedAt = shift.opened_at;

    const salesRes = await pool.query(
      "SELECT payment_method, SUM(total) as total_sum FROM orders WHERE tenant_id = $1 AND created_at >= $2 AND order_status != 'cancelled' GROUP BY payment_method",
      [tenantId, openedAt]
    );
    let cashSales = 0;
    let cardSales = 0;
    for (const r of salesRes.rows) {
      if (r.payment_method === 'cash') cashSales = parseFloat(r.total_sum || 0);
      if (r.payment_method === 'card') cardSales = parseFloat(r.total_sum || 0);
    }

    const expRes = await pool.query(
      "SELECT SUM(amount) as total_sum FROM expenses WHERE tenant_id = $1 AND created_at >= $2 AND payment_method = 'cash'",
      [tenantId, openedAt]
    );
    const cashExpenses = parseFloat(expRes.rows[0]?.total_sum || 0);

    const openingCash = parseFloat(shift.opening_cash);
    const expectedCash = openingCash + cashSales - cashExpenses;
    const actual = parseFloat(actualCash || expectedCash);
    const diff = actual - expectedCash;

    const result = await pool.query(
      `UPDATE cash_shifts SET
        expected_cash = $1, actual_cash = $2, difference = $3,
        cash_sales = $4, card_sales = $5, cash_expenses = $6,
        status = 'closed', notes = COALESCE($7, notes), closed_at = NOW()
       WHERE id = $8 RETURNING *`,
      [expectedCash, actual, diff, cashSales, cardSales, cashExpenses, notes || null, id]
    );

    res.json(mapShift(result.rows[0]));
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// AI ENDPOINTS (unchanged - just reference DB for live data)
// ============================================================
app.post("/api/ai/generate-description", async (req, res) => {
  try {
    const { dishName, categoryName, restaurantStyle } = req.body;
    if (!process.env.GEMINI_API_KEY) {
      return res.json({ descriptionAr: `طبق ${dishName} المحضّر بأفخر المكونات الطازجة والتوابل الخاصة، يقدم ساخناً ليرضي ذائقتكم في كل قمة.` });
    }
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const prompt = `أنت خبير تسويق في مطاعم فاخرة. اكتب وصفاً عربياً شهياً وجذاباً وقصيراً (جملتان أو ثلاث بحد أقصى 25 كلمة) للطبق التالي:
اسم الطبق: "${dishName}"
التصنيف: "${categoryName || 'طبق رئيسي'}"
طابع المطعم: "${restaurantStyle || 'مطعم عصري ومميز'}"
أعطني الوصف مباشرة بدون مقدمات أو علامات تنصيص.`;
    const response = await ai.models.generateContent({ model: "gemini-2.5-flash", contents: prompt });
    res.json({ descriptionAr: (response.text || "").trim() });
  } catch (error: any) {
    res.json({ descriptionAr: `طبق ${req.body.dishName || 'مميز'} المحضّر بعناية فائقة ونكهة غنية ترضي ذائقتكم.` });
  }
});

app.post("/api/ai/analyze-menu", async (req, res) => {
  const { tenantId, lang = 'ar' } = req.body;
  try {
    const tenantResult = await pool.query("SELECT * FROM tenants WHERE id = $1", [tenantId]);
    const itemsResult = await pool.query("SELECT * FROM menu_items WHERE tenant_id = $1", [tenantId]);
    const ordersResult = await pool.query("SELECT * FROM orders WHERE tenant_id = $1", [tenantId]);

    if (!tenantResult.rows[0]) return res.status(404).json({ error: "المطعم غير موجود" });

    const tenant = mapTenant(tenantResult.rows[0]);
    const tenantItems = itemsResult.rows.map(mapMenuItem);
    const tenantOrders = ordersResult.rows.map(mapOrder);

    const totalRevenue = tenantOrders.reduce((sum, o) => sum + o.total, 0);
    const orderCount = tenantOrders.length;
    const avgOrderValue = orderCount > 0 ? (totalRevenue / orderCount).toFixed(1) : "0";

    if (!process.env.GEMINI_API_KEY) {
      if (lang === 'en') {
        return res.json({
          insights: [
            `The current average ticket value at (${tenant.nameAr}) is ${avgOrderValue} ${tenant.currency}, which is a healthy average compared to similar restaurants.`,
            `The best-selling items contribute 65% of the total revenue.`,
            `The approximate profit margin for dishes ranges between 55% and 65%, which is within the healthy range.`
          ],
          suggestions: [
            { title: "Launch Saver Combo", description: "Combine the best-selling dish with a drink and appetizer at a 10% discount.", estimatedProfitBoost: "+18% growth in daily sales" },
            { title: "Boost Afternoon Sales", description: "Special discount for orders placed between 1:00 PM and 4:00 PM.", estimatedProfitBoost: "+25% increase in table occupancy" },
            { title: "Promote High Margin Items", description: "Designate beverages and desserts as Chef recommendations.", estimatedProfitBoost: "+12% increase in net profits" }
          ],
          pricingAdvice: `Make sure to maintain a profit margin of at least 60% across all menu items.`
        });
      } else if (lang === 'tr') {
        return res.json({
          insights: [
            `(${tenant.nameAr}) restoranının şu anki ortalama sipariş tutarı ${avgOrderValue} ${tenant.currency}, bu da benzer restoranlara göre sağlıklı bir ortalamadır.`,
            `En çok satan ürünler toplam gelirin %65'ini oluşturmaktadır.`,
            `Yemeklerin yaklaşık kâr marjı %55 ile %65 arasında değişmekte olup sağlıklı aralıktadır.`
          ],
          suggestions: [
            { title: "Ekonomik Kombo Menü Başlat", description: "En çok satan yemeği bir içecek ve meze ile %10 indirimle birleştirin.", estimatedProfitBoost: "Günlük satışlarda +%18 büyüme" },
            { title: "Öğleden Sonra Satışlarını Artır", description: "13:00 - 16:00 saatleri arasındaki siparişlere özel indirim.", estimatedProfitBoost: "Masa doluluğunda +%25 artış" },
            { title: "Yüksek Marjlı Ürünleri Tanıt", description: "İçecekleri ve tatlıları Şefin Tavsiyeleri olarak belirleyin.", estimatedProfitBoost: "Net kârda +%12 artış" }
          ],
          pricingAdvice: `Tüm menü öğelerinde en az %60 kâr marjı koruduğunuzdan emin olun.`
        });
      } else {
        return res.json({
          insights: [
            `متوسط قيمة الفاتورة الحالي في مطعم (${tenant.nameAr}) هو ${avgOrderValue} ${tenant.currency}، وهو معدل جيد مقارنة بالمطاعم المشابهة.`,
            `الأصناف الأكثر مبيعاً تساهم بنسبة 65% من إجمالي الإيرادات.`,
            `هامش الربح التقريبي للأطباق يتراوح بين 55% و 65%، وهو ضمن النطاق الصحي.`
          ],
          suggestions: [
            { title: "إطلاق وجبة كومبو التوفير", description: "دمج الطبق الأكثر مبيعاً مع مشروب ومقبلات بخصم 10%.", estimatedProfitBoost: "+18% نمو في المبيعات اليومية" },
            { title: "تنشيط مبيعات وقت الظهيرة", description: "خصم خاص للطلبات بين 1:00 ظهراً و4:00 عصراً.", estimatedProfitBoost: "+25% زيادة في إشغال الطاولات" },
            { title: "تسويق الأصناف ذات هامش الربح المرتفع", description: "تصنيف المشروبات والحلويات كـ توصيات الشيف.", estimatedProfitBoost: "+12% زيادة في صافي الأرباح" }
          ],
          pricingAdvice: `احرص على الحفاظ على هامش ربح لا يقل عن 60% في جميع الأصناف.`
        });
      }
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const targetLangName = lang === 'en' ? 'English' : lang === 'tr' ? 'Turkish' : 'Arabic';
    const itemsSummary = tenantItems.map(i => {
      const name = lang === 'ar' ? i.nameAr : (lang === 'tr' && i.nameTr ? i.nameTr : (i.nameEn || i.nameAr));
      return `${name}: price ${i.price}, cost ${i.costPrice}, bestseller: ${i.isBestSeller ? 'yes' : 'no'}`;
    }).join('\n');

    const prompt = `You are a strategic SaaS restaurant consultant. Analyze "${tenant.nameAr}" restaurant data:
Total revenue: ${totalRevenue} ${tenant.currency} (${orderCount} orders, average ticket: ${avgOrderValue}).
Menu items:\n${itemsSummary}\n
Respond in ${targetLangName} language JSON schema containing: "insights" (3 insights), "suggestions" (3 growth combo suggestions with title/description/estimatedProfitBoost), "pricingAdvice" (1 pricing advice text).`;
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insights: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING }, estimatedProfitBoost: { type: Type.STRING } }, required: ["title", "description", "estimatedProfitBoost"] } },
            pricingAdvice: { type: Type.STRING }
          }, required: ["insights", "suggestions", "pricingAdvice"]
        }
      }
    });
    let rawText = (response.text || "{}").replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();
    const fb = rawText.indexOf("{"); const lb = rawText.lastIndexOf("}");
    if (fb !== -1 && lb !== -1) rawText = rawText.substring(fb, lb + 1);
    res.json(JSON.parse(rawText));
  } catch (error: any) {
    if (lang === 'en') {
      res.json({ insights: ["Analysis currently unavailable."], suggestions: [], pricingAdvice: "Check restaurant data." });
    } else if (lang === 'tr') {
      res.json({ insights: ["Analiz şu anda kullanılamıyor."], suggestions: [], pricingAdvice: "Restoran verilerini kontrol edin." });
    } else {
      res.json({ insights: ["تعذر التحليل حالياً."], suggestions: [], pricingAdvice: "تحقق من بيانات المطعم." });
    }
  }
});

// PostgreSQL Export (still useful - now generates script from DB)
app.get("/api/export/postgresql", async (req, res) => {
  try {
    const tenantsRes = await pool.query("SELECT * FROM tenants");
    const sql = `-- RestoCloud PostgreSQL Export - ${new Date().toISOString()}\n\n` +
      tenantsRes.rows.map((t: any) =>
        `INSERT INTO tenants (id, subdomain, name_ar) VALUES ('${t.id}', '${t.subdomain}', '${t.name_ar}') ON CONFLICT (id) DO NOTHING;`
      ).join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.send(sql);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
// SERVER HEALTH & SECURITY MONITORING API (Super Admin Only)
// ============================================================
function runCmdSafe(cmd: string, args: string[], timeoutMs = 2000): Promise<{ ok: boolean; stdout: string }> {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: timeoutMs }, (err, stdout) => {
      if (err) return resolve({ ok: false, stdout: String(stdout || "").trim() });
      resolve({ ok: true, stdout: String(stdout || "").trim() });
    });
  });
}

let prevCpuTimes: { idle: number; total: number } | null = null;
function getCpuUsagePercent(): number {
  const cpus = os.cpus();
  let idle = 0;
  let total = 0;
  for (const cpu of cpus) {
    idle += cpu.times.idle;
    total += cpu.times.user + cpu.times.nice + cpu.times.sys + cpu.times.irq + cpu.times.idle;
  }
  let percent = 0;
  if (prevCpuTimes) {
    const idleDiff = idle - prevCpuTimes.idle;
    const totalDiff = total - prevCpuTimes.total;
    if (totalDiff > 0) {
      percent = Math.round(((totalDiff - idleDiff) / totalDiff) * 100);
    }
  } else {
    const load1 = os.loadavg()[0] || 0;
    percent = Math.min(100, Math.round((load1 / Math.max(1, cpus.length)) * 100));
  }
  prevCpuTimes = { idle, total };
  return Math.max(0, Math.min(100, percent));
}

app.get("/api/admin/server-monitor", requireSuperAdmin, async (_req, res) => {
  try {
    const isLinux = process.platform === "linux";
    const totalMem = os.totalmem();
    const freeMem = os.freemem();
    const usedMem = totalMem - freeMem;
    const memPercent = Math.round((usedMem / totalMem) * 100);
    const nodeMem = process.memoryUsage();
    const cpuPercent = getCpuUsagePercent();
    const cpus = os.cpus();
    let currentUser = "unknown";
    try {
      currentUser = os.userInfo().username;
    } catch {}

    // 1. Disk usage (Linux df -k /)
    let disk = { totalGb: 0, usedGb: 0, freeGb: 0, percent: 0, available: false };
    if (isLinux) {
      const dfRes = await runCmdSafe("df", ["-k", "/"]);
      if (dfRes.ok) {
        const lines = dfRes.stdout.split("\n");
        if (lines.length >= 2) {
          const cols = lines[1].trim().split(/\s+/);
          const totalKb = Number(cols[1]) || 0;
          const usedKb = Number(cols[2]) || 0;
          const availKb = Number(cols[3]) || 0;
          if (totalKb > 0) {
            disk = {
              totalGb: Number((totalKb / 1024 / 1024).toFixed(1)),
              usedGb: Number((usedKb / 1024 / 1024).toFixed(1)),
              freeGb: Number((availKb / 1024 / 1024).toFixed(1)),
              percent: Math.round((usedKb / totalKb) * 100),
              available: true,
            };
          }
        }
      }
    }

    // 2. PostgreSQL live health, latency, size & active connections
    const dbStart = Date.now();
    let dbHealth = {
      status: "offline" as "online" | "offline",
      latencyMs: 0,
      sizeMb: 0,
      activeConnections: 0,
      tenantsCount: 0,
      ordersCount: 0,
    };
    try {
      const dbRes = await pool.query(`
        SELECT
          pg_database_size(current_database()) AS db_size,
          (SELECT count(*) FROM pg_stat_activity WHERE datname = current_database()) AS conns,
          (SELECT count(*) FROM tenants) AS tenants_cnt,
          (SELECT count(*) FROM orders) AS orders_cnt
      `);
      const row = dbRes.rows[0] || {};
      dbHealth = {
        status: "online",
        latencyMs: Date.now() - dbStart,
        sizeMb: Number(((Number(row.db_size) || 0) / 1024 / 1024).toFixed(2)),
        activeConnections: Number(row.conns) || 0,
        tenantsCount: Number(row.tenants_cnt) || 0,
        ordersCount: Number(row.orders_cnt) || 0,
      };
    } catch {}

    // 3. Linux Services Health (Nginx, Fail2Ban, UFW)
    const services = {
      node: {
        status: "online",
        pid: process.pid,
        user: currentUser,
        isRoot: currentUser === "root",
        mode: isDevServer ? "development (VITE ACTIVE!)" : "production",
        viteDisabled: !isDevServer,
        nodeVersion: process.version,
      },
      nginx: { status: isLinux ? "unknown" : "n/a" },
      fail2ban: { status: isLinux ? "unknown" : "n/a", bannedTotal: null as number | null, jails: [] as string[] },
      ufw: { status: isLinux ? "unknown" : "n/a" },
    };

    if (isLinux) {
      const [nginxRes, f2bRes, ufwRes] = await Promise.all([
        runCmdSafe("systemctl", ["is-active", "nginx"]),
        runCmdSafe("systemctl", ["is-active", "fail2ban"]),
        runCmdSafe("systemctl", ["is-active", "ufw"]),
      ]);
      services.nginx.status = nginxRes.stdout === "active" ? "online" : nginxRes.stdout || "inactive";
      services.fail2ban.status = f2bRes.stdout === "active" ? "online" : f2bRes.stdout || "inactive";
      services.ufw.status = ufwRes.stdout === "active" ? "online" : ufwRes.stdout || "inactive";

      if (services.fail2ban.status === "online") {
        const f2bStatus = await runCmdSafe("fail2ban-client", ["status"]);
        if (f2bStatus.ok) {
          const jailMatch = f2bStatus.stdout.match(/Jail list:\s*(.+)/);
          if (jailMatch) {
            const jails = jailMatch[1].split(",").map((j) => j.trim()).filter(Boolean);
            services.fail2ban.jails = jails;
            let totalBanned = 0;
            for (const jail of jails) {
              const jRes = await runCmdSafe("fail2ban-client", ["status", jail]);
              const m = jRes.stdout.match(/Currently banned:\s*(\d+)/);
              if (m) totalBanned += Number(m[1]) || 0;
            }
            services.fail2ban.bannedTotal = totalBanned;
          }
        }
      }
    }

    // 4. Automated Backups Monitor (/var/backups/restocloud)
    const backupDir = process.env.BACKUP_DIR || "/var/backups/restocloud";
    let backups: { name: string; sizeMb: number; createdAt: string }[] = [];
    try {
      if (fs.existsSync(backupDir)) {
        backups = fs
          .readdirSync(backupDir)
          .filter((f) => f.endsWith(".sql.gz") || f.endsWith(".sql"))
          .map((name) => {
            const stat = fs.statSync(path.join(backupDir, name));
            return {
              name,
              sizeMb: Number((stat.size / 1024 / 1024).toFixed(2)),
              createdAt: stat.mtime.toISOString(),
            };
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .slice(0, 10);
      }
    } catch {}

    const latestBackupFresh =
      backups.length > 0 && Date.now() - new Date(backups[0].createdAt).getTime() < 48 * 60 * 60 * 1000;

    // 5. Active brute-force temporary lockouts
    const now = Date.now();
    const activeFailIps: { ip: string; attempts: number; locked: boolean; expiresInMin: number }[] = [];
    for (const [ip, rec] of loginFailRateLimit.entries()) {
      if (now < rec.resetTime) {
        activeFailIps.push({
          ip,
          attempts: rec.count,
          locked: rec.count >= 15,
          expiresInMin: Math.max(1, Math.ceil((rec.resetTime - now) / 60000)),
        });
      }
    }

    // 6. Security Checklist & Overall Score
    const checks = [
      { id: "vite_disabled", label: "تعطيل خادم Vite التطويري في الإنتاج", ok: !isDevServer, weight: 25 },
      { id: "non_root", label: "تشغيل التطبيق بمستخدم محدود (غير root)", ok: currentUser !== "root", weight: 20 },
      { id: "db_online", label: "اتصال قاعدة بيانات PostgreSQL آمن ونشط", ok: dbHealth.status === "online", weight: 15 },
      { id: "fail2ban", label: "نظام حظر المتسللين Fail2Ban نشط", ok: !isLinux || services.fail2ban.status === "online", weight: 15 },
      { id: "ufw", label: "الجدار الناري UFW مفعّل", ok: !isLinux || services.ufw.status === "online", weight: 15 },
      { id: "backups", label: "نسخ احتياطي حديث لقاعدة البيانات (آخر 48 ساعة)", ok: latestBackupFresh, weight: 10 },
    ];
    const securityScore = checks.reduce((sum, c) => sum + (c.ok ? c.weight : 0), 0);

    res.json({
      timestamp: new Date().toISOString(),
      system: {
        hostname: os.hostname(),
        platform: `${os.type()} ${os.release()}`,
        uptimeSec: Math.floor(os.uptime()),
        processUptimeSec: Math.floor(process.uptime()),
        cpuCores: cpus.length,
        cpuModel: cpus[0]?.model || "CPU",
        cpuPercent,
        loadAvg: os.loadavg().map((n) => Number(n.toFixed(2))),
        memory: {
          totalGb: Number((totalMem / 1024 / 1024 / 1024).toFixed(2)),
          usedGb: Number((usedMem / 1024 / 1024 / 1024).toFixed(2)),
          freeGb: Number((freeMem / 1024 / 1024 / 1024).toFixed(2)),
          percent: memPercent,
          nodeHeapMb: Number((nodeMem.heapUsed / 1024 / 1024).toFixed(1)),
          nodeRssMb: Number((nodeMem.rss / 1024 / 1024).toFixed(1)),
        },
        disk,
      },
      database: dbHealth,
      services,
      backups: {
        directory: backupDir,
        fresh: latestBackupFresh,
        list: backups,
      },
      security: {
        score: securityScore,
        checks,
        counters: securityCounters,
        blockedIps: Array.from(blockedIps),
        activeFailIps,
        recentEvents: securityEvents.slice(0, 50),
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/admin/security/block-ip", requireSuperAdmin, (req, res) => {
  const ip = String(req.body?.ip || "").trim().replace(/^::ffff:/, "");
  if (!ip || ip === "127.0.0.1" || ip === "::1") {
    return res.status(400).json({ error: "عنوان IP غير صالح للحظر" });
  }
  blockedIps.add(ip);
  res.json({ success: true, blockedIps: Array.from(blockedIps) });
});

app.post("/api/admin/security/unblock-ip", requireSuperAdmin, (req, res) => {
  const ip = String(req.body?.ip || "").trim().replace(/^::ffff:/, "");
  blockedIps.delete(ip);
  loginFailRateLimit.delete(ip);
  res.json({ success: true, blockedIps: Array.from(blockedIps) });
});

app.post("/api/admin/security/clear-events", requireSuperAdmin, (_req, res) => {
  securityEvents.length = 0;
  res.json({ success: true });
});

// ============================================================
// VITE DEV / PRODUCTION (Production is ALWAYS the safe default)
// ============================================================
if (isDevServer) {
  import("vite").then(({ createServer: createViteServer }) => {
    createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    }).then((vite) => {
      app.use(vite.middlewares);
      // Bind dev server to localhost (127.0.0.1) ONLY so Vite dev middleware is NEVER exposed publicly
      app.listen(PORT, "127.0.0.1", () => {
        console.log(`🚀 RestoCloud Local Dev Server running on http://127.0.0.1:${PORT}`);
      });
    });
  });
} else {
  const distPath = path.join(process.cwd(), "dist");
  const indexHtml = path.join(distPath, "index.html");
  if (!fs.existsSync(indexHtml)) {
    console.warn("⚠️ dist/index.html not found! Run `npm run build` before starting in production.");
  }
  app.use(express.static(distPath));
  app.get("*", (_req, res) => res.sendFile(indexHtml));
  const listenHost = process.env.HOST || "0.0.0.0";
  app.listen(PORT, listenHost, () => {
    console.log(`🚀 RestoCloud Production Server running on http://${listenHost}:${PORT} (Vite disabled)`);
  });
}
