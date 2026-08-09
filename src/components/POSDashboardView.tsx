import React, { useState, useMemo } from "react";
import { Tenant, Category, MenuItem, RestaurantTable, OrderItem, OrderType, PaymentMethod, Order, Printer, TenantUser, ThemeColor, CashShift } from "../types";
import { getThemeClasses } from "../utils/theme";
import { RestaurantLogo } from "./RestaurantLogo";
import confetti from "canvas-confetti";
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  ShoppingCart, 
  CreditCard, 
  Banknote, 
  Clock, 
  Printer as PrinterIcon, 
  CheckCircle2, 
  UtensilsCrossed, 
  ShoppingBag, 
  Bike, 
  Sparkles, 
  Receipt, 
  AlertCircle,
  X,
  User,
  Phone,
  MapPin,
  RefreshCw,
  History,
  Bell,
  WifiOff,
  LogOut
} from "lucide-react";
const posTranslations = {
  ar: {
    cancelConfirm: "هل أنت متأكد من إلغاء الطلب؟",
    clearCartConfirm: "هل أنت متأكد من تفريغ السلة؟",
    selectTableAlert: "يرجى اختيار رقم الطاولة",
    dineInLabel: "طاولة",
    takeawayLabel: "سفري",
    deliveryLabel: "توصيل",
    generalCashier: "الكاشير",
    reviewInvoice: "فاتورة الكاشير",
    posTitle: "كاشير POS",
    trialAlert: "⏳ تجريبي:",
    days: "يوم",
    activeCashier: "الكاشير",
    newSale: "🛒 بيع جديد",
    ordersList: "📋 الطلبات",
    invoiceHistory: "الفواتير",
    searchPlaceholder: "ابحث عن صنف...",
    cartTitle: "الفاتورة",
    totalItems: "الأصناف",
    clearBtn: "مسح",
    dineIn: "طاولات",
    takeaway: "سفري",
    delivery: "توصيل",
    selectTable: "اختر الطاولة:",
    tablesAvailable: "طاولة متاحة",
    table: "طاولة",
    customerNamePlaceholder: "اسم العميل",
    phonePlaceholder: "رقم الجوال",
    addressPlaceholder: "عنوان التوصيل *",
    subtotal: "المجموع:",
    vat: "الضريبة",
    discount: "الخصم:",
    totalRequired: "الإجمالي:",
    paymentMethod: "الدفع:",
    cash: "نقدي",
    card: "شبكة",
    deferred: "آجل",
    draftInvoice: "مبدئية",
    holdInvoice: "تعليق",
    completing: "جاري الدفع...",
    completeAndPrint: "دفع وطباعة",
    activeOrders: "النشطة",
    pendingOrders: "المعلقة",
    preparingOrders: "التحضير",
    readyOrders: "الجاهزة",
    archivedOrders: "الأرشيف",
    ordersSearchPlaceholder: "ابحث بالطلب أو الاسم...",
    orderStatusPending: "معلق",
    orderStatusPreparing: "تحضير",
    orderStatusReady: "جاهز",
    orderStatusDelivered: "مكتمل",
    orderStatusCancelled: "ملغي",
    orderNote: "💡 ملاحظة:",
    finalTotal: "الإجمالي",
    cancelOrder: "إلغاء الطلب",
    approveBtn: "موافقة",
    printKitchen: "طابعة المطبخ",
    readyBtn: "جاهز",
    printInvoice: "طباعة الفاتورة",
    deliveredBtn: "تم التسليم",
    reprintBtn: "إعادة طباعة",
    noOrdersTitle: "لا توجد طلبات هنا",
    noOrdersDesc: "ستظهر الطلبات الحية والنشطة هنا بمجرد وصولها.",
    printPreviewTitle: "معاينة الفاتورة",
    printPreviewDraftTitle: "الفاتورة المبدئية",
    printerLabel: "الطابعة:",
    closeAndNew: "إغلاق وطلب جديد",
    printReceiptBtn: "طباعة الإيصال 🖨️",
    historyTitle: "سجل الفواتير",
    historyDesc: "عرض وطباعة الفواتير الصادرة",
    issuedInvoices: "الفواتير الصادرة",
    pendingMobileOrders: "طلبات المنيو",
    historySearchPlaceholder: "ابحث برقم الفاتورة...",
    refreshBtn: "تحديث",
    loadingHistory: "جاري التحميل...",
    noMatchingInvoices: "لا توجد فواتير مطابقة",
    noMatchingInvoicesDesc: "ستظهر هنا فواتير المطعم وطلبات المنيو",
    cashPayment: "نقدي",
    cardPayment: "شبكة",
    pendingPayment: "بانتظار موافقة الكاشير",
    deferredPayment: "آجل",
    declineOrder: "رفض الطلب",
    approveAndPrepare: "تحضير",
    closeBtn: "إغلاق"
  },
  en: {
    cancelConfirm: "Are you sure you want to decline and cancel this order?",
    clearCartConfirm: "Are you sure you want to clear all items from the cart?",
    selectTableAlert: "Please select a table number for dine-in orders",
    dineInLabel: "Table No.",
    takeawayLabel: "Takeaway Customer",
    deliveryLabel: "Delivery",
    generalCashier: "General Cashier",
    reviewInvoice: "General Cashier (Draft Invoice)",
    posTitle: "Point of Sale & Cashier (POS)",
    trialAlert: "⏳ Trial:",
    days: "days left",
    activeCashier: "Active Cashier",
    newSale: "🛒 Cashier (New Sale)",
    ordersList: "📋 Active Restaurant Orders",
    invoiceHistory: "Invoice History (Print)",
    searchPlaceholder: "Search for a meal...",
    cartTitle: "Shopping Cart (Receipt)",
    totalItems: "Total Items",
    clearBtn: "Clear",
    dineIn: "Dine In",
    takeaway: "Takeaway",
    delivery: "Delivery",
    selectTable: "Select Table:",
    tablesAvailable: "tables available",
    table: "Table",
    customerNamePlaceholder: "Customer Name (Optional)",
    phonePlaceholder: "Phone Number",
    addressPlaceholder: "Detailed Delivery Address *",
    subtotal: "Subtotal:",
    vat: "VAT",
    discount: "Discount:",
    totalRequired: "Total Amount:",
    paymentMethod: "Payment Method:",
    cash: "Cash",
    card: "Card / POS Terminal",
    deferred: "Deferred (Pending)",
    draftInvoice: "Draft Receipt",
    holdInvoice: "Hold",
    completing: "Completing...",
    completeAndPrint: "Pay & Print",
    activeOrders: "Active Orders",
    pendingOrders: "Pending Approval",
    preparingOrders: "Preparing",
    readyOrders: "Ready",
    archivedOrders: "Archived (Done)",
    ordersSearchPlaceholder: "Search by order no. or customer name...",
    orderStatusPending: "Pending Approval",
    orderStatusPreparing: "In Kitchen",
    orderStatusReady: "Ready for Pickup",
    orderStatusDelivered: "Delivered",
    orderStatusCancelled: "Cancelled",
    orderNote: "💡 Note:",
    finalTotal: "Final Total",
    cancelOrder: "Reject & Cancel Order",
    approveBtn: "Approve",
    printKitchen: "Print Kitchen Ticket",
    readyBtn: "Ready",
    printInvoice: "Print Invoice",
    deliveredBtn: "Mark Delivered",
    reprintBtn: "Reprint",
    noOrdersTitle: "No orders in this section currently",
    noOrdersDesc: "Live and active orders will appear here once they arrive to make them easy to manage.",
    printPreviewTitle: "Invoice Print Preview",
    printPreviewDraftTitle: "Draft Invoice Preview",
    printerLabel: "Printer:",
    closeAndNew: "Close & New Order",
    printReceiptBtn: "Print Receipt (🖨️)",
    historyTitle: "Invoice History & Orders (Reprint)",
    historyDesc: "Select an invoice to display the receipt and print it via browser",
    issuedInvoices: "Issued Invoices",
    pendingMobileOrders: "Pending Mobile Orders (QR)",
    historySearchPlaceholder: "Search by invoice ID, customer...",
    refreshBtn: "Refresh Invoices",
    loadingHistory: "Loading invoice history...",
    noMatchingInvoices: "No matching invoices or pending orders",
    noMatchingInvoicesDesc: "Restaurant invoices or customer orders coming from the digital menu will appear here.",
    cashPayment: "Cash",
    cardPayment: "Card",
    pendingPayment: "Pending Approval",
    deferredPayment: "Deferred",
    declineOrder: "Decline Order",
    approveAndPrepare: "Approve & Prep",
    closeBtn: "Close"
  },
  tr: {
    cancelConfirm: "Bu siparişi reddetmek ve iptal etmek istediğinizden emin misiniz?",
    clearCartConfirm: "Sepetteki tüm ürünleri temizlemek istediğinizden emin misiniz?",
    selectTableAlert: "Lütfen masada servis için masa numarası seçin",
    dineInLabel: "Masa No.",
    takeawayLabel: "Gel-Al Müşterisi",
    deliveryLabel: "Paket Servis",
    generalCashier: "Genel Kasiyer",
    reviewInvoice: "Genel Kasiyer (Taslak Fatura)",
    posTitle: "Satış Noktası ve Kasiyer (POS)",
    trialAlert: "⏳ Deneme:",
    days: "gün kaldı",
    activeCashier: "Aktif Kasiyer",
    newSale: "🛒 Kasa (Yeni Satış)",
    ordersList: "📋 Aktif Restoran Siparişleri",
    invoiceHistory: "Fatura Geçmişi (Yazdır)",
    searchPlaceholder: "Bir yemek arayın...",
    cartTitle: "Alışveriş Sepeti (Fatura)",
    totalItems: "Toplam Ürün",
    clearBtn: "Temizle",
    dineIn: "Masada Servis",
    takeaway: "Gel-Al",
    delivery: "Paket Servis",
    selectTable: "Masa Seç:",
    tablesAvailable: "boş masa var",
    table: "Masa",
    customerNamePlaceholder: "Müşteri Adı (İsteğe bağlı)",
    phonePlaceholder: "Telefon Numarası",
    addressPlaceholder: "Detaylı Teslimat Adresi *",
    subtotal: "Ara Toplam:",
    vat: "KDV",
    discount: "İndirim:",
    totalRequired: "Toplam Tutar:",
    paymentMethod: "Ödeme Yöntemi:",
    cash: "Nakit",
    card: "Kart / POS Cihazı",
    deferred: "Veresiye (Beklemede)",
    draftInvoice: "Taslak Fiş",
    holdInvoice: "Beklet",
    completing: "Tamamlanıyor...",
    completeAndPrint: "Öde ve Yazdır",
    activeOrders: "Aktif Siparişler",
    pendingOrders: "Onay Bekleyenler",
    preparingOrders: "Hazırlanıyor",
    readyOrders: "Hazır",
    archivedOrders: "Arşivlendi (Bitti)",
    ordersSearchPlaceholder: "Sipariş no veya müşteri adıyla ara...",
    orderStatusPending: "Onay Bekliyor",
    orderStatusPreparing: "Mutfakta",
    orderStatusReady: "Teslime Hazır",
    orderStatusDelivered: "Teslim Edildi",
    orderStatusCancelled: "İptal Edildi",
    orderNote: "💡 Not:",
    finalTotal: "Genel Toplam",
    cancelOrder: "Siparişi İptal Et",
    approveBtn: "Onayla",
    printKitchen: "Mutfak Fişi Yazdır",
    readyBtn: "Hazır",
    printInvoice: "Fatura Yazdır",
    deliveredBtn: "Teslim Edildi",
    reprintBtn: "Tekrar Yazdır",
    noOrdersTitle: "Şu anda bu bölümde sipariş yok",
    noOrdersDesc: "Canlı ve aktif siparişler geldikçe burada görünecektir.",
    printPreviewTitle: "Fatura Önizleme",
    printPreviewDraftTitle: "Taslak Fatura Önizleme",
    printerLabel: "Yazıcı:",
    closeAndNew: "Kapat ve Yeni Sipariş",
    printReceiptBtn: "Fiş Yazdır (🖨️)",
    historyTitle: "Fatura Geçmişi ve Siparişler (Tekrar Yazdır)",
    historyDesc: "Fişi görüntülemek ve tarayıcıdan yazdırmak için fatura seçin",
    issuedInvoices: "Kesilen Faturalar",
    pendingMobileOrders: "Bekleyen Mobil Siparişler (QR)",
    historySearchPlaceholder: "Fatura ID veya müşteri adıyla ara...",
    refreshBtn: "Faturaları Yenile",
    loadingHistory: "Fatura geçmişi yükleniyor...",
    noMatchingInvoices: "Eşleşen fatura veya bekleyen sipariş yok",
    noMatchingInvoicesDesc: "Restoran faturaları veya dijital menüden gelen siparişler burada görünecektir.",
    cashPayment: "Nakit",
    cardPayment: "Kart",
    pendingPayment: "Onay Bekliyor",
    deferredPayment: "Veresiye",
    declineOrder: "Reddet",
    approveAndPrepare: "Onayla ve Hazırla",
    closeBtn: "Kapat"
  }
};

import { POSInvoiceReceipt } from "./POSInvoiceReceipt";

interface POSDashboardViewProps {
  tenant: Tenant;
  categories: Category[];
  items: MenuItem[];
  tables: RestaurantTable[];
  onOrderCreated: (order: Order) => void;
  onUpdateTableStatus: (tableId: string, status: any) => void;
  onUpdateTenant?: (tenant: Tenant) => void;
  lang?: 'ar' | 'en' | 'tr';
  currentUser?: TenantUser | null;
}

export const POSDashboardView: React.FC<POSDashboardViewProps> = ({
  tenant,
  categories,
  items,
  tables,
  onOrderCreated,
  onUpdateTableStatus,
  onUpdateTenant,
  lang = 'ar',
  currentUser: propCurrentUser
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>("dine_in");
  const [selectedTable, setSelectedTable] = useState<number | undefined>(tables[0]?.tableNumber || 1);
  const [customerName, setCustomerName] = useState<string>("");
  const [customerPhone, setCustomerPhone] = useState<string>("");
  const [customerAddress, setCustomerAddress] = useState<string>("");
  const [selectedDriverName, setSelectedDriverName] = useState<string>("");
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isDraftPrint, setIsDraftPrint] = useState<boolean>(false);
  const [showOrderHistoryModal, setShowOrderHistoryModal] = useState<boolean>(false);
  const [historyOrders, setHistoryOrders] = useState<Order[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [historySearch, setHistorySearch] = useState<string>("");
  const [historyTab, setHistoryTab] = useState<"all" | "pending">("all");
  const currentUser = useMemo(() => {
    if (propCurrentUser) return propCurrentUser;
    const saved = localStorage.getItem("currentUser");
    return saved ? JSON.parse(saved) : null;
  }, [propCurrentUser]);
  const [posMode, setPosMode] = useState<"sales" | "orders" | "tables" | "delivery">(() => {
    const savedUser = localStorage.getItem("currentUser");
    if (savedUser) {
      try {
        const u = JSON.parse(savedUser);
        if (u.role === "waiter") return "tables";
      } catch (e) {}
    }
    return "sales";
  });
  const [editingTableStatus, setEditingTableStatus] = useState<RestaurantTable | null>(null);
  const [posOrderTab, setPosOrderTab] = useState<"all" | "pending" | "preparing" | "ready" | "archived">("all");
  const [showMobileCart, setShowMobileCart] = useState<boolean>(false);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);
  const [activeNotifications, setActiveNotifications] = useState<{ id: string; message: string; type: "pending" | "ready" }[]>([]);

  // Shift & Cash Box Management States
  const [showShiftModal, setShowShiftModal] = useState<boolean>(false);
  const [shiftMode, setShiftMode] = useState<'open' | 'close'>('open');
  const [openingCashInput, setOpeningCashInput] = useState<string>('0');
  const [actualCashInput, setActualCashInput] = useState<string>('');
  const [shiftNotesInput, setShiftNotesInput] = useState<string>('');
  const [activeShift, setActiveShift] = useState<CashShift | null>(null);

  const fetchActiveShift = async () => {
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/shifts`);
      if (res.ok) {
        const shiftsData: CashShift[] = await res.json();
        const open = shiftsData.find(s => s.status === 'open');
        setActiveShift(open || null);
      }
    } catch (e) {
      console.error("Failed to fetch shift:", e);
    }
  };

  React.useEffect(() => {
    fetchActiveShift();
  }, [tenant.id]);

  const handleOpenShiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/shifts/open`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cashierName: currentUser?.name || "الكاشير",
          openingCash: parseFloat(openingCashInput || '0'),
          notes: shiftNotesInput
        })
      });
      if (res.ok) {
        const newShift = await res.json();
        setActiveShift(newShift);
        setShowShiftModal(false);
        alert("تم فتح وردية الصندوق بنجاح 🟢");
      }
    } catch (e) {
      alert("فشل فتح الوردية");
    }
  };

  const handleCloseShiftSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeShift) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/shifts/${activeShift.id}/close`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          actualCash: parseFloat(actualCashInput || '0'),
          notes: shiftNotesInput
        })
      });
      if (res.ok) {
        const closed = await res.json();
        setActiveShift(null);
        setShowShiftModal(false);
        const diffText = closed.difference === 0 ? "متطابق 🟢" : closed.difference < 0 ? `عجز (${closed.difference} ${tenant.currency}) 🔻` : `زيادة (+${closed.difference} ${tenant.currency}) 🔺`;
        alert(`تم إغلاق الوردية وإصدار تقرير Z بنجاح 🔒\nحالة الصندوق: ${diffText}`);
      }
    } catch (e) {
      alert("فشل إغلاق الوردية");
    }
  };

  // Dedicated Waiter Screen States
  const [waiterActiveTable, setWaiterActiveTable] = useState<RestaurantTable | null>(null);
  const [showWaiterOrderModal, setShowWaiterOrderModal] = useState<boolean>(false);
  const [waiterCart, setWaiterCart] = useState<OrderItem[]>([]);
  const [waiterCategory, setWaiterCategory] = useState<string>("all");
  const [waiterSearch, setWaiterSearch] = useState<string>("");
  const [waiterSubmitting, setWaiterSubmitting] = useState<boolean>(false);
  const [waiterFilterStatus, setWaiterFilterStatus] = useState<string>("all");

  // Cashier Active Ordering Session State
  const [activeOrderSession, setActiveOrderSession] = useState<{
    type: "dine_in" | "takeaway" | "delivery";
    tableNumber?: number;
  } | null>(null);

  // Delivery Drivers list state for cashier driver assignment
  const [deliveryDrivers, setDeliveryDrivers] = useState<any[]>([]);
  const [deliveryTab, setDeliveryTab] = useState<"ready" | "active" | "completed">("ready");

  React.useEffect(() => {
    fetch(`/api/tenants/${tenant.id}/users`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const drivers = data.filter((u: any) => u.role === "delivery" && u.status === "active");
          setDeliveryDrivers(drivers);
        }
      })
      .catch(err => console.error("Failed to load delivery drivers:", err));
  }, [tenant.id]);

  const handleStartOrderSession = (type: "dine_in" | "takeaway" | "delivery", tableNum?: number) => {
    setCart([]);
    setDiscountAmount(0);
    setCustomerName("");
    setCustomerPhone("");
    setCustomerAddress("");
    setOrderType(type);
    if (tableNum) {
      setSelectedTable(tableNum);
    } else {
      setSelectedTable(null);
    }
    setActiveOrderSession({ type, tableNumber: tableNum });
  };

  React.useEffect(() => {
    if (activeNotifications.length > 0) {
      const timer = setTimeout(() => {
        setActiveNotifications(prev => prev.slice(1));
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [activeNotifications.length]);


  React.useEffect(() => {
    if (cart.length === 0) {
      setShowMobileCart(false);
    }
  }, [cart.length]);

  const toggleRestaurantStatus = async () => {
    const updatedStatus = tenant.isOpen === false;
    const updated: Tenant = {
      ...tenant,
      isOpen: updatedStatus
    };
    try {
      const res = await fetch(`/api/tenants/${tenant.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated)
      });
      if (res.ok) {
        const data = await res.json();
        onUpdateTenant && onUpdateTenant(data);
      }
    } catch (err) {
      console.error("Failed to update restaurant status:", err);
    }
  };

  const syncOfflineOrders = async () => {
    const queue = JSON.parse(localStorage.getItem("offline_orders_queue") || "[]");
    if (queue.length === 0) {
      setOfflineQueueCount(0);
      return;
    }
    
    setOfflineQueueCount(queue.length);
    console.log(`[Offline Sync] Found ${queue.length} offline orders to sync.`);
    
    let successCount = 0;
    const remainingQueue = [];
    
    for (const order of queue) {
      try {
        const res = await fetch(`/api/tenants/${tenant.id}/orders`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderType: order.orderType,
            tableNumber: order.tableNumber,
            customerName: order.customerName,
            customerPhone: order.customerPhone,
            customerAddress: order.customerAddress,
            items: order.items,
            subtotal: order.subtotal,
            taxAmount: order.taxAmount,
            discountAmount: order.discountAmount,
            total: order.total,
            paymentMethod: order.paymentMethod,
            paymentStatus: order.paymentStatus,
            cashierName: order.cashierName || "Offline Cashier",
            createdAt: order.createdAt
          })
        });
        
        if (res.ok) {
          successCount++;
          const syncedOrder = await res.json();
          onOrderCreated(syncedOrder);
        } else {
          remainingQueue.push(order);
        }
      } catch (err) {
        console.error("[Offline Sync] Failed to sync order:", order.id, err);
        remainingQueue.push(order);
      }
    }
    
    localStorage.setItem("offline_orders_queue", JSON.stringify(remainingQueue));
    setOfflineQueueCount(remainingQueue.length);
    
    if (successCount > 0) {
      alert(lang === 'ar'
        ? `🟢 تم بنجاح مزامنة وإرسال (${successCount}) طلبات كانت محفوظة محلياً إلى السيرفر!`
        : `🟢 Successfully synced (${successCount}) offline orders to the server!`
      );
    }
  };

  React.useEffect(() => {
    const queue = JSON.parse(localStorage.getItem("offline_orders_queue") || "[]");
    setOfflineQueueCount(queue.length);

    if (navigator.onLine) {
      syncOfflineOrders();
    }

    const handleOnline = () => {
      syncOfflineOrders();
    };

    window.addEventListener("online", handleOnline);
    
    const interval = setInterval(() => {
      if (navigator.onLine) {
        syncOfflineOrders();
      }
    }, 30000);

    return () => {
      window.removeEventListener("online", handleOnline);
      clearInterval(interval);
    };
  }, [tenant.id]);

  const pendingSelfOrders = useMemo(() => {
    return historyOrders.filter(o => o.orderStatus === "pending");
  }, [historyOrders]);

  // Printers integration
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [selectedPrinterId, setSelectedPrinterId] = useState<string>("");

  React.useEffect(() => {
    fetch(`/api/tenants/${tenant.id}/printers`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setPrinters(data);
          const defaultPrinter = data.find(p => p.printerRole === 'receipt' && p.isActive) || data[0];
          if (defaultPrinter) setSelectedPrinterId(defaultPrinter.id);
        }
      })
      .catch(err => console.error("Failed to load printers:", err));
  }, [tenant.id]);

  const handlePrintOrder = async (order: Order, printRole: 'receipt' | 'kitchen') => {
    if (!selectedPrinterId) {
      window.print();
      return;
    }
    const printer = printers.find(p => p.id === selectedPrinterId);
    if (!printer || printer.connectionType !== 'network') {
      window.print();
      return;
    }

    try {
      const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}/print`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ printerId: printer.id, printRole })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        alert("✅ " + data.message);
      } else if (data.webPrintFallback) {
        window.print();
      } else {
        alert("❌ " + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("❌ فشل الاتصال بالطابعة الشبكية، جاري التحويل لطباعة المتصفح...");
    }
  };

  const getTrialDaysLeft = () => {
    if (tenant.status !== 'trial') return null;
    const createdDate = new Date(tenant.createdAt || new Date());
    const trialEndDate = new Date(createdDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const diffTime = trialEndDate.getTime() - new Date().getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };


  const playPendingOrderChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      
      // Chime 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
      gain1.gain.setValueAtTime(0.35, ctx.currentTime);
      gain1.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.35);

      // Chime 2
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15);
      gain2.gain.setValueAtTime(0, ctx.currentTime);
      gain2.gain.setValueAtTime(0.35, ctx.currentTime + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      osc2.start(ctx.currentTime + 0.15);
      osc2.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("AudioContext pending chime blocked:", e);
    }
  };

  const playWaiterBellChime = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880.00, ctx.currentTime);
      gain.gain.setValueAtTime(0.45, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.85);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.85);
    } catch (e) {
      console.warn("AudioContext waiter chime blocked:", e);
    }
  };

  // Silent polling of orders every 10 seconds for real-time mobile order receipt & live alerts
  React.useEffect(() => {
    fetchHistoryOrders();
    const interval = setInterval(() => {
      fetch(`/api/tenants/${tenant.id}/orders`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setHistoryOrders(prev => {
              const prevMap = new Map(prev.map(o => [o.id, o]));
              data.forEach((newOrder: any) => {
                const oldOrder = prevMap.get(newOrder.id);
                // 1. New customer pending order placed
                if (!oldOrder && newOrder.orderStatus === "pending") {
                  const tblName = tables.find(t => t.id === newOrder.tableId)?.tableNumber || newOrder.tableId || "";
                  const msg = lang === 'ar'
                    ? `🛎️ طلب جديد معلق من طاولة ${tblName} بانتظار موافقتك!`
                    : `🛎️ New pending order from Table ${tblName} needs approval!`;
                  playPendingOrderChime();
                  setActiveNotifications(n => [...n, { id: newOrder.id + "-pending", message: msg, type: "pending" }]);
                }
                // 2. Kitchen marks order as ready -> Notify Waiter
                if (oldOrder && (oldOrder as any).orderStatus === "preparing" && newOrder.orderStatus === "ready") {
                  const tblName = tables.find(t => t.id === newOrder.tableId)?.tableNumber || newOrder.tableId || "";
                  const msg = lang === 'ar'
                    ? `🍽️ طلب طاولة ${tblName} جاهز في المطبخ للتسليم!`
                    : `🍽️ Table ${tblName} order is ready for delivery!`;
                  playWaiterBellChime();
                  setActiveNotifications(n => [...n, { id: newOrder.id + "-ready", message: msg, type: "ready" }]);
                }
              });
              return data;
            });
          }
        })
        .catch(err => console.error("Silent polling failed:", err));
    }, 3000);
    return () => clearInterval(interval);
  }, [tenant.id, tables, lang]);

  // Mobile hardware back button handling to close active modals instead of exiting the app
  const lastHasModalRef = React.useRef(false);
  React.useEffect(() => {
    const hasModal = !!(showWaiterOrderModal || waiterActiveTable || activeOrderSession || showMobileCart);

    const handlePopState = (e: PopStateEvent) => {
      setShowWaiterOrderModal(false);
      setWaiterCart([]);
      setWaiterActiveTable(null);
      setActiveOrderSession(null);
      setCart([]);
      setShowMobileCart(false);
    };

    if (hasModal && !lastHasModalRef.current) {
      window.history.pushState({ modalOpen: true }, "");
      lastHasModalRef.current = true;
    } else if (!hasModal && lastHasModalRef.current) {
      if (window.history.state?.modalOpen) {
        window.history.back();
      }
      lastHasModalRef.current = false;
    }

    if (hasModal) {
      window.addEventListener("popstate", handlePopState);
    }

    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, [showWaiterOrderModal, waiterActiveTable, activeOrderSession, showMobileCart]);

  const handleApproveOrder = async (orderId: string) => {
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: "preparing" })
      });
      if (res.ok) {
        const updated = await res.json();
        setHistoryOrders(prev => prev.map(o => o.id === orderId ? updated : o));
        onOrderCreated(updated); // triggers cashier modal display/printing if needed
        
        // Success sound chime
        try {
          const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
          const ctx = new AudioContextClass();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(523.25, ctx.currentTime);
          osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.1);
          osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.2);
          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start();
          osc.stop(ctx.currentTime + 0.45);
        } catch (e) {}
      }
    } catch (e) {
      console.error("Failed to approve order:", e);
    }
  };

  const handleRejectOrder = async (orderId: string) => {
    if (!confirm(posTranslations[lang].cancelConfirm)) return;
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderStatus: "cancelled" })
      });
      if (res.ok) {
        const updated = await res.json();
        setHistoryOrders(prev => prev.map(o => o.id === orderId ? updated : o));
      }
    } catch (e) {
      console.error("Failed to reject order:", e);
    }
  };

  const theme = getThemeClasses((tenant?.themeColor || 'indigo') as ThemeColor);

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchCat = selectedCategory === "all" || item.categoryId === selectedCategory;
      const matchSearch = item.nameAr.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.descriptionAr.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.nameEn || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.nameTr || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.descriptionEn || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.descriptionTr || "").toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch && item.isAvailable;
    });
  }, [items, selectedCategory, searchQuery]);

  // Cart Calculations
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }, [cart]);

  const taxRate = tenant.taxRate !== undefined && tenant.taxRate !== null ? tenant.taxRate : 15;
  const taxAmount = useMemo(() => {
    return Number(((subtotal * taxRate) / 100).toFixed(2));
  }, [subtotal, taxRate]);

  const total = useMemo(() => {
    const calc = subtotal + taxAmount - discountAmount;
    return calc > 0 ? Number(calc.toFixed(2)) : 0;
  }, [subtotal, taxAmount, discountAmount]);

  // Cart Actions
  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.itemId === item.id);
      if (existing) {
        return prev.map((i) => (i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      } else {
        return [
          ...prev,
          {
            id: `oi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            itemId: item.id,
            nameAr: item.nameAr,
            price: item.price,
            quantity: 1
          }
        ];
      }
    });
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart((prev) => {
      return prev
        .map((i) => {
          if (i.itemId === itemId) {
            const newQty = i.quantity + delta;
            return newQty > 0 ? { ...i, quantity: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as OrderItem[];
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((i) => i.itemId !== itemId));
  };

  const updateNotes = (itemId: string, notes: string) => {
    setCart((prev) => prev.map((i) => (i.itemId === itemId ? { ...i, notes } : i)));
  };

  const clearCart = () => {
    if (cart.length === 0) return;
    if (confirm(posTranslations[lang].clearCartConfirm)) {
      setCart([]);
      setDiscountAmount(0);
    }
  };

  // Submit Order
  const handleCheckout = async (statusOverride?: 'paid' | 'pending') => {
    if (cart.length === 0) return;

    // Shift Enforcement: Require open shift before completing sales for cashiers in non-lite plans
    if (!activeShift && currentUser?.role !== 'waiter' && tenant.subscriptionPlan !== 'lite' && statusOverride !== 'pending') {
      alert(lang === 'ar'
        ? "⚠️ يرجى فتح وردية الصندوق أولاً قبل بدء عمليات البيع وإصدار الفواتير!"
        : "⚠️ Please open a cash shift first before processing sales!");
      setShiftMode('open');
      setShowShiftModal(true);
      return;
    }

    if (orderType === "dine_in" && !selectedTable) {
      alert(posTranslations[lang].selectTableAlert);
      return;
    }

    const finalDriverName = orderType === "delivery"
      ? (selectedDriverName === "AUTO"
          ? (deliveryDrivers[0]?.name || undefined)
          : (selectedDriverName || undefined))
      : undefined;

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType,
          tableNumber: orderType === "dine_in" ? selectedTable : undefined,
          customerName: customerName || (orderType === "dine_in" ? `${posTranslations[lang].dineInLabel} ${selectedTable}` : posTranslations[lang].takeawayLabel),
          customerPhone,
          customerAddress: orderType === "delivery" ? customerAddress : undefined,
          deliveryDriverName: finalDriverName,
          items: cart,
          subtotal,
          taxAmount,
          discountAmount,
          total,
          paymentMethod: statusOverride === 'pending' ? 'pending' : paymentMethod,
          paymentStatus: statusOverride === 'pending' ? 'pending' : 'paid',
          cashierName: currentUser?.name || posTranslations[lang].generalCashier,
          shiftId: activeShift?.id || null
        })
      });

      const newOrder = await res.json();
      if (!res.ok) throw new Error(newOrder.error || (lang === 'ar' ? "فشل في إتمام الطلب" : lang === 'tr' ? "Sipariş tamamlanamadı" : "Failed to place order"));

      // Trigger Confetti!
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (e) {}

      onOrderCreated(newOrder);
      setCompletedOrder(newOrder);
      
      // Auto update table status to occupied if it was dine-in
      if (orderType === "dine_in" && selectedTable) {
        const tblObj = tables.find(t => t.tableNumber === selectedTable);
        if (tblObj) {
          onUpdateTableStatus(tblObj.id, "occupied");
        }
      }

      // Reset cart
      setCart([]);
      setCustomerName("");
      setCustomerPhone("");
      setCustomerAddress("");
      setSelectedDriverName("");
      setDiscountAmount(0);
      setActiveOrderSession(null);

      // Redirect waiter to tables view
      if (currentUser?.role === 'waiter') {
        setPosMode("tables");
      }
    } catch (err: any) {
      console.error("Order submission error:", err);
      
      const isNetworkError = !navigator.onLine || 
                            err.message.includes("Failed to fetch") || 
                            err.message.includes("network error") || 
                            err.message.includes("NetworkError") ||
                            err.message.includes("Failed to execute 'fetch'");
                            
      if (isNetworkError) {
        const offlineId = `offline-${Date.now()}`;
        const offlineOrder = {
          id: offlineId,
          orderNumber: `OFF-${Math.floor(1000 + Math.random() * 9000)}`,
          orderType,
          tableNumber: orderType === "dine_in" ? selectedTable : undefined,
          customerName: customerName || (orderType === "dine_in" ? `${posTranslations[lang].dineInLabel} ${selectedTable}` : posTranslations[lang].takeawayLabel),
          customerPhone,
          customerAddress: orderType === "delivery" ? customerAddress : undefined,
          items: cart.map(i => ({
            ...i,
            itemId: i.itemId,
            nameAr: i.nameAr,
            price: Number(i.price),
            quantity: Number(i.quantity)
          })),
          subtotal,
          taxAmount,
          discountAmount,
          total,
          paymentMethod: statusOverride === 'pending' ? 'pending' : paymentMethod,
          paymentStatus: statusOverride === 'pending' ? 'pending' : 'paid',
          orderStatus: 'pending',
          createdAt: new Date().toISOString(),
          isOffline: true
        };

        const queue = JSON.parse(localStorage.getItem("offline_orders_queue") || "[]");
        queue.push(offlineOrder);
        localStorage.setItem("offline_orders_queue", JSON.stringify(queue));

        try {
          confetti({
            particleCount: 50,
            spread: 50,
            origin: { y: 0.6 }
          });
        } catch (e) {}

        onOrderCreated(offlineOrder as any);
        setCompletedOrder(offlineOrder as any);
        
        // Auto update table status to occupied if it was dine-in
        if (orderType === "dine_in" && selectedTable) {
          const tblObj = tables.find(t => t.tableNumber === selectedTable);
          if (tblObj) {
            onUpdateTableStatus(tblObj.id, "occupied");
          }
        }

        setCart([]);
        setDiscountAmount(0);
        setCustomerName("");
        setCustomerPhone("");
        setCustomerAddress("");
        setActiveOrderSession(null);
        
        setOfflineQueueCount(queue.length);

        // Redirect waiter to tables view
        if (currentUser?.role === 'waiter') {
          setPosMode("tables");
        }
        
        alert(lang === 'ar' 
          ? "🔴 انقطع الاتصال بالإنترنت! تم حفظ الفاتورة محلياً بنجاح وسنقوم بمزامنتها تلقائياً عند عودة الشبكة. يمكنك الاستمرار في العمل وطباعة الفاتورة."
          : "🔴 Connection offline! Order saved locally. It will sync automatically when connection returns. You can continue selling and printing receipts."
        );
        setIsSubmitting(false);
        return;
      }
      
      alert(err.message || (lang === 'ar' ? "حدث خطأ في الاتصال" : lang === 'tr' ? "Bağlantı hatası oluştu" : "Connection error occurred"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintDraft = () => {
    if (cart.length === 0) {
      alert(lang === 'ar' ? "يرجى إضافة أصناف إلى السلة أولاً لطباعة الفاتورة المبدئية" : lang === 'tr' ? "Lütfen taslak fatura yazdırmak için önce sepete ürün ekleyin" : "Please add items to cart first to print draft invoice");
      return;
    }
    const draftOrder: Order = {
      id: `draft-${Date.now()}`,
      orderNumber: `#DRAFT-${Math.floor(1000 + Math.random() * 9000)}`,
      tenantId: tenant.id,
      orderType,
      tableNumber: orderType === "dine_in" ? selectedTable : undefined,
      customerName: customerName || (orderType === "dine_in" ? `${posTranslations[lang].dineInLabel} ${selectedTable}` : posTranslations[lang].takeawayLabel),
      customerPhone,
      customerAddress: orderType === "delivery" ? customerAddress : undefined,
      items: cart,
      subtotal,
      taxAmount,
      discountAmount,
      total,
      paymentMethod: paymentMethod,
      paymentStatus: "pending",
      orderStatus: "preparing",
      createdAt: new Date().toLocaleTimeString(lang === 'ar' ? 'ar-SA' : lang === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' }),
      cashierName: posTranslations[lang].reviewInvoice
    };
    setIsDraftPrint(true);
    setCompletedOrder(draftOrder);
  };

  const fetchHistoryOrders = async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch(`/api/tenants/${tenant.id}/orders`);
      if (res.ok) {
        const data = await res.json();
        setHistoryOrders(data);
      }
    } catch (e) {
      console.error("Failed to fetch orders:", e);
    } finally {
      setHistoryLoading(false);
    }
  };

  const renderCart = (isMobile = false) => {
    return (
      <div className={`flex flex-col h-full overflow-hidden ${isMobile ? 'bg-white' : ''}`}>
        {/* Cart Header */}
        <div className="p-4 bg-slate-100 text-slate-800 flex items-center justify-between border-b border-slate-200">
          <div className="flex items-center gap-2">
            {isMobile && (
              <button
                onClick={() => setShowMobileCart(false)}
                className="p-1.5 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-slate-700 cursor-pointer ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <div className="w-8 h-8 rounded-lg bg-white text-indigo-600 border border-slate-200 flex items-center justify-center shadow-2xs">
              <ShoppingCart className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">{posTranslations[lang].cartTitle}</h3>
              <p className="text-[9px] text-slate-500">{posTranslations[lang].totalItems}: {cart.reduce((sum, i) => sum + i.quantity, 0)}</p>
            </div>
          </div>
          
          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-rose-50 transition-colors font-bold border border-rose-200"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{posTranslations[lang].clearBtn}</span>
            </button>
          )}
        </div>
        {/* Order Type Selector Tabs */}
        <div className="p-3 bg-slate-50 border-b border-slate-200 space-y-3">
          {activeOrderSession !== null ? (
            <div className="p-2.5 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between text-xs font-black text-indigo-950">
              <div className="flex items-center gap-2">
                <span className="text-sm shrink-0">
                  {orderType === "dine_in" ? "🍽️" : orderType === "takeaway" ? "🛍️" : "🛵"}
                </span>
                <span>
                  {orderType === "dine_in" 
                    ? `طاولة رقم ${selectedTable}` 
                    : orderType === "takeaway" 
                    ? "طلب سفري" 
                    : "طلب توصيل"}
                </span>
              </div>
              <span className="text-[9px] bg-indigo-150 text-indigo-800 px-2 py-0.5 rounded-full font-black uppercase">
                جلسة طلب مقفلة
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/70 rounded-xl">
            <button
              onClick={() => setOrderType("dine_in")}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                orderType === "dine_in"
                  ? `${theme.primaryBg} text-white shadow-sm`
                  : "text-slate-600 hover:bg-white/70"
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5" />
              <span>{posTranslations[lang].dineIn}</span>
            </button>

            <button
              onClick={() => setOrderType("takeaway")}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                orderType === "takeaway"
                  ? `${theme.primaryBg} text-white shadow-sm`
                  : "text-slate-600 hover:bg-white/70"
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{posTranslations[lang].takeaway}</span>
            </button>

            <button
              onClick={() => setOrderType("delivery")}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold transition-all ${
                orderType === "delivery"
                  ? `${theme.primaryBg} text-white shadow-sm`
                  : "text-slate-600 hover:bg-white/70"
              }`}
            >
              <Bike className="w-3.5 h-3.5" />
              <span>{posTranslations[lang].delivery}</span>
            </button>
          </div>
          )}

          {/* Conditional Inputs based on Order Type */}
          {orderType === "dine_in" ? (
            activeOrderSession === null && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span>{posTranslations[lang].selectTable}</span>
                <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-sans">
                  {tables.filter(t => t.status === "available").length} {posTranslations[lang].tablesAvailable}
                </span>
              </div>
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto p-2 border border-slate-200 dark:border-slate-700/50 rounded-2xl bg-slate-50/30 dark:bg-slate-900/5 no-scrollbar">
                {tables.map((t) => {
                  const isSelected = selectedTable === t.tableNumber;
                  const statusDot = {
                    available: "bg-emerald-500",
                    occupied: "bg-rose-500",
                    reserved: "bg-blue-500",
                    needs_cleaning: "bg-amber-500"
                  }[t.status] || "bg-slate-400";

                  const badgeStyles = isSelected
                    ? "bg-white/20 text-white border-transparent"
                    : {
                        available: "bg-emerald-500/10 text-emerald-700 border-emerald-500/15 dark:bg-emerald-500/5 dark:text-emerald-400 dark:border-emerald-500/10",
                        occupied: "bg-rose-500/10 text-rose-700 border-rose-500/15 dark:bg-rose-500/5 dark:text-rose-400 dark:border-rose-500/10",
                        reserved: "bg-blue-500/10 text-blue-700 border-blue-500/15 dark:bg-blue-500/5 dark:text-blue-400 dark:border-blue-500/10",
                        needs_cleaning: "bg-amber-500/10 text-amber-700 border-amber-500/15 dark:bg-amber-500/5 dark:text-amber-400 dark:border-amber-500/10"
                      }[t.status] || "bg-slate-100 text-slate-700 border-slate-200";

                  const buttonStyles = isSelected
                    ? "bg-gradient-to-br from-indigo-600 to-indigo-700 text-white border-indigo-600 shadow-sm scale-98"
                    : "bg-white hover:bg-slate-50 text-slate-800 border-slate-200/80 dark:bg-slate-800 dark:hover:bg-slate-750 dark:border-slate-750 dark:text-slate-200 hover:border-indigo-500/30";

                  const labelAr = {
                    available: "متاح",
                    occupied: "مشغول",
                    reserved: "محجوز",
                    needs_cleaning: "تنظيف"
                  }[t.status] || "";

                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTable(t.tableNumber)}
                      className={`py-2 px-1 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-3xs duration-200 relative overflow-hidden ${buttonStyles}`}
                    >
                      <span className="font-sans text-[10px] font-black tracking-wide">
                        {posTranslations[lang].table} {t.tableNumber}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold border flex items-center justify-center gap-1 shrink-0 ${badgeStyles}`}>
                        <span className={`w-1 h-1 rounded-full shrink-0 ${isSelected ? 'bg-white' : statusDot}`} />
                        <span>{labelAr}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
            )
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder={posTranslations[lang].customerNamePlaceholder}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                />
                <input
                  type="text"
                  placeholder={posTranslations[lang].phonePlaceholder}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                />
              </div>
              {orderType === "delivery" && (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder={posTranslations[lang].addressPlaceholder}
                    value={customerAddress}
                    onChange={(e) => setCustomerAddress(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-emerald-500 outline-none"
                  />
                  <div className="flex items-center gap-2 p-2 bg-sky-50 dark:bg-sky-950/30 rounded-xl border border-sky-200 dark:border-sky-800/50">
                    <Bike className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                    <select
                      value={selectedDriverName}
                      onChange={(e) => setSelectedDriverName(e.target.value)}
                      className="w-full text-xs font-bold bg-transparent text-slate-800 dark:text-slate-200 outline-none cursor-pointer"
                    >
                      <option value="" className="text-slate-800 dark:bg-slate-900">
                        ⚡ {lang === 'ar' ? 'تعيين تلقائي (أول سائق متاح / شاشة السائقين)' : 'Auto-assign available driver'}
                      </option>
                      {deliveryDrivers.map((driver) => (
                        <option key={driver.id} value={driver.name} className="text-slate-800 dark:bg-slate-900">
                          🛵 {driver.name} {driver.phone ? `(${driver.phone})` : ''}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Cart Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 divide-y divide-slate-100 dark:divide-slate-800">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400 space-y-3">
              <ShoppingCart className="w-12 h-12 stroke-1 text-slate-300 dark:text-slate-700" />
              <div>
                <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
                  {lang === 'ar' ? 'السلة فارغة حالياً' : lang === 'tr' ? 'Sepetiniz boş' : 'Cart is empty'}
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  {lang === 'ar' ? 'اضغط على أي صنف من قائمة المنيو لإضافته هنا' : lang === 'tr' ? 'Eklemek için menüden bir ürüne tıklayın' : 'Click any item from the menu to add it here'}
                </p>
              </div>
            </div>
          ) : (
            cart.map((item) => {
              const menuItem = items.find(i => i.id === item.itemId);
              const itemName = menuItem 
                ? (lang === 'en' && menuItem.nameEn ? menuItem.nameEn : lang === 'tr' && menuItem.nameTr ? menuItem.nameTr : menuItem.nameAr)
                : item.nameAr;
              return (
                <div key={item.id} className="pt-3 first:pt-0 flex items-center justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white truncate">{itemName}</h4>
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                        {(item.price * item.quantity).toFixed(0)} {tenant.currency}
                      </span>
                    </div>
                    <p className={`text-[10px] text-slate-400 ${lang === 'ar' ? 'text-right' : 'text-left'}`}>{item.price} {tenant.currency} / {lang === 'ar' ? 'للصنف' : lang === 'tr' ? 'adet' : 'item'}</p>
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'ملاحظات (بدون بصل، إكسترا صوص...)' : lang === 'tr' ? 'Notlar (soğansız, ekstra sos...)' : 'Notes (no onions, extra sauce...)'}
                      value={item.notes || ""}
                      onChange={(e) => updateNotes(item.itemId, e.target.value)}
                      className="w-full mt-1 px-2 py-0.5 text-[9px] rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Quantity Control Buttons */}
                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl shrink-0">
                    <button
                      onClick={() => updateQuantity(item.itemId, -1)}
                      className="w-6 h-6 rounded-lg bg-white dark:bg-slate-700 text-slate-700 dark:text-white flex items-center justify-center hover:bg-slate-200 transition-colors shadow-sm text-xs font-bold"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-bold text-xs text-slate-900 dark:text-white">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(item.itemId, 1)}
                      className={`w-6 h-6 rounded-lg ${theme.primaryBg} text-white flex items-center justify-center hover:opacity-90 transition-colors shadow-sm text-xs font-bold`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.itemId)}
                    className="text-slate-400 hover:text-rose-500 p-1 rounded transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Financial Footer & Payment */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 space-y-3">
          
          {/* Summary Breakdown */}
          <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
            <div className="flex justify-between">
              <span>{posTranslations[lang].subtotal}</span>
              <span className="font-semibold">{subtotal.toFixed(2)} {tenant.currency}</span>
            </div>
            <div className="flex justify-between">
              <span>{posTranslations[lang].vat} ({taxRate}%):</span>
              <span className="font-semibold">{taxAmount.toFixed(2)} {tenant.currency}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>{posTranslations[lang].discount}</span>
              <div className="flex items-center gap-1 w-24">
                <input
                  type="number"
                  min="0"
                  max={subtotal}
                  value={discountAmount || ""}
                  onChange={(e) => setDiscountAmount(Number(e.target.value) || 0)}
                  placeholder="0"
                  className="w-full px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-left font-mono text-xs outline-none"
                />
                <span className="text-[10px]">{tenant.currency}</span>
              </div>
            </div>
            <div className="flex justify-between text-sm font-black text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
              <span>{posTranslations[lang].totalRequired}</span>
              <span className="text-base text-emerald-600 dark:text-emerald-400">{total.toFixed(2)} {tenant.currency}</span>
            </div>
          </div>

          {/* Payment Method Tabs */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-slate-500 dark:text-slate-400">{posTranslations[lang].paymentMethod}</label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                onClick={() => setPaymentMethod("cash")}
                className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  paymentMethod === "cash"
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-md"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-500"
                }`}
              >
                <Banknote className="w-3.5 h-3.5" />
                <span>{posTranslations[lang].cash}</span>
              </button>

              <button
                onClick={() => setPaymentMethod("card")}
                className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                  paymentMethod === "card"
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-500"
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>{posTranslations[lang].card}</span>
              </button>

              <button
                onClick={() => setPaymentMethod("pending")}
                className={`flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-bold border transition-all ${
                  paymentMethod === "pending"
                    ? "bg-amber-600 text-white border-amber-600 shadow-md"
                    : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-500"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>{posTranslations[lang].deferred}</span>
              </button>
            </div>
          </div>

          {/* Main Action Buttons */}
          <div className="grid grid-cols-12 gap-2 pt-1">
            <button
              onClick={handlePrintDraft}
              disabled={cart.length === 0 || isSubmitting}
              className="col-span-3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs border border-slate-300 dark:border-slate-700 transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 disabled:opacity-40"
              title={posTranslations[lang].draftInvoice}
            >
              <PrinterIcon className="w-4 h-4 text-slate-600 dark:text-slate-400" />
              <span>{posTranslations[lang].draftInvoice}</span>
            </button>

            <button
              onClick={() => handleCheckout('pending')}
              disabled={cart.length === 0 || isSubmitting}
              className="col-span-3 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-800 font-bold text-xs transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 disabled:opacity-40"
              title={currentUser?.role === 'waiter' ? (lang === 'ar' ? "إرسال للمطبخ" : "Send to Kitchen") : posTranslations[lang].holdInvoice}
            >
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              <span>{currentUser?.role === 'waiter' ? (lang === 'ar' ? "إرسال للمطبخ" : "Send to Kitchen") : posTranslations[lang].holdInvoice}</span>
            </button>

            <button
              onClick={() => handleCheckout()}
              disabled={cart.length === 0 || isSubmitting}
              className={`col-span-6 py-3 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5 disabled:opacity-40`}
            >
              {isSubmitting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>{posTranslations[lang].completing}</span>
                </>
              ) : (
                <>
                  <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="truncate">
                    {currentUser?.role === "waiter" 
                      ? (lang === 'ar' ? 'تأكيد وإرسال الطلب' : 'Confirm & Send Order')
                      : `${posTranslations[lang].completeAndPrint} (${total.toFixed(0)} ${tenant.currency})`}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };


  const handleWaiterUpdateTableStatus = async (tableId: string, status: "available" | "occupied" | "reserved" | "needs_cleaning") => {
    if (!waiterActiveTable) return;
    onUpdateTableStatus(tableId, status);
    setWaiterActiveTable(prev => prev ? { ...prev, status } : null);
  };

  const handleWaiterSubmitOrder = async () => {
    if (waiterCart.length === 0 || !waiterActiveTable) return;
    setWaiterSubmitting(true);
    
    const subtotal = waiterCart.reduce((sum, i) => sum + (Number(i.price) * i.quantity), 0);
    const taxAmount = Number((subtotal * 0.15).toFixed(2));
    const finalTotal = Number((subtotal + taxAmount).toFixed(2));

    try {
      const res = await fetch(`/api/tenants/${tenant.id}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType: "dine_in",
          tableNumber: waiterActiveTable.tableNumber,
          customerName: `طاولة ${waiterActiveTable.tableNumber}`,
          items: waiterCart,
          subtotal,
          taxAmount,
          discountAmount: 0,
          total: finalTotal,
          paymentMethod: "pending",
          paymentStatus: "pending",
          orderStatus: "pending",
          cashierName: currentUser?.name || "ويتر الصالة"
        })
      });

      if (res.ok) {
        const newOrder = await res.json();
        onOrderCreated(newOrder);
        setHistoryOrders(prev => [newOrder, ...prev]);
        onUpdateTableStatus(waiterActiveTable.id, "occupied");
        
        setWaiterCart([]);
        setShowWaiterOrderModal(false);
        setWaiterActiveTable(null);
        alert("✅ تم إرسال الطلب للمطبخ بنجاح!");
      } else {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to place order");
      }
    } catch (e: any) {
      console.error("Waiter order error:", e);
      alert("❌ حدث خطأ أثناء إرسال الطلب: " + e.message);
    } finally {
      setWaiterSubmitting(false);
    }
  };

  const renderWaiterView = () => {
    const filteredTables = tables.filter(t => {
      if (waiterFilterStatus === "all") return true;
      return t.status === waiterFilterStatus;
    });

    const getCount = (status: string) => tables.filter(t => t.status === status).length;

    const labelAr = {
      available: "متاح",
      occupied: "مشغول",
      reserved: "محجوز",
      needs_cleaning: "تحتاج تنظيف"
    };

    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-24 font-sans select-none" dir="rtl">
        {/* Waiter Header Card */}
        <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-lg relative overflow-hidden flex items-center justify-between">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl border border-white/10 overflow-hidden">
              <RestaurantLogo logo={tenant.logo} />
            </div>
            <div>
              <h2 className="text-base font-black tracking-wide text-white">
                {lang === 'ar' ? 'شاشة الويتر والخدمة الذكية' : 'Smart Waiter Dashboard'}
              </h2>
              <p className="text-[10px] text-indigo-200 mt-0.5">
                {lang === 'ar' 
                  ? `الويتر: ${currentUser?.name || "مقدم الخدمة"} | ${tenant.nameAr}` 
                  : `Server: ${currentUser?.name || "Waiter"} | ${tenant.nameEn || tenant.nameAr}`}
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {lang === 'ar' ? 'متصل بالصالون' : 'Active'}
          </span>
        </div>

        {/* Table Filters Scrollable Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setWaiterFilterStatus("all")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 cursor-pointer ${
              waiterFilterStatus === "all"
                ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-900 shadow-sm"
                : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200"
            }`}
          >
            {lang === 'ar' ? 'الكل' : 'All'} ({tables.length})
          </button>
          <button
            onClick={() => setWaiterFilterStatus("available")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5 cursor-pointer ${
              waiterFilterStatus === "available"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                : "bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100/60"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            {lang === 'ar' ? 'متاح' : 'Available'} ({getCount("available")})
          </button>
          <button
            onClick={() => setWaiterFilterStatus("occupied")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5 cursor-pointer ${
              waiterFilterStatus === "occupied"
                ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                : "bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100/60"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            {lang === 'ar' ? 'مشغول' : 'Occupied'} ({getCount("occupied")})
          </button>
          <button
            onClick={() => setWaiterFilterStatus("reserved")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5 cursor-pointer ${
              waiterFilterStatus === "reserved"
                ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                : "bg-blue-50 text-blue-700 border-blue-100 hover:bg-blue-100/60"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            {lang === 'ar' ? 'محجوز' : 'Reserved'} ({getCount("reserved")})
          </button>
          <button
            onClick={() => setWaiterFilterStatus("needs_cleaning")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shrink-0 flex items-center gap-1.5 cursor-pointer ${
              waiterFilterStatus === "needs_cleaning"
                ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                : "bg-amber-50 text-amber-700 border-amber-100 hover:bg-amber-100/60"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            {lang === 'ar' ? 'تحتاج لتنظيف' : 'Needs Cleaning'} ({getCount("needs_cleaning")})
          </button>
        </div>

        {/* Waiter Tables Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
          {filteredTables.map((t) => {
            const hasReadyOrder = historyOrders.some(o => 
              (o.tableId === t.id || o.tableId === t.tableNumber || o.tableNumber === t.tableNumber) && 
              o.orderStatus === "ready"
            );
            
            const hasPendingOrder = historyOrders.some(o => 
              (o.tableId === t.id || o.tableId === t.tableNumber || o.tableNumber === t.tableNumber) && 
              (o.orderStatus === "pending" || o.orderStatus === "preparing")
            );

            const statusDot = {
              available: "bg-emerald-500",
              occupied: "bg-rose-500",
              reserved: "bg-blue-500",
              needs_cleaning: "bg-amber-500"
            };

            const statusStyles = {
              available: "bg-emerald-50/50 border-emerald-200 text-emerald-800",
              occupied: "bg-rose-50/50 border-rose-200 text-rose-800",
              reserved: "bg-blue-50/50 border-blue-200 text-blue-800",
              needs_cleaning: "bg-amber-50/50 border-amber-200 text-amber-800"
            };

            return (
              <button
                key={t.id}
                onClick={() => setWaiterActiveTable(t)}
                className={`p-5 rounded-3xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer shadow-3xs relative overflow-hidden active:scale-98 ${
                  hasReadyOrder
                    ? "bg-emerald-100 border-emerald-550 animate-pulse ring-4 ring-emerald-500/30 text-emerald-950 font-black shadow-md scale-102"
                    : statusStyles[t.status] || "bg-slate-50 text-slate-700 border-slate-200"
                }`}
              >
                {/* Status indicator on top corner */}
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-white/80 px-2 py-0.5 rounded-full border border-slate-100">
                  <span className={`w-1.5 h-1.5 rounded-full ${statusDot[t.status]}`} />
                  <span className="text-[8px] font-black text-slate-700">{labelAr[t.status]}</span>
                </div>

                {hasReadyOrder && (
                  <div className="absolute -left-6 top-3 bg-rose-500 text-white text-[8px] font-black px-6 py-0.5 -rotate-45 shadow-sm uppercase tracking-widest animate-bounce">
                    جاهز 🔔
                  </div>
                )}

                <span className="text-[10px] text-slate-400 font-bold uppercase mt-2">
                  {lang === 'ar' ? 'طاولة' : 'Table'}
                </span>
                <span className="text-4xl font-mono font-black leading-none text-slate-900">
                  {t.tableNumber}
                </span>
                <span className="text-[9px] text-slate-500 font-medium">
                  👥 {t.capacity} {lang === 'ar' ? 'كراسي' : 'Seats'}
                </span>

                {/* Badges for active orders */}
                {hasReadyOrder ? (
                  <span className="mt-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[8px] font-black uppercase">
                    وجبة جاهزة للتوصيل
                  </span>
                ) : hasPendingOrder ? (
                  <span className="mt-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 text-[8px] font-bold">
                    تحت التحضير
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Empty State */}
        {filteredTables.length === 0 && (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
            <span className="text-4xl">🍽️</span>
            <p className="text-sm font-bold text-slate-800">لا توجد طاولات تطابق اختيارك</p>
          </div>
        )}

        {/* Table Action Sheet (Bottom Drawer style on mobile, popup on desktop) */}
        {waiterActiveTable && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl w-full max-w-md p-6 relative space-y-6 animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 duration-300">
              <button
                onClick={() => setWaiterActiveTable(null)}
                className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="text-center space-y-1">
                <span className="text-4xl">🍽️</span>
                <h3 className="text-xl font-black text-slate-900">
                  {lang === 'ar' ? `إدارة طاولة رقم ${waiterActiveTable.tableNumber}` : `Manage Table ${waiterActiveTable.tableNumber}`}
                </h3>
                <p className="text-xs text-slate-500">
                  السعة: {waiterActiveTable.capacity} كراسي | الحالة الحالية: <strong className="text-indigo-600">{labelAr[waiterActiveTable.status]}</strong>
                </p>
              </div>

              {/* Status Stepper buttons (1-click status update) */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider text-right">{lang === 'ar' ? 'تحديث حالة الطاولة:' : 'Update Table Status:'}</h4>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => handleWaiterUpdateTableStatus(waiterActiveTable.id, "available")}
                    className={`py-3 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      waiterActiveTable.status === "available"
                        ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                        : "bg-emerald-50/50 hover:bg-emerald-100/50 text-emerald-800 border-emerald-100"
                    }`}
                  >
                    <span>🟢</span>
                    <span>{lang === 'ar' ? 'متاح' : 'Available'}</span>
                  </button>
                  <button
                    onClick={() => handleWaiterUpdateTableStatus(waiterActiveTable.id, "occupied")}
                    className={`py-3 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      waiterActiveTable.status === "occupied"
                        ? "bg-rose-600 text-white border-rose-600 shadow-sm"
                        : "bg-rose-50/50 hover:bg-rose-100/50 text-rose-800 border-rose-100"
                    }`}
                  >
                    <span>🔴</span>
                    <span>{lang === 'ar' ? 'مشغول' : 'Occupied'}</span>
                  </button>
                  <button
                    onClick={() => handleWaiterUpdateTableStatus(waiterActiveTable.id, "reserved")}
                    className={`py-3 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      waiterActiveTable.status === "reserved"
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-blue-50/50 hover:bg-blue-100/50 text-blue-800 border-blue-100"
                    }`}
                  >
                    <span>🔵</span>
                    <span>{lang === 'ar' ? 'محجوز' : 'Reserved'}</span>
                  </button>
                  <button
                    onClick={() => handleWaiterUpdateTableStatus(waiterActiveTable.id, "needs_cleaning")}
                    className={`py-3 px-2.5 rounded-xl border text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      waiterActiveTable.status === "needs_cleaning"
                        ? "bg-amber-600 text-white border-amber-600 shadow-sm"
                        : "bg-amber-50/50 hover:bg-amber-100/50 text-amber-800 border-amber-100"
                    }`}
                  >
                    <span>🟡</span>
                    <span>{lang === 'ar' ? 'تحتاج تنظيف' : 'Needs Cleaning'}</span>
                  </button>
                </div>
              </div>

              {/* Ready / active orders for this table */}
              {(() => {
                const tableOrders = historyOrders.filter(o => 
                  (o.tableId === waiterActiveTable.id || o.tableId === waiterActiveTable.tableNumber || o.tableNumber === waiterActiveTable.tableNumber) &&
                  o.orderStatus !== "delivered" && o.orderStatus !== "cancelled"
                );

                if (tableOrders.length === 0) return null;

                return (
                  <div className="space-y-2 border-t border-slate-100 pt-4 text-right">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{lang === 'ar' ? 'الطلبات النشطة للطاولة:' : 'Active Table Orders:'}</h4>
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                      {tableOrders.map(order => (
                        <div key={order.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                          <div className="text-right">
                            <div className="flex items-center gap-1.5 font-bold">
                              <span>طلب #{order.orderNumber}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                                order.orderStatus === "ready"
                                  ? "bg-emerald-500 text-white animate-pulse"
                                  : "bg-amber-100 text-amber-855"
                              }`}>
                                {order.orderStatus === "ready" ? "جاهز للتسليم 🔔" : "تحت التحضير"}
                              </span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-1">{order.items.map(i => `${i.nameAr} x${i.quantity}`).join("، ")}</p>
                          </div>

                          {order.orderStatus === "ready" && (
                            <button
                              onClick={async () => {
                                const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}`, {
                                  method: "PUT",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ orderStatus: "delivered" })
                                });
                                if (res.ok) {
                                  const updated = await res.json();
                                  setHistoryOrders(prev => prev.map(o => o.id === order.id ? updated : o));
                                }
                              }}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[10px] shadow-sm cursor-pointer transition-colors flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>توصيل</span>
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* Big Order Action Buttons */}
              <div className="border-t border-slate-100 pt-4 flex gap-2">
                <button
                  onClick={() => {
                    setWaiterCart([]);
                    setShowWaiterOrderModal(true);
                  }}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black rounded-2xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{lang === 'ar' ? 'تسجيل طلب جديد للطاولة' : 'Take New Order'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dedicated Fullscreen Ordering Drawer Overlay */}
        {showWaiterOrderModal && waiterActiveTable && (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end animate-in fade-in duration-200" dir="rtl">
            <div className="bg-slate-50 w-full max-w-lg h-full flex flex-col shadow-2xl relative slide-in-from-left duration-300 font-sans">
              
              {/* Overlay Header */}
              <div className="bg-white border-b border-slate-205 p-4 flex items-center justify-between shadow-xs">
                <div className="text-right">
                  <h3 className="text-sm font-black text-slate-900">
                    {lang === 'ar' ? `إضافة طلب جديد للـطاولة ${waiterActiveTable.tableNumber}` : `New Order - Table ${waiterActiveTable.tableNumber}`}
                  </h3>
                  <p className="text-[10px] text-slate-500">اختر الوجبات والمشروبات لإرسالها للمطبخ</p>
                </div>
                <button
                  onClick={() => {
                    setShowWaiterOrderModal(false);
                    setWaiterCart([]);
                  }}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search & Categories Horizontal Scroll */}
              <div className="bg-white border-b border-slate-100 p-3 space-y-3 shrink-0">
                {/* Search Bar */}
                <div className="relative">
                  <span className="absolute right-3 top-2 text-slate-400 text-sm">🔍</span>
                  <input
                    type="text"
                    placeholder="ابحث عن صنف..."
                    value={waiterSearch}
                    onChange={(e) => setWaiterSearch(e.target.value)}
                    className="w-full pr-9 pl-3 py-1.5 text-xs border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-right text-slate-900"
                  />
                </div>

                {/* Categories */}
                <div className="flex items-center gap-1 overflow-x-auto pb-1 no-scrollbar">
                  <button
                    onClick={() => setWaiterCategory("all")}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all shrink-0 cursor-pointer ${
                      waiterCategory === "all"
                        ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {lang === 'ar' ? 'الكل' : 'All'}
                  </button>
                  {categories.map(cat => {
                    const count = items.filter(i => i.categoryId === cat.id && i.isAvailable).length;
                    if (count === 0) return null;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => setWaiterCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition-all shrink-0 cursor-pointer ${
                          waiterCategory === cat.id
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-sm"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {lang === 'en' && cat.nameEn ? cat.nameEn : cat.nameAr}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Items List scrollable container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
                {items.filter(item => {
                  if (!item.isAvailable) return false;
                  const matchCategory = waiterCategory === "all" || item.categoryId === waiterCategory;
                  const matchSearch = waiterSearch.trim() === "" || 
                                      item.nameAr.toLowerCase().includes(waiterSearch.toLowerCase()) ||
                                      (item.nameEn && item.nameEn.toLowerCase().includes(waiterSearch.toLowerCase()));
                  return matchCategory && matchSearch;
                }).map(item => {
                  const cartItem = waiterCart.find(i => i.itemId === item.id);
                  const qty = cartItem?.quantity || 0;

                  const handleAdd = () => {
                    setWaiterCart(prev => {
                      const exist = prev.find(i => i.itemId === item.id);
                      if (exist) {
                        return prev.map(i => i.itemId === item.id ? { ...i, quantity: i.quantity + 1 } : i);
                      }
                      return [...prev, {
                        id: `oi-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
                        itemId: item.id,
                        nameAr: item.nameAr,
                        price: item.price,
                        quantity: 1
                      }];
                    });
                  };

                  const handleSub = () => {
                    setWaiterCart(prev => {
                      const exist = prev.find(i => i.itemId === item.id);
                      if (exist && exist.quantity > 1) {
                        return prev.map(i => i.itemId === item.id ? { ...i, quantity: i.quantity - 1 } : i);
                      }
                      return prev.filter(i => i.itemId !== item.id);
                    });
                  };

                  return (
                    <div key={item.id} className="bg-white border border-slate-150 p-3 rounded-2xl flex items-center justify-between gap-3 shadow-3xs text-right">
                      {/* Image / Fallback */}
                      <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-100 flex items-center justify-center text-xl shrink-0 overflow-hidden">
                        <img
                          src={item.image && item.image.trim() !== "" ? item.image : (tenant.logo || "/logo.jpg")}
                          onError={(e) => { (e.target as HTMLImageElement).src = (tenant.logo || "/logo.jpg"); }}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      </div>
                      
                      {/* Details */}
                      <div className="flex-1 text-right min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 truncate">{lang === 'en' && item.nameEn ? item.nameEn : item.nameAr}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 truncate">{lang === 'en' && item.descriptionEn ? item.descriptionEn : item.descriptionAr}</p>
                        <p className="text-[11px] font-black text-indigo-600 mt-1 font-sans">{item.price} {tenant.currency}</p>
                      </div>

                      {/* Stepper controls */}
                      <div className="shrink-0">
                        {qty === 0 ? (
                          <button
                            onClick={handleAdd}
                            className="px-4 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-black hover:bg-slate-850 cursor-pointer shadow-sm transition-all"
                          >
                            + إضافة
                          </button>
                        ) : (
                          <div className="flex items-center gap-2 bg-slate-150 p-1 rounded-xl border border-slate-200 font-mono font-bold text-xs">
                            <button onClick={handleSub} className="w-6 h-6 rounded-lg bg-white border border-slate-250/70 hover:bg-slate-50 text-slate-600 flex items-center justify-center cursor-pointer shadow-3xs">-</button>
                            <span className="w-4 text-center font-black text-slate-900">{qty}</span>
                            <button onClick={handleAdd} className="w-6 h-6 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 flex items-center justify-center cursor-pointer shadow-3xs">+</button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Sticky Action Cart Summary */}
              {waiterCart.length > 0 && (
                <div className="bg-white border-t border-slate-250/60 p-4 space-y-3 shrink-0 shadow-lg animate-in slide-in-from-bottom duration-250">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-500">عدد الوجبات: {waiterCart.reduce((sum, i) => sum + i.quantity, 0)}</span>
                    <div className="font-sans font-black text-slate-800 text-sm">
                      المجموع: {waiterCart.reduce((sum, i) => sum + (i.price * i.quantity), 0).toFixed(0)} {tenant.currency}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setWaiterCart([])}
                      className="px-4 py-3 rounded-xl border border-slate-250 hover:bg-slate-50 text-slate-600 text-xs font-bold cursor-pointer"
                    >
                      مسح
                    </button>
                    <button
                      onClick={handleWaiterSubmitOrder}
                      disabled={waiterSubmitting}
                      className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {waiterSubmitting ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>جاري الإرسال...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>إرسال الطلب للمطبخ 🛎️</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Global Floating Toast Notifications for ready orders */}
        <div className="fixed bottom-6 left-6 z-[9999] space-y-3 max-w-sm w-full pointer-events-none">
          {activeNotifications.map((notif) => (
            <div
              key={notif.id}
              className={`p-4 rounded-2xl border shadow-xl flex items-center justify-between gap-3 pointer-events-auto animate-in slide-in-from-left-8 duration-300 ${
                notif.type === "pending"
                  ? "bg-indigo-600 border-indigo-500 shadow-indigo-600/20 text-white"
                  : "bg-emerald-600 border-emerald-500 shadow-emerald-600/20 text-white"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg shrink-0">{notif.type === "pending" ? "🛎️" : "🍽️"}</span>
                <p className="text-xs font-bold leading-relaxed">{notif.message}</p>
              </div>
              <button
                onClick={() => setActiveNotifications(prev => prev.filter(n => n.id !== notif.id))}
                className="text-white/60 hover:text-white text-xs shrink-0 cursor-pointer font-bold px-1"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDeliveryView = () => {
    const readyOrders = historyOrders.filter(o => 
      o.orderType === "delivery" && 
      o.orderStatus === "ready" && 
      (!o.deliveryDriverName || o.deliveryDriverName.trim() === "")
    );

    const myActiveOrders = historyOrders.filter(o => 
      o.orderType === "delivery" && 
      o.orderStatus !== "delivered" && 
      o.orderStatus !== "cancelled" && 
      o.deliveryDriverName === currentUser?.name
    );

    const myCompletedOrders = historyOrders.filter(o => 
      o.orderType === "delivery" && 
      o.orderStatus === "delivered" && 
      o.deliveryDriverName === currentUser?.name
    );

    const totalCashCollected = myCompletedOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

    return (
      <div className="space-y-6 max-w-5xl mx-auto pb-24 font-sans select-none" dir="rtl">
        {/* Driver Header Card (Styled like Waiter View Header) */}
        <div className="bg-gradient-to-r from-slate-950 via-sky-950 to-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-lg relative overflow-hidden flex items-center justify-between">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl border border-white/10 overflow-hidden shrink-0">
              <RestaurantLogo logo={tenant.logo} />
            </div>
            <div>
              <h2 className="text-base font-black tracking-wide text-white flex items-center gap-2">
                <span>{lang === 'ar' ? 'شاشة التوصيل والدليفري 🛵' : 'Delivery Captain Dashboard'}</span>
              </h2>
              <p className="text-[10px] text-sky-200 mt-0.5">
                {lang === 'ar' 
                  ? `السائق: ${currentUser?.name || "كابتن التوصيل"} | ${tenant.nameAr}` 
                  : `Driver: ${currentUser?.name || "Captain"} | ${tenant.nameEn || tenant.nameAr}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-black border border-sky-500/30 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse" />
              {lang === 'ar' ? 'متصل بالخدمة' : 'Online'}
            </span>
            <button
              onClick={() => {
                if (confirm(lang === 'ar' ? "هل تريد تسجيل الخروج؟" : "Confirm Logout?")) {
                  window.location.reload();
                }
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
              title="تسجيل الخروج"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Driver Top Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 dark:bg-amber-950/30 text-amber-600 rounded-xl flex items-center justify-center text-xl shrink-0">
              🛎️
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold">{lang === 'ar' ? 'جاهز بالـمطبخ' : 'Ready in Kitchen'}</div>
              <div className="text-base font-black text-slate-800 dark:text-white font-mono">
                {readyOrders.length} {lang === 'ar' ? 'طلب' : 'orders'}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-50 dark:bg-sky-950/30 text-sky-600 rounded-xl flex items-center justify-center text-xl shrink-0">
              🛵
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold">{lang === 'ar' ? 'طلباتي الحالية' : 'My Active'}</div>
              <div className="text-base font-black text-slate-800 dark:text-white font-mono">
                {myActiveOrders.length} {lang === 'ar' ? 'طلب' : 'orders'}
              </div>
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 shadow-sm flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 rounded-xl flex items-center justify-center text-xl shrink-0">
              💵
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-bold">{lang === 'ar' ? 'تحصيل كاش اليوم' : 'Cash Collected'}</div>
              <div className="text-base font-black text-emerald-600 dark:text-emerald-400 font-mono">
                {totalCashCollected.toFixed(0)} <span className="text-[10px] text-slate-400">{tenant.currency}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Filter Tabs Bar (Horizontal Pills) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            onClick={() => setDeliveryTab("ready")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border shrink-0 cursor-pointer flex items-center gap-2 ${
              deliveryTab === "ready"
                ? "bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20 scale-102"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50"
            }`}
          >
            <span>🛎️</span>
            <span>{lang === 'ar' ? 'الطلبات الجاهزة من المطبخ' : 'Ready from Kitchen'}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              deliveryTab === "ready" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"
            }`}>
              {readyOrders.length}
            </span>
          </button>

          <button
            onClick={() => setDeliveryTab("active")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border shrink-0 cursor-pointer flex items-center gap-2 ${
              deliveryTab === "active"
                ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20 scale-102"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50"
            }`}
          >
            <span>🚚</span>
            <span>{lang === 'ar' ? 'طلباتي قيد التوصيل' : 'My Active Deliveries'}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              deliveryTab === "active" ? "bg-white/20 text-white" : "bg-indigo-100 text-indigo-800"
            }`}>
              {myActiveOrders.length}
            </span>
          </button>

          <button
            onClick={() => setDeliveryTab("completed")}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all border shrink-0 cursor-pointer flex items-center gap-2 ${
              deliveryTab === "completed"
                ? "bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 scale-102"
                : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50"
            }`}
          >
            <span>🟢</span>
            <span>{lang === 'ar' ? 'سجل التوصيل اليوم' : 'Completed Today'}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
              deliveryTab === "completed" ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800"
            }`}>
              {myCompletedOrders.length}
            </span>
          </button>
        </div>

        {/* Tab 1: Ready Orders From Kitchen (الطلبات التي تم إنهاؤها من المطبخ وتحتاج إلى توصيل) */}
        {deliveryTab === "ready" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                <span>{lang === 'ar' ? 'الطلبات الجاهزة بالمطبخ وتنتظر التوصيل خارج المطعم:' : 'Orders Ready in Kitchen for Delivery:'}</span>
              </h3>
            </div>

            {readyOrders.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-2">
                <div className="text-4xl">🛎️</div>
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {lang === 'ar' ? 'لا توجد طلبات توصيل جاهزة في المطبخ حالياً' : 'No ready deliveries in kitchen'}
                </h4>
                <p className="text-xs text-slate-400">
                  {lang === 'ar' ? 'بمجرد انتهاء المطبخ من تحضير أي طلب توصيل، سيظهر هنا فوراً للاستلام.' : 'When kitchen finishes preparing delivery orders, they will appear here.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {readyOrders.map(order => (
                  <div key={order.id} className="bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/40 rounded-3xl p-5 shadow-sm space-y-4 hover:shadow-md transition-all">
                    {/* Order Header */}
                    <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-base text-slate-900 dark:text-white">#{order.orderNumber}</span>
                          <span className="text-[10px] font-black bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full animate-pulse border border-amber-300">
                            جاهز من المطبخ 🛎️
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">{order.createdAt}</p>
                      </div>
                      <div className="text-left font-mono font-black text-emerald-600 dark:text-emerald-400 text-base">
                        {order.total.toFixed(0)} {tenant.currency}
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-1.5 text-xs">
                      <p className="font-black text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        <span>{order.customerName || 'زبون توصيل'}</span>
                      </p>
                      {order.customerPhone && (
                        <p className="text-slate-500 font-mono flex items-center gap-1.5 text-[11px]" dir="ltr">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          <span>{order.customerPhone}</span>
                        </p>
                      )}
                      {order.customerAddress && (
                        <p className="text-slate-600 dark:text-slate-400 flex items-start gap-1.5 text-[11px] leading-relaxed pt-1 border-t border-slate-100 dark:border-slate-900">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{order.customerAddress}</span>
                        </p>
                      )}
                    </div>

                    {/* Order Items */}
                    <div className="text-xs bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {lang === 'ar' ? 'الوجبات التابعة للطلب:' : 'Prepared Items:'}
                      </p>
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="py-1 flex justify-between items-center text-[11px]">
                            <span className="font-bold text-slate-700 dark:text-slate-300">{item.nameAr}</span>
                            <span className="font-mono font-black text-slate-400">x{item.quantity}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={async () => {
                        const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ deliveryDriverName: currentUser?.name })
                        });
                        if (res.ok) {
                          const updated = await res.json();
                          setHistoryOrders(prev => prev.map(o => o.id === order.id ? updated : o));
                          setDeliveryTab("active");
                          alert(lang === 'ar' ? "🛵 تم استلام الطلب وتثبيته باسمك! جاري التحويل لطلباتك الحالية." : "Order claimed successfully!");
                        }
                      }}
                      className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-2xl font-black text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                    >
                      <Bike className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'استلام الطلب والبدء بالتوصيل 🛵' : 'Claim Order & Start Delivery'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: My Active Deliveries (طلباتي قيد التوصيل حالياً) */}
        {deliveryTab === "active" && (
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
              <span>{lang === 'ar' ? 'طلباتك الحالية قيد التوصيل خارج المطعم:' : 'Active Deliveries On The Way:'}</span>
            </h3>

            {myActiveOrders.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center space-y-2">
                <div className="text-4xl">🛵</div>
                <h4 className="text-sm font-bold text-slate-700 dark:text-slate-200">
                  {lang === 'ar' ? 'لا توجد لديك طلبات قيد التوصيل حالياً' : 'No active deliveries'}
                </h4>
                <p className="text-xs text-slate-400">
                  {lang === 'ar' ? 'يمكنك استلام طلبات جديدة من تبويب "الطلبات الجاهزة من المطبخ".' : 'You can claim ready orders from the Ready tab.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myActiveOrders.map(order => (
                  <div key={order.id} className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/40 rounded-3xl p-5 shadow-sm space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-base text-slate-900 dark:text-white">#{order.orderNumber}</span>
                          <span className="text-[10px] font-black bg-indigo-100 text-indigo-800 px-2.5 py-0.5 rounded-full border border-indigo-200">
                            جاري التوصيل 🚚
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1">{order.createdAt}</p>
                      </div>
                      <div className="text-left">
                        <span className="text-[9px] text-slate-400 font-bold block">{lang === 'ar' ? 'المبلغ المطلوب' : 'Cash due'}</span>
                        <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-base">
                          {order.total.toFixed(0)} {tenant.currency}
                        </span>
                      </div>
                    </div>

                    {/* Customer Info Card & Actions */}
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="font-black text-slate-800 dark:text-slate-200 text-xs flex items-center gap-1.5">
                          <User className="w-4 h-4 text-indigo-500" />
                          <span>{order.customerName || 'زبون توصيل'}</span>
                        </p>
                        {order.customerPhone && (
                          <a
                            href={`tel:${order.customerPhone}`}
                            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black rounded-xl shadow-sm flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            <span>اتصال</span>
                          </a>
                        )}
                      </div>

                      {order.customerAddress && (
                        <div className="space-y-2 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
                          <p className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-1.5 leading-relaxed">
                            <MapPin className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                            <span>{order.customerAddress}</span>
                          </p>
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.customerAddress)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 bg-sky-500 hover:bg-sky-600 text-white text-xs font-black rounded-xl shadow-sm flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                          >
                            <span>🗺️</span>
                            <span>فتح الموقع في خرائط Google (GPS)</span>
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Order Items */}
                    <div className="text-xs bg-slate-50/50 dark:bg-slate-950/20 p-3 rounded-2xl border border-slate-100 dark:border-slate-900 space-y-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        {lang === 'ar' ? 'الأصناف والتفاصيل:' : 'Order Items:'}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 font-medium leading-relaxed">
                        {order.items.map(i => `${i.nameAr} x${i.quantity}`).join("، ")}
                      </p>
                    </div>

                    {/* Complete Action Button */}
                    <button
                      onClick={async () => {
                        if (confirm(lang === 'ar' ? "تأكيد إتمام التوصيل واستلام المبلغ كاش؟" : "Confirm delivery completed?")) {
                          const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}`, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ 
                              orderStatus: "delivered",
                              paymentStatus: "paid"
                            })
                          });
                          if (res.ok) {
                            const updated = await res.json();
                            setHistoryOrders(prev => prev.map(o => o.id === order.id ? updated : o));
                            alert(lang === 'ar' ? "✅ تم تسليم الطلب بنجاح وتحديث الحسابات!" : "Order delivered successfully!");
                          }
                        }
                      }}
                      className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-2xl font-black text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{lang === 'ar' ? 'تم التوصيل وتسليم المبلغ كاش 🟢' : 'Delivered & Payment Collected'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Completed Orders History (سجل التوصيل المكتمل) */}
        {deliveryTab === "completed" && (
          <div className="space-y-4">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>{lang === 'ar' ? 'سجل الطلبات التي قمت بتوصيلها اليوم:' : 'Deliveries Completed Today:'}</span>
            </h3>

            {myCompletedOrders.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 p-12 rounded-3xl border border-slate-200 dark:border-slate-800 text-center text-xs text-slate-400 font-bold">
                📭 {lang === 'ar' ? 'لم تقم بتوصيل أي طلبات اليوم بعد.' : 'No completed deliveries today yet.'}
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {myCompletedOrders.map(order => (
                    <div key={order.id} className="p-4 flex items-center justify-between text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-black text-slate-800 dark:text-white text-sm">#{order.orderNumber}</span>
                          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-md border border-emerald-200 dark:border-emerald-900">
                            تم التوصيل 🟢
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400">{order.customerName || 'زبون توصيل'} • {order.createdAt}</p>
                      </div>
                      <div className="text-left font-mono font-black text-slate-900 dark:text-white text-sm">
                        {order.total.toFixed(0)} {tenant.currency}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const getCleanMapUrl = (address: string): string => {
    if (!address) return "";
    const match = address.match(/https?:\/\/[^\s]+/);
    if (match) return match[0];
    return `https://maps.google.com/?q=${encodeURIComponent(address.trim())}`;
  };

  const renderCashierDeliveryStatus = () => {
    const deliveryOrders = historyOrders.filter(o => o.orderType === "delivery");
    const readyDelivery = deliveryOrders.filter(o => o.orderStatus === "ready");
    const activeDelivery = deliveryOrders.filter(o => o.orderStatus === "out_for_delivery");
    const kitchenDelivery = deliveryOrders.filter(o => o.orderStatus === "preparing" || o.orderStatus === "pending");
    const completedDelivery = deliveryOrders.filter(o => o.orderStatus === "delivered");
    const totalCashDelivered = completedDelivery.reduce((sum, o) => sum + Number(o.total || 0), 0);

    return (
      <div className="lg:col-span-12 space-y-6 font-sans select-none animate-in fade-in duration-200" dir="rtl">
        {/* Top Header Card */}
        <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-slate-900 text-white p-5 rounded-3xl border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-2xl border border-white/10 shrink-0">
              🛵
            </div>
            <div>
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <span>{lang === 'ar' ? 'متابعة وحالة طلبيات التوصيل (الدليفري)' : 'Delivery Orders Live Status'}</span>
              </h2>
              <p className="text-xs text-sky-200 mt-0.5">
                {lang === 'ar' ? 'عرض حي وتتبع جميع طلبات التوصيل وتكليف السائقين' : 'Live tracking of all delivery orders & driver assignments'}
              </p>
            </div>
          </div>

        </div>

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-xs text-slate-500 font-bold">في المطبخ / تحضير 👨‍🍳</p>
            <p className="text-2xl font-black text-indigo-600 mt-1">{kitchenDelivery.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-xs text-slate-500 font-bold">جاهزة للتوصيل 🟢</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">{readyDelivery.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-xs text-slate-500 font-bold">في الطريق مع السائق 🛵</p>
            <p className="text-2xl font-black text-sky-600 mt-1">{activeDelivery.length}</p>
          </div>
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 shadow-xs">
            <p className="text-xs text-slate-500 font-bold">تم توصيلها اليوم ✅</p>
            <p className="text-2xl font-black text-slate-800 dark:text-white mt-1">{completedDelivery.length}</p>
            <p className="text-[10px] text-emerald-600 font-bold mt-0.5">{totalCashDelivered.toFixed(0)} {tenant.currency}</p>
          </div>
        </div>
        {/* Available Drivers Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <h3 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
            <span>كباتن السائقين المتاحون بالمطعم ({deliveryDrivers.length})</span>
          </h3>
          {deliveryDrivers.length === 0 ? (
            <p className="text-xs text-slate-400">لا يوجد سائقين مسجلين بصلاحية توصيل حالياً. يمكنك إضافة سائقين من لوحة إدارة الموظفين.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {deliveryDrivers.map((driver) => {
                const driverActiveOrders = activeDelivery.filter(o => o.deliveryDriverName === driver.name);
                return (
                  <div key={driver.id} className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-white">🛵 {driver.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{driver.phone || "بدون هاتف"}</p>
                    </div>
                    <span className={`text-[10px] font-black px-2.5 py-1 rounded-full ${driverActiveOrders.length > 0 ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"}`}>
                      {driverActiveOrders.length > 0 ? `في الطريق (${driverActiveOrders.length})` : "متاح 🟢"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="text-xs font-black text-slate-900 dark:text-white">قائمة وتفاصيل طلبات التوصيل وتتبع السائقين</h3>
          {deliveryOrders.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-3xl mb-2">🛵</p>
              <p className="text-xs font-bold">لا توجد طلبات توصيل مسجلة حالياً</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deliveryOrders.map((ord) => (
                <div key={ord.id} className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-200 dark:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-black text-xs text-slate-900 dark:text-white">#{ord.orderNumber}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        ord.orderStatus === "delivered" ? "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300" :
                        ord.orderStatus === "out_for_delivery" ? "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300" :
                        ord.orderStatus === "ready" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" : "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300"
                      }`}>
                        {ord.orderStatus === "delivered" ? "تم التوصيل ✅" :
                         ord.orderStatus === "out_for_delivery" ? "في الطريق مع السائق 🛵" :
                         ord.orderStatus === "ready" ? "جاهز للتوصيل 🟢" : "قيد التحضير في المطبخ 👨‍🍳"}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{ord.customerName || "زبون"} · 📞 {ord.customerPhone || "بدون هاتف"}</p>
                    {ord.customerAddress && (
                      <a
                        href={getCleanMapUrl(ord.customerAddress)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-sky-600 dark:text-sky-400 hover:underline font-bold flex items-center gap-1.5 bg-sky-50 dark:bg-sky-950/40 p-2 rounded-xl border border-sky-200 dark:border-sky-800/60 mt-1"
                        title="انقر لفتح موقع التوصيل على خرائط جوجل Google Maps"
                      >
                        <span className="text-base shrink-0">📍</span>
                        <span className="truncate">{ord.customerAddress}</span>
                        <span className="shrink-0 text-[10px] font-black bg-sky-600 text-white px-2 py-0.5 rounded-md shadow-3xs">فتح الخريطة 🗺️ ↗</span>
                      </a>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-left">
                      <p className="text-xs font-black text-slate-900 dark:text-white">{ord.total.toFixed(2)} {tenant.currency}</p>
                      <p className="text-[11px] text-sky-700 dark:text-sky-300 font-bold mt-0.5">
                        {ord.deliveryDriverName ? `🛵 السائق: ${ord.deliveryDriverName}` : "⚡ غير محدد بعد (بانتظار السائق)"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  if (currentUser?.role === 'waiter') {
    return renderWaiterView();
  }

  if (currentUser?.role === 'delivery') {
    return renderDeliveryView();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 animate-in fade-in duration-200" dir="rtl">
      
      {offlineQueueCount > 0 && (
        <div className="lg:col-span-12 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-300 p-4 rounded-3xl flex items-center justify-between gap-4 animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-3">
            <WifiOff className="w-5 h-5 text-rose-600 dark:text-rose-400 animate-pulse shrink-0" />
            <div>
              <p className="text-xs font-bold">
                {lang === 'ar' 
                  ? `أنت تعمل في وضع عدم الاتصال بالشبكة (Offline). لديك (${offlineQueueCount}) طلبات معلقة محفوظة محلياً.` 
                  : `You are working offline. You have (${offlineQueueCount}) cached orders pending sync.`
                }
              </p>
              <p className="text-[10px] opacity-80 mt-0.5">
                {lang === 'ar'
                  ? "سيتم إرسال الطلبات تلقائياً للسيرفر فور عودة الاتصال بالإنترنت. يمكنك الاستمرار في تسجيل الطلبات وطباعة الفواتير كالمعتاد."
                  : "Orders will sync to the server automatically once network connection is restored. You can keep taking and printing orders."
                }
              </p>
            </div>
          </div>
          <button 
            onClick={syncOfflineOrders}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] font-bold transition-all shadow-sm shrink-0 cursor-pointer"
          >
            {lang === 'ar' ? "مزامنة الآن" : "Sync Now"}
          </button>
        </div>
      )}

      {/* POS Top Header Bar (12 Cols) - Fixed Container & Consistent Layout */}
      {activeOrderSession === null && (
        <div className="lg:col-span-12 bg-white p-3 px-4 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 min-h-[64px]">
          <div className="flex flex-wrap items-center gap-4 flex-1 justify-between md:justify-start">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center text-base border border-slate-200 overflow-hidden shrink-0">
                <RestaurantLogo logo={tenant.logo} />
              </div>
              <div>
                <h2 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                  <span>{posTranslations[lang].posTitle}</span>
                  {tenant.status === 'trial' && (
                    <span className="text-[10px] bg-amber-100 dark:bg-amber-950 text-amber-855 dark:text-amber-300 border border-amber-200 dark:border-amber-900 px-2.5 py-0.5 rounded-full animate-pulse font-bold">
                      {posTranslations[lang].trialAlert} {getTrialDaysLeft()} {posTranslations[lang].days}
                    </span>
                  )}
                </h2>
                <p className="text-[10px] text-slate-500">{lang === 'ar' ? tenant.nameAr : (tenant.nameEn || tenant.nameAr)} - {posTranslations[lang].activeCashier}</p>
              </div>
            </div>

            {/* Cashier Quick Restaurant Status Toggle */}
            {currentUser?.role !== "waiter" && (
              <div className="flex items-center gap-2 border-r border-slate-200 pr-3 mr-1 font-sans">
                <button
                  type="button"
                  onClick={toggleRestaurantStatus}
                  className={`px-2 py-1 rounded-lg text-[9px] font-extrabold flex items-center gap-1 transition-all shadow-3xs cursor-pointer border ${
                    tenant.isOpen !== false
                      ? "bg-emerald-50 text-emerald-700 border-emerald-250/70 hover:bg-emerald-100/70"
                      : "bg-rose-50 text-rose-700 border-rose-250/70 hover:bg-rose-100/70"
                  }`}
                  title={lang === 'ar' ? 'تغيير حالة استقبال الطلبات للمنيو' : 'Toggle online ordering status'}
                >
                  <span className={`w-2 h-2 rounded-full ${tenant.isOpen !== false ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                  <span>
                    {tenant.isOpen !== false
                      ? (lang === 'ar' ? 'المنيو: مفتوح' : lang === 'tr' ? 'Menü: Açık' : 'Menu: Open')
                      : (lang === 'ar' ? 'المنيو: مغلق' : lang === 'tr' ? 'Menü: Kapalı' : 'Menu: Closed')
                    }
                  </span>
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            {currentUser && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
                <button
                  onClick={() => setPosMode("sales")}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    posMode === "sales"
                      ? `${theme.primaryBg} text-white shadow-sm`
                      : "text-slate-600 hover:bg-white/70"
                  }`}
                >
                  {posTranslations[lang].newSale}
                </button>
                <button
                  onClick={() => {
                    setPosMode("orders");
                    fetchHistoryOrders();
                  }}
                  className={`relative flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    posMode === "orders"
                      ? `${theme.primaryBg} text-white shadow-sm`
                      : "text-slate-600 hover:bg-white/70"
                  }`}
                >
                  <span>{posTranslations[lang].ordersList}</span>
                  {pendingSelfOrders.length > 0 && (
                    <span className="absolute -top-1.5 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
                      {pendingSelfOrders.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setPosMode("tables")}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    posMode === "tables"
                      ? `${theme.primaryBg} text-white shadow-sm`
                      : "text-slate-600 hover:bg-white/70"
                  }`}
                >
                  <span>{lang === 'ar' ? 'حالة الطاولات' : lang === 'tr' ? 'Masa Durumu' : 'Tables Status'}</span>
                </button>
                <button
                  onClick={() => {
                    setPosMode("delivery");
                    fetchHistoryOrders();
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    posMode === "delivery"
                      ? `${theme.primaryBg} text-white shadow-sm`
                      : "text-slate-600 hover:bg-white/70"
                  }`}
                >
                  <Bike className="w-3.5 h-3.5" />
                  <span>{lang === 'ar' ? 'حالة التوصيل 🛵' : lang === 'tr' ? 'Teslimat Durumu 🛵' : 'Delivery Status 🛵'}</span>
                </button>
              </div>
            )}

            {currentUser?.role !== "waiter" && tenant.subscriptionPlan !== "lite" && (
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (activeShift) {
                      setShiftMode('close');
                      setActualCashInput(activeShift.expectedCash.toString());
                    } else {
                      setShiftMode('open');
                      setOpeningCashInput('0');
                    }
                    setShowShiftModal(true);
                  }}
                  className={`flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-black transition-all border shadow-3xs cursor-pointer whitespace-nowrap ${
                    activeShift
                      ? "bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800"
                      : "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800 animate-pulse"
                  }`}
                  title={activeShift ? "وردية مفتوحة - انقر للإغلاق وإصدار Z-Report" : "انقر لفتح وردية الصندوق"}
                >
                  <span>{activeShift ? "🔒 إغلاق الوردية (Z)" : "🔓 فتح الوردية"}</span>
                </button>

                <button
                  onClick={() => {
                    fetchHistoryOrders();
                    setHistoryTab("all");
                    setShowOrderHistoryModal(true);
                  }}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 transition-colors whitespace-nowrap shadow-3xs cursor-pointer shrink-0"
                  title={posTranslations[lang].invoiceHistory}
                >
                  <History className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{posTranslations[lang].invoiceHistory}</span>
                  <span className="sm:hidden">{lang === 'ar' ? 'الفواتير' : lang === 'tr' ? 'Faturalar' : 'Invoices'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tier 2: Contextual Controls Sub-bar - ALWAYS PRESENT across sales, orders, tables modes */}
      {activeOrderSession === null && posMode !== "delivery" && (
        <div className="lg:col-span-12 bg-white dark:bg-slate-900 p-2.5 px-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-h-[54px] animate-in fade-in duration-200">
          
          {/* Sales Mode Sub-bar */}
          {posMode === "sales" && (
            <>
              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 flex-1 no-scrollbar">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-200 border shadow-3xs cursor-pointer ${
                    selectedCategory === "all"
                      ? `${theme.primaryBg} text-white border-transparent shadow-xs`
                      : "bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200"
                  }`}
                >
                  <span>🔥</span>
                  <span>{lang === 'ar' ? 'الكل' : lang === 'tr' ? 'Tümü' : 'All'} ({items.filter(i => i.isAvailable).length})</span>
                </button>

                {categories.map((cat) => {
                  const count = items.filter((i) => i.categoryId === cat.id && i.isAvailable).length;
                  const isSelected = selectedCategory === cat.id;
                  const catName = lang === 'en' && cat.nameEn ? cat.nameEn : lang === 'tr' && cat.nameTr ? cat.nameTr : cat.nameAr;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border shadow-3xs cursor-pointer ${
                        isSelected
                          ? `${theme.primaryBg} text-white border-transparent shadow-xs`
                          : "bg-white hover:bg-slate-50 text-slate-600 border-slate-200/80"
                      }`}
                    >
                      {cat.icon.startsWith("http") || cat.icon.startsWith("data:image") ? (
                        <img src={cat.icon} alt="" className="w-4 h-4 object-cover rounded shrink-0" />
                      ) : (
                        <span className="text-[10px] shrink-0">{cat.icon}</span>
                      )}
                      <span>{catName}</span>
                      <span className={`text-[9px] font-mono px-1.5 rounded-full ${isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-56 shrink-0">
                <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder={posTranslations[lang].searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pr-9 pl-3 py-1.5 rounded-xl text-xs bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery("")}
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </>
          )}

          {/* Orders Mode Sub-bar */}
          {posMode === "orders" && (
            <>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 flex-1 no-scrollbar">
                {(["all", "pending", "preparing", "ready", "archived"] as const).map(tab => {
                  const count = tab === "all" 
                    ? historyOrders.filter(o => o.orderStatus !== "delivered" && o.orderStatus !== "cancelled").length
                    : tab === "archived"
                    ? historyOrders.filter(o => o.orderStatus === "delivered" || o.orderStatus === "cancelled").length
                    : historyOrders.filter(o => o.orderStatus === tab).length;
                    
                  const label = 
                    tab === "all" ? "الطلبات النشطة" :
                    tab === "pending" ? "بانتظار الموافقة" :
                    tab === "preparing" ? "تحت التحضير" :
                    tab === "ready" ? "جاهز للتسليم" : "المؤرشفة (المنتهية)";
                    
                  const badgeColor = 
                    tab === "pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400" :
                    tab === "preparing" ? "bg-indigo-100 text-indigo-850 dark:bg-indigo-950/40 dark:text-indigo-400" :
                    tab === "ready" ? "bg-emerald-100 text-emerald-850 dark:bg-emerald-950/40 dark:text-emerald-400" : "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400";

                  return (
                    <button
                      key={tab}
                      onClick={() => setPosOrderTab(tab)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                        posOrderTab === tab
                          ? `${theme.primaryBg} text-white shadow-sm font-bold`
                          : "text-slate-600 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-800"
                      }`}
                    >
                      <span>{label}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-black ${posOrderTab === tab ? "bg-white/20 text-white" : badgeColor}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full sm:w-64 shrink-0">
                <Search className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="ابحث برقم الطلب أو اسم الزبون..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full pr-9 pl-3 py-1.5 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </>
          )}

          {/* Tables Mode Sub-bar */}
          {posMode === "tables" && (
            <>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold font-sans flex-1">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{lang === 'ar' ? `متاح (${tables.filter(t => t.status === 'available').length})` : 'Available'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span>{lang === 'ar' ? `مشغول (${tables.filter(t => t.status === 'occupied').length})` : 'Occupied'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>{lang === 'ar' ? `محجوز (${tables.filter(t => t.status === 'reserved').length})` : 'Reserved'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>{lang === 'ar' ? `تنظيف (${tables.filter(t => t.status === 'needs_cleaning').length})` : 'Needs Cleaning'}</span>
                </span>
              </div>
              <p className="text-xs text-slate-500 font-bold shrink-0">
                {lang === 'ar' ? `إجمالي الصالة: ${tables.length} طاولات` : `Total Salon: ${tables.length} Tables`}
              </p>
            </>
          )}

        </div>
      )}

      {/* Cashier Active Order Session Header (when in session) */}
      {posMode === "sales" && activeOrderSession !== null && (
        <div className="lg:col-span-12 bg-gradient-to-r from-indigo-900 to-indigo-950 text-white p-3.5 rounded-3xl border border-indigo-850 shadow-md flex items-center justify-between animate-in slide-in-from-top duration-300">
          <div className="flex items-center gap-3">
            <span className="text-xl">
              {activeOrderSession.type === "dine_in" ? "🍽️" : activeOrderSession.type === "takeaway" ? "🛍️" : "🛵"}
            </span>
            <div className="text-right">
              <h3 className="text-sm font-black text-white">
                {activeOrderSession.type === "dine_in" 
                  ? `طاولة رقم ${activeOrderSession.tableNumber}` 
                  : activeOrderSession.type === "takeaway" 
                  ? "طلب سفري" 
                  : "طلب توصيل"}
              </h3>
              <p className="text-[10px] text-indigo-250 mt-0.5">أضف الوجبات الفاتورة</p>
            </div>
          </div>
          <button
            onClick={() => {
              setActiveOrderSession(null);
              setCart([]);
            }}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/10 text-white text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-1.5 active:scale-95"
          >
            <span>رجوع للطاولات</span>
            <span>←</span>
          </button>
        </div>
      )}

      {/* Cashier Tables Grid (if activeOrderSession is null and posMode === "sales") */}
      {posMode === "sales" && activeOrderSession === null && (
        <div className="lg:col-span-12 space-y-6 animate-in fade-in duration-200" dir="rtl">
          {/* Quick Order Shortcut Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <button
              onClick={() => handleStartOrderSession('takeaway')}
              className="py-4 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-2xl font-black text-sm shadow-md shadow-amber-500/10 flex items-center justify-center gap-2.5 cursor-pointer transition-all active:scale-98"
            >
              <span className="text-xl">🛍️</span>
              <span>{lang === 'ar' ? 'طلب سفري' : 'Takeaway'}</span>
            </button>
            <button
              onClick={() => handleStartOrderSession('delivery')}
              className="py-4 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white rounded-2xl font-black text-sm shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2.5 cursor-pointer transition-all active:scale-98"
            >
              <span className="text-xl">🛵</span>
              <span>{lang === 'ar' ? 'طلب توصيل' : 'Delivery'}</span>
            </button>
          </div>

          {/* Tables Status Summary Grid Header */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-850 dark:text-slate-200 flex items-center gap-2">
              <span>🍽️</span>
              <span>{lang === 'ar' ? 'اختر طاولة لتسجيل طلب جديد أو إدارة الحساب:' : 'Select table to start order or manage billing:'}</span>
            </h3>
            <span className="text-[10px] bg-indigo-50 dark:bg-indigo-950 text-indigo-750 dark:text-indigo-300 px-3 py-1 rounded-full font-black border border-indigo-100 dark:border-indigo-900">
              {tables.length} {lang === 'ar' ? 'طاولات بالصالون' : 'Salon Tables'}
            </span>
          </div>

          {/* Main Tables Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {tables.map((t) => {
              const hasReadyOrder = historyOrders.some(o => 
                (o.tableId === t.id || o.tableId === t.tableNumber || o.tableNumber === t.tableNumber) && 
                o.orderStatus === "ready"
              );
              
              const hasPendingOrder = historyOrders.some(o => 
                (o.tableId === t.id || o.tableId === t.tableNumber || o.tableNumber === t.tableNumber) && 
                (o.orderStatus === "pending" || o.orderStatus === "preparing")
              );

              // Calculate active table balance if occupied
              const activeTableOrders = historyOrders.filter(o => 
                (o.tableId === t.id || o.tableId === t.tableNumber || o.tableNumber === t.tableNumber) &&
                o.orderStatus !== "delivered" && o.orderStatus !== "cancelled"
              );
              const tableTotal = activeTableOrders.reduce((sum, ord) => sum + Number(ord.total), 0);

              const statusDot = {
                available: "bg-emerald-500",
                occupied: "bg-rose-500",
                reserved: "bg-blue-500",
                needs_cleaning: "bg-amber-500"
              }[t.status] || "bg-slate-400";

              const statusStyles = {
                available: "bg-emerald-50/40 border-emerald-200/80 text-emerald-800 hover:bg-emerald-50 hover:border-emerald-300",
                occupied: "bg-rose-50/40 border-rose-200/80 text-rose-800 hover:bg-rose-50 hover:border-rose-300",
                reserved: "bg-blue-50/40 border-blue-200/80 text-blue-800 hover:bg-blue-50 hover:border-blue-300",
                needs_cleaning: "bg-amber-50/40 border-amber-200/80 text-amber-800 hover:bg-amber-50 hover:border-amber-300"
              }[t.status] || "bg-slate-50 text-slate-700 border-slate-200";

              const labelAr = {
                available: "متاح",
                occupied: "مشغول",
                reserved: "محجوز",
                needs_cleaning: "تنظيف"
              }[t.status] || "";

              return (
                <button
                  key={t.id}
                  onClick={() => handleStartOrderSession('dine_in', t.tableNumber)}
                  className={`p-5 rounded-3xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer shadow-3xs relative overflow-hidden active:scale-98 duration-200 ${
                    hasReadyOrder
                      ? "bg-emerald-100 border-emerald-500 animate-pulse ring-4 ring-emerald-500/25 text-emerald-950 font-black shadow-md scale-102"
                      : statusStyles
                  }`}
                >
                  {/* Status indicator pill on top corner */}
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1 bg-white/80 dark:bg-slate-900/80 px-2 py-0.5 rounded-full border border-slate-100 dark:border-slate-800">
                    <span className={`w-1.5 h-1.5 rounded-full ${statusDot}`} />
                    <span className="text-[8px] font-black text-slate-700 dark:text-slate-350">{labelAr}</span>
                  </div>

                  {hasReadyOrder && (
                    <div className="absolute -left-6 top-3 bg-rose-500 text-white text-[8px] font-black px-6 py-0.5 -rotate-45 shadow-sm uppercase tracking-widest animate-bounce">
                      جاهز 🔔
                    </div>
                  )}

                  <span className="text-[10px] text-slate-400 font-bold uppercase mt-2">
                    {lang === 'ar' ? 'طاولة' : 'Table'}
                  </span>
                  <span className="text-4xl font-mono font-black leading-none text-slate-900 dark:text-white">
                    {t.tableNumber}
                  </span>
                  <span className="text-[9px] text-slate-500 font-medium">
                    👥 {t.capacity} {lang === 'ar' ? 'كراسي' : 'Seats'}
                  </span>

                  {/* Show total balance if occupied */}
                  {t.status === "occupied" && tableTotal > 0 && (
                    <span className="mt-1 px-2.5 py-0.5 rounded-xl bg-rose-500 text-white text-[9px] font-mono font-black shadow-sm shrink-0">
                      {tableTotal.toFixed(0)} {tenant.currency}
                    </span>
                  )}

                  {/* Badges for active orders */}
                  {hasReadyOrder ? (
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[8px] font-black uppercase">
                      وجبة جاهزة 🔔
                    </span>
                  ) : hasPendingOrder && t.status !== "occupied" ? (
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-750 text-[8px] font-bold">
                      تحت التحضير
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Catalog & Cart layout (if activeOrderSession is selected) */}
      {posMode === "sales" && activeOrderSession !== null && (
        <>
          {/* Right Column (8 Cols): Menu Grid (sales mode only) */}
          <div className="lg:col-span-8 space-y-4 pos-menu-column animate-in fade-in duration-200">
            {/* Meal Items Grid */}
            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-3">
                <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-3xl">
                  🔍
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  {lang === 'ar' ? 'لا توجد أصناف تطابق البحث' : lang === 'tr' ? 'Arama sonucu bulunamadı' : 'No items match search'}
                </h3>
                <p className="text-xs text-slate-500">
                  {lang === 'ar' ? 'جرب البحث بكلمات أخرى أو اختر قسماً مختلفاً من المنيو' : lang === 'tr' ? 'Farklı kelimelerle aramayı deneyin veya başka kategori seçin' : 'Try searching with other keywords or choose another category'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
                {filteredItems.map((item) => {
                  const inCartQty = cart.find((i) => i.itemId === item.id)?.quantity || 0;
                  const itemName = lang === 'en' && item.nameEn ? item.nameEn : lang === 'tr' && item.nameTr ? item.nameTr : item.nameAr;
                  const itemDesc = lang === 'en' && item.descriptionEn ? item.descriptionEn : lang === 'tr' && item.descriptionTr ? item.descriptionTr : item.descriptionAr;
                  return (
                    <div
                      key={item.id}
                      onClick={() => addToCart(item)}
                      className={`bg-white rounded-lg border transition-all duration-200 cursor-pointer overflow-hidden flex flex-col justify-between group hover:shadow-xs transform hover:-translate-y-0.5 ${
                        inCartQty > 0 
                          ? "border-indigo-500 ring-2 ring-indigo-500/10 bg-indigo-50/20" 
                          : "border-slate-200 hover:border-slate-300 shadow-3xs"
                      }`}
                    >
                      {/* Image & Badges */}
                      <div className="relative h-14 w-full overflow-hidden bg-slate-50 border-b border-slate-100">
                        <img
                          src={item.image && item.image.trim() !== "" ? item.image : (tenant.logo || "/logo.jpg")}
                          onError={(e) => { (e.target as HTMLImageElement).src = (tenant.logo || "/logo.jpg"); }}
                          alt={itemName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-transparent" />
                        
                        {item.isBestSeller && (
                          <span className={`absolute top-1 bg-amber-500 text-white text-[7px] font-black px-1.5 py-0.1 rounded-full shadow-sm flex items-center gap-0.5 ${lang === 'ar' ? 'right-1' : 'left-1'}`}>
                            <span>★</span>
                            <span>{lang === 'ar' ? 'مميز' : lang === 'tr' ? 'Popüler' : 'Featured'}</span>
                          </span>
                        )}

                        {inCartQty > 0 && (
                          <span className={`absolute top-1 ${lang === 'ar' ? 'left-1' : 'right-1'} ${theme.primaryBg} text-white text-[9px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center shadow-sm animate-pulse`}>
                            {inCartQty}
                          </span>
                        )}
                      </div>

                      {/* Text Details & Price */}
                      <div className="p-1.5 flex-1 flex flex-col justify-between space-y-1">
                        <div className="space-y-0.5">
                          <h4 className="text-[10px] font-black text-slate-800 group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {itemName}
                          </h4>
                          <p className="text-[8px] text-slate-400 line-clamp-1 leading-snug">
                            {itemDesc}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-1 border-t border-slate-50">
                          <span className="text-[10px] font-black text-slate-950">
                            {item.price} <span className="text-[8px] font-normal text-slate-400">{tenant.currency}</span>
                          </span>
                          <span className="text-[8px] font-medium text-slate-400 bg-slate-50 px-1 py-0.1 rounded border border-slate-100">
                            {item.preparationTimeMin || 15} {lang === 'ar' ? 'د' : lang === 'tr' ? 'dk' : 'min'}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Left Column (4 Cols): Cart & POS Invoice Register */}
          <div className="lg:col-span-4 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col h-[calc(100vh-100px)] sticky top-4 overflow-hidden pos-cart-column hidden lg:flex">
            {renderCart(false)}
          </div>
        </>
      )}

      {/* Live Orders Management Page (orders mode only) */}
      {posMode === "orders" && (
        <div className="lg:col-span-12 space-y-4 animate-in fade-in duration-200 pos-orders-dashboard">
          {/* Orders Grid */}

          {/* Orders Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {historyOrders
              .filter(o => {
                const matchSearch = o.orderNumber.toLowerCase().includes(historySearch.toLowerCase()) || 
                                    (o.customerName && o.customerName.toLowerCase().includes(historySearch.toLowerCase()));
                const matchTab = 
                  posOrderTab === "all" ? o.orderStatus !== "delivered" && o.orderStatus !== "cancelled" :
                  posOrderTab === "archived" ? o.orderStatus === "delivered" || o.orderStatus === "cancelled" :
                  o.orderStatus === posOrderTab;
                return matchSearch && matchTab;
              })
              .map(order => (
                <div key={order.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 shadow-sm flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                  
                  {/* Order header */}
                  <div className="pb-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-black text-sm text-slate-900 dark:text-white">{order.orderNumber}</span>
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">
                          {order.orderType === 'dine_in' ? `طاولة ${order.tableNumber}` : order.orderType === 'takeaway' ? 'سفري' : 'توصيل'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5 flex flex-wrap items-center gap-1">
                        <span>{order.createdAt}</span>
                        <span>•</span>
                        <span>{order.customerName || 'عميل'}</span>
                        {order.cashierName && order.cashierName !== posTranslations[lang].generalCashier && (
                          <>
                            <span>•</span>
                            <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-black bg-indigo-50 dark:bg-indigo-950/40 px-1.5 py-0.5 rounded-full border border-indigo-100 dark:border-indigo-900/30">
                              👤 {order.cashierName === "طلب ذاتي (QR Menu)" 
                                ? (lang === 'ar' ? 'طلب ذاتي' : 'Self Order')
                                : order.cashierName}
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Status Badge */}
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                      order.orderStatus === "pending" ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-400 animate-pulse" :
                      order.orderStatus === "preparing" ? "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-400" :
                      order.orderStatus === "ready" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400 animate-pulse" :
                      order.orderStatus === "delivered" ? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400" : "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-400"
                    }`}>
                      {order.orderStatus === "pending" ? "معلق (موافقة)" :
                       order.orderStatus === "preparing" ? "في المطبخ" :
                       order.orderStatus === "ready" ? "جاهز للتسليم" :
                       order.orderStatus === "delivered" ? "تم التسليم" : "ملغي"}
                    </span>
                  </div>

                  {/* Order items list */}
                  <div className="py-3 flex-1 divide-y divide-slate-100/60 dark:divide-slate-800/60">
                    {order.items.map((item, idx) => {
                      const dbItem = items.find(i => i.id === item.itemId);
                      const itemName = dbItem
                        ? (lang === 'en' && dbItem.nameEn ? dbItem.nameEn : lang === 'tr' && dbItem.nameTr ? dbItem.nameTr : dbItem.nameAr)
                        : item.nameAr;
                      return (
                        <div key={idx} className="py-2 first:pt-0 last:pb-0 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-slate-800 dark:text-slate-200">{itemName}</span>
                            <span className="font-mono font-black text-slate-500 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.2 rounded">x{item.quantity}</span>
                          </div>
                          {item.notes && (
                            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded border border-amber-100 dark:border-amber-900/30 mt-1">
                              {lang === 'ar' ? '💡 ملاحظة:' : lang === 'tr' ? '💡 Not:' : '💡 Note:'} {item.notes}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Delivery driver assignment (only for delivery orders) */}
                  {order.orderType === "delivery" && order.orderStatus !== "delivered" && order.orderStatus !== "cancelled" && (
                    <div className="pt-2 pb-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[10px] text-slate-450 dark:text-slate-400 font-black">🛵 سائق التوصيل:</span>
                      <select
                        value={order.deliveryDriverName || ""}
                        onChange={async (e) => {
                          const val = e.target.value;
                          const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}`, {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ deliveryDriverName: val || null })
                          });
                          if (res.ok) {
                            const updated = await res.json();
                            setHistoryOrders(prev => prev.map(o => o.id === order.id ? updated : o));
                          }
                        }}
                        className="px-2 py-1 rounded-lg text-[10px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-850 dark:text-white font-bold outline-none cursor-pointer"
                      >
                        <option value="">-- غير معين --</option>
                        {deliveryDrivers.map(driver => (
                          <option key={driver.id} value={driver.name}>
                            {driver.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {/* Pricing and Actions */}
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4 mt-2">
                    <div className="text-right">
                      <p className="text-[9px] text-slate-400 font-bold">الإجمالي النهائي</p>
                      <p className="font-black text-sm text-emerald-600 dark:text-emerald-400 font-mono">
                        {order.total.toFixed(2)} {tenant.currency}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {order.orderStatus === "pending" && (
                        <>
                          <button
                            onClick={() => handleRejectOrder(order.id)}
                            className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all cursor-pointer"
                            title="رفض وإلغاء الطلب"
                          >
                            <X className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleApproveOrder(order.id)}
                            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>موافقة</span>
                          </button>
                        </>
                      )}

                      {order.orderStatus === "preparing" && (
                        <>
                          <button
                            onClick={() => {
                              setIsDraftPrint(false);
                              setCompletedOrder(order);
                            }}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 text-xs font-bold transition-all cursor-pointer"
                            title="طباعة إيصال المطبخ"
                          >
                            <PrinterIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}`, {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ orderStatus: "ready" })
                              });
                              if (res.ok) {
                                const updated = await res.json();
                                setHistoryOrders(prev => prev.map(o => o.id === order.id ? updated : o));
                              }
                            }}
                            className="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>جاهز</span>
                          </button>
                        </>
                      )}

                      {order.orderStatus === "ready" && (
                        <>
                          <button
                            onClick={() => {
                              setIsDraftPrint(false);
                              setCompletedOrder(order);
                            }}
                            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 text-xs font-bold transition-all cursor-pointer"
                            title="طباعة الفاتورة"
                          >
                            <PrinterIcon className="w-4 h-4" />
                          </button>
                          <button
                            onClick={async () => {
                              const res = await fetch(`/api/tenants/${tenant.id}/orders/${order.id}`, {
                                method: "PUT",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ orderStatus: "delivered" })
                              });
                              if (res.ok) {
                                const updated = await res.json();
                                setHistoryOrders(prev => prev.map(o => o.id === order.id ? updated : o));
                              }
                            }}
                            className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>تم التسليم</span>
                          </button>
                        </>
                      )}

                      {(order.orderStatus === "delivered" || order.orderStatus === "cancelled") && (
                        <button
                          onClick={() => {
                            setIsDraftPrint(false);
                            setCompletedOrder(order);
                          }}
                          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold transition-all flex items-center gap-1 cursor-pointer"
                        >
                          <PrinterIcon className="w-3.5 h-3.5" />
                          <span>إعادة طباعة</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            
            {historyOrders.filter(o => {
              const matchSearch = o.orderNumber.toLowerCase().includes(historySearch.toLowerCase()) || 
                                  (o.customerName && o.customerName.toLowerCase().includes(historySearch.toLowerCase()));
              const matchTab = 
                posOrderTab === "all" ? o.orderStatus !== "delivered" && o.orderStatus !== "cancelled" :
                posOrderTab === "archived" ? o.orderStatus === "delivered" || o.orderStatus === "cancelled" :
                o.orderStatus === posOrderTab;
              return matchSearch && matchTab;
            }).length === 0 && (
              <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-12 text-center text-slate-500 text-sm space-y-2">
                <Receipt className="w-12 h-12 mx-auto text-slate-300" />
                <p className="font-bold text-slate-800 dark:text-slate-200">لا توجد طلبات في هذا القسم حالياً</p>
                <p className="text-xs text-slate-400">ستظهر الطلبات الحية والنشطة هنا بمجرد وصولها لتسهيل إدارتها.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tables Status View */}
      {posMode === "tables" && (
        <div className="lg:col-span-12 space-y-4 animate-in fade-in duration-200 pos-tables-dashboard">
          <div className="bg-white dark:bg-slate-900 p-5 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-150 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900 dark:text-white">
                  {lang === 'ar' ? 'إدارة حالات طاولات الصالة' : 'Manage Hall Tables Status'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'ar' ? 'انقر على أي طاولة لتحديث حالتها فوراً لمتابعة الحجوزات والخدمة.' : 'Click any table to update its status.'}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-bold font-sans">
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span>{lang === 'ar' ? `متاح (${tables.filter(t => t.status === 'available').length})` : 'Available'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                  <span>{lang === 'ar' ? `مشغول (${tables.filter(t => t.status === 'occupied').length})` : 'Occupied'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                  <span>{lang === 'ar' ? `محجوز (${tables.filter(t => t.status === 'reserved').length})` : 'Reserved'}</span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-250/60 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span>{lang === 'ar' ? `بحاجة لتنظيف (${tables.filter(t => t.status === 'needs_cleaning').length})` : 'Needs Cleaning'}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
              {tables.map((t) => {
                const statusLabels = {
                  available: lang === 'ar' ? 'متاح' : 'Available',
                  occupied: lang === 'ar' ? 'مشغول' : 'Occupied',
                  reserved: lang === 'ar' ? 'محجوز' : 'Reserved',
                  needs_cleaning: lang === 'ar' ? 'بحاجة لتنظيف' : 'Needs Cleaning'
                };

                const statusStyles = {
                  available: "bg-emerald-50/60 dark:bg-emerald-950/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-900/40 hover:bg-emerald-100/50",
                  occupied: "bg-rose-50/60 dark:bg-rose-950/10 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-900/40 hover:bg-rose-100/50",
                  reserved: "bg-blue-50/60 dark:bg-blue-950/10 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-900/40 hover:bg-blue-100/50",
                  needs_cleaning: "bg-amber-50/60 dark:bg-amber-950/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/40 hover:bg-amber-100/50"
                };

                const statusDot = {
                  available: "bg-emerald-500",
                  occupied: "bg-rose-500",
                  reserved: "bg-blue-500",
                  needs_cleaning: "bg-amber-500"
                };

                return (
                  <button
                    key={t.id}
                    onClick={() => setEditingTableStatus(t)}
                    className={`p-4 rounded-3xl border text-center transition-all flex flex-col items-center justify-center gap-2 cursor-pointer hover:scale-102 hover:shadow-xs ${
                      historyOrders.some(o => (o.tableId === t.id || o.tableId === t.tableNumber) && o.orderStatus === "ready")
                        ? "bg-emerald-50 border-emerald-400 dark:bg-emerald-950/20 dark:border-emerald-850 animate-pulse ring-4 ring-emerald-550/20 text-emerald-800 dark:text-emerald-400 font-extrabold"
                        : statusStyles[t.status] || "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
                      {lang === 'ar' ? 'طاولة' : 'Table'}
                    </span>
                    <span className="text-3xl font-black font-mono leading-none">
                      {t.tableNumber}
                    </span>
                    <div className="flex items-center gap-1 mt-1 bg-white/70 dark:bg-slate-900/70 px-2 py-0.5 rounded-full border border-slate-100 dark:border-slate-800">
                      <span className={`w-1.5 h-1.5 rounded-full ${statusDot[t.status]}`} />
                      <span className="text-[9px] font-bold">{statusLabels[t.status]}</span>
                    </div>
                    <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                      👤 {t.capacity} {lang === 'ar' ? 'كراسي' : 'Seats'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Delivery Live Tracking View */}
      {posMode === "delivery" && renderCashierDeliveryStatus()}

      {/* Table Status Edit Modal */}
      {editingTableStatus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative space-y-6 text-right" dir="rtl">
            <button
              onClick={() => setEditingTableStatus(null)}
              className="absolute top-4 left-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1.5 text-center">
              <span className="text-3xl">🍽️</span>
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                تعديل حالة الطاولة {editingTableStatus.tableNumber}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                السعة الاستيعابية: {editingTableStatus.capacity} كراسي
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedTable(editingTableStatus.tableNumber);
                setOrderType("dine_in");
                setPosMode("sales");
                setEditingTableStatus(null);
              }}
              className="w-full py-3 px-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🛒</span>
              <span>{lang === 'ar' ? 'تسجيل طلب جديد لهذه الطاولة' : lang === 'tr' ? 'Masa için Yeni Sipariş Al' : 'Take New Order for Table'}</span>
            </button>

            <div className="grid grid-cols-2 gap-2 font-sans">
              {(["available", "occupied", "reserved", "needs_cleaning"] as const).map((status) => {
                const labels = {
                  available: "🟢 متاح (Available)",
                  occupied: "🔴 مشغول (Occupied)",
                  reserved: "🔵 محجوز (Reserved)",
                  needs_cleaning: "🟡 بحاجة لتنظيف"
                };

                const isSelected = editingTableStatus.status === status;

                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setEditingTableStatus({ ...editingTableStatus, status })}
                    className={`py-3 px-2 rounded-xl border text-xs font-bold transition-all text-center flex items-center justify-center cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-md scale-102"
                        : "bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-750 dark:text-slate-300 border-slate-200 dark:border-slate-700"
                    }`}
                  >
                    {labels[status]}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setEditingTableStatus(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (onUpdateTableStatus) {
                    await onUpdateTableStatus(editingTableStatus.id, editingTableStatus.status);
                  }
                  setEditingTableStatus(null);
                }}
                className={`flex-1 py-2.5 rounded-xl ${theme.primaryBg} ${theme.primaryHover} text-white text-xs font-bold shadow-md transition-colors cursor-pointer`}
              >
                حفظ التعديل
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Thermal Receipt Preview Modal */}
      {completedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 receipt-print-wrapper">
          <div className="bg-white text-slate-900 rounded-3xl max-w-sm w-full p-4 sm:p-6 shadow-2xl border border-slate-200 space-y-4 font-mono text-center relative print:shadow-none print:border-none print:max-w-none print:w-full print:p-0 print:rounded-none">
            
            <button
              onClick={() => {
                setCompletedOrder(null);
                setIsDraftPrint(false);
              }}
              className="absolute top-4 left-4 p-1.5 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 transition-colors font-sans print:hidden"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Print Header Controls (Hidden during print) */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-sans print:hidden">
              <span className="font-bold text-xs text-slate-500 flex items-center gap-1.5">
                <PrinterIcon className="w-4 h-4 text-emerald-600" />
                <span>{isDraftPrint ? posTranslations[lang].printPreviewDraftTitle : posTranslations[lang].printPreviewTitle}</span>
              </span>
              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-mono">
                {completedOrder.orderNumber}
              </span>
            </div>

            {/* The Dedicated Printable Receipt Component */}
            <div className="max-h-[65vh] overflow-y-auto pr-1 print:max-h-none print:overflow-visible no-scrollbar">
               <POSInvoiceReceipt tenant={tenant} order={completedOrder} isDraft={isDraftPrint} lang={lang} />
            </div>

            {/* Printer Selection (Hidden during print) */}
            {printers.length > 0 && (
              <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-sans print:hidden" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                <span className="text-slate-500 font-bold whitespace-nowrap">{posTranslations[lang].printerLabel}</span>
                <select
                  value={selectedPrinterId}
                  onChange={e => setSelectedPrinterId(e.target.value)}
                  className="w-full bg-transparent font-bold outline-none cursor-pointer text-slate-800"
                >
                  {printers.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.connectionType === 'network' ? `IP: ${p.ipAddress}` : 'USB'}) - {p.printerRole === 'kitchen' ? 'مطبخ' : 'كاشير'}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions Toolbar (Hidden during print) */}
            <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 font-sans print:hidden">
              <button
                onClick={() => {
                  setCompletedOrder(null);
                  setIsDraftPrint(false);
                }}
                className="py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors cursor-pointer"
              >
                {posTranslations[lang].closeAndNew}
              </button>
              <button
                onClick={() => {
                  handlePrintOrder(completedOrder, 'receipt');
                }}
                className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-md cursor-pointer"
              >
                <PrinterIcon className="w-4 h-4" />
                <span>{posTranslations[lang].printReceiptBtn}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order History & Invoices Register Modal */}
      {showOrderHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200 print:hidden font-sans" dir="rtl">
          <div className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
                  <History className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">سجل فواتير وطلبات المطعم (إعادة الطباعة)</h3>
                  <p className="text-xs text-slate-500">اختر الفاتورة لعرض الإيصال وطباعته فوراً عبر نافذة المتصفح</p>
                </div>
              </div>
              <button
                onClick={() => setShowOrderHistoryModal(false)}
                className="p-2 rounded-full hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tab selection */}
            <div className="flex items-center gap-1.5 p-3 bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setHistoryTab("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  historyTab === "all"
                    ? "bg-slate-900 text-white font-bold shadow-sm"
                    : "text-slate-600 hover:bg-white/70"
                }`}
              >
                فواتير المطعم الصادرة
              </button>
              <button
                onClick={() => setHistoryTab("pending")}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  historyTab === "pending"
                    ? "bg-amber-600 text-white font-bold shadow-sm"
                    : "text-slate-600 hover:bg-white/70"
                }`}
              >
                <span>طلبات الجوال المعلقة (QR)</span>
                {pendingSelfOrders.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse">
                    {pendingSelfOrders.length}
                  </span>
                )}
              </button>
            </div>

            {/* Toolbar / Search */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 bg-white dark:bg-slate-900">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="ابحث برقم الفاتورة، اسم العميل..."
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className="w-full pr-10 pl-4 py-2 rounded-xl text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                onClick={fetchHistoryOrders}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-bold transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${historyLoading ? 'animate-spin' : ''}`} />
                <span>تحديث الفواتير</span>
              </button>
            </div>

            {/* Table */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {historyLoading ? (
                <div className="py-12 text-center text-slate-500 text-sm flex flex-col items-center gap-2">
                  <RefreshCw className="w-6 h-6 animate-spin text-indigo-500" />
                  <span>جاري تحميل سجل الفواتير...</span>
                </div>
              ) : historyOrders.filter(o => {
                const matchSearch = o.orderNumber.toLowerCase().includes(historySearch.toLowerCase()) || 
                                    (o.customerName && o.customerName.toLowerCase().includes(historySearch.toLowerCase()));
                const matchTab = historyTab === 'pending' ? o.orderStatus === 'pending' : o.orderStatus !== 'pending';
                return matchSearch && matchTab;
              }).length === 0 ? (
                <div className="py-12 text-center text-slate-500 text-sm space-y-1">
                  <Receipt className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="font-bold">لا توجد فواتير أو طلبات معلقة مطابقة</p>
                  <p className="text-xs text-slate-400">ستظهر هنا فواتير المطعم أو طلبات الكاستمر القادمة من المنيو الرقمي</p>
                </div>
              ) : (
                historyOrders
                  .filter(o => {
                    const matchSearch = o.orderNumber.toLowerCase().includes(historySearch.toLowerCase()) || 
                                        (o.customerName && o.customerName.toLowerCase().includes(historySearch.toLowerCase()));
                    const matchTab = historyTab === 'pending' ? o.orderStatus === 'pending' : o.orderStatus !== 'pending';
                    return matchSearch && matchTab;
                  })
                  .map((ord) => (
                    <div
                      key={ord.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 hover:border-indigo-400 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center font-mono font-black text-xs text-emerald-600 dark:text-emerald-400">
                          {ord.orderNumber.replace('#', '')}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white font-mono">{ord.orderNumber}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold">
                              {ord.orderType === 'dine_in' ? `طاولة ${ord.tableNumber}` : ord.orderType === 'takeaway' ? 'سفري' : 'توصيل'}
                            </span>
                            {ord.orderStatus === 'pending' && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 font-black animate-pulse">
                                معلق (ينتظر الموافقة)
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                            <span>{ord.createdAt}</span>
                            <span>•</span>
                            <span>{ord.customerName || 'عميل نقدي'}</span>
                            <span>•</span>
                            <span>{ord.items.length} أصناف</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-200 dark:border-slate-700">
                        <div className="text-right ml-2">
                          <div className="font-black text-sm text-emerald-600 dark:text-emerald-400 font-mono">
                            {ord.total.toFixed(2)} {tenant.currency}
                          </div>
                          <div className="text-[10px] text-slate-400 font-bold">
                            {ord.paymentMethod === 'cash' ? 'نقدي (Cash)' : ord.paymentMethod === 'card' ? 'بطاقة' : ord.paymentMethod === 'pending' ? 'انتظار الموافقة' : 'آجل'}
                          </div>
                        </div>

                        {ord.orderStatus === 'pending' ? (
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleRejectOrder(ord.id)}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition-all cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>رفض الطلب</span>
                            </button>
                            <button
                              onClick={() => handleApproveOrder(ord.id)}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>موافق وتحضير</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setIsDraftPrint(false);
                              setCompletedOrder(ord);
                              setShowOrderHistoryModal(false);
                            }}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-all shadow-sm"
                          >
                            <PrinterIcon className="w-3.5 h-3.5" />
                            <span>طباعة الفاتورة</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-left">
              <button
                onClick={() => setShowOrderHistoryModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs transition-colors"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    
      {/* Mobile Cart Floating Action Button */}
      {posMode === "sales" && cart.length > 0 && (
        <div className="lg:hidden fixed bottom-6 left-6 right-6 z-45">
          <button
            onClick={() => setShowMobileCart(true)}
            className="w-full flex items-center justify-between px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl shadow-xl font-bold animate-bounce cursor-pointer border border-indigo-500/30"
          >
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-xl">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div className="text-right">
                <p className="text-[10px] text-indigo-200 leading-none">{lang === 'ar' ? 'عرض السلة' : lang === 'tr' ? 'Sepeti Göster' : 'View Cart'}</p>
                <p className="text-xs font-black mt-0.5">{cart.reduce((sum, i) => sum + i.quantity, 0)} {lang === 'ar' ? 'أصناف' : lang === 'tr' ? 'Ürün' : 'items'}</p>
              </div>
            </div>
            <div className="text-lg font-black font-sans">
              {total.toFixed(0)} {tenant.currency}
            </div>
          </button>
        </div>
      )}

      {/* Mobile Cart Drawer Overlay */}
      {showMobileCart && (
        <div className="lg:hidden fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex justify-end animate-in fade-in duration-200" dir="rtl">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl slide-in-from-left duration-300">
            {renderCart(true)}
          </div>
        </div>
      )}

      {/* Floating Toast Notifications */}
      <div className="fixed bottom-6 left-6 z-[9999] space-y-3 max-w-sm w-full pointer-events-none" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        {activeNotifications.map((notif) => (
          <div
            key={notif.id}
            className={`p-4 rounded-2xl border shadow-xl flex items-center justify-between gap-3 pointer-events-auto animate-in slide-in-from-left-8 duration-300 ${
              notif.type === "pending"
                ? "bg-indigo-600 border-indigo-500 shadow-indigo-600/20 text-white"
                : "bg-emerald-600 border-emerald-500 shadow-emerald-600/20 text-white"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="text-lg shrink-0">{notif.type === "pending" ? "🛎️" : "🍽️"}</span>
              <p className="text-xs font-bold leading-relaxed">{notif.message}</p>
            </div>
            <button
              onClick={() => setActiveNotifications(prev => prev.filter(n => n.id !== notif.id))}
              className="text-white/60 hover:text-white text-xs shrink-0 cursor-pointer font-bold px-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* CASH SHIFT OPEN / CLOSE MODAL */}
      {showShiftModal && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4" dir="rtl">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                <span>{shiftMode === 'open' ? "🔓 فتح وردية صندوق جديدة" : "🔒 إغلاق الوردية وإصدار Z-Report"}</span>
              </h3>
              <button onClick={() => setShowShiftModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            {shiftMode === 'open' ? (
              <form onSubmit={handleOpenShiftSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">المبلغ الافتتاحي للكاش في الدرج *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={openingCashInput}
                    onChange={(e) => setOpeningCashInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-lg font-mono font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">أدخل قيمة المبلغ النظير/الفكة في الدرج عند استلام الوردية.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">ملاحظات فتح الوردية (اختياري)</label>
                  <input
                    type="text"
                    placeholder="ملاحظات..."
                    value={shiftNotesInput}
                    onChange={(e) => setShiftNotesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowShiftModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md"
                  >
                    🔓 فتح الوردية الآن
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCloseShiftSubmit} className="space-y-4">
                {activeShift && (
                  <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl space-y-2 text-xs">
                    <div className="flex justify-between text-slate-600 dark:text-slate-300">
                      <span>افتتاحية الكاش:</span>
                      <span className="font-mono font-bold">{activeShift.openingCash.toFixed(2)} {tenant.currency}</span>
                    </div>
                    <div className="flex justify-between text-indigo-600 dark:text-indigo-400 font-bold">
                      <span>الكاش المتوقع بالنظام (افتتاحية + مبيعات كاش - مصروفات):</span>
                      <span className="font-mono">{activeShift.expectedCash.toFixed(2)} {tenant.currency}</span>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">المبلغ الفعلي الموجود بالدرج الآن *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={actualCashInput}
                    onChange={(e) => setActualCashInput(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-lg font-mono font-black text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400 mt-1">قم بعدّ النقود في الدرج بدقة للتحقق من العجز أو الزيادة.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">ملاحظات الإغلاق (اختياري)</label>
                  <input
                    type="text"
                    placeholder="سبب العجز/الزيادة إن وجد..."
                    value={shiftNotesInput}
                    onChange={(e) => setShiftNotesInput(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowShiftModal(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold"
                  >
                    إلغاء
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md"
                  >
                    🔒 إغلاق الوردية وطباعة Z-Report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
};
