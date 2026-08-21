import React, { useState } from "react";
import { Tenant, Category, MenuItem, RestaurantTable, ThemeColor, Printer, PurchaseRecord, ExpenseRecord, CashShift, Order } from "../types";
import { getThemeClasses } from "../utils/theme";
import { compressAndProcessImage } from "../utils/imageCompressor";
import { TenantUsersView } from "./TenantUsersView";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, PieChart, Pie, Cell } from "recharts";
import { 
  Calendar,
  Loader2,
  CheckCircle2,
  Store, 
  Palette, 
  Utensils, 
  Plus, 
  Edit3, 
  Trash2, 
  Check, 
  X, 
  Sparkles, 
  TrendingUp, 
  BarChart3, 
  Users, 
  DollarSign, 
  Banknote,
  Eye, 
  EyeOff, 
  RefreshCw,
  Clock,
  Flame,
  LayoutGrid,
  Settings,
  AlertCircle,
  QrCode,
  Upload,
  Image,
  ChevronLeft,
  ChevronRight,
  Printer as PrinterIcon,
  Share2,
  Facebook,
  Instagram,
  Calculator,
  Receipt,
  Wallet,
  PlusCircle,
  ArrowDownRight,
  ArrowUpRight,
  Lock
} from "lucide-react";
import { QRCodeModal } from "./QRCodeModal";
import { ImageCropModal } from "./ImageCropModal";
import { RestaurantLogo } from "./RestaurantLogo";

const adminTranslations = {
  ar: {
    title: "لوحة الإدارة",
    subtitle: "إدارة المنيو، الهوية، الطاولات، والتحليلات",
    tabMenu: "الأصناف والمنيو",
    tabBranding: "الهوية والألوان",
    tabTables: "الطاولات",
    tabAnalytics: "التحليلات",
    tabUsers: "الموظفون والصلاحيات",
    tabPrinters: "الطابعات",
    tabAccounting: "المحاسبة والصندوق"
  },
  en: {
    title: "Restaurant Management Panel",
    subtitle: "Manage brand identity, menu items, pricing, and tables",
    tabMenu: "Menu & Items",
    tabBranding: "Branding & Colors",
    tabTables: "Tables",
    tabAnalytics: "Sales Analytics",
    tabUsers: "Staff Permissions",
    tabPrinters: "Printers",
    tabAccounting: "Accounting & Cash"
  },
  tr: {
    title: "Restoran Yönetim Paneli",
    subtitle: "Marka kimliği, menü öğeleri, fiyatlandırma ve masaları yönetin",
    tabMenu: "Menü ve Ürünler",
    tabBranding: "Kimlik ve Renkler",
    tabTables: "Masalar",
    tabAnalytics: "Satış Analizleri",
    tabUsers: "Personel Yetkileri",
    tabPrinters: "Yazıcılar",
    tabAccounting: "Muhasebe & Kasa"
  }
};

const countriesList = [
  { code: "966", iso: "sa", name: "السعودية" },
  { code: "971", iso: "ae", name: "الإمارات" },
  { code: "974", iso: "qa", name: "قطر" },
  { code: "965", iso: "kw", name: "الكويت" },
  { code: "968", iso: "om", name: "عمان" },
  { code: "973", iso: "bh", name: "البحرين" },
  { code: "20",  iso: "eg", name: "مصر" },
  { code: "962", iso: "jo", name: "الأردن" },
  { code: "90",  iso: "tr", name: "تركيا" },
  { code: "963", iso: "sy", name: "سوريا" },
  { code: "961", iso: "lb", name: "لبنان" },
  { code: "970", iso: "ps", name: "فلسطين" },
  { code: "967", iso: "ye", name: "اليمن" },
  { code: "218", iso: "ly", name: "ليبيا" },
  { code: "216", iso: "tn", name: "تونس" },
  { code: "213", iso: "dz", name: "الجزائر" },
  { code: "212", iso: "ma", name: "المغرب" },
  { code: "249", iso: "sd", name: "السودان" },
  { code: "222", iso: "mr", name: "موريتانيا" },
  { code: "252", iso: "so", name: "الصومال" },
  { code: "253", iso: "dj", name: "جيبوتي" },
  { code: "269", iso: "km", name: "جزر القمر" },
  { code: "1",   iso: "us", name: "أمريكا" },
  { code: "44",  iso: "gb", name: "بريطانيا" }
];

interface AdminPanelViewProps {
  tenant: Tenant;
  categories: Category[];
  items: MenuItem[];
  tables: RestaurantTable[];
  onUpdateTenant: (tenant: Tenant) => void;
  onAddCategory: (nameAr: string, icon: string, nameEn?: string, nameTr?: string) => void;
  onUpdateCategory?: (id: string, nameAr: string, icon: string, nameEn?: string, nameTr?: string) => void;
  onDeleteCategory?: (id: string) => void;
  onAddItem: (item: Partial<MenuItem>) => void;
  onUpdateItem: (id: string, updates: Partial<MenuItem>) => void;
  onDeleteItem: (id: string) => void;
  onUpdateTable: (id: string, updates: Partial<RestaurantTable>) => void;
  onAddTable?: (tableNumber: number, capacity: number) => void;
  onDeleteTable?: (id: string) => void;
  onReorderCategories?: (orderedIds: string[]) => void;
  lang?: 'ar' | 'en' | 'tr';
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  tenant,
  categories,
  items,
  tables,
  printers: initialPrinters = [],
  cashShifts = [],
  purchases: initialPurchases = [],
  expenses: initialExpenses = [],
  orders: initialOrders = [],
  onUpdateTenant,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onReorderCategories,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onAddTable,
  onDeleteTable,
  onAddPrinter,
  onEditPrinter,
  onDeletePrinter,
  lang = 'ar'
}) => {
  if (!tenant) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 text-center">
        <div className="bg-slate-900 p-8 rounded-3xl border border-slate-800 max-w-md space-y-4 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto text-2xl animate-pulse">
            👨‍🍳
          </div>
          <h2 className="text-base font-bold text-slate-200">جاري تحميل بيانات المطعم...</h2>
        </div>
      </div>
    );
  }
  const [activeTab, setActiveTab] = useState<"menu" | "branding" | "tables" | "analytics" | "users" | "printers" | "accounting">("menu");
  const [showQRModal, setShowQRModal] = useState<boolean>(false);
  const [qrTargetTable, setQrTargetTable] = useState<number | "general">("general");
  
  // Printers State Configuration
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [loadingPrinters, setLoadingPrinters] = useState(false);
  const [showPrinterModal, setShowPrinterModal] = useState(false);
  const [editingPrinter, setEditingPrinter] = useState<Partial<Printer> | null>(null);

  // Accounting & Orders State
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [expenses, setExpenses] = useState<ExpenseRecord[]>([]);
  const [shifts, setShifts] = useState<CashShift[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [accSubTab, setAccSubTab] = useState<"summary" | "purchases" | "expenses" | "shifts">("summary");

  // Purchase Form State
  const [purSupplier, setPurSupplier] = useState("");
  const [purInvoice, setPurInvoice] = useState("");
  const [purCategory, setPurCategory] = useState<PurchaseRecord["category"]>("raw_materials");
  const [purAmount, setPurAmount] = useState("");
  const [purPayment, setPurPayment] = useState<PurchaseRecord["paymentMethod"]>("cash");
  const [purNotes, setPurNotes] = useState("");

  // Expense Form State
  const [expTitle, setExpTitle] = useState("");
  const [expCategory, setExpCategory] = useState<ExpenseRecord["category"]>("petty_cash");
  const [expAmount, setExpAmount] = useState("");
  const [expPayment, setExpPayment] = useState<ExpenseRecord["paymentMethod"]>("cash");
  const [expNotes, setExpNotes] = useState("");

  const fetchPrinters = async () => {
    setLoadingPrinters(true);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/printers`);
      if (res.ok) {
        const data = await res.json();
        setPrinters(data);
      }
    } catch (err) {
      console.error("Failed to fetch printers:", err);
    } finally {
      setLoadingPrinters(false);
    }
  };

  React.useEffect(() => {
    if (activeTab === "printers") {
      fetchPrinters();
    }
    if (activeTab === "accounting" || activeTab === "analytics") {
      fetchAccountingData();
    }
  }, [activeTab]);

  const fetchAccountingData = async () => {
    try {
      const [purRes, expRes, shfRes, ordRes] = await Promise.all([
        fetch(`/api/tenants/${tenant.id}/purchases`),
        fetch(`/api/tenants/${tenant.id}/expenses`),
        fetch(`/api/tenants/${tenant.id}/shifts`),
        fetch(`/api/tenants/${tenant.id}/orders`)
      ]);
      if (purRes.ok) setPurchases(await purRes.json());
      if (expRes.ok) setExpenses(await expRes.json());
      if (shfRes.ok) setShifts(await shfRes.json());
      if (ordRes.ok) setOrders(await ordRes.json());
    } catch (err) {
      console.error("Failed to fetch accounting data:", err);
    }
  };

  const handleAddPurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purSupplier || !purAmount) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/purchases`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          supplierName: purSupplier,
          invoiceNumber: purInvoice,
          category: purCategory,
          amount: parseFloat(purAmount),
          paymentMethod: purPayment,
          notes: purNotes
        })
      });
      if (res.ok) {
        const newPur = await res.json();
        setPurchases(prev => [newPur, ...prev]);
        setPurSupplier("");
        setPurInvoice("");
        setPurAmount("");
        setPurNotes("");
      }
    } catch (err) {
      alert("فشل في إضافة المشتريات");
    }
  };

  const handleDeletePurchase = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه المشتريات؟")) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/purchases/${id}`, { method: "DELETE" });
      if (res.ok) {
        setPurchases(prev => prev.filter(p => p.id !== id));
      }
    } catch (err) {
      alert("فشل في حذف المشتريات");
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expTitle || !expAmount) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: expTitle,
          category: expCategory,
          amount: parseFloat(expAmount),
          paymentMethod: expPayment,
          notes: expNotes,
          createdBy: tenant.ownerName || "الإدارة"
        })
      });
      if (res.ok) {
        const newExp = await res.json();
        setExpenses(prev => [newExp, ...prev]);
        setExpTitle("");
        setExpAmount("");
        setExpNotes("");
      }
    } catch (err) {
      alert("فشل في إضافة المصروف");
    }
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذا المصروف؟")) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/expenses/${id}`, { method: "DELETE" });
      if (res.ok) {
        setExpenses(prev => prev.filter(e => e.id !== id));
      }
    } catch (err) {
      alert("فشل في حذف المصروف");
    }
  };

  React.useEffect(() => {
    if (tenant.subscriptionPlan === "lite" && activeTab !== "menu" && activeTab !== "branding") {
      setActiveTab("menu");
    }
  }, [activeTab, tenant.subscriptionPlan]);

  const handleSavePrinter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPrinter || !editingPrinter.name || !editingPrinter.connectionType) return;
    
    const isNew = !editingPrinter.id;
    const url = isNew 
      ? `/api/tenants/${tenant.id}/printers` 
      : `/api/tenants/${tenant.id}/printers/${editingPrinter.id}`;
    const method = isNew ? "POST" : "PUT";
    
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingPrinter)
      });
      if (res.ok) {
        fetchPrinters();
        setShowPrinterModal(false);
        setEditingPrinter(null);
      } else {
        const data = await res.json();
        alert(data.error || "خطأ أثناء حفظ الطابعة");
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ بالاتصال");
    }
  };

  const handleDeletePrinter = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الطابعة؟")) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/printers/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchPrinters();
      } else {
        const data = await res.json();
        alert(data.error || "خطأ أثناء حذف الطابعة");
      }
    } catch (err) {
      console.error(err);
      alert("حدث خطأ بالاتصال");
    }
  };

  const handleTestPrint = async (id: string) => {
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/printers/${id}/print-test`, { method: "POST" });
      const data = await res.json();
      if (res.ok) {
        alert("✅ " + data.message);
      } else {
        alert("❌ " + data.error);
      }
    } catch (err) {
      alert("❌ حدث خطأ بالاتصال بالخادم");
    }
  };

  // Item Modal State
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemName, setItemName] = useState("");
  const [itemNameEn, setItemNameEn] = useState("");
  const [itemNameTr, setItemNameTr] = useState("");
  const [itemDesc, setItemDesc] = useState("");
  const [itemDescEn, setItemDescEn] = useState("");
  const [itemDescTr, setItemDescTr] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemCost, setItemCost] = useState("");
  const [itemCat, setItemCat] = useState(categories[0]?.id || "");
  const [itemImage, setItemImage] = useState("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80");
  const [itemPrep, setItemPrep] = useState("15");
  const [itemBestSeller, setItemBestSeller] = useState(false);
  const [itemAvailable, setItemAvailable] = useState(true);
  const [aiGenerating, setAiGenerating] = useState(false);

  // Branding State
  const [nameAr, setNameAr] = useState(tenant.nameAr);
  const [slogan, setSlogan] = useState(tenant.slogan || "");
  const [logo, setLogo] = useState(tenant.logo);
  const [themeColor, setThemeColor] = useState<ThemeColor>(tenant.themeColor);
  const [adminPhoneCountryCode, setAdminPhoneCountryCode] = useState("966");
  const [adminPhoneLocalNumber, setAdminPhoneLocalNumber] = useState("");
  const [address, setAddress] = useState(tenant.address);
  const [taxRate, setTaxRate] = useState(tenant.taxRate.toString());
  const [wifiPass, setWifiPass] = useState(tenant.wifiPassword || "");
  const [wifiName, setWifiName] = useState(tenant.wifiName || "");
  const [currency, setCurrency] = useState(tenant.currency || "ر.س");
  const [bannerImage, setBannerImage] = useState(tenant.bannerImage || "");
  const [isOpen, setIsOpen] = useState(tenant.isOpen !== false);
  const [facebookUrl, setFacebookUrl] = useState(tenant.facebookUrl || "");
  const [instagramUrl, setInstagramUrl] = useState(tenant.instagramUrl || "");
  const [tiktokUrl, setTiktokUrl] = useState(tenant.tiktokUrl || "");
  const [locationUrl, setLocationUrl] = useState(tenant.locationUrl || "");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Image Upload Loading & Feedback States
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingItemImage, setUploadingItemImage] = useState(false);
  const [uploadingCatIcon, setUploadingCatIcon] = useState(false);

  const [logoSuccess, setLogoSuccess] = useState(false);
  const [bannerSuccess, setBannerSuccess] = useState(false);
  const [itemImageSuccess, setItemImageSuccess] = useState(false);
  const [catIconSuccess, setCatIconSuccess] = useState(false);

  const [globalUploadToast, setGlobalUploadToast] = useState<string | null>(null);

  // Image Cropper Modal State
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const [cropTarget, setCropTarget] = useState<"logo" | "banner" | "item" | "category">("logo");

  // Sync state when tenant prop changes (e.g. on save or tenant switch)
  React.useEffect(() => {
    setNameAr(tenant.nameAr);
    setSlogan(tenant.slogan || "");
    setLogo(tenant.logo);
    setThemeColor(tenant.themeColor);
    const rawPhone = tenant.phone || "";
    const cleanPhone = rawPhone.replace(/[^0-9]/g, "");
    const codes = ["966", "971", "974", "965", "968", "973", "20", "962", "90", "963", "961", "970", "967", "218", "216", "213", "212", "249", "222", "252", "253", "269", "1", "44"];
    let matchedCode = "966";
    let localNum = cleanPhone;
    for (const code of codes) {
      if (cleanPhone.startsWith(code)) {
        matchedCode = code;
        localNum = cleanPhone.substring(code.length);
        break;
      }
    }
    if (localNum === cleanPhone && cleanPhone.startsWith("0")) {
      localNum = cleanPhone;
    }
    setAdminPhoneCountryCode(matchedCode);
    setAdminPhoneLocalNumber(localNum);
    setAddress(tenant.address);
    setTaxRate(tenant.taxRate.toString());
    setWifiPass(tenant.wifiPassword || "");
    setWifiName(tenant.wifiName || "");
    setCurrency(tenant.currency || "ر.س");
    setBannerImage(tenant.bannerImage || "");
    setIsOpen(tenant.isOpen !== false);
    setFacebookUrl(tenant.facebookUrl || "");
    setInstagramUrl(tenant.instagramUrl || "");
    setTiktokUrl(tenant.tiktokUrl || "");
    setLocationUrl(tenant.locationUrl || "");
  }, [tenant]);

  // New Category State
  const [newCatName, setNewCatName] = useState("");
  const [newCatNameEn, setNewCatNameEn] = useState("");
  const [newCatNameTr, setNewCatNameTr] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("🍽️");
  const [showCatModal, setShowCatModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const openCategoryModal = (cat?: Category) => {
    if (cat) {
      setEditingCategory(cat);
      setNewCatName(cat.nameAr);
      setNewCatNameEn(cat.nameEn || "");
      setNewCatNameTr(cat.nameTr || "");
      setNewCatIcon(cat.icon || "🍽️");
    } else {
      setEditingCategory(null);
      setNewCatName("");
      setNewCatNameEn("");
      setNewCatNameTr("");
      setNewCatIcon("🍽️");
    }
    setShowCatModal(true);
  };

  const theme = getThemeClasses(tenant.themeColor);

  // Handle open add/edit item modal
  const openItemModal = (item?: MenuItem) => {
    if (item) {
      setEditingItem(item);
      setItemName(item.nameAr);
      setItemNameEn(item.nameEn || "");
      setItemNameTr(item.nameTr || "");
      setItemDesc(item.descriptionAr);
      setItemDescEn(item.descriptionEn || "");
      setItemDescTr(item.descriptionTr || "");
      setItemPrice(item.price.toString());
      setItemCost(item.costPrice.toString());
      setItemCat(item.categoryId);
      setItemImage(item.image);
      setItemPrep((item.preparationTimeMin !== undefined && item.preparationTimeMin !== null ? item.preparationTimeMin : 15).toString());
      setItemBestSeller(item.isBestSeller || false);
      setItemAvailable(item.isAvailable);
    } else {
      setEditingItem(null);
      setItemName("");
      setItemNameEn("");
      setItemNameTr("");
      setItemDesc("");
      setItemDescEn("");
      setItemDescTr("");
      setItemPrice("");
      setItemCost("");
      setItemCat(categories[0]?.id || "");
      setItemImage("https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80");
      setItemPrep("15");
      setItemBestSeller(false);
      setItemAvailable(true);
    }
    setShowItemModal(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    const finalItemName = itemName.trim() || itemNameEn.trim() || itemNameTr.trim();
    if (!finalItemName || !itemPrice) {
      alert(lang === 'ar' ? "يرجى إدخال اسم الطبق والسعر" : lang === 'tr' ? "Lütfen ürün adını ve fiyatını girin" : "Please enter item name and price");
      return;
    }

    const payload: Partial<MenuItem> = {
      nameAr: finalItemName,
      nameEn: itemNameEn.trim() || undefined,
      nameTr: itemNameTr.trim() || undefined,
      descriptionAr: itemDesc.trim(),
      descriptionEn: itemDescEn.trim() || undefined,
      descriptionTr: itemDescTr.trim() || undefined,
      price: Number(itemPrice) || 0,
      costPrice: Number(itemCost) || Math.round(Number(itemPrice) * 0.4),
      categoryId: itemCat || categories[0]?.id,
      image: itemImage,
      preparationTimeMin: itemPrep !== "" && !isNaN(Number(itemPrep)) ? Number(itemPrep) : 15,
      isBestSeller: itemBestSeller,
      isAvailable: itemAvailable
    };

    if (editingItem) {
      onUpdateItem(editingItem.id, payload);
    } else {
      onAddItem(payload);
    }
    setShowItemModal(false);
  };

  // AI Description Generator
  const handleGenerateAI = async () => {
    if (!itemName) {
      alert("يرجى كتابة اسم الطبق أولاً");
      return;
    }
    setAiGenerating(true);
    try {
      const catObj = categories.find(c => c.id === itemCat);
      const res = await fetch("/api/ai/generate-description", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dishName: itemName,
          categoryName: catObj?.nameAr || "طبق رئيسي",
          restaurantStyle: tenant.slogan || tenant.nameAr
        })
      });
      const data = await res.json();
      if (data.descriptionAr) {
        setItemDesc(data.descriptionAr);
      }
    } catch (err) {
      alert("تعذر توليد الوصف، تأكد من اتصال الإنترنت");
    } finally {
      setAiGenerating(false);
    }
  };

  // Handle Save Branding
  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLocal = adminPhoneLocalNumber.replace(/^0+/, "");
    const combinedPhone = `+${adminPhoneCountryCode}${cleanLocal}`;

    const updated: Tenant = {
      ...tenant,
      nameAr,
      slogan,
      logo,
      themeColor,
      phone: combinedPhone,
      address,
      taxRate: taxRate !== "" && !isNaN(Number(taxRate)) ? Number(taxRate) : 15,
      wifiPassword: wifiPass,
      wifiName: wifiName,
      currency,
      bannerImage,
      isOpen,
      facebookUrl,
      instagramUrl,
      tiktokUrl,
      locationUrl
    };

    try {
      const res = await fetch(`/api/tenants/${tenant.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل في حفظ التعديلات");
      onUpdateTenant(data);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error("Save branding error:", err);
      alert(lang === 'ar' ? "فشل في حفظ التعديلات: " + err.message : "Failed to save: " + err.message);
    }
  };

  const openCropperForFile = (file: File, target: "logo" | "banner" | "item" | "category") => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCropImageSrc(reader.result);
        setCropTarget(target);
        setCropModalOpen(true);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      openCropperForFile(file, "logo");
      e.target.value = "";
    }
  };

  const handleBannerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      openCropperForFile(file, "banner");
      e.target.value = "";
    }
  };

  const handleItemImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      openCropperForFile(file, "item");
      e.target.value = "";
    }
  };

  const handleCategoryIconUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      openCropperForFile(file, "category");
      e.target.value = "";
    }
  };

  const handleCropComplete = async (croppedBase64: string) => {
    setCropModalOpen(false);
    if (cropTarget === "logo") {
      setUploadingLogo(true);
      setLogoSuccess(false);
      try {
        setLogo(croppedBase64);
        setLogoSuccess(true);
        setGlobalUploadToast(lang === 'ar' ? '✅ تم قص ورفع شعار المطعم بنجاح!' : lang === 'tr' ? '✅ Logosu kırpıldı ve yüklendi!' : '✅ Logo cropped & uploaded!');
        setTimeout(() => setLogoSuccess(false), 4000);
        setTimeout(() => setGlobalUploadToast(null), 4000);
      } finally {
        setUploadingLogo(false);
      }
    } else if (cropTarget === "banner") {
      setUploadingBanner(true);
      setBannerSuccess(false);
      try {
        setBannerImage(croppedBase64);
        setBannerSuccess(true);
        setGlobalUploadToast(lang === 'ar' ? '✅ تم قص ورفع صورة الغلاف بنجاح!' : lang === 'tr' ? '✅ Kapak resmi kırpıldı ve yüklendi!' : '✅ Banner cropped & uploaded!');
        setTimeout(() => setBannerSuccess(false), 4000);
        setTimeout(() => setGlobalUploadToast(null), 4000);
      } finally {
        setUploadingBanner(false);
      }
    } else if (cropTarget === "item") {
      setUploadingItemImage(true);
      setItemImageSuccess(false);
      try {
        setItemImage(croppedBase64);
        setItemImageSuccess(true);
        setGlobalUploadToast(lang === 'ar' ? '✅ تم قص ورفع صورة الطبق بنجاح!' : lang === 'tr' ? '✅ Yemek resmi kırpıldı ve yüklendi!' : '✅ Dish image cropped & uploaded!');
        setTimeout(() => setItemImageSuccess(false), 4000);
        setTimeout(() => setGlobalUploadToast(null), 4000);
      } finally {
        setUploadingItemImage(false);
      }
    } else if (cropTarget === "category") {
      setUploadingCatIcon(true);
      setCatIconSuccess(false);
      try {
        setNewCatIcon(croppedBase64);
        setCatIconSuccess(true);
        setGlobalUploadToast(lang === 'ar' ? '✅ تم قص ورفع صورة القسم بنجاح!' : lang === 'tr' ? '✅ Kategori resmi kırpıldı ve yüklendi!' : '✅ Category image cropped & uploaded!');
        setTimeout(() => setCatIconSuccess(false), 4000);
        setTimeout(() => setGlobalUploadToast(null), 4000);
      } finally {
        setUploadingCatIcon(false);
      }
    }
  };

    // Analytics Data
  const categoryChartData = categories.map((cat) => {
    const catItems = items.filter(i => i.categoryId === cat.id);
    return {
      name: cat.nameAr,
      count: catItems.length,
      avgPrice: catItems.length > 0 ? Math.round(catItems.reduce((s, i) => s + i.price, 0) / catItems.length) : 0
    };
  });

  const COLORS = ["#10b981", "#f59e0b", "#f43f5e", "#6366f1", "#8b5cf6"];
  const bestSellers = items.filter(i => i.isBestSeller || i.isAvailable).slice(0, 5);

  const emojis = ["🍽️", "🥙", "🍔", "🍕", "☕", "🍗", "🌮", "🍣", "🥗", "🍰", "🍩", "🍜", "🦞", "🥩", "🥐", "👑", "🔥", "🌟", "🍷", "🍹", "🍦", "🧁", "🍳", "🍿", "🧆", "🥘", "🌯", "🍵", "🥤", "🧋", "👨‍🍳", "🌶️", "🧄", "🫒", "🥑", "🧀"];
  const colors: { id: ThemeColor; name: string; bg: string }[] = [
    { id: "emerald", name: "زمردي", bg: "bg-emerald-600" },
    { id: "amber", name: "ذهبي", bg: "bg-amber-600" },
    { id: "rose", name: "وردي", bg: "bg-rose-600" },
    { id: "indigo", name: "نيلي", bg: "bg-indigo-600" },
    { id: "violet", name: "بنفسجي", bg: "bg-violet-600" },
    { id: "slate", name: "رمادي", bg: "bg-slate-800" },
    { id: "cyan", name: "سماوي", bg: "bg-cyan-600" },
    { id: "orange", name: "برتقالي", bg: "bg-orange-600" },
  ];

  const getTrialDaysLeft = () => {
    if (tenant.status !== 'trial') return null;
    const createdDate = new Date(tenant.createdAt || new Date());
    const trialEndDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const diffTime = trialEndDate.getTime() - new Date().getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

    const getSubscriptionDaysInfo = (t: Tenant) => {
    if (!t) {
      return {
        statusText: '',
        daysLeft: 365,
        totalDays: 365,
        startDate: new Date().toISOString().split('T')[0],
        expiryDate: new Date().toISOString().split('T')[0],
        isTrial: false,
        isExpired: false,
      };
    }

    const parseDateSafe = (val: any): Date => {
      if (!val) return new Date();
      if (val instanceof Date && !isNaN(val.getTime())) return val;
      const d = new Date(val);
      return !isNaN(d.getTime()) ? d : new Date();
    };

    const formatDateSafe = (val: any): string => {
      const d = parseDateSafe(val);
      return d.toISOString().split('T')[0];
    };

    if (t.status === 'trial') {
      const createdDate = parseDateSafe(t.createdAt);
      const trialEndDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
      const diffTime = trialEndDate.getTime() - new Date().getTime();
      const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
      return {
        statusText: lang === 'ar' ? `⏳ نسخة تجريبية (${daysLeft} يوم متبقي)` : `⏳ Trial (${daysLeft} days left)`,
        daysLeft,
        totalDays: 14,
        startDate: formatDateSafe(t.createdAt),
        expiryDate: formatDateSafe(trialEndDate),
        isTrial: true,
        isExpired: daysLeft <= 0,
      };
    }

    const startDate = parseDateSafe(t.subscriptionDate || t.createdAt);
    const expiryDate = new Date(startDate.getTime() + 365 * 24 * 60 * 60 * 1000);
    const diffTime = expiryDate.getTime() - new Date().getTime();
    const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    return {
      statusText: t.status === 'suspended' 
        ? (lang === 'ar' ? '🔴 اشتراك موقوف' : '🔴 Suspended') 
        : (lang === 'ar' ? `🟢 اشتراك نشط (متبقي ${daysLeft} يوم)` : `🟢 Active (${daysLeft} days left)`),
      daysLeft,
      totalDays: 365,
      startDate: formatDateSafe(startDate),
      expiryDate: formatDateSafe(expiryDate),
      isTrial: false,
      isExpired: daysLeft <= 0 || t.status === 'suspended',
    };
  };

  const handleMoveCategory = (idx: number, direction: number) => {
    if (!onReorderCategories) return;
    const newCats = [...categories];
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= newCats.length) return;
    
    // Swap items in local array
    const temp = newCats[idx];
    newCats[idx] = newCats[targetIdx];
    newCats[targetIdx] = temp;
    
    onReorderCategories(newCats.map(c => c.id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200 relative" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      {/* Floating Global Upload Confirmation Toast */}
      {globalUploadToast && (
        <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 bg-emerald-600 text-white font-bold text-xs px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-top duration-300">
          <CheckCircle2 className="w-5 h-5 text-white animate-pulse shrink-0" />
          <span>{globalUploadToast}</span>
        </div>
      )}
      
      {/* Top Banner & Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col gap-4">
        
        {/* Row 1: Restaurant Logo + Owner Info (on the right) AND QR Code Button (on the left) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-205 text-3xl flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-2xs overflow-hidden shrink-0">
              <RestaurantLogo logo={tenant.logo} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">{tenant.nameAr}</h1>
                <span className="text-xs bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 px-2.5 py-0.5 rounded-full font-bold border border-emerald-200 dark:border-emerald-900 font-sans">
                  {lang === 'ar' ? 'لوحة المالك (Admin)' : lang === 'tr' ? 'Sahip Paneli (Admin)' : 'Owner Panel (Admin)'}
                </span>
                {tenant.status === 'trial' && (
                  <span className="text-[11px] bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900 px-2.5 py-0.5 rounded-full animate-pulse font-bold">
                    {lang === 'ar' ? `⏳ تجريبي: متبقي ${getTrialDaysLeft()} يوم` : lang === 'tr' ? `⏳ Deneme: ${getTrialDaysLeft()} gün kaldı` : `⏳ Trial: ${getTrialDaysLeft()} days left`}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-1">{adminTranslations[lang].subtitle}</p>
            </div>
          </div>

          {/* QR Code Action Button on the Left */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                setQrTargetTable("general");
                setShowQRModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200/60 dark:border-indigo-800/60 cursor-pointer shadow-3xs hover:-translate-y-0.5 transform"
            >
              <QrCode className="w-4 h-4 shrink-0 text-indigo-600 dark:text-indigo-400 animate-pulse" />
              <span>{lang === 'ar' ? '📲 باركود المنيو العام (QR)' : lang === 'tr' ? '📲 Genel Menü Barkodu (QR)' : '📲 General Menu QR Code'}</span>
            </button>
          </div>
        </div>

        {/* Subscription Duration Info Widget for Tenant Admin */}
        {(() => {
          const subInfo = getSubscriptionDaysInfo(tenant);
          return (
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-3xs">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold shrink-0 border border-indigo-500/20 shadow-2xs">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200">
                      {lang === 'ar' ? 'تفاصيل مدة الاشتراك والترخيص:' : lang === 'tr' ? 'Abonelik Süresi Detayları:' : 'Subscription Duration & License:'}
                    </span>
                    <span className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${
                      subInfo.isExpired 
                        ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20' 
                        : subInfo.daysLeft < 30 
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' 
                        : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {subInfo.statusText}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex flex-wrap gap-x-4 gap-y-1 font-mono">
                    <span>🗓️ {lang === 'ar' ? 'تاريخ البدء:' : 'Start:'} {subInfo.startDate}</span>
                    <span>⌛ {lang === 'ar' ? 'تاريخ التجديد السنوي:' : 'Renewal:'} {subInfo.expiryDate}</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">⚡ {lang === 'ar' ? `متبقي: ${subInfo.daysLeft} يوم` : `${subInfo.daysLeft} days remaining`}</span>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full sm:w-48 space-y-1.5 shrink-0">
                <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                  <span>{lang === 'ar' ? 'نسبة المدة المتبقية' : 'Remaining Ratio'}</span>
                  <span>{Math.round((subInfo.daysLeft / subInfo.totalDays) * 100)}%</span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      subInfo.daysLeft < 30 ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, Math.max(5, (subInfo.daysLeft / subInfo.totalDays) * 100))}'%` }}
                  />
                </div>
              </div>
            </div>
          );
        })()}

        {/* Row 2: Tab Switcher (Stretches full width of the card) */}
        <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-950 p-1.5 rounded-2xl overflow-x-auto border border-slate-150 dark:border-slate-805/50 w-full no-scrollbar">
          {/* 1. الهوية والألوان */}
          <button
            onClick={() => setActiveTab("branding")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "branding"
                ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
            }`}
          >
            <Palette className="w-4 h-4" />
            <span>{adminTranslations[lang].tabBranding}</span>
          </button>

          {/* 2. التحليلات */}
          {tenant.subscriptionPlan !== "lite" && (
            <button
              onClick={() => setActiveTab("analytics")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "analytics"
                  ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                  : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>{adminTranslations[lang].tabAnalytics}</span>
            </button>
          )}

          {/* 3. المحاسبة */}
          {tenant.subscriptionPlan !== "lite" && (
            <button
              onClick={() => setActiveTab("accounting")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "accounting"
                  ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                  : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>{adminTranslations[lang].tabAccounting}</span>
            </button>
          )}

          {/* 4. الأصناف والمنيو */}
          <button
            onClick={() => setActiveTab("menu")}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "menu"
                ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
            }`}
          >
            <Utensils className="w-4 h-4" />
            <span>{adminTranslations[lang].tabMenu}</span>
          </button>

          {/* 5. الطاولات */}
          {tenant.subscriptionPlan !== "lite" && (
            <button
              onClick={() => setActiveTab("tables")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "tables"
                  ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                  : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>{adminTranslations[lang].tabTables}</span>
            </button>
          )}

          {/* 6. الموظفون والصلاحيات */}
          {tenant.subscriptionPlan !== "lite" && (
            <button
              onClick={() => setActiveTab("users")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "users"
                  ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                  : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
              }`}
            >
              <Users className="w-4 h-4" />
              <span>{adminTranslations[lang].tabUsers}</span>
            </button>
          )}

          {/* 7. الطابعات */}
          {tenant.subscriptionPlan !== "lite" && (
            <button
              onClick={() => setActiveTab("printers")}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "printers"
                  ? `${theme.primaryBg} text-white shadow-sm scale-[1.02]`
                  : "text-slate-650 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-900"
              }`}
            >
              <PrinterIcon className="w-4 h-4" />
              <span>{adminTranslations[lang].tabPrinters}</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: MENU & ITEMS MANAGEMENT */}
      {activeTab === "menu" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Utensils className="w-5 h-5 text-emerald-600" />
                <span>
                  {lang === 'ar' ? 'أصناف قائمة الطعام' : lang === 'tr' ? 'Yemek Menüsü Öğeleri' : 'Menu Items'} ({items.length})
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ar' ? 'يمكنك إضافة أطباق جديدة، تغيير الأسعار فوراً، أو تعطيل توفر الصنف في الكاشير والمنيو الرقمي' : lang === 'tr' ? 'Yeni yemekler ekleyebilir, fiyatları hemen değiştirebilir veya kasiyer ile dijital menüde ürünün kullanılabilirliğini kapatabilirsiniz.' : 'You can add new dishes, change prices instantly, or toggle item availability in POS and digital menu.'}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => openCategoryModal()}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-750 font-bold text-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة قسم جديد' : lang === 'tr' ? 'Yeni Kategori Ekle' : 'Add New Category'}</span>
              </button>
              <button
                onClick={() => openItemModal()}
                className={`px-5 py-2.5 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white font-bold text-xs shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2`}
              >
                <Plus className="w-4 h-4" />
                <span>{lang === 'ar' ? 'إضافة طبق / صنف جديد' : lang === 'tr' ? 'Yeni Yemek/Ürün Ekle' : 'Add New Item'}</span>
              </button>
            </div>
          </div>

          {/* Categories Horizontal Banner */}
          <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
            {categories.map((cat, idx) => (
              <div key={cat.id} className="bg-white dark:bg-slate-900 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center gap-2 shrink-0">
                {cat.icon.startsWith("http") || cat.icon.startsWith("data:image") ? (
                  <img src={cat.icon} alt="" className="w-5 h-5 object-cover rounded-md shrink-0" />
                ) : (
                  <span className="text-lg shrink-0">{cat.icon}</span>
                )}
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {lang === 'en' && cat.nameEn ? cat.nameEn : lang === 'tr' && cat.nameTr ? cat.nameTr : cat.nameAr}
                </span>
                <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full text-slate-500 font-mono">
                  {items.filter(i => i.categoryId === cat.id).length}
                </span>

                {/* Edit & Delete Controls */}
                <div className="flex items-center gap-0.5 border-s border-slate-200 dark:border-slate-800 ps-1.5 ms-1.5">
                  <button 
                    onClick={() => openCategoryModal(cat)}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-blue-600 dark:text-blue-400 cursor-pointer"
                    title={lang === 'ar' ? "تعديل" : lang === 'tr' ? "Düzenle" : "Edit"}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => {
                      const count = items.filter(i => i.categoryId === cat.id).length;
                      if (count > 0) {
                        alert(lang === 'ar' ? "لا يمكن حذف هذا القسم لأنه يحتوي على أصناف. يرجى نقل الأصناف أو حذفها أولاً." : lang === 'tr' ? "Bu kategori ürün içerdiği için silinemez. Lütfen önce ürünleri başka bir yere taşıyın veya silin." : "Cannot delete this category because it contains items. Please move or delete them first.");
                        return;
                      }
                      if (confirm(lang === 'ar' ? "هل أنت متأكد من حذف هذا القسم؟" : lang === 'tr' ? "Bu kategoriyi silmek istediğinizden emin misiniz?" : "Are you sure you want to delete this category?")) {
                        onDeleteCategory && onDeleteCategory(cat.id);
                      }
                    }}
                    className="p-1 rounded hover:bg-slate-105 dark:hover:bg-slate-800 text-rose-600 dark:text-rose-400 cursor-pointer"
                    title={lang === 'ar' ? "حذف" : lang === 'tr' ? "Sil" : "Delete"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Reordering Controls */}
                <div className="flex items-center gap-0.5 mr-1 border-r border-slate-200 dark:border-slate-800 pr-1.5">
                  <button 
                    disabled={idx === 0}
                    onClick={() => handleMoveCategory(idx, -1)}
                    className="p-0.5 rounded hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-20 cursor-pointer"
                    title={lang === 'ar' ? "تحريك لليمين" : lang === 'tr' ? "Sağa Taşı" : "Move Left"}
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    disabled={idx === categories.length - 1}
                    onClick={() => handleMoveCategory(idx, 1)}
                    className="p-0.5 rounded hover:bg-slate-150 dark:hover:bg-slate-800 text-slate-500 disabled:opacity-20 cursor-pointer"
                    title={lang === 'ar' ? "تحريك لليسار" : lang === 'tr' ? "Sola Taşı" : "Move Right"}
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Items Table List */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 text-xs font-bold border-b border-slate-200 dark:border-slate-800">
                    <th className="p-4 text-right">{lang === 'ar' ? 'الصنف والوصف' : lang === 'tr' ? 'Ürün & Açıklama' : 'Item & Description'}</th>
                    <th className="p-4 text-right">{lang === 'ar' ? 'القسم' : lang === 'tr' ? 'Kategori' : 'Category'}</th>
                    <th className="p-4 text-right">{lang === 'ar' ? 'السعر والتكلفة' : lang === 'tr' ? 'Fiyat & Maliyet' : 'Price & Cost'}</th>
                    <th className="p-4 text-right">{lang === 'ar' ? 'مدة التحضير' : lang === 'tr' ? 'Hazırlama Süresi' : 'Prep Time'}</th>
                    <th className="p-4 text-right">{lang === 'ar' ? 'الحالة والتوفر' : lang === 'tr' ? 'Durum & Stok' : 'Status & Availability'}</th>
                    <th className="p-4 text-center">{lang === 'ar' ? 'إجراءات' : lang === 'tr' ? 'İşlemler' : 'Actions'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {items.map((item) => {
                    const cat = categories.find(c => c.id === item.categoryId);
                    const margin = item.price > 0 ? Math.round(((item.price - item.costPrice) / item.price) * 100) : 0;
                    const itemName = lang === 'en' && item.nameEn ? item.nameEn : lang === 'tr' && item.nameTr ? item.nameTr : item.nameAr;
                    const itemDesc = lang === 'en' && item.descriptionEn ? item.descriptionEn : lang === 'tr' && item.descriptionTr ? item.descriptionTr : item.descriptionAr;
                    const catName = cat ? (lang === 'en' && cat.nameEn ? cat.nameEn : lang === 'tr' && cat.nameTr ? cat.nameTr : cat.nameAr) : '';
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img src={item.image} alt={itemName} className="w-12 h-12 rounded-xl object-cover shrink-0 border border-slate-200" />
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-slate-900 dark:text-white">{itemName}</span>
                                {item.isBestSeller && (
                                  <span className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 text-[10px] font-bold px-1.5 py-0.2 rounded">
                                    {lang === 'ar' ? '★ مميز' : lang === 'tr' ? '★ Popüler' : '★ Featured'}
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500 line-clamp-1 max-w-xs mt-0.5">{itemDesc}</p>
                            </div>
                          </div>
                        </td>

                        <td className="p-4">
                          <span className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-2.5 py-1 rounded-lg flex items-center gap-1.5 inline-flex">
                            {cat ? (
                              <>
                                {cat.icon.startsWith("http") || cat.icon.startsWith("data:image") ? (
                                  <img src={cat.icon} alt="" className="w-4 h-4 object-cover rounded-md shrink-0" />
                                ) : (
                                  <span>{cat.icon}</span>
                                )}
                                <span>{catName}</span>
                              </>
                            ) : (
                              lang === 'ar' ? 'عام' : lang === 'tr' ? 'Genel' : 'General'
                            )}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="font-bold text-slate-900 dark:text-white font-sans">
                            {item.price} <span className="text-xs font-normal text-slate-500">{tenant.currency}</span>
                          </div>
                          <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-sans">
                            {lang === 'ar' ? 'هامش الربح:' : lang === 'tr' ? 'Kâr Marjı:' : 'Profit Margin:'} {margin}%
                          </div>
                        </td>

                        <td className="p-4 text-xs font-sans">
                          {item.preparationTimeMin === 0 ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-500/20">
                              <span>⚡</span>
                              <span>{lang === 'ar' ? 'جاهز للبيع' : lang === 'tr' ? 'Satışa Hazır' : 'Ready'}</span>
                            </span>
                          ) : (
                            <span className="text-slate-600 dark:text-slate-400">
                              {item.preparationTimeMin !== undefined && item.preparationTimeMin !== null ? item.preparationTimeMin : 15} {lang === 'ar' ? 'دقيقة' : lang === 'tr' ? 'dakika' : 'mins'}
                            </span>
                          )}
                        </td>

                        <td className="p-4">
                          <button
                            onClick={() => onUpdateItem(item.id, { isAvailable: !item.isAvailable })}
                            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                              item.isAvailable
                                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-500/20"
                                : "bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border border-rose-500/20"
                            }`}
                          >
                            {item.isAvailable ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                            <span>
                              {item.isAvailable 
                                ? (lang === 'ar' ? "متوفر اليوم" : lang === 'tr' ? "Bugün Mevcut" : "Available Today") 
                                : (lang === 'ar' ? "نفد (غير متاح)" : lang === 'tr' ? "Tükendi (Mevcut Değil)" : "Out of Stock")}
                            </span>
                          </button>
                        </td>

                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => openItemModal(item)}
                              className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 transition-colors cursor-pointer"
                              title={lang === 'ar' ? "تعديل الطبق" : lang === 'tr' ? "Yemeği Düzenle" : "Edit Item"}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                const question = lang === 'ar' 
                                  ? `هل أنت متأكد من حذف طبق "${item.nameAr}"؟` 
                                  : lang === 'tr' 
                                  ? `"${item.nameTr || item.nameAr}" yemeğini silmek istediğinizden emin misiniz?` 
                                  : `Are you sure you want to delete item "${item.nameEn || item.nameAr}"?`;
                                if (confirm(question)) {
                                  onDeleteItem(item.id);
                                }
                              }}
                              className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 transition-colors cursor-pointer"
                              title={lang === 'ar' ? "حذف الطبق" : lang === 'tr' ? "Yemeği Sil" : "Delete Item"}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BRANDING & SETTINGS */}
      {activeTab === "branding" && (
        <form onSubmit={handleSaveBranding} className="space-y-6">
          
          {/* Header Action Banner */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in duration-200">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Palette className="w-5 h-5 text-emerald-600" />
                <span>{lang === 'ar' ? 'إعدادات الهوية البصرية والمطعم' : lang === 'tr' ? 'Restoran Kimliği ve Ayarları' : 'Restaurant Branding & Settings'}</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ar' ? 'التغييرات ستنعكس فوراً على لوحة الكاشير، قائمة الطعام الرقمية، والإيصالات الضريبية' : lang === 'tr' ? 'Değişiklikler kasiyer paneline, dijital menüye ve vergi faturalarına anında yansıyacaktır' : 'Changes will reflect instantly on POS cashier screen, digital menu, and tax receipts'}
              </p>
            </div>
            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {saveSuccess && (
                <span className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 animate-bounce shadow-2xs">
                  <Check className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تم الحفظ بنجاح!' : lang === 'tr' ? 'Kaydedildi!' : 'Saved successfully!'}</span>
                </span>
              )}
              <button
                type="submit"
                className={`px-6 py-2.5 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white font-bold text-xs shadow-md transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center gap-2`}
              >
                <span>💾</span>
                <span>{lang === 'ar' ? 'حفظ التعديلات' : lang === 'tr' ? 'Değişiklikleri Kaydet' : 'Save Changes'}</span>
              </button>
            </div>
          </div>

          {/* Restaurant Status Switcher */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 animate-in fade-in duration-200">
            <div className="space-y-0.5 text-center sm:text-right">
              <label className="block text-sm font-black text-slate-900 dark:text-white flex items-center justify-center sm:justify-start gap-2">
                <span>🔔 {lang === 'ar' ? 'حالة استقبال الطلبات' : lang === 'tr' ? 'Restoran Durumu' : 'Restaurant Order Status'}</span>
              </label>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'تحكم في إمكانية استقبال الطلبات عبر المنيو الرقمي (مفتوح / مغلق).' : 'Dijital menü üzerinden sipariş alımını kontrol edin (Açık / Kapalı).'}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className={`text-xs font-black ${isOpen ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                {isOpen 
                  ? (lang === 'ar' ? '🟢 مفتوح الآن ويستقبل طلبات' : lang === 'tr' ? '🟢 Açık - Sipariş Alıyor' : '🟢 Open - Taking Orders')
                  : (lang === 'ar' ? '🔴 مغلق ولا يستقبل طلبات' : lang === 'tr' ? '🔴 Kapalı - Sipariş Almıyor' : '🔴 Closed - No Orders')
                }
              </span>
              <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-14 h-8 rounded-full p-1 transition-colors duration-300 focus:outline-none relative shadow-inner cursor-pointer bg-slate-200 dark:bg-slate-700"
                style={{ backgroundColor: isOpen ? '#10b981' : undefined }}
              >
                <div
                  className={`w-6 h-6 rounded-full bg-white shadow-md transition-all duration-300 absolute top-1 ${
                    isOpen ? 'left-7' : 'left-1'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* TWO-COLUMN GRID LAYOUT */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-in fade-in duration-200">
            
            {/* COLUMN 1: Basic Information & Socials (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1 */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                  <span>{lang === 'ar' ? 'معلومات المطعم والاتصال' : 'Restaurant & Contact Details'}</span>
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'اسم المطعم بالعربية' : 'Arabic Restaurant Name'} *</label>
                    <input
                      type="text"
                      required
                      value={nameAr}
                      onChange={(e) => setNameAr(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'شعار المطعم / نوع المطبخ (Slogan)' : 'Slogan / Kitchen Type'}</label>
                    <input
                      type="text"
                      value={slogan}
                      onChange={(e) => setSlogan(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'رقم الهاتف (الواتساب المستلم للطلبات)' : 'WhatsApp Number'}</label>
                    <div className="flex gap-2 w-full" dir="ltr">
                      {(() => {
                        const selectedCountry = countriesList.find(c => c.code === adminPhoneCountryCode) || countriesList[0];
                        return (
                          <div className="relative flex-initial shrink-0" dir="rtl">
                            <button
                              type="button"
                              onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                              className="w-[95px] h-9 px-2.5 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-xs flex items-center justify-between gap-1 cursor-pointer shadow-3xs hover:bg-slate-50 dark:hover:bg-slate-750"
                            >
                              <span className="text-[8px] text-slate-405 shrink-0">▼</span>
                              <div className="flex items-center gap-1.5">
                                <span className="font-sans text-[11px] font-black text-slate-750 dark:text-white">+{selectedCountry.code}</span>
                                <img
                                  src={`https://flagcdn.com/w40/${selectedCountry.iso}.png`}
                                  alt={selectedCountry.name}
                                  className="w-5 h-3.5 rounded-xs object-cover border border-slate-200/50 shrink-0"
                                />
                              </div>
                            </button>

                            {showCountryDropdown && (
                              <>
                                <div 
                                  className="fixed inset-0 z-40" 
                                  onClick={() => setShowCountryDropdown(false)}
                                />
                                <div className="absolute right-0 mt-1.5 w-[210px] max-h-56 overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl z-50 p-1 animate-in fade-in slide-in-from-top-2 duration-150">
                                  {countriesList.map((c) => (
                                    <button
                                      key={c.code}
                                      type="button"
                                      onClick={() => {
                                        setAdminPhoneCountryCode(c.code);
                                        setShowCountryDropdown(false);
                                      }}
                                      className="w-full px-3 py-2 rounded-xl text-right text-xs font-bold flex items-center gap-2.5 transition-colors cursor-pointer text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                                    >
                                      <img
                                        src={`https://flagcdn.com/w40/${c.iso}.png`}
                                        alt={c.name}
                                        className="w-5 h-3.5 rounded-xs object-cover border border-slate-200/50"
                                      />
                                      <span>{c.name} (+{c.code})</span>
                                    </button>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })()}
                      <input
                        type="text"
                        required
                        placeholder="5xxxxxxxx"
                        value={adminPhoneLocalNumber}
                        onChange={(e) => setAdminPhoneLocalNumber(e.target.value.replace(/[^0-9]/g, ""))}
                        className="flex-1 h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'العنوان وموقع الفرع' : 'Branch Address & Location'}</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
              
              {/* Card 2 */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>{lang === 'ar' ? 'الإعدادات الضريبية والواي فاي' : 'Taxation & WiFi Configuration'}</span>
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'نسبة الضريبة المضافة (VAT %)' : 'VAT Rate %'}</label>
                    <input
                      type="number"
                      value={taxRate}
                      onChange={(e) => setTaxRate(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'البلد والعملة الرسمية' : 'Country & Currency'}</label>
                    <select
                      value={
                        ["ر.س", "د.إ", "د.ك", "ر.ق", "د.ب", "ر.ع", "ج.م", "د.أ", "د.ع", "ر.ي", "ل.س", "ل.ل", "₪", "ج.س", "د.ل", "د.ت", "د.ج", "د.م", "أ.م", "ش.ص", "ف.ج", "ف.ق", "$"].includes(currency)
                          ? currency
                          : "custom"
                      }
                      onChange={(e) => {
                        const val = e.target.value;
                        setCurrency(val !== "custom" ? val : "");
                      }}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    >
                      <option value="ر.س">🇸🇦 {lang === 'ar' ? 'السعودية (ر.س)' : 'Saudi Arabia (SAR)'}</option>
                      <option value="د.إ">🇦🇪 {lang === 'ar' ? 'الإمارات (د.إ)' : 'UAE (AED)'}</option>
                      <option value="د.ك">🇰🇼 {lang === 'ar' ? 'الكويت (د.ك)' : 'Kuwait (KWD)'}</option>
                      <option value="ر.ق">🇶🇦 {lang === 'ar' ? 'قطر (ر.ق)' : 'Qatar (QAR)'}</option>
                      <option value="د.ب">🇧🇭 {lang === 'ar' ? 'البحرين (د.ب)' : 'Bahrain (BHD)'}</option>
                      <option value="ر.ع">🇴🇲 {lang === 'ar' ? 'عمان (ر.ع)' : 'Oman (OMR)'}</option>
                      <option value="ج.م">🇪🇬 {lang === 'ar' ? 'مصر (ج.م)' : 'Egypt (EGP)'}</option>
                      <option value="د.أ">🇯🇴 {lang === 'ar' ? 'الأردن (د.أ)' : 'Jordan (JOD)'}</option>
                      <option value="د.ع">🇮🇶 {lang === 'ar' ? 'العراق (د.ع)' : 'Iraq (IQD)'}</option>
                      <option value="ر.ي">🇾🇪 {lang === 'ar' ? 'اليمن (ر.ي)' : 'Yemen (YER)'}</option>
                      <option value="ل.س">🇸🇾 {lang === 'ar' ? 'سوريا (ل.س)' : 'Syria (SYP)'}</option>
                      <option value="ل.ل">🇱🇧 {lang === 'ar' ? 'لبنان (ل.ل)' : 'Lebanon (LBP)'}</option>
                      <option value="₪">🇵🇸 {lang === 'ar' ? 'فلسطين (₪)' : 'Palestine (ILS)'}</option>
                      <option value="ج.س">🇸🇩 {lang === 'ar' ? 'السودان (ج.س)' : 'Sudan (SDG)'}</option>
                      <option value="د.ل">🇱🇾 {lang === 'ar' ? 'ليبيا (د.ل)' : 'Libya (LYD)'}</option>
                      <option value="د.ت">🇹🇳 {lang === 'ar' ? 'تونس (د.ت)' : 'Tunisia (TND)'}</option>
                      <option value="د.ج">🇩🇿 {lang === 'ar' ? 'الجزائر (د.ج)' : 'Algeria (DZD)'}</option>
                      <option value="د.م">🇲🇦 {lang === 'ar' ? 'المغرب (د.م)' : 'Morocco (MAD)'}</option>
                      <option value="أ.م">🇲🇷 {lang === 'ar' ? 'موريتانيا (أ.م)' : 'Mauritania (MRU)'}</option>
                      <option value="ش.ص">🇸🇴 {lang === 'ar' ? 'الصومال (ش.ص)' : 'Somalia (SOS)'}</option>
                      <option value="ف.ج">🇩🇯 {lang === 'ar' ? 'جيبوتي (ف.ج)' : 'Djibouti (DJF)'}</option>
                      <option value="ف.ق">🇰🇲 {lang === 'ar' ? 'جزر القمر (ف.ق)' : 'Comoros (KMF)'}</option>
                      <option value="$">🇺🇸 {lang === 'ar' ? 'دولار أمريكي ($)' : 'US Dollar ($)'}</option>
                      <option value="custom">⚙️ {lang === 'ar' ? 'رمز عملة مخصص...' : 'Custom Symbol...'}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'اسم شبكة الواي فاي (WiFi SSID)' : 'WiFi SSID'}</label>
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'اتركه فارغاً إذا لم يتوفر' : 'Leave empty if none'}
                      value={wifiName}
                      onChange={(e) => setWifiName(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1">{lang === 'ar' ? 'كلمة مرور واي فاي المطعم' : 'WiFi Password'}</label>
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'اتركه فارغاً إذا لم يتوفر' : 'Leave empty if none'}
                      value={wifiPass}
                      onChange={(e) => setWifiPass(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
              
              {/* Card 3 */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span>{lang === 'ar' ? 'روابط شبكات التواصل الاجتماعي' : 'Social Media Integration'}</span>
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1 flex items-center gap-1.5">
                      <Facebook className="w-3.5 h-3.5 text-blue-600" />
                      <span>فيسبوك (Facebook)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="facebook.com/username"
                      value={facebookUrl}
                      onChange={(e) => setFacebookUrl(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-indigo-550 focus:outline-none"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1 flex items-center gap-1.5">
                      <Instagram className="w-3.5 h-3.5 text-pink-600" />
                      <span>انستغرام (Instagram)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="instagram.com/username"
                      value={instagramUrl}
                      onChange={(e) => setInstagramUrl(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-indigo-550 focus:outline-none"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-slate-950 dark:text-white fill-current" viewBox="0 0 24 24">
                        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm5.75 8.16a3.52 3.52 0 0 1-2.07-.67v4.61a4.35 4.35 0 1 1-4.35-4.35 4.31 4.31 0 0 1 1 .12v2.24a2.15 2.15 0 0 0-1-.24 2.11 2.11 0 1 0 2.11 2.11V7.75h2.24a3.53 3.53 0 0 1 2.07 2.07v.34z"/>
                      </svg>
                      <span>تيك توك (TikTok)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="tiktok.com/@username"
                      value={tiktokUrl}
                      onChange={(e) => setTiktokUrl(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-indigo-550 focus:outline-none"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-405 mb-1 flex items-center gap-1.5">
                      <span className="w-3.5 h-3.5 flex items-center justify-center text-xs">📍</span>
                      <span>موقع قوقل ماب (Location)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://maps.google.com/..."
                      value={locationUrl}
                      onChange={(e) => setLocationUrl(e.target.value)}
                      className="w-full h-9 px-3 rounded-xl border border-slate-350 dark:border-slate-750 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-mono focus:ring-2 focus:ring-indigo-550 focus:outline-none"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            </div>
            
            {/* COLUMN 2: Branding Customizations & Previews (5 cols) */}
            <div className="lg:col-span-5 space-y-4 max-w-[380px] w-full">
              
              {/* Card 4: Brand Theme Color Selection */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                  <span>{lang === 'ar' ? 'اللون الأساسي للواجهات (Theme Color)' : 'Brand Color Theme'}</span>
                </h3>
                
                <div className="grid grid-cols-2 gap-2">
                  {colors.map((col) => {
                    const colorName = lang === 'ar' ? col.name :
                      lang === 'tr' ? (
                        col.id === 'emerald' ? 'Zümrüt Yeşili' :
                        col.id === 'amber' ? 'Altın Sarısı' :
                        col.id === 'rose' ? 'Gül Pembesi' :
                        col.id === 'indigo' ? 'Çivit Mavisi' :
                        col.id === 'violet' ? 'Menekşe Moru' :
                        col.id === 'slate' ? 'Kömür Grisi' :
                        col.id === 'cyan' ? 'Açık Mavi' : 'Turuncu'
                      ) : (
                        col.id === 'emerald' ? 'Emerald Green' :
                        col.id === 'amber' ? 'Amber Gold' :
                        col.id === 'rose' ? 'Rose Pink' :
                        col.id === 'indigo' ? 'Indigo Blue' :
                        col.id === 'violet' ? 'Violet Purple' :
                        col.id === 'slate' ? 'Charcoal Gray' :
                        col.id === 'cyan' ? 'Cyan Blue' : 'Orange'
                      );
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => setThemeColor(col.id)}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all cursor-pointer text-xs w-full ${
                          themeColor === col.id 
                            ? "border-slate-900 dark:border-white ring-2 ring-emerald-500/30 bg-slate-50 dark:bg-slate-800 font-bold" 
                            : "border-slate-150 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <span className={`w-4 h-4 rounded-full ${col.bg} shadow-xs flex items-center justify-center text-white shrink-0`}>
                          {themeColor === col.id && <Check className="w-2.5 h-2.5 stroke-[3.5]" />}
                        </span>
                        <span className="truncate">{colorName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Card 5: Restaurant Logo Customization */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 flex items-center gap-2 uppercase tracking-wider">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    <span>{lang === 'ar' ? 'شعار المطعم (Logo)' : 'Restaurant Logo'}</span>
                  </h3>
                  
                  {/* Miniature live preview */}
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-200/60 dark:border-slate-700">
                    <span className="text-[9px] text-slate-500 font-bold">{lang === 'ar' ? 'معاينة:' : 'Preview:'}</span>
                    <div className="w-8 h-8 rounded-lg bg-white border border-slate-350 dark:border-slate-650 flex items-center justify-center text-lg overflow-hidden shadow-2xs">
                      <RestaurantLogo logo={logo} />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-450 mb-1">{lang === 'ar' ? 'كتابة رمز/حروف شعار مخصص (مثال: ✨ أو KF)' : 'Symbol / Initials'}</label>
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? "اكتب رمزاً أو حروفاً هنا..." : "Symbol or initials..."}
                      value={logo?.startsWith("data:") || logo?.startsWith("http") ? "" : logo}
                      onChange={(e) => setLogo(e.target.value)}
                      className="w-full  px-2 py-1 rounded-md text-[11px] border border-slate-350 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-xs font-bold focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-450 mb-1">{lang === 'ar' ? 'أو ارفع صورة الشعار الخاص بمطعمك' : 'Or Upload Logo Image'}</label>
                    <label className={`w-full cursor-pointer font-bold text-xs py-2 px-3 rounded-xl flex items-center justify-center gap-2 shadow-2xs transition-all ${
                      uploadingLogo 
                        ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-800 dark:text-amber-300' 
                        : logoSuccess 
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20' 
                        : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-white'
                    }`}>
                      {uploadingLogo ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin shrink-0 text-amber-600" />
                          <span>{lang === 'ar' ? '⏳ جاري رفع ومعالجة الشعار...' : '⏳ Uploading logo...'}</span>
                        </>
                      ) : logoSuccess ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                          <span>{lang === 'ar' ? '✅ تم رفع الشعار بنجاح!' : '✅ Logo Uploaded!'}</span>
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 shrink-0" />
                          <span>{lang === 'ar' ? '📂 اختيار ملف الشعار' : '📂 Choose Logo Image'}</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        disabled={uploadingLogo}
                        className="hidden"
                      />
                    </label>
                    {(logo?.startsWith("data:") || logo?.startsWith("http")) && !logoSuccess && !uploadingLogo && (
                      <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? 'تم تعيين صورة الشعار بنجاح' : 'Logo image set'}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-450 mb-1">{lang === 'ar' ? 'أو اختر سريعاً من الرموز الجاهزة:' : 'Or Quick Emojis Selector:'}</label>
                    <div className="flex flex-wrap gap-1.5 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200/80 dark:border-slate-800 max-h-32 overflow-y-auto no-scrollbar w-full ">
                      {emojis.map((em) => (
                        <button
                          key={em}
                          type="button"
                          onClick={() => setLogo(em)}
                          className={`w-8 h-8 rounded-lg text-lg flex items-center justify-center transition-all shrink-0 cursor-pointer ${
                            logo === em ? "bg-emerald-500 text-white shadow-xs ring-2 ring-emerald-600 scale-105" : "bg-white dark:bg-slate-850 text-slate-700 dark:text-white hover:bg-slate-100 shadow-3xs border"
                          }`}
                        >
                          <RestaurantLogo logo={em} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 6: Digital Menu Cover Photo (Banner) */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-2 uppercase tracking-wider">
                  <span className="w-2.5 h-2.5 rounded-full bg-violet-500" />
                  <span>{lang === 'ar' ? 'صورة غلاف المنيو' : 'Menu Cover Banner'}</span>
                </h3>

                <div className="space-y-3">
                  {/* Live Cover Preview */}
                  <div className="rounded-xl border border-slate-200 dark:border-slate-755 overflow-hidden h-20 relative bg-slate-50 dark:bg-slate-850 shadow-inner">
                    {bannerImage ? (
                      <img src={bannerImage} alt="Cover Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-400 font-bold">
                        {lang === 'ar' ? 'لا توجد صورة غلاف حالياً' : 'No Cover Selected'}
                      </div>
                    )}
                  </div>

                  <label className={`w-full cursor-pointer font-bold text-xs py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 shadow-2xs transition-all ${
                    uploadingBanner 
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-500 text-amber-800 dark:text-amber-300' 
                      : bannerSuccess 
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-500 text-emerald-800 dark:text-emerald-300 ring-2 ring-emerald-500/20' 
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 text-slate-850 dark:text-white'
                  }`}>
                    {uploadingBanner ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0 text-amber-600" />
                        <span>{lang === 'ar' ? '⏳ جاري رفع ومعالجة الغلاف...' : '⏳ Uploading cover...'}</span>
                      </>
                    ) : bannerSuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400 animate-bounce" />
                        <span>{lang === 'ar' ? '✅ تم رفع صورة الغلاف بنجاح!' : '✅ Cover Uploaded!'}</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>{lang === 'ar' ? '📂 رفع صورة غلاف مخصصة' : '📂 Upload Custom Cover'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleBannerImageUpload}
                      disabled={uploadingBanner}
                      className="hidden"
                    />
                  </label>
                  {bannerImage && !bannerSuccess && !uploadingBanner && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'صورة الغلاف محددة بنجاح' : 'Cover image active'}</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">{lang === 'ar' ? 'أو اختر غلافاً جاهزاً عالي الجودة بنقرة واحدة:' : 'Or Select Premium Cover:'}</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[
                        {
                          name: lang === 'ar' ? '🍔' : '🍔',
                          url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=600'
                        },
                        {
                          name: lang === 'ar' ? '🍕' : '🍕',
                          url: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=600'
                        },
                        {
                          name: lang === 'ar' ? '☕' : '☕',
                          url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=600'
                        },
                        {
                          name: lang === 'ar' ? '🥩' : '🥩',
                          url: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=600'
                        },
                        {
                          name: lang === 'ar' ? '🥗' : '🥗',
                          url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=600'
                        }
                      ].map((option) => (
                        <button
                          key={option.url}
                          type="button"
                          onClick={() => setBannerImage(option.url)}
                          className={`rounded-lg border overflow-hidden p-1 flex flex-col items-center justify-center transition-all cursor-pointer ${
                            bannerImage === option.url ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500/20 scale-105' : 'border-slate-200 bg-white hover:opacity-90 shadow-3xs'
                          }`}
                        >
                          <img src={option.url} alt={option.name} className="w-full h-8 rounded object-cover" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </form>
      )}

      {/* TAB 3: TABLES MANAGEMENT */}
      {activeTab === "tables" && (
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <LayoutGrid className="w-5 h-5 text-emerald-600" />
                <span>
                  {lang === 'ar' ? 'طاولات المطعم والجلسات' : lang === 'tr' ? 'Restoran Masaları ve Oturumlar' : 'Restaurant Tables & Seating'} ({tables.length})
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ar' ? 'إدارة حالة الطاولات ومراقبة الإشغال الفوري في الطلبات الداخلية' : lang === 'tr' ? 'Masa durumunu yönetin ve iç siparişlerde anlık doluluk oranını izleyin' : 'Manage table status and monitor real-time occupancy for dine-in orders'}
              </p>
            </div>
            <button
              onClick={() => {
                let maxNum = 0;
                tables.forEach(t => {
                  if (t.tableNumber > maxNum) maxNum = t.tableNumber;
                });
                const nextNum = maxNum + 1;
                onAddTable && onAddTable(nextNum, 4);
              }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl ${theme.primaryBg} text-white font-bold text-xs shadow-md hover:opacity-90 transition-all cursor-pointer`}
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة طاولة جديدة' : lang === 'tr' ? 'Yeni Masa Ekle' : 'Add New Table'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {tables.map((t) => {
              const statusColor = 
                t.status === "available" ? "bg-emerald-500 border-emerald-500" :
                t.status === "occupied" ? "bg-rose-500 border-rose-500" :
                t.status === "reserved" ? "bg-amber-500 border-amber-500" : "bg-purple-500 border-purple-500";

              return (
                <div key={t.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                        {lang === 'ar' ? `طاولة رقم ${t.tableNumber}` : lang === 'tr' ? `Masa No ${t.tableNumber}` : `Table No. ${t.tableNumber}`}
                      </h3>
                      <p className="text-xs text-slate-500 font-sans">
                        {lang === 'ar' ? `السعة: ${t.capacity} أشخاص` : lang === 'tr' ? `Kapasite: ${t.capacity} Kişi` : `Capacity: ${t.capacity} People`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${statusColor} shadow-sm animate-pulse`} />
                      <button 
                        onClick={() => {
                          if (confirm(lang === 'ar' ? "هل أنت متأكد من حذف هذه الطاولة؟" : lang === 'tr' ? "Bu masayı silmek istediğinizden emin misiniz?" : "Are you sure you want to delete this table?")) {
                            onDeleteTable && onDeleteTable(t.id);
                          }
                        }}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-rose-600 dark:text-rose-400 cursor-pointer"
                        title={lang === 'ar' ? "حذف الطاولة" : lang === 'tr' ? "Masayı Sil" : "Delete Table"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <label className="block text-[10px] text-slate-400 font-bold mb-1">{lang === 'ar' ? 'تغيير الحالة الفورية:' : lang === 'tr' ? 'Anlık Durumu Değiştir:' : 'Change Instant Status:'}</label>
                    <select
                      value={t.status}
                      onChange={(e) => onUpdateTable(t.id, { status: e.target.value as any })}
                      className="w-full px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                    >
                      <option value="available">{lang === 'ar' ? '🟢 متاح (Available)' : lang === 'tr' ? '🟢 Uygun (Available)' : '🟢 Available'}</option>
                      <option value="occupied">{lang === 'ar' ? '🔴 مشغول (Occupied)' : lang === 'tr' ? '🔴 Dolu (Occupied)' : '🔴 Occupied'}</option>
                      <option value="reserved">{lang === 'ar' ? '🟡 محجوز (Reserved)' : lang === 'tr' ? '🟡 Rezerve (Reserved)' : '🟡 Reserved'}</option>
                      <option value="needs_cleaning">{lang === 'ar' ? '🟣 بحاجة للتنظيف (Cleaning)' : lang === 'tr' ? '🟣 Temizlik Gerekiyor (Cleaning)' : '🟣 Needs Cleaning'}</option>
                    </select>

                    <button
                      onClick={() => {
                        setQrTargetTable(t.tableNumber);
                        setShowQRModal(true);
                      }}
                      className="w-full mt-2 py-2 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200/80 flex items-center justify-center gap-1.5 transition-all shadow-2xs cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{lang === 'ar' ? '📲 عرض وطباعة باركود الطاولة' : lang === 'tr' ? '📲 Masa QR Kodu Yazdır' : '📲 View & Print Table QR'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: DAILY SALES ANALYTICS */}
      {activeTab === "analytics" && (() => {
        const validOrders = orders.filter(o => o.orderStatus !== 'cancelled');
        const totalRev = validOrders.reduce((sum, o) => sum + (o.total || 0), 0);
        const validOrdersCount = validOrders.length;
        const avgTicket = validOrdersCount > 0 ? (totalRev / validOrdersCount).toFixed(2) : "0.00";
        const cashRev = validOrders.filter(o => o.paymentMethod === 'cash').reduce((sum, o) => sum + (o.total || 0), 0);
        const cardRev = validOrders.filter(o => o.paymentMethod === 'card').reduce((sum, o) => sum + (o.total || 0), 0);

        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold">إجمالي الإيرادات والمبيعات</span>
                  <DollarSign className="w-5 h-5 text-emerald-500" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white font-sans">
                  {totalRev.toFixed(2)} <span className="text-xs font-normal text-emerald-600">{tenant.currency}</span>
                </h3>
                <p className="text-[11px] text-emerald-600 font-semibold font-sans">تراكمي لجميع فواتير المبيعات</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold">مبيعات الكاش والشبكة</span>
                  <Banknote className="w-5 h-5 text-blue-500" />
                </div>
                <h3 className="text-lg font-black text-slate-900 dark:text-white font-sans">
                  {cashRev.toFixed(0)} <span className="text-xs text-slate-400 font-normal">كاش</span> / {cardRev.toFixed(0)} <span className="text-xs text-slate-400 font-normal">شبكة</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-semibold">توزيع طرق الدفع للفواتير</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold">إجمالي عدد الفواتير</span>
                  <Utensils className="w-5 h-5 text-amber-500" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white font-sans">
                  {validOrdersCount} <span className="text-xs font-normal text-slate-500 font-sans">فاتورة</span>
                </h3>
                <p className="text-[11px] text-slate-400 font-semibold">الصالة + السفري + التوصيل</p>
              </div>

              <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-slate-500">
                  <span className="text-xs font-bold">متوسط قيمة الفاتورة</span>
                  <TrendingUp className="w-5 h-5 text-indigo-500" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white font-sans">
                  {avgTicket} <span className="text-xs font-normal text-indigo-600">{tenant.currency}</span>
                </h3>
                <p className="text-[11px] text-indigo-600 font-semibold">معدل الإنفاق للفاتورة الواحدة</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Bar Chart: Items per category */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'توزيع الأصناف حسب الأقسام' : lang === 'tr' ? 'Kategorilere Göre Ürün Dağılımı' : 'Items Distribution by Category'}
                </h3>
                <div className="h-64 w-full" dir="ltr">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData}>
                      <XAxis dataKey="name" stroke="#888888" fontSize={11} />
                      <YAxis stroke="#888888" fontSize={11} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10b981" radius={[8, 8, 0, 0]} name={lang === 'ar' ? 'عدد الأصناف' : lang === 'tr' ? 'Ürün Sayısı' : 'Number of Items'} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Best Sellers List */}
              <div className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-amber-500" />
                  <span>{lang === 'ar' ? 'الأصناف الأكثر طلباً ومبيعاً (Best Sellers)' : lang === 'tr' ? 'En Çok Satan Ürünler (Best Sellers)' : 'Best Selling Items'}</span>
                </h3>
                <div className="space-y-3">
                  {bestSellers.map((it, idx) => {
                    const itName = lang === 'en' && it.nameEn ? it.nameEn : lang === 'tr' && it.nameTr ? it.nameTr : it.nameAr;
                    return (
                      <div key={it.id} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-xs font-black flex items-center justify-center font-sans">
                            #{idx + 1}
                          </span>
                          <img src={it.image} alt={itName} className="w-10 h-10 rounded-xl object-cover" />
                          <div>
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white">{itName}</h4>
                            <p className="text-[11px] text-slate-500 font-sans">{lang === 'ar' ? 'السعر:' : lang === 'tr' ? 'Fiyat:' : 'Price:'} {it.price} {tenant.currency}</p>
                          </div>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 rounded-lg">
                          {lang === 'ar' ? 'مطلوب بكثرة' : lang === 'tr' ? 'Popüler' : 'Popular'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {activeTab === "users" && (
        <TenantUsersView currentTenant={tenant} lang={lang} />
      )}

      {activeTab === "printers" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PrinterIcon className="w-5 h-5 text-emerald-600" />
                <span>
                  {lang === 'ar' ? 'إدارة الطابعات الحرارية' : lang === 'tr' ? 'Termal Yazıcı Yönetimi' : 'Thermal Printers Management'} ({printers.length})
                </span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {lang === 'ar' ? 'قم بتهيئة طابعات الفواتير أو بونات المطبخ للربط عبر الشبكة (IP) أو الـ USB.' : lang === 'tr' ? 'Ağ (IP) veya USB üzerinden bağlamak için fatura veya mutfak yazıcılarını yapılandırın.' : 'Configure receipt or kitchen printers for connection via Network (IP) or USB.'}
              </p>
            </div>
            <button
              onClick={() => {
                setEditingPrinter({
                  name: "",
                  connectionType: "network",
                  ipAddress: "",
                  port: 9100,
                  paperSize: "80mm",
                  printerRole: "receipt",
                  isActive: true,
                  assignedCategories: []
                });
                setShowPrinterModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors self-start sm:self-center shadow-md shadow-emerald-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{lang === 'ar' ? 'إضافة طابعة جديدة' : lang === 'tr' ? 'Yeni Yazıcı Ekle' : 'Add New Printer'}</span>
            </button>
          </div>

          {loadingPrinters ? (
            <div className="text-center py-12 text-slate-500">{lang === 'ar' ? 'جاري تحميل الطابعات...' : lang === 'tr' ? 'Yazıcılar yükleniyor...' : 'Loading printers...'}</div>
          ) : printers.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 font-sans">
              <PrinterIcon className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {lang === 'ar' ? 'لا يوجد طابعات مهيأة' : lang === 'tr' ? 'Yapılandırılmış Yazıcı Yok' : 'No Printers Configured'}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {lang === 'ar' ? 'لم تقم بتهيئة أي طابعة حتى الآن. يمكنك إضافة طابعة شبكية (Network IP) للمطبخ لتلقي بونات الطلبات تلقائياً أو طابعة كاشير للفواتير.' : lang === 'tr' ? 'Henüz bir yazıcı yapılandırmadınız. Mutfak için otomatik sipariş fişleri almak üzere bir ağ yazıcısı (Network IP) veya faturalar için bir kasiyer yazıcısı ekleyebilirsiniz.' : 'You have not configured any printer yet. You can add a network printer (Network IP) for the kitchen to receive order tickets automatically or a cashier printer for invoices.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {printers.map((p) => (
                <div key={p.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm space-y-4 relative flex flex-col justify-between">
                  <div className="space-y-3 text-right">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                        {p.name}
                      </h4>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                        p.connectionType === 'network'
                          ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400'
                          : 'bg-amber-50 text-amber-600 dark:bg-amber-950/40'
                      }`}>
                        {p.connectionType === 'network' ? (lang === 'ar' ? 'IP شبكة' : lang === 'tr' ? 'Ağ IP' : 'Network IP') : p.connectionType === 'usb' ? 'USB' : (lang === 'ar' ? 'بلوتوث' : 'Bluetooth')}
                      </span>
                    </div>

                    <div className="text-xs space-y-1.5 text-slate-600 dark:text-slate-400">
                      {p.connectionType === 'network' && (
                        <p className="font-mono">IP: {p.ipAddress}:{p.port || 9100}</p>
                      )}
                      <p>{lang === 'ar' ? 'الدور:' : lang === 'tr' ? 'Rol:' : 'Role:'} <span className="font-bold">{
                        p.printerRole === 'receipt' ? (lang === 'ar' ? 'فاتورة كاشير' : lang === 'tr' ? 'Kasa Faturası' : 'Cashier Receipt') : p.printerRole === 'kitchen' ? (lang === 'ar' ? 'بون مطبخ' : lang === 'tr' ? 'Mutfak Fişi' : 'Kitchen Ticket') : p.printerRole === 'bar' ? (lang === 'ar' ? 'مشروبات وعصائر' : lang === 'tr' ? 'Bar / İçecekler' : 'Bar / Drinks') : (lang === 'ar' ? 'عامة' : lang === 'tr' ? 'Genel' : 'General')
                      }</span></p>
                      <p>{lang === 'ar' ? 'حجم الورق:' : lang === 'tr' ? 'Kağıt Boyutu:' : 'Paper Size:'} <span className="font-mono">{p.paperSize}</span></p>
                      
                      {p.assignedCategories && p.assignedCategories.length > 0 && (
                        <div className="pt-2">
                          <p className="text-[10px] text-slate-400 mb-1 font-bold">{lang === 'ar' ? 'التصنيفات الموجهة:' : lang === 'tr' ? 'Yönlendirilen Kategoriler:' : 'Assigned Categories:'}</p>
                          <div className="flex flex-wrap gap-1">
                            {p.assignedCategories.map(catId => {
                              const cat = categories.find(c => c.id === catId);
                              const catName = cat ? (lang === 'en' && cat.nameEn ? cat.nameEn : lang === 'tr' && cat.nameTr ? cat.nameTr : cat.nameAr) : '';
                              return cat ? (
                                <span key={catId} className="text-[9px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full flex items-center gap-1 inline-flex">
                                  {cat.icon.startsWith("http") || cat.icon.startsWith("data:image") ? (
                                    <img src={cat.icon} alt="" className="w-3.5 h-3.5 object-cover rounded-sm shrink-0" />
                                  ) : (
                                    <span>{cat.icon}</span>
                                  )}
                                  <span>{catName}</span>
                                </span>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 border-t border-slate-100 dark:border-slate-800 pt-4 mt-2">
                    {p.connectionType === 'network' && (
                      <button
                        onClick={() => handleTestPrint(p.id)}
                        className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                      >
                        {lang === 'ar' ? 'تجربة الطباعة 🔄' : lang === 'tr' ? 'Yazdırma Testi 🔄' : 'Print Test 🔄'}
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setEditingPrinter({ ...p });
                        setShowPrinterModal(true);
                      }}
                      className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
                      title={lang === 'ar' ? 'تعديل' : lang === 'tr' ? 'Düzenle' : 'Edit'}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeletePrinter(p.id)}
                      className="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/20 hover:bg-rose-100 text-rose-600 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ADD / EDIT ITEM MODAL */}
      {showItemModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6" dir="rtl">
            
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {editingItem ? "تعديل بيانات الطبق / الصنف" : "إضافة طبق أو صنف جديد للمنيو"}
              </h3>
              <button onClick={() => setShowItemModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveItem} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">اسم الطبق بالعربية *</label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: كباب لحم نعيمي"
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">القسم *</label>
                  <select
                    value={itemCat}
                    onChange={(e) => setItemCat(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.icon.startsWith("http") || c.icon.startsWith("data:image") ? "📁" : c.icon} {c.nameAr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">اسم الطبق بالإنجليزية (English)</label>
                  <input
                    type="text"
                    placeholder="مثال: Grilled Kabab"
                    value={itemNameEn}
                    onChange={(e) => setItemNameEn(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">اسم الطبق بالتركية (Türkçe)</label>
                  <input
                    type="text"
                    placeholder="مثال: Izgara Kebap"
                    value={itemNameTr}
                    onChange={(e) => setItemNameTr(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">سعر البيع للزبون ({tenant.currency}) *</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    placeholder="0"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">تكلفة المواد الخام (Cost Price) *</label>
                  <input
                    type="number"
                    step="0.5"
                    placeholder="لحساب هامش الربح"
                    value={itemCost}
                    onChange={(e) => setItemCost(e.target.value)}
                    className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* AI Description Field */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">وصف الطبق والمكونات</label>
                  <button
                    type="button"
                    onClick={handleGenerateAI}
                    disabled={aiGenerating}
                    className="text-xs text-purple-600 dark:text-purple-400 hover:text-purple-700 font-bold flex items-center gap-1.5 bg-purple-50 dark:bg-purple-950/80 px-2.5 py-1 rounded-lg border border-purple-200 dark:border-purple-800/60 transition-all disabled:opacity-50"
                  >
                    {aiGenerating ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>جاري صياغة الوصف بالذكاء الاصطناعي...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>✨ توليد وصف تسويقي شهي (Gemini AI)</span>
                      </>
                    )}
                  </button>
                </div>
                <textarea
                  rows={3}
                  placeholder="وصف المكونات والنكهة وطريقة التحضير..."
                  value={itemDesc}
                  onChange={(e) => setItemDesc(e.target.value)}
                  className="w-full p-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs text-slate-900 dark:text-white outline-none leading-relaxed focus:ring-2 focus:ring-indigo-500"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2">
                  <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">وصف الطبق بالإنجليزية (English)</label>
                    <textarea
                      rows={2}
                      placeholder="English description..."
                      value={itemDescEn}
                      onChange={(e) => setItemDescEn(e.target.value)}
                      className="w-full p-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs text-slate-900 dark:text-white outline-none leading-relaxed focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">وصف الطبق بالتركية (Türkçe)</label>
                    <textarea
                      rows={2}
                      placeholder="Türkçe açıklama..."
                      value={itemDescTr}
                      onChange={(e) => setItemDescTr(e.target.value)}
                      className="w-full p-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs text-slate-900 dark:text-white outline-none leading-relaxed focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-405 mb-1.5">صورة الطبق (Item Image)</label>
                  <label className={`w-full cursor-pointer font-bold text-xs py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all text-center ${
                    uploadingItemImage 
                      ? 'bg-amber-500 text-white animate-pulse' 
                      : itemImageSuccess 
                      ? 'bg-emerald-600 text-white ring-2 ring-emerald-400' 
                      : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
                  }`}>
                    {uploadingItemImage ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>{lang === 'ar' ? '⏳ جاري رفع ومعالجة صورة الطبق...' : '⏳ Uploading dish image...'}</span>
                      </>
                    ) : itemImageSuccess ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 shrink-0 text-white animate-bounce" />
                        <span>{lang === 'ar' ? '✅ تم رفع صورة الطبق بنجاح!' : '✅ Dish Image Uploaded!'}</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 shrink-0" />
                        <span>{lang === 'ar' ? '📂 رفع صورة الطبق من جهازك' : '📂 Upload Dish Image'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleItemImageUpload}
                      disabled={uploadingItemImage}
                      className="hidden"
                    />
                  </label>
                  {(itemImage?.startsWith("data:") || itemImage?.startsWith("http")) && !itemImageSuccess && !uploadingItemImage && (
                    <div className="mt-1 flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                      <Check className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'تم اختيار صورة الطبق بنجاح' : 'Dish image selected'}</span>
                    </div>
                  )}
                  
                  {/* Curated Dish Image Templates */}
                  <div className="mt-2 space-y-1.5">
                    <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400">
                      {lang === 'ar' ? 'أو اختر صورة طبق جاهزة بنقرة واحدة:' : 'Veya tek tıkla hazır yemek resimlerinden seçin:'}
                    </label>
                    <div className="grid grid-cols-4 gap-1.5 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 max-h-36 overflow-y-auto">
                      {[
                        { name: lang === 'ar' ? '☕ إسبريسو' : 'Espresso', url: 'https://images.unsplash.com/photo-1510972527409-cef7e2b7652b?q=80&w=400' },
                        { name: lang === 'ar' ? '🥛 كابتشينو/لاتيه' : 'Cappuccino', url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=400' },
                        { name: lang === 'ar' ? '🍵 آيس ماتشا' : 'Ice Matcha', url: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?q=80&w=400' },
                        { name: lang === 'ar' ? '🧊 قهوة باردة' : 'Cold Brew', url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=400' },
                        { name: lang === 'ar' ? '🍹 موهيتو منعش' : 'Fresh Mojito', url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=400' },
                        { name: lang === 'ar' ? '🍊 عصير برتقال' : 'Orange Juice', url: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?q=80&w=400' },
                        { name: lang === 'ar' ? '🧋 ميلك شيك' : 'Milkshake', url: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=400' },
                        { name: lang === 'ar' ? '🥤 كولا/غازي' : 'Soda Drink', url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=400' },
                        { name: lang === 'ar' ? '🍔 سماش برجر' : 'Smash Burger', url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400' },
                        { name: lang === 'ar' ? '🍗 دجاج كرسبي' : 'Crispy Chicken', url: 'https://images.unsplash.com/photo-1627662236973-4f8259fa2441?q=80&w=400' },
                        { name: lang === 'ar' ? '🍕 مارغريتا' : 'Margherita', url: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?q=80&w=400' },
                        { name: lang === 'ar' ? '🍕 بيتزا بيبروني' : 'Pepperoni', url: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=400' },
                        { name: lang === 'ar' ? '🌮 تاكو مكسيكي' : 'Mexican Tacos', url: 'https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?q=80&w=400' },
                        { name: lang === 'ar' ? '🌯 شاورما صاج' : 'Shawarma Wrap', url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?q=80&w=400' },
                        { name: lang === 'ar' ? '🍟 بطاطس مقلية' : 'French Fries', url: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?q=80&w=400' },
                        { name: lang === 'ar' ? '🍢 مشاوي مشكلة' : 'Mixed Grills', url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?q=80&w=400' },
                        { name: lang === 'ar' ? '🥩 ستيك بقري' : 'Beef Steak', url: 'https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=400' },
                        { name: lang === 'ar' ? '🍝 باستا ألفريدو' : 'Pasta Alfredo', url: 'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?q=80&w=400' },
                        { name: lang === 'ar' ? '🍣 سوشي مشكل' : 'Sushi Platter', url: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?q=80&w=400' },
                        { name: lang === 'ar' ? '🍚 كبسة سعودية' : 'Saudi Kabsa', url: 'https://images.unsplash.com/photo-1633945274405-b6c8069047b0?q=80&w=400' },
                        { name: lang === 'ar' ? '🍤 جمبري مقلي' : 'Fried Shrimp', url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?q=80&w=400' },
                        { name: lang === 'ar' ? '🥗 سلطة خضراء' : 'Green Salad', url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=400' },
                        { name: lang === 'ar' ? '🥗 سلطة سيزر' : 'Caesar Salad', url: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?q=80&w=400' },
                        { name: lang === 'ar' ? '🧆 كبة مقلية' : 'Kibbeh Cups', url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=400' },
                        { name: lang === 'ar' ? '🍰 سان سيباستيان' : 'San Sebastian', url: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=400' },
                        { name: lang === 'ar' ? '🍫 كيكة شوكولا' : 'Chocolate Cake', url: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=400' },
                        { name: lang === 'ar' ? '🥐 كرواسون زبدة' : 'Croissant', url: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=400' },
                        { name: lang === 'ar' ? '🧇 وافل شوكولا' : 'Chocolate Waffle', url: 'https://images.unsplash.com/photo-1562376502-6f769499c886?q=80&w=400' }
                      ].map((option) => (
                        <button
                          key={option.url}
                          type="button"
                          onClick={() => setItemImage(option.url)}
                          className={`rounded-lg p-1 border overflow-hidden flex flex-col items-center justify-center gap-1 transition-all text-center hover:opacity-95 cursor-pointer h-16 ${
                            itemImage === option.url ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 ring-2 ring-emerald-500/25' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                          }`}
                        >
                          <img src={option.url} alt="" className="w-full h-8 object-cover rounded animate-fade-in" />
                          <span className="text-[8px] font-bold text-slate-700 dark:text-slate-300 truncate w-full">{option.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-start gap-1.5 w-full">
                  <div className="flex items-center justify-between w-full">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400">
                      {lang === 'ar' ? 'مدة التحضير المتوقعة (بالدقائق)' : lang === 'tr' ? 'Tahmini Hazırlık Süresi (Dk)' : 'Estimated Prep Time (Mins)'}
                    </label>
                    <button
                      type="button"
                      onClick={() => setItemPrep("0")}
                      className={`px-3 py-1 rounded-lg text-[11px] font-black transition-all cursor-pointer flex items-center gap-1.5 border ${
                        itemPrep === "0" 
                          ? "bg-emerald-500 text-white border-emerald-600 shadow-xs" 
                          : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                      }`}
                    >
                      <span>⚡</span>
                      <span>{lang === 'ar' ? 'جاهز للبيع (بدون تحضير)' : lang === 'tr' ? '⚡ Satışa Hazır (0 Dk)' : '⚡ Ready for Sale (0 Mins)'}</span>
                    </button>
                  </div>
                  <div className="relative w-full">
                    <input
                      type="number"
                      min="0"
                      value={itemPrep}
                      onChange={(e) => setItemPrep(e.target.value)}
                      placeholder="0"
                      className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    {itemPrep === "0" && (
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-black text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2 py-0.5 rounded-md border border-emerald-500/20">
                        ⚡ {lang === 'ar' ? 'منتج جاهز فوراً' : lang === 'tr' ? 'Hazır Ürün' : 'Instant Item'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={itemAvailable}
                    onChange={(e) => setItemAvailable(e.target.checked)}
                    className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>صنف متوفر اليوم للطلب</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <input
                    type="checkbox"
                    checked={itemBestSeller}
                    onChange={(e) => setItemBestSeller(e.target.checked)}
                    className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500"
                  />
                  <span className="text-amber-600 dark:text-amber-400 font-bold">★ تصنيف (الأكثر مبيعاً)</span>
                </label>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowItemModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={`px-8 py-2.5 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white font-bold text-xs shadow-lg transition-all`}
                >
                  {editingItem ? "حفظ التعديلات" : "إضافة الطبق الآن"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Cropper Modal */}
      <ImageCropModal
        isOpen={cropModalOpen}
        imageSrc={cropImageSrc}
        aspectRatio={
          cropTarget === "banner" ? 2.5 : cropTarget === "item" ? 1.33 : 1
        }
        cropShape={cropTarget === "logo" ? "round" : "rect"}
        title={
          cropTarget === "logo"
            ? (lang === 'ar' ? "قص وتحديد حجم شعار المطعم 🎨" : lang === 'tr' ? "Restoran Logosunu Kırp 🎨" : "Crop Restaurant Logo 🎨")
            : cropTarget === "banner"
            ? (lang === 'ar' ? "قص وتحديد حجم غلاف المنيو 🖼️" : lang === 'tr' ? "Menü Kapak Resmini Kırp 🖼️" : "Crop Menu Cover Banner 🖼️")
            : cropTarget === "item"
            ? (lang === 'ar' ? "قص وتعديل صورة الطبق / المنتج 🍔" : lang === 'tr' ? "Yemek Resmini Kırp 🍔" : "Crop Dish Item Image 🍔")
            : (lang === 'ar' ? "قص وتحديد صورة القسم 🍽️" : lang === 'tr' ? "Kategori Resmini Kırp 🍽️" : "Crop Category Image 🍽️")
        }
        lang={lang}
        onCropComplete={handleCropComplete}
        onClose={() => setCropModalOpen(false)}
      />

      {/* ADD / EDIT CATEGORY MODAL */}
      {showCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-4" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {editingCategory 
                  ? (lang === 'ar' ? 'تعديل بيانات القسم' : lang === 'tr' ? 'Kategoriyi Düzenle' : 'Edit Category')
                  : (lang === 'ar' ? 'إضافة قسم جديد للمنيو' : lang === 'tr' ? 'Yeni Kategori Ekle' : 'Add New Category')
                }
              </h3>
              <button onClick={() => {
                setShowCatModal(false);
                setEditingCategory(null);
                setNewCatName("");
                setNewCatNameEn("");
                setNewCatNameTr("");
              }} className="text-slate-400 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3">
              <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">{lang === 'ar' ? 'اسم القسم بالعربية *' : lang === 'tr' ? 'Arapça Kategori Adı *' : 'Category Name in Arabic *'}</label>
                <input
                  type="text"
                  placeholder={lang === 'ar' ? "مثال: مقبلات ساخنة" : lang === 'tr' ? "Örnek: Sıcak Başlangıçlar" : "e.g. Hot Appetizers"}
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">{lang === 'ar' ? 'اسم القسم بالإنجليزية (English)' : lang === 'tr' ? 'İngilizce Kategori Adı' : 'Category Name in English'}</label>
                <input
                  type="text"
                  placeholder="e.g. Hot Appetizers"
                  value={newCatNameEn}
                  onChange={(e) => setNewCatNameEn(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-400 mb-1">{lang === 'ar' ? 'اسم القسم بالتركية (Türkçe)' : lang === 'tr' ? 'Türkçe Kategori Adı' : 'Category Name in Turkish'}</label>
                <input
                  type="text"
                  placeholder="Örnek: Sıcak Başlangıçlar"
                  value={newCatNameTr}
                  onChange={(e) => setNewCatNameTr(e.target.value)}
                  className="w-full h-10 px-3.5 rounded-xl border border-slate-250 dark:border-slate-700 bg-white dark:bg-slate-850 text-xs font-semibold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="flex flex-col items-start">
                    <label className="block text-[11px] font-black text-slate-650 dark:text-slate-405 mb-1.5">
                  {lang === 'ar' ? 'رمز القسم (Emoji)' : lang === 'tr' ? 'Kategori Simgesi (Emoji)' : 'Category Icon (Emoji)'}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCatIcon?.startsWith("data:") || newCatIcon?.startsWith("http") ? "" : newCatIcon}
                    onChange={(e) => setNewCatIcon(e.target.value)}
                    className="flex-1 px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-bold text-center outline-none"
                    placeholder={lang === 'ar' ? "مثال: 🍔" : "E.g. 🍔"}
                  />
                  <label className={`cursor-pointer font-bold text-[10px] px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-all shrink-0 ${
                    uploadingCatIcon 
                      ? 'bg-amber-500 text-white' 
                      : catIconSuccess 
                      ? 'bg-emerald-600 text-white ring-2 ring-emerald-400' 
                      : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white'
                  }`}>
                    {uploadingCatIcon ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>{lang === 'ar' ? '⏳ جاري الرفع...' : '⏳ Uploading...'}</span>
                      </>
                    ) : catIconSuccess ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-white" />
                        <span>{lang === 'ar' ? '✅ تم الرفع!' : '✅ Uploaded!'}</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-3.5 h-3.5" />
                        <span>{lang === 'ar' ? '📂 رفع صورة القسم' : '📂 Upload Image'}</span>
                      </>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCategoryIconUpload}
                      disabled={uploadingCatIcon}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>

            {/* Category Icon/Image Quick Selection Gallery */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {lang === 'ar' ? 'اختر رمزاً أو صورة جاهزة للقسم بنقرة واحدة:' : 'Hazır simgelerden veya resimlerden birini seçin:'}
              </label>
              <div className="grid grid-cols-5 gap-2 p-2 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 max-h-36 overflow-y-auto">
                {[
                  { name: "🔥", val: "🔥" },
                  { name: "🍔", val: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=200" },
                  { name: "🍕", val: "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=200" },
                  { name: "🥩", val: "https://images.unsplash.com/photo-1544025162-d76694265947?q=80&w=200" },
                  { name: "🍝", val: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?q=80&w=200" },
                  { name: "☕", val: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=200" },
                  { name: "🍰", val: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?q=80&w=200" },
                  { name: "🥗", val: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=200" },
                  { name: "🥤", val: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?q=80&w=200" },
                  { name: "🍽️", val: "🍽️" }
                ].map((option) => (
                  <button
                    key={option.val}
                    type="button"
                    onClick={() => setNewCatIcon(option.val)}
                    className={`rounded-lg p-1 border overflow-hidden flex flex-col items-center justify-center gap-0.5 transition-all text-center hover:opacity-95 cursor-pointer h-12 ${
                      newCatIcon === option.val ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 ring-2 ring-emerald-500/25' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                    }`}
                  >
                    {option.val.startsWith("http") ? (
                      <img src={option.val} alt="" className="w-full h-8 object-cover rounded animate-fade-in" />
                    ) : (
                      <span className="text-xl">{option.val}</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => {
                setShowCatModal(false);
                setEditingCategory(null);
                setNewCatName("");
                setNewCatNameEn("");
                setNewCatNameTr("");
              }} className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-semibold cursor-pointer">{lang === 'ar' ? 'إلغاء' : lang === 'tr' ? 'İptal' : 'Cancel'}</button>
              <button
                onClick={() => {
                  const finalNameAr = newCatName.trim() || newCatNameEn.trim() || newCatNameTr.trim();
                  if (finalNameAr) {
                    if (editingCategory) {
                      onUpdateCategory && onUpdateCategory(editingCategory.id, finalNameAr, newCatIcon || "🍴", newCatNameEn.trim() || undefined, newCatNameTr.trim() || undefined);
                    } else {
                      onAddCategory(finalNameAr, newCatIcon || "🍴", newCatNameEn.trim() || undefined, newCatNameTr.trim() || undefined);
                    }
                    setNewCatName("");
                    setNewCatNameEn("");
                    setNewCatNameTr("");
                    setEditingCategory(null);
                    setShowCatModal(false);
                  }
                }}
                className={`px-5 py-2 rounded-xl ${theme.primaryBg} text-white text-xs font-bold shadow-md cursor-pointer`}
              >
                {editingCategory 
                  ? (lang === 'ar' ? 'حفظ التغييرات' : lang === 'tr' ? 'Değişiklikleri Kaydet' : 'Save Changes')
                  : (lang === 'ar' ? 'إضافة القسم' : lang === 'tr' ? 'Kategori Ekle' : 'Add Category')
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT PRINTER MODAL */}
      {showPrinterModal && editingPrinter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6" dir="rtl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PrinterIcon className="w-5 h-5 text-emerald-600" />
                <span>{editingPrinter.id ? "تعديل إعدادات الطابعة" : "إضافة طابعة جديدة"}</span>
              </h3>
              <button onClick={() => setShowPrinterModal(false)} className="text-slate-400 hover:text-slate-600 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePrinter} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col items-start">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 text-right">اسم الطابعة (مثال: طابعة المطبخ) *</label>
                  <input
                    type="text"
                    required
                    value={editingPrinter.name || ""}
                    onChange={e => setEditingPrinter(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none"
                    placeholder="طابعة المطبخ"
                  />
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 text-right">نوع الاتصال *</label>
                  <select
                    value={editingPrinter.connectionType || "network"}
                    onChange={e => setEditingPrinter(prev => ({ ...prev, connectionType: e.target.value as any }))}
                    className="w-full px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none"
                  >
                    <option value="network">IP شبكة (Network Ethernet/WiFi)</option>
                    <option value="usb">USB (محلي للمتصفح)</option>
                    <option value="bluetooth">بلوتوث</option>
                  </select>
                </div>
              </div>

              {editingPrinter.connectionType === 'network' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 text-right">عنوان الـ IP الخاص بالطابعة *</label>
                    <input
                      type="text"
                      required
                      value={editingPrinter.ipAddress || ""}
                      onChange={e => setEditingPrinter(prev => ({ ...prev, ipAddress: e.target.value }))}
                      className="w-full px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono outline-none"
                      placeholder="192.168.1.100"
                    />
                  </div>
                  <div className="flex flex-col items-start">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 text-right">المنفذ (Port)</label>
                    <input
                      type="number"
                      required
                      value={editingPrinter.port || 9100}
                      onChange={e => setEditingPrinter(prev => ({ ...prev, port: Number(e.target.value) }))}
                      className="w-full px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col items-start">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 text-right">حجم الورق *</label>
                  <select
                    value={editingPrinter.paperSize || "80mm"}
                    onChange={e => setEditingPrinter(prev => ({ ...prev, paperSize: e.target.value as any }))}
                    className="w-full px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none"
                  >
                    <option value="80mm">80mm (الحجم القياسي)</option>
                    <option value="58mm">58mm (الورق الصغير)</option>
                  </select>
                </div>

                <div className="flex flex-col items-start">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1 text-right">دور الطابعة الأساسي *</label>
                  <select
                    value={editingPrinter.printerRole || "receipt"}
                    onChange={e => setEditingPrinter(prev => ({ ...prev, printerRole: e.target.value as any }))}
                    className="w-full px-2 py-1 rounded-md text-[11px] border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold outline-none"
                  >
                    <option value="receipt">طابعة الفواتير (الكاشير)</option>
                    <option value="kitchen">طابعة المطبخ (أكلات رئيسية)</option>
                    <option value="bar">طابعة بار المشروبات والعصائر</option>
                    <option value="general">عامة (تطبع كل شيء)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col items-start">
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 text-right">ربط توجيه الأقسام تلقائياً:</label>
                <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl p-3 bg-slate-50 dark:bg-slate-800/40">
                  {categories.map(cat => {
                    const isChecked = (editingPrinter.assignedCategories || []).includes(cat.id);
                    return (
                      <label key={cat.id} className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 hover:bg-slate-50 cursor-pointer text-xs font-bold">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={e => {
                            const current = editingPrinter.assignedCategories || [];
                            const updated = e.target.checked 
                              ? [...current, cat.id]
                              : current.filter(id => id !== cat.id);
                            setEditingPrinter(prev => ({ ...prev, assignedCategories: updated }));
                          }}
                          className="w-4 h-4 rounded text-emerald-600 ml-1.5"
                        />
                        <span className="flex items-center gap-1 inline-flex">
                          {cat.icon.startsWith("http") || cat.icon.startsWith("data:image") ? (
                            <img src={cat.icon} alt="" className="w-4 h-4 object-cover rounded-sm shrink-0" />
                          ) : (
                            <span>{cat.icon}</span>
                          )}
                          <span>{cat.nameAr}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <p className="text-[10px] text-slate-405 dark:text-slate-500 mt-1.5 leading-relaxed text-right">
                  * سيتم توجيه طباعة الأصناف التابعة للأقسام المحددة فقط إلى هذه الطابعة عند إرسال طلب للمطبخ.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPrinterModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className={`px-6 py-2.5 rounded-xl ${theme.primaryBg} text-white text-xs font-bold shadow-md shadow-emerald-500/20`}
                >
                  حفظ الطابعة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 7: ACCOUNTING & CASH SHIFTS (محاسبة المبيعات، المشتريات، والصندوق) */}
      {activeTab === "accounting" && (
        <div className="space-y-6 animate-in fade-in duration-200">
          
          {/* Header Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="w-5 h-5 text-emerald-600" />
                <span>نظام المحاسبة وإدارة الصندوق (P&L & Cash Control)</span>
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                تتبع فواتير المشتريات، المصروفات التشغيلية، وصافي الأرباح ومطابقة عجز وزيادة صندوق الكاشير (Z-Report).
              </p>
            </div>

            {/* Sub-tabs Nav */}
            <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-2xl shrink-0 overflow-x-auto no-scrollbar">
              {(["summary", "purchases", "expenses", "shifts"] as const).map(tab => {
                const label = 
                  tab === "summary" ? "📊 الإرباح والخسائر" :
                  tab === "purchases" ? "🛍️ المشتريات" :
                  tab === "expenses" ? "💸 المصروفات" : "🔒 ورديات الصندوق";
                return (
                  <button
                    key={tab}
                    onClick={() => setAccSubTab(tab)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                      accSubTab === tab
                        ? `${theme.primaryBg} text-white shadow-sm font-extrabold`
                        : "text-slate-600 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* SUB-TAB 1: FINANCIAL P&L SUMMARY */}
          {accSubTab === "summary" && (() => {
            const totalRev = orders.filter(o => o.orderStatus !== 'cancelled').reduce((sum, o) => sum + o.total, 0);
            const totalPur = purchases.reduce((sum, p) => sum + p.amount, 0);
            const totalExp = expenses.reduce((sum, e) => sum + e.amount, 0);
            const netProfit = totalRev - (totalPur + totalExp);
            
            return (
              <div className="space-y-6">
                {/* 4 Financial Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>إجمالي المبيعات والإيرادات</span>
                      <span className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-xl">💰</span>
                    </div>
                    <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                      {totalRev.toFixed(2)} <span className="text-xs font-normal text-slate-400">{tenant.currency}</span>
                    </p>
                    <p className="text-[11px] text-slate-400">مجموع المبيعات الكلية بالفواتير</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>إجمالي المشتريات</span>
                      <span className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-xl">🛍️</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">
                      {totalPur.toFixed(2)} <span className="text-xs font-normal text-slate-400">{tenant.currency}</span>
                    </p>
                    <p className="text-[11px] text-slate-400">فواتير توريد المواد والأغذية</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>إجمالي المصروفات</span>
                      <span className="p-2 bg-rose-50 dark:bg-rose-950/40 text-rose-600 rounded-xl">💸</span>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">
                      {totalExp.toFixed(2)} <span className="text-xs font-normal text-slate-400">{tenant.currency}</span>
                    </p>
                    <p className="text-[11px] text-slate-400">الإيجارات، الرواتب، النثريات</p>
                  </div>

                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                      <span>صافي الربح التشغيلي</span>
                      <span className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 rounded-xl">💎</span>
                    </div>
                    <p className={`text-2xl font-black ${netProfit >= 0 ? "text-indigo-600 dark:text-indigo-400" : "text-rose-600"}`}>
                      {netProfit.toFixed(2)} <span className="text-xs font-normal text-slate-400">{tenant.currency}</span>
                    </p>
                    <p className="text-[11px] text-slate-400">الإيرادات - (المشتريات + المصروفات)</p>
                  </div>
                </div>

                {/* Categories Breakdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Purchases Breakdown */}
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <span>توزيع المشتريات حسب الفئة</span>
                      <span className="text-xs text-slate-400 font-mono">({purchases.length} فاتورة)</span>
                    </h3>
                    <div className="space-y-3">
                      {(["raw_materials", "meat_poultry", "vegetables", "beverages", "packaging", "cleaning", "other"] as const).map(cat => {
                        const catTotal = purchases.filter(p => p.category === cat).reduce((sum, p) => sum + p.amount, 0);
                        if (catTotal === 0) return null;
                        const catLabel = 
                          cat === "raw_materials" ? "مواد خام أولية" :
                          cat === "meat_poultry" ? "لحوم ودواجن" :
                          cat === "vegetables" ? "خضروات وفواكه" :
                          cat === "beverages" ? "عصائر ومشروبات" :
                          cat === "packaging" ? "أدوات تغليف" :
                          cat === "cleaning" ? "مواد نظافة" : "أخرى";
                        const pct = totalPur > 0 ? ((catTotal / totalPur) * 100).toFixed(0) : "0";
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                              <span>{catLabel}</span>
                              <span>{catTotal.toFixed(2)} {tenant.currency} ({pct}%)</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                      {purchases.length === 0 && (
                        <p className="text-xs text-slate-400 text-center py-6">لم يتم إدخال أي فواتير مشتريات بعد.</p>
                      )}
                    </div>
                  </div>

                  {/* Expenses Breakdown */}
                  <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                    <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                      <span>توزيع المصروفات التشغيلية</span>
                      <span className="text-xs text-slate-400 font-mono">({expenses.length} مصروف)</span>
                    </h3>
                    <div className="space-y-3">
                      {(["rent", "salaries", "utilities", "maintenance", "marketing", "petty_cash", "other"] as const).map(cat => {
                        const catTotal = expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
                        if (catTotal === 0) return null;
                        const catLabel = 
                          cat === "rent" ? "إيجار المطعم" :
                          cat === "salaries" ? "رواتب الموظفين" :
                          cat === "utilities" ? "كهرباء وماء وغاز" :
                          cat === "maintenance" ? "صيانة ومعدات" :
                          cat === "marketing" ? "دعاية وتسويق" :
                          cat === "petty_cash" ? "نثريات يومية" : "أخرى";
                        const pct = totalExp > 0 ? ((catTotal / totalExp) * 100).toFixed(0) : "0";
                        return (
                          <div key={cat} className="space-y-1">
                            <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                              <span>{catLabel}</span>
                              <span>{catTotal.toFixed(2)} {tenant.currency} ({pct}%)</span>
                            </div>
                            <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div className="h-full bg-rose-500 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        );
                      })}
                      {expenses.length === 0 && (
                        <p className="text-xs text-slate-400 text-center py-6">لم يتم إدخال أي مصروفات تشغيلية بعد.</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* SUB-TAB 2: PURCHASES MANAGEMENT */}
          {accSubTab === "purchases" && (
            <div className="space-y-6">
              {/* Add Purchase Form */}
              <form onSubmit={handleAddPurchase} className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <PlusCircle className="w-4 h-4 text-emerald-600" />
                  <span>إضافة فاتورة مشتريات / توريد جديدة</span>
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">اسم المورد / الشركة *</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: شركة اللحوم الطازجة"
                      value={purSupplier}
                      onChange={(e) => setPurSupplier(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">تصنيف المشتريات *</label>
                    <select
                      value={purCategory}
                      onChange={(e) => setPurCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none"
                    >
                      <option value="raw_materials">مواد خام أولية</option>
                      <option value="meat_poultry">لحوم ودواجن</option>
                      <option value="vegetables">خضروات وفواكه</option>
                      <option value="beverages">عصائر ومشروبات</option>
                      <option value="packaging">أدوات تغليف</option>
                      <option value="cleaning">مواد نظافة</option>
                      <option value="other">أخرى</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">مبلغ الفاتورة *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={purAmount}
                      onChange={(e) => setPurAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">طريقة الدفع *</label>
                    <select
                      value={purPayment}
                      onChange={(e) => setPurPayment(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none"
                    >
                      <option value="cash">نقدي (كاش الصندوق)</option>
                      <option value="card">شبكة / تحويل بنكي</option>
                      <option value="credit">آجل (حساب المورد)</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <input
                    type="text"
                    placeholder="رقم الفاتورة أو ملاحظات إضافية (اختياري)..."
                    value={purNotes}
                    onChange={(e) => setPurNotes(e.target.value)}
                    className="w-full sm:w-2/3 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                  <button
                    type="submit"
                    className={`px-6 py-2.5 rounded-xl ${theme.primaryBg} text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap`}
                  >
                    + إدخال فاتورة المشتريات
                  </button>
                </div>
              </form>

              {/* Purchases List Table */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">سجل فواتير المشتريات</h4>
                  <span className="text-xs bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 px-3 py-1 rounded-full font-bold">
                    إجمالي المشتريات: {purchases.reduce((s, p) => s + p.amount, 0).toFixed(2)} {tenant.currency}
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                      <tr>
                        <th className="p-3">المورد</th>
                        <th className="p-3">الفئة</th>
                        <th className="p-3">المبلغ</th>
                        <th className="p-3">طريقة الدفع</th>
                        <th className="p-3">التاريخ</th>
                        <th className="p-3 text-center">الإجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                      {purchases.map(p => (
                        <tr key={p.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="p-3 font-bold text-slate-900 dark:text-white">{p.supplierName}</td>
                          <td className="p-3 text-slate-500">{p.category}</td>
                          <td className="p-3 font-mono font-bold text-emerald-600">{p.amount.toFixed(2)} {tenant.currency}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              p.paymentMethod === 'cash' ? "bg-emerald-100 text-emerald-800" :
                              p.paymentMethod === 'card' ? "bg-blue-100 text-blue-800" : "bg-amber-100 text-amber-800"
                            }`}>
                              {p.paymentMethod === 'cash' ? 'كاش' : p.paymentMethod === 'card' ? 'شبكة' : 'آجل'}
                            </span>
                          </td>
                          <td className="p-3 text-slate-400 font-mono text-[11px]">{new Date(p.createdAt).toLocaleDateString("ar-SA")}</td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleDeletePurchase(p.id)}
                              className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                              title="حذف الفاتورة"
                            >
                              <Trash2 className="w-4 h-4 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {purchases.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400">لا توجد فواتير مشتريات مسجلة حالياً.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 3: EXPENSES MANAGEMENT */}
          {accSubTab === "expenses" && (
            <div className="space-y-6">
              {/* Add Expense Form */}
              <form onSubmit={handleAddExpense} className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                <h3 className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <PlusCircle className="w-4 h-4 text-rose-600" />
                  <span>تسجيل مصروف تشغيلي جديد</span>
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">عنوان المصروف *</label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: فاتورة كهرباء الشهر"
                      value={expTitle}
                      onChange={(e) => setExpTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">نوع المصروف *</label>
                    <select
                      value={expCategory}
                      onChange={(e) => setExpCategory(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none"
                    >
                      <option value="petty_cash">نثريات يومية</option>
                      <option value="rent">إيجار المطعم</option>
                      <option value="salaries">رواتب موظفين</option>
                      <option value="utilities">كهرباء وماء وغاز</option>
                      <option value="maintenance">صيانة وتصليح</option>
                      <option value="marketing">دعاية وتسويق</option>
                      <option value="other">أخرى</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">المبلغ *</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="0.00"
                      value={expAmount}
                      onChange={(e) => setExpAmount(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono font-bold text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">طريقة الصرف *</label>
                    <select
                      value={expPayment}
                      onChange={(e) => setExpPayment(e.target.value as any)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-bold text-slate-900 dark:text-white outline-none"
                    >
                      <option value="cash">نقداً من الدرج (Cash)</option>
                      <option value="card">شبكة / حساب البنك</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <input
                    type="text"
                    placeholder="ملاحظات تفصيلية..."
                    value={expNotes}
                    onChange={(e) => setExpNotes(e.target.value)}
                    className="w-full sm:w-2/3 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer whitespace-nowrap"
                  >
                    + تسجيل المصروف
                  </button>
                </div>
              </form>

              {/* Expenses List Table */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <h4 className="text-sm font-black text-slate-900 dark:text-white">سجل المصروفات التشغيلية</h4>
                  <span className="text-xs bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 px-3 py-1 rounded-full font-bold">
                    إجمالي المصروفات: {expenses.reduce((s, e) => s + e.amount, 0).toFixed(2)} {tenant.currency}
                  </span>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                      <tr>
                        <th className="p-3">عنوان المصروف</th>
                        <th className="p-3">الفئة</th>
                        <th className="p-3">المبلغ</th>
                        <th className="p-3">طريقة الصرف</th>
                        <th className="p-3">التاريخ</th>
                        <th className="p-3 text-center">الإجراء</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                      {expenses.map(e => (
                        <tr key={e.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="p-3 font-bold text-slate-900 dark:text-white">{e.title}</td>
                          <td className="p-3 text-slate-500">{e.category}</td>
                          <td className="p-3 font-mono font-bold text-rose-600">{e.amount.toFixed(2)} {tenant.currency}</td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              e.paymentMethod === 'cash' ? "bg-emerald-100 text-emerald-800" : "bg-blue-100 text-blue-800"
                            }`}>
                              {e.paymentMethod === 'cash' ? 'كاش الدرج' : 'شبكة/بنك'}
                            </span>
                          </td>
                          <td className="p-3 text-slate-400 font-mono text-[11px]">{new Date(e.createdAt).toLocaleDateString("ar-SA")}</td>
                          <td className="p-3 text-center">
                            <button
                              onClick={() => handleDeleteExpense(e.id)}
                              className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                              title="حذف المصروف"
                            >
                              <Trash2 className="w-4 h-4 mx-auto" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {expenses.length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-slate-400">لا توجد مصروفات مسجلة حالياً.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SUB-TAB 4: CASH SHIFTS (Z-REPORTS) */}
          {accSubTab === "shifts" && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <h4 className="text-sm font-black text-slate-900 dark:text-white">سجل ورديات الصندوق وتقارير Z-Report</h4>
                <span className="text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 px-3 py-1 rounded-full font-bold">
                  إجمالي الورديات: {shifts.length}
                </span>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 font-bold border-b border-slate-100 dark:border-slate-800">
                    <tr>
                      <th className="p-3">الكاشير</th>
                      <th className="p-3">الحالة</th>
                      <th className="p-3">افتتاحية الدرج</th>
                      <th className="p-3">مبيعات الكاش</th>
                      <th className="p-3">الكاش المتوقع</th>
                      <th className="p-3">الكاش الفعلي</th>
                      <th className="p-3">العجز / الزيادة</th>
                      <th className="p-3">وقت الفتح/الإغلاق</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                    {shifts.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        <td className="p-3 font-bold text-slate-900 dark:text-white">{s.cashierName}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            s.status === 'open' ? "bg-emerald-100 text-emerald-800 animate-pulse" : "bg-slate-100 text-slate-600"
                          }`}>
                            {s.status === 'open' ? '🟢 ميعاد نشط' : '🔒 مغلقة (Z)'}
                          </span>
                        </td>
                        <td className="p-3 font-mono">{s.openingCash.toFixed(2)} {tenant.currency}</td>
                        <td className="p-3 font-mono text-emerald-600 font-bold">{s.cashSales.toFixed(2)} {tenant.currency}</td>
                        <td className="p-3 font-mono text-indigo-600 font-bold">{s.expectedCash.toFixed(2)} {tenant.currency}</td>
                        <td className="p-3 font-mono font-bold text-slate-900 dark:text-white">{s.actualCash.toFixed(2)} {tenant.currency}</td>
                        <td className="p-3 font-mono font-bold">
                          {s.difference === 0 ? (
                            <span className="text-emerald-600">0.00 (متطابق)</span>
                          ) : s.difference < 0 ? (
                            <span className="text-rose-600">🔻 {s.difference.toFixed(2)} (عجز)</span>
                          ) : (
                            <span className="text-blue-600">🔺 +{s.difference.toFixed(2)} (زيادة)</span>
                          )}
                        </td>
                        <td className="p-3 text-slate-400 font-mono text-[10px]">
                          {new Date(s.openedAt).toLocaleTimeString("ar-SA", { hour: '2-digit', minute: '2-digit' })}
                          {s.closedAt && ` - ${new Date(s.closedAt).toLocaleTimeString("ar-SA", { hour: '2-digit', minute: '2-digit' })}`}
                        </td>
                      </tr>
                    ))}
                    {shifts.length === 0 && (
                      <tr>
                        <td colSpan={8} className="text-center py-8 text-slate-400">لا توجد وراديات صندوق مسجلة حالياً.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      )}

      {/* QR Code Stand & Printing Modal */}
      {showQRModal && (
        <QRCodeModal
          tenant={tenant}
          tables={tables}
          initialTableNumber={qrTargetTable}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
};
