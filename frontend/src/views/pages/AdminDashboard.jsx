import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { Plus, Edit3, Trash2, ShieldCheck, Package, DollarSign, Layers, CheckCircle, RefreshCw, X, UploadCloud, RotateCcw, Truck, Tag, Ticket, Star, AlertTriangle, TrendingUp, ThumbsUp, ThumbsDown, Trophy, TrendingDown, BarChart3, Search, SlidersHorizontal, Sparkles, Bell, Filter, Eye, BookOpen, HelpCircle, Percent, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  
  // Dashboard Tabs: "catalog" | "orders" | "coupons"
  const [activeTab, setActiveTab] = useState("catalog");

  // Inline delete confirmation: { type, id, name }
  const [pendingDelete, setPendingDelete] = useState(null);

  // Data State
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [allReviews, setAllReviews] = useState([]);
  const [adminStarFilter, setAdminStarFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");
  
  // Pagination & Monthly Audit State
  const [adminCatalogPage, setAdminCatalogPage] = useState(1);
  const [adminPageSize, setAdminPageSize] = useState(10);
  const [salesRankPage, setSalesRankPage] = useState(1);
  const [salesRankPageSize, setSalesRankPageSize] = useState(10);
  const [monthlyFilterDate, setMonthlyFilterDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  });

  const [loading, setLoading] = useState(true);

  // Modals State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [couponModalOpen, setCouponModalOpen] = useState(false);

  // Image Upload State
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadedPreviews, setUploadedPreviews] = useState([]);

  // Product Form State
  const [formData, setFormData] = useState({
    name: "",
    category: "Shonen",
    price: 950,
    original_price: 1150,
    image_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=800",
    images_json: "[]",
    description: "",
    material: "Standard Tankobon Paperback",
    stock_quantity: 20,
    in_stock: true,
    is_featured: false,
    is_new: true,
  });

  // Coupon Form State
  const [couponForm, setCouponForm] = useState({
    code: "",
    discount_type: "percentage", // "percentage" or "fixed_tk"
    discount_value: 10,
    max_uses: 50,
    min_order_amount: 0,
    expiration_date: "2030-12-31",
  });

  // Hero Auto-Slider Banners State
  const DEFAULT_HERO_SLIDES = [
    {
      id: 1,
      title: "One Piece Box Set 4",
      badge: "FEATURED BOX SET",
      price: "৳ 12,500 BDT",
      imageUrl: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=900",
      link: "/list?category=Box+Sets",
    },
    {
      id: 2,
      title: "Berserk Deluxe Edition Vol. 1",
      badge: "SEINEN HARDCOVER",
      price: "৳ 4,200 BDT",
      imageUrl: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=900",
      link: "/list?category=Dark+Fantasy",
    },
    {
      id: 3,
      title: "Demon Slayer Complete Box Set",
      badge: "BESTSELLING MANGA",
      price: "৳ 9,800 BDT",
      imageUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=900",
      link: "/list?category=Shonen",
    },
  ];

  const [heroSlides, setHeroSlides] = useState(() => {
    try {
      const saved = localStorage.getItem("aura_hero_slides");
      return saved ? JSON.parse(saved) : DEFAULT_HERO_SLIDES;
    } catch {
      return DEFAULT_HERO_SLIDES;
    }
  });

  const [heroModalOpen, setHeroModalOpen] = useState(false);
  const [heroForm, setHeroForm] = useState({
    title: "",
    badge: "FEATURED MANGA",
    price: "৳ 3,500 BDT",
    imageUrl: "",
    link: "/list",
  });

  const saveHeroSlides = (newSlides) => {
    setHeroSlides(newSlides);
    localStorage.setItem("aura_hero_slides", JSON.stringify(newSlides));
  };

  const handleAddHeroSlide = (e) => {
    e?.preventDefault();
    if (!heroForm.title || !heroForm.imageUrl) {
      addToast({ title: "INCOMPLETE SLIDE", message: "Please provide slide title and image URL.", type: "error" });
      return;
    }
    const newSlide = {
      id: Date.now(),
      ...heroForm,
    };
    saveHeroSlides([...heroSlides, newSlide]);
    setHeroModalOpen(false);
    setHeroForm({ title: "", badge: "FEATURED MANGA", price: "৳ 3,500 BDT", imageUrl: "", link: "/list" });
  };

  const handleDeleteHeroSlide = (id) => {
    saveHeroSlides(heroSlides.filter((s) => s.id !== id));
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts({ page_size: 50 });
      setProducts(res.items || (Array.isArray(res) ? res : []));
      const ordersData = await api.getAdminOrders();
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      const couponsData = await api.getCoupons();
      setCoupons(Array.isArray(couponsData) ? couponsData : []);
      const reviewsData = await api.getAllReviews();
      setAllReviews(Array.isArray(reviewsData) ? reviewsData : []);
    } catch (e) {
      console.error("Failed to load admin dashboard data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.is_admin) {
      fetchAdminData();
    }
  }, [user]);

  if (!user || !user.is_admin) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans transition-colors duration-500">
        <TopNavbar />
        <div className="pt-32 pb-20 px-6 text-center space-y-6 max-w-md mx-auto">
          <ShieldCheck className="w-12 h-12 text-red-500 mx-auto stroke-[1.2]" />
          <h2 className="text-2xl font-serif">Admin Privileges Required</h2>
          <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
            Sign in with an admin account to access the catalog, order tracking, coupons, and analytics.
          </p>
          <Link to="/login" className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-full inline-block">
            Sign In as Admin
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // --- Product Handlers ---
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setUploadedPreviews([]);
    setFormData({
      name: "",
      category: "Shonen",
      price: 950,
      original_price: 1150,
      bought_price: 650,
      image_url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&q=80&w=800",
      images_json: "[]",
      description: "",
      material: "Standard Tankobon Paperback",
      care_instructions: "Store in dry bookshelf.",
      pages: "200 pages",
      publisher: "VIZ Media",
      language: "English",
      isbn: "978-1974720149",
      stock_quantity: 20,
      in_stock: true,
      is_featured: false,
      is_new: true,
      is_trending: false,
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditingProduct(product);
    let existingImages = [];
    try {
      existingImages = product.images_json ? JSON.parse(product.images_json) : [product.image_url];
    } catch {
      existingImages = [product.image_url];
    }
    setUploadedPreviews(existingImages);

    let specs = {};
    try {
      specs = product.dimensions_json ? JSON.parse(product.dimensions_json) : {};
    } catch {
      specs = {};
    }

    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      original_price: product.original_price || product.price,
      bought_price: product.bought_price || Math.round(Number(product.price || 0) * 0.7),
      image_url: product.image_url,
      images_json: JSON.stringify(existingImages),
      description: product.description || "",
      material: product.material || "Standard Tankobon Paperback",
      care_instructions: product.care_instructions || "Store in dry bookshelf.",
      pages: specs.pages || "",
      publisher: specs.publisher || "",
      language: specs.language || "English",
      isbn: specs.isbn || "",
      stock_quantity: product.stock_quantity || 15,
      in_stock: product.in_stock ?? true,
      is_featured: product.is_featured ?? false,
      is_new: product.is_new ?? false,
      is_trending: product.is_trending ?? false,
    });
    setModalOpen(true);
  };

  const handleToggleTrending = async (item) => {
    try {
      await api.updateProduct(item.id, { is_trending: !item.is_trending });
      setProducts((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, is_trending: !item.is_trending } : p))
      );
    } catch (err) {
      addToast({ title: "UPDATE FAILED", message: "Failed to update trending status: " + err.message, type: "error" });
    }
  };

  const handleFilesSelected = async (files) => {
    if (!files || files.length === 0) return;
    setUploadingImages(true);
    try {
      const res = await api.uploadProductImages(files);
      const newUrls = res.image_urls || [];
      const updatedList = [...uploadedPreviews, ...newUrls];
      setUploadedPreviews(updatedList);
      setFormData((prev) => ({
        ...prev,
        image_url: updatedList[0] || prev.image_url,
        images_json: JSON.stringify(updatedList),
      }));
    } catch (e) {
      addToast({ title: "UPLOAD FAILED", message: "Image upload failed: " + e.message, type: "error" });
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = (indexToRemove) => {
    const updatedList = uploadedPreviews.filter((_, idx) => idx !== indexToRemove);
    setUploadedPreviews(updatedList);
    setFormData((prev) => ({
      ...prev,
      image_url: updatedList[0] || "",
      images_json: JSON.stringify(updatedList),
    }));
  };

  const handleDeleteProduct = (id, name) => {
    setPendingDelete({ type: "product", id, name });
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      if (pendingDelete.type === "product") {
        await api.deleteProduct(pendingDelete.id);
        setProducts((prev) => prev.filter((p) => p.id !== pendingDelete.id));
      } else {
        await api.deleteCoupon(pendingDelete.id);
        setCoupons((prev) => prev.filter((c) => c.id !== pendingDelete.id));
      }
      addToast({ title: "DELETED", message: `${pendingDelete.name || pendingDelete.type} removed successfully.` });
    } catch (e) {
      addToast({ title: "DELETE FAILED", message: e.message || "Failed to delete", type: "error" });
    } finally {
      setPendingDelete(null);
    }
  };

  const handleSubmitProductForm = async (e) => {
    e.preventDefault();
    try {
      const dimensions_json = JSON.stringify({
        ...(formData.pages ? { pages: formData.pages } : {}),
        ...(formData.publisher ? { publisher: formData.publisher } : {}),
        ...(formData.language ? { language: formData.language } : {}),
        ...(formData.isbn ? { isbn: formData.isbn } : {}),
      });

      const payload = {
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        original_price: Number(formData.original_price),
        image_url: formData.image_url,
        images_json: formData.images_json,
        description: formData.description,
        material: formData.material,
        care_instructions: formData.care_instructions,
        dimensions_json,
        stock_quantity: Number(formData.stock_quantity || 15),
        in_stock: formData.in_stock ?? true,
        is_featured: formData.is_featured ?? false,
        is_new: formData.is_new ?? false,
        is_trending: formData.is_trending ?? false,
      };

      if (editingProduct) {
        const updated = await api.updateProduct(editingProduct.id, payload);
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updated : p)));
      } else {
        const created = await api.createProduct(payload);
        setProducts((prev) => [created, ...prev]);
      }
      setModalOpen(false);
    } catch (e) {
      addToast({ title: "SAVE FAILED", message: e.message || "Save product failed", type: "error" });
    }
  };

  // --- Coupon Handlers ---
  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      const created = await api.createCoupon(couponForm);
      setCoupons((prev) => [created, ...prev]);
      setCouponModalOpen(false);
      setCouponForm({
        code: "",
        discount_type: "percentage",
        discount_value: 10,
        max_uses: 50,
        min_order_amount: 0,
        expiration_date: "2030-12-31",
      });
    } catch (e) {
      addToast({ title: "CREATE FAILED", message: e.message || "Failed to create coupon", type: "error" });
    }
  };

  const handleDeleteCoupon = (id, code) => {
    setPendingDelete({ type: "coupon", id, name: code });
  };

  // --- Order Handlers ---
  const handleOrderStatusChange = async (orderId, newStatus) => {
    try {
      const updated = await api.updateOrderStatus(orderId, newStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (e) {
      addToast({ title: "STATUS FAILED", message: "Failed to update order status: " + e.message, type: "error" });
    }
  };

  // Metrics
  const deliveredOrders = orders.filter((o) => o.status === "Delivered" || o.status === "paid");
  const returnedOrders = orders.filter((o) => o.status === "Returned");
  const processingOrders = orders.filter((o) => o.status === "Processing" || o.status === "Shipped");
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />

      <main className="max-w-[1450px] mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-10 flex-grow w-full">
        
        {/* Title Header & Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 dark:border-zinc-900 pb-6">
          <div>
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
              ADMIN CONTROL PANEL
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif text-zinc-900 dark:text-zinc-100">
              {activeTab === "catalog" && "Manga & Graphic Novel Catalog Index"}
              {activeTab === "orders" && "Order & Payment Tracking"}
              {activeTab === "sales_ranking" && "Sales Velocity Ranking & Stock Performance"}
              {activeTab === "reviews" && "Product Ratings & Customer Reviews Analytics"}
              {activeTab === "coupons" && "Coupon Code Management"}
              {activeTab === "cities" && "City Order Analytics"}
              {activeTab === "hero_banners" && "Hero Banner Management"}
            </h1>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-3 overflow-x-auto pb-1 no-scrollbar">
            <div className="flex bg-stone-200 dark:bg-zinc-900 p-1 rounded-xl border border-stone-300 dark:border-zinc-800 text-xs font-mono shrink-0">
              <button
                onClick={() => setActiveTab("catalog")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "catalog"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                Catalog ({products.length})
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "orders"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                Orders ({orders.length})
              </button>
              <button
                onClick={() => setActiveTab("sales_ranking")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "sales_ranking"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                Sales Ranking & Velocity
              </button>
              <button
                onClick={() => setActiveTab("reviews")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "reviews"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                Reviews & Ratings
              </button>
              <button
                onClick={() => setActiveTab("coupons")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "coupons"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                Coupons ({coupons.length})
              </button>
              <button
                onClick={() => setActiveTab("cities")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "cities"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                City Analytics
              </button>
              <button
                onClick={() => setActiveTab("hero_banners")}
                className={`px-4 py-2 rounded-xl font-bold transition ${
                  activeTab === "hero_banners"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                Hero Slider Banners
              </button>

              <button
                onClick={() => setActiveTab("features")}
                className={`px-4 py-2 rounded-xl font-bold transition flex items-center gap-1.5 ${
                  activeTab === "features"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                }`}
              >
                <BookOpen className="w-4 h-4 text-amber-500" /> Admin Capabilities Guide
              </button>
            </div>

            {activeTab === "catalog" && (
              <button
                onClick={handleOpenAddModal}
                className="px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl flex items-center gap-1.5 shadow-xl transition"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            )}

            {activeTab === "coupons" && (
              <button
                onClick={() => setCouponModalOpen(true)}
                className="px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl flex items-center gap-1.5 shadow-xl transition"
              >
                <Plus className="w-4 h-4" /> Create Coupon
              </button>
            )}
          </div>
        </div>

        {/* --- GLOBAL SEARCH & EXECUTIVE ACTION DIGEST --- */}
        <div className="space-y-6">
          
          {/* Instant Search & Quick Filter Toolbar */}
          <div className="bg-stone-100 dark:bg-zinc-900/80 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-4 backdrop-blur-xl flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg font-mono text-xs">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                type="text"
                placeholder="Search orders by ID/Name/Phone/TrxID or catalog items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl pl-10 pr-8 py-2.5 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500 placeholder:text-zinc-500"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <span className="text-[10px] text-zinc-500 uppercase font-bold mr-1">Quick Status Filter:</span>
              <button
                onClick={() => setOrderStatusFilter("all")}
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  orderStatusFilter === "all"
                    ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-md"
                    : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                }`}
              >
                All Orders
              </button>

              <button
                onClick={() => { setOrderStatusFilter("Processing"); setActiveTab("orders"); }}
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  orderStatusFilter === "Processing"
                    ? "bg-amber-500 text-zinc-950 shadow-md"
                    : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-amber-700 dark:text-amber-400"
                }`}
              >
                Processing ({orders.filter((o) => o.status === "Processing").length})
              </button>

              <button
                onClick={() => { setOrderStatusFilter("Delivered"); setActiveTab("orders"); }}
                className={`px-3 py-1.5 rounded-xl font-bold transition ${
                  orderStatusFilter === "Delivered"
                    ? "bg-emerald-500 text-zinc-950 shadow-md"
                    : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                Delivered ({orders.filter((o) => o.status === "Delivered" || o.status === "paid").length})
              </button>
            </div>
          </div>

          {/* At-A-Glance Dashboard Metrics & Action Digest */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-mono">
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-6 space-y-2 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[10px] tracking-widest uppercase font-semibold">NET STORE REVENUE</span>
                <DollarSign className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </div>
              <p className="text-3xl font-serif font-bold text-emerald-600 dark:text-emerald-400">৳ {totalRevenue.toFixed(0)} BDT</p>
              <span className="text-xs text-zinc-500">From completed/delivered sales</span>
            </div>

            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-6 space-y-2 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[10px] tracking-widest uppercase font-semibold">DELIVERED / COMPLETED</span>
                <CheckCircle className="w-4 h-4 text-amber-600 dark:text-amber-300" />
              </div>
              <p className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">{deliveredOrders.length}</p>
              <span className="text-xs text-zinc-500">Completed client purchases</span>
            </div>

            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-6 space-y-2 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[10px] tracking-widest uppercase font-semibold">RETURNED ORDERS</span>
                <RotateCcw className="w-4 h-4 text-red-500" />
              </div>
              <p className="text-3xl font-serif font-bold text-red-500">{returnedOrders.length}</p>
              <span className="text-xs text-zinc-500">Returned by clients</span>
            </div>

            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-6 space-y-2 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between text-zinc-500">
                <span className="text-[10px] tracking-widest uppercase font-semibold">ACTIVE COUPONS</span>
                <Ticket className="w-4 h-4 text-amber-600 dark:text-amber-300" />
              </div>
              <p className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">{coupons.filter(c => c.is_active).length}</p>
              <span className="text-xs text-zinc-500">Discount promos enabled</span>
            </div>
          </div>

          {/* --- MONTHLY INVENTORY & SALES VELOCITY AUDIT BAR --- */}
          {(() => {
            const monthlyOrders = orders.filter((o) => {
              if (!o.created_at) return true;
              const orderMonth = new Date(o.created_at).toISOString().slice(0, 7);
              return orderMonth === monthlyFilterDate;
            });

            const monthlyUnitsSold = monthlyOrders.reduce((sum, ord) => {
              return sum + (ord.items?.reduce((s, it) => s + Number(it.quantity || 1), 0) || 0);
            }, 0);

            const monthlyRevenue = monthlyOrders.reduce((sum, ord) => sum + Number(ord.total_amount || 0), 0);

            const totalStockInInventory = products.reduce((sum, p) => sum + Number(p.stock_quantity || 20), 0);

            const monthOptions = (() => {
              const options = [];
              const now = new Date();
              for (let i = 0; i < 6; i++) {
                const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
                const value = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
                const label = d.toLocaleString("en-US", { month: "long", year: "numeric" });
                options.push({ value, label });
              }
              return options;
            })();

            return (
              <div className="bg-stone-100 dark:bg-zinc-900/80 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 space-y-4 backdrop-blur-xl shadow-xl font-mono text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-4">
                  <div>
                    <span className="text-[10px] tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold flex items-center gap-1.5">
                      <BarChart3 className="w-3.5 h-3.5 text-amber-500" /> MONTHLY STOCK & SALES COUNT AUDIT
                    </span>
                    <h4 className="font-serif text-lg font-bold text-zinc-900 dark:text-zinc-100">Monthly Product Inventory & Sales Report</h4>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-500 font-bold">Select Audit Month:</span>
                    <select
                      value={monthlyFilterDate}
                      onChange={(e) => setMonthlyFilterDate(e.target.value)}
                      className="bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 px-3 py-1.5 rounded-xl font-bold focus:outline-none cursor-pointer"
                    >
                      {monthOptions.map((m) => (
                        <option key={m.value} value={m.value} className="bg-stone-100 dark:bg-zinc-900">{m.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  <div className="bg-stone-200/60 dark:bg-zinc-950/80 border border-stone-300 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">MONTHLY ORDERS PLACED</span>
                    <p className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100">{monthlyOrders.length} <span className="text-xs text-zinc-500 font-mono">Orders</span></p>
                    <span className="text-[10px] text-amber-600 dark:text-amber-400">Target Month Volume</span>
                  </div>

                  <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 uppercase font-bold">MONTHLY STOCK SOLD</span>
                    <p className="text-2xl font-serif font-bold text-emerald-600 dark:text-emerald-400">{monthlyUnitsSold} <span className="text-xs font-mono">Units Sold</span></p>
                    <span className="text-[10px] text-zinc-500">Manga Copies Purchased</span>
                  </div>

                  <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 uppercase font-bold">TOTAL STOCK IN INVENTORY</span>
                    <p className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100">{totalStockInInventory} <span className="text-xs text-zinc-500 font-mono">In Stock</span></p>
                    <span className="text-[10px] text-zinc-500">Managed Store Catalog Volumes</span>
                  </div>

                  <div className="bg-stone-200/60 dark:bg-zinc-950/80 border border-stone-300 dark:border-zinc-800 p-4 rounded-2xl space-y-1">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold">MONTHLY REVENUE</span>
                    <p className="text-2xl font-serif font-bold text-emerald-600 dark:text-emerald-400">৳{monthlyRevenue.toFixed(0)} <span className="text-xs text-zinc-500 font-mono">BDT</span></p>
                    <span className="text-[10px] text-zinc-500">Gross Sales Earnings</span>
                  </div>
                </div>
              </div>
            );
          })()}

        </div>

        {/* --- TAB 1: CATALOG MANAGEMENT WITH PAGINATION --- */}
        {activeTab === "catalog" && (
          <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-6 shadow-xl">
            {(() => {
              const filteredList = products.filter((p) => {
                if (!searchQuery.trim()) return true;
                const q = searchQuery.toLowerCase();
                return String(p.id).includes(q) || p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q);
              });

              const totalPages = Math.ceil(filteredList.length / adminPageSize) || 1;
              const pagedProducts = filteredList.slice((adminCatalogPage - 1) * adminPageSize, adminCatalogPage * adminPageSize);

              return (
                <>
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Manga Catalog Index</h3>
                    <span className="text-xs font-mono text-zinc-500 font-bold">
                      Showing {filteredList.length > 0 ? (adminCatalogPage - 1) * adminPageSize + 1 : 0}–{Math.min(adminCatalogPage * adminPageSize, filteredList.length)} of {filteredList.length} Products
                    </span>
                  </div>

                  {loading ? (
                    <div className="flex justify-center items-center py-16 text-amber-600 dark:text-amber-300 font-mono text-xs gap-3">
                      <RefreshCw className="w-5 h-5 animate-spin" /> LOADING ADMIN CATALOG...
                    </div>
                  ) : (
                    <>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs font-mono">
                          <thead>
                            <tr className="border-b border-stone-300 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider">
                              <th className="pb-3 px-2">ID</th>
                              <th className="pb-3 px-2">Item</th>
                              <th className="pb-3 px-2">Category</th>
                              <th className="pb-3 px-2">Price</th>
                              <th className="pb-3 px-2">Sales</th>
                              <th className="pb-3 px-2">Trending</th>
                              <th className="pb-3 px-2">Status</th>
                              <th className="pb-3 px-2 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-stone-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-300">
                            {pagedProducts.map((item) => (
                              <tr key={item.id} className="hover:bg-stone-200/60 dark:hover:bg-zinc-800/40 transition">
                                <td className="py-3 px-2 font-bold text-amber-700 dark:text-amber-300">#{item.id}</td>
                                <td className="py-3 px-2 flex items-center gap-3">
                                  <img src={item.image_url} alt="" className="w-10 h-10 rounded-xl object-cover border border-stone-300 dark:border-zinc-800" />
                                  <div>
                                    <span className="font-bold text-zinc-900 dark:text-zinc-100 block truncate max-w-xs">{item.name}</span>
                                    <span className="text-[10px] text-zinc-500 truncate block max-w-xs">{item.material}</span>
                                  </div>
                                </td>
                                <td className="py-3 px-2 font-semibold">{item.category}</td>
                                <td className="py-3 px-2 font-bold text-zinc-900 dark:text-zinc-100">৳ {Number(item.price).toFixed(0)} BDT</td>
                                <td className="py-3 px-2 font-bold text-emerald-600 dark:text-emerald-400">{item.sales_count || 0} sold</td>
                                <td className="py-3 px-2">
                                  <button
                                    onClick={() => handleToggleTrending(item)}
                                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition ${
                                      item.is_trending
                                        ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/40 font-black shadow-sm"
                                        : "bg-stone-200 dark:bg-zinc-800 text-zinc-500 border-stone-300 dark:border-zinc-700 hover:text-zinc-900 dark:hover:text-zinc-100"
                                    }`}
                                  >
                                    {item.is_trending ? "🔥 Trending" : "⚪ Set Trending"}
                                  </button>
                                </td>
                                <td className="py-3 px-2">
                                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                    item.in_stock ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30" : "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30"
                                  }`}>
                                    {item.in_stock ? "In Stock" : "Out of Stock"}
                                  </span>
                                </td>
                                <td className="py-3 px-2 text-right space-x-2">
                                  <button onClick={() => handleOpenEditModal(item)} aria-label={`Edit product ${item.name}`} className="p-2.5 bg-stone-200 dark:bg-zinc-800 hover:bg-stone-300 dark:hover:bg-zinc-700 text-zinc-800 dark:text-zinc-200 rounded-lg transition">
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                  <button onClick={() => handleDeleteProduct(item.id, item.name)} aria-label={`Delete product ${item.name}`} className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Catalog Pagination Controls */}
                      {filteredList.length > 0 && (
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-stone-200 dark:border-zinc-800 pt-4 font-mono text-xs">
                          <div className="flex items-center gap-3 text-zinc-500">
                            <span>
                              Showing {(adminCatalogPage - 1) * adminPageSize + 1}–{Math.min(adminCatalogPage * adminPageSize, filteredList.length)} of {filteredList.length} items
                            </span>
                            <span>|</span>
                            <span>Items per page:</span>
                            <select
                              value={adminPageSize}
                              onChange={(e) => {
                                setAdminPageSize(Number(e.target.value));
                                setAdminCatalogPage(1);
                              }}
                              className="bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 px-2 py-1 rounded-lg focus:outline-none cursor-pointer"
                            >
                              <option value={5}>5</option>
                              <option value={10}>10</option>
                              <option value={20}>20</option>
                              <option value={50}>50</option>
                            </select>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setAdminCatalogPage((p) => Math.max(1, p - 1))}
                              disabled={adminCatalogPage === 1}
                              className="px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-300 dark:hover:bg-zinc-800 transition"
                            >
                              Previous
                            </button>

                            <span className="px-3 py-1.5 font-bold text-amber-700 dark:text-amber-300">
                              Page {adminCatalogPage} of {totalPages}
                            </span>

                            <button
                              onClick={() => setAdminCatalogPage((p) => Math.min(totalPages, p + 1))}
                              disabled={adminCatalogPage >= totalPages}
                              className="px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-300 dark:hover:bg-zinc-800 transition"
                            >
                              Next
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </>
              );
            })()}
          </div>
        )}

        {/* --- TAB 2: ORDERS TRACKING & MOBILE BANKING --- */}
        {activeTab === "orders" && (
          <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Client Orders & Mobile Payments</h3>
              <div className="flex items-center gap-4">
                <span className="text-xs font-mono text-zinc-500 font-bold">
                  Showing {orders.filter((ord) => {
                    if (orderStatusFilter !== "all") {
                      if (orderStatusFilter === "Delivered" && (ord.status !== "Delivered" && ord.status !== "paid")) return false;
                      if (orderStatusFilter !== "Delivered" && ord.status !== orderStatusFilter) return false;
                    }
                    if (!searchQuery.trim()) return true;
                    const q = searchQuery.toLowerCase();
                    return (
                      String(ord.id).includes(q) ||
                      ord.shipping_address?.toLowerCase().includes(q) ||
                      ord.city?.toLowerCase().includes(q) ||
                      ord.payment_method?.toLowerCase().includes(q) ||
                      ord.sender_account?.toLowerCase().includes(q) ||
                      ord.transaction_id?.toLowerCase().includes(q)
                    );
                  }).length} of {orders.length} Orders
                </span>
                <button onClick={fetchAdminData} className="text-xs font-mono text-amber-700 dark:text-amber-300 hover:underline flex items-center gap-1">
                  <RefreshCw className="w-3.5 h-3.5" /> Refresh
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex justify-center items-center py-16 text-amber-600 dark:text-amber-300 font-mono text-xs gap-3">
                <RefreshCw className="w-5 h-5 animate-spin" /> LOADING STORE ORDERS...
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 text-zinc-500 font-mono text-xs">No orders placed in store yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-stone-300 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider">
                      <th className="pb-3 px-2">Order ID</th>
                      <th className="pb-3 px-2">Placed & Status Timestamps</th>
                      <th className="pb-3 px-2">Payment Method & TRX ID</th>
                      <th className="pb-3 px-2">Address</th>
                      <th className="pb-3 px-2">Amount</th>
                      <th className="pb-3 px-2">Status</th>
                      <th className="pb-3 px-2 text-right">Update Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-300">
                    {orders
                      .filter((ord) => {
                        if (orderStatusFilter !== "all") {
                          if (orderStatusFilter === "Delivered" && (ord.status !== "Delivered" && ord.status !== "paid")) return false;
                          if (orderStatusFilter !== "Delivered" && ord.status !== orderStatusFilter) return false;
                        }
                        if (!searchQuery.trim()) return true;
                        const q = searchQuery.toLowerCase();
                        return (
                          String(ord.id).includes(q) ||
                          ord.shipping_address?.toLowerCase().includes(q) ||
                          ord.city?.toLowerCase().includes(q) ||
                          ord.payment_method?.toLowerCase().includes(q) ||
                          ord.sender_account?.toLowerCase().includes(q) ||
                          ord.transaction_id?.toLowerCase().includes(q)
                        );
                      })
                      .map((ord) => (
                      <tr key={ord.id} className="hover:bg-stone-200/60 dark:hover:bg-zinc-800/40 transition">
                        <td className="py-4 px-2 font-bold text-amber-700 dark:text-amber-300">#{ord.id}</td>
                        <td className="py-4 px-2 text-zinc-500">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 block">
                            {new Date(ord.created_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })}
                          </span>
                          {(ord.status === "Returned" || ord.status === "Cancelled") && (
                            <span className="text-[10px] text-red-500 font-bold block mt-0.5">
                              {ord.status} At: {new Date(ord.updated_at || ord.created_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true })}
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-2">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 block">{ord.payment_method}</span>
                          {ord.sender_account && (
                            <span className="text-[10px] text-zinc-500 block">Sender: {ord.sender_account}</span>
                          )}
                          {ord.transaction_id && (
                            <span className="text-[10px] text-sky-600 dark:text-sky-400 font-bold block">TrxID: {ord.transaction_id}</span>
                          )}
                        </td>
                        <td className="py-4 px-2 font-semibold text-zinc-900 dark:text-zinc-100 max-w-xs truncate">
                          {ord.shipping_address}
                        </td>
                        <td className="py-4 px-2 font-bold text-zinc-900 dark:text-zinc-100">
                          ৳ {Number(ord.total_amount).toFixed(0)} BDT
                          {ord.coupon_code && (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block font-normal">Coupon: {ord.coupon_code}</span>
                          )}
                        </td>
                        <td className="py-4 px-2">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${
                            ord.status === "Delivered" || ord.status === "paid"
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                              : ord.status === "Returned"
                              ? "bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30"
                              : ord.status === "Shipped"
                              ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/30"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30"
                          }`}>
                            {ord.status}
                          </span>
                        </td>
                        <td className="py-4 px-2 text-right">
                          <select
                            value={ord.status}
                            onChange={(e) => handleOrderStatusChange(ord.id, e.target.value)}
                            className="bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 font-bold px-3 py-1.5 rounded-xl focus:outline-none cursor-pointer"
                          >
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped / In Transit</option>
                            <option value="Delivered">Delivered / Sold</option>
                            <option value="Returned">Returned by Client</option>
                            <option value="Cancelled">Cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* --- TAB 3: COUPONS MANAGEMENT --- */}
        {activeTab === "coupons" && (
          <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Coupon Codes & Promos</h3>
              <button
                onClick={() => setCouponModalOpen(true)}
                className="px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-full flex items-center gap-1.5 shadow-xl transition"
              >
                <Plus className="w-4 h-4" /> Create New Coupon
              </button>
            </div>

            {coupons.length === 0 ? (
              <div className="text-center py-16 text-zinc-500 font-mono text-xs">No active coupons created yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-stone-300 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider">
                      <th className="pb-3 px-2">Coupon Code</th>
                      <th className="pb-3 px-2">Discount Type</th>
                      <th className="pb-3 px-2">Discount Value</th>
                      <th className="pb-3 px-2">Usage Limit</th>
                      <th className="pb-3 px-2">Expiration Date</th>
                      <th className="pb-3 px-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-300">
                    {coupons.map((cpn) => (
                      <tr key={cpn.id} className="hover:bg-stone-200/60 dark:hover:bg-zinc-800/40 transition">
                        <td className="py-3 px-2 font-bold text-amber-700 dark:text-amber-300 uppercase text-sm">
                          {cpn.code}
                        </td>
                        <td className="py-3 px-2 font-semibold">
                          {cpn.discount_type === "percentage" ? "Percentage (%)" : "Fixed Amount (TK)"}
                        </td>
                        <td className="py-3 px-2 font-bold text-emerald-600 dark:text-emerald-400">
                          {cpn.discount_type === "percentage" ? `${cpn.discount_value}% OFF` : `${cpn.discount_value} TK OFF`}
                        </td>
                        <td className="py-3 px-2">
                          {cpn.used_count} / {cpn.max_uses || "∞"} used
                        </td>
                        <td className="py-3 px-2 text-zinc-500">
                          {cpn.expiration_date || "Never"}
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button
                            onClick={() => handleDeleteCoupon(cpn.id, cpn.code)}
                            aria-label={`Delete coupon ${cpn.code}`}
                            className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition"
                            title="Delete Coupon"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* --- TAB 4: CITY SALES ANALYTICS & DEMOGRAPHICS --- */}
        {activeTab === "cities" && (
          <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-6 shadow-xl">
            <div>
              <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                BANGLADESH CITY DEMOGRAPHICS & TOP PRODUCT SALES
              </span>
              <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Regional Sales & Most Popular Products By City</h3>
            </div>

            {(() => {
              // Aggregate city metrics from orders data
              const cityStats = {};
              orders.forEach((ord) => {
                const city = ord.city || "Dhaka";
                if (!cityStats[city]) {
                  cityStats[city] = { count: 0, revenue: 0, products: {} };
                }
                cityStats[city].count += 1;
                cityStats[city].revenue += ord.total_amount || 0;
                ord.items?.forEach((it) => {
                  const pId = it.product_id;
                  cityStats[city].products[pId] = (cityStats[city].products[pId] || 0) + (it.quantity || 1);
                });
              });

              const citiesList = Object.keys(cityStats);

              if (citiesList.length === 0) {
                return (
                  <div className="text-center py-16 text-zinc-500 font-mono text-xs">
                    No order sales recorded yet. Place test orders from different Bangladesh cities to generate analytics.
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {citiesList.map((city) => {
                    const data = cityStats[city];
                    // Find top selling product ID
                    let topProdId = null;
                    let topQty = 0;
                    Object.entries(data.products).forEach(([pId, qty]) => {
                      if (qty > topQty) {
                        topQty = qty;
                        topProdId = pId;
                      }
                    });

                    const topProd = products.find((p) => String(p.id) === String(topProdId));

                    return (
                      <div key={city} className="bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-md font-mono">
                        <div className="flex items-center justify-between border-b border-stone-300 dark:border-zinc-800 pb-3">
                          <span className="font-serif text-lg font-bold text-amber-700 dark:text-amber-300 uppercase">{city}</span>
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 border border-emerald-500/20 rounded-full">
                            {data.count} Orders
                          </span>
                        </div>

                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between">
                            <span className="text-zinc-500">Total City Revenue:</span>
                            <span className="font-bold text-zinc-900 dark:text-zinc-100">৳{data.revenue.toFixed(0)} BDT</span>
                          </div>

                          <div className="pt-2 border-t border-stone-300 dark:border-zinc-800/60">
                            <span className="text-[10px] text-zinc-500 block uppercase mb-1">Most Selling Product:</span>
                            {topProd ? (
                              <div className="flex items-center gap-3 bg-stone-100 dark:bg-zinc-900 p-2.5 rounded-xl border border-stone-300 dark:border-zinc-800">
                                <img src={topProd.image_url} alt={topProd.name} className="w-10 h-10 object-cover rounded-lg border border-stone-300 dark:border-zinc-800 shrink-0" />
                                <div className="min-w-0 flex-1">
                                  <p className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">{topProd.name}</p>
                                  <p className="text-[10px] text-amber-700 dark:text-amber-300">{topQty} Units Sold in {city}</p>
                                </div>
                              </div>
                            ) : (
                              <span className="text-zinc-500 italic">No specific item data</span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        )}

        {/* --- TAB: SALES VELOCITY RANKING & POOR PERFORMERS --- */}
        {activeTab === "sales_ranking" && (
          <div className="space-y-8">
            
            {/* Calculate Sales & Stock Metrics */}
            {(() => {
              const productSalesMap = {};
              orders.forEach((ord) => {
                ord.items?.forEach((it) => {
                  const pId = Number(it.product_id || it.productId);
                  productSalesMap[pId] = (productSalesMap[pId] || 0) + Number(it.quantity || 1);
                });
              });

              // Rank products from Most Sold (descending) to Least Sold
              const rankedProducts = [...products].sort((a, b) => {
                const soldA = productSalesMap[a.id] || 0;
                const soldB = productSalesMap[b.id] || 0;
                return soldB - soldA;
              });

              const topSeller = rankedProducts[0];
              const topSellerQty = topSeller ? (productSalesMap[topSeller.id] || 0) : 0;
              const totalUnitsSold = Object.values(productSalesMap).reduce((s, v) => s + v, 0);

              // Identify Poor Performers: Items with low sales relative to stock (sold <= 1 and stock > 5)
              const poorPerformers = rankedProducts.filter((p) => {
                const sold = productSalesMap[p.id] || 0;
                const stock = Number(p.stock_quantity || 20);
                return sold <= 1 && stock >= 5;
              });

              return (
                <>
                  {/* Top Analytics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                    
                    {/* Card 1: #1 Bestseller */}
                    <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 shadow-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] tracking-widest text-amber-700 dark:text-amber-400 font-bold uppercase block flex items-center gap-1">
                          <Trophy className="w-3.5 h-3.5 text-amber-400" /> #1 BEST SELLING MANGA
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                          RANK #1
                        </span>
                      </div>
                      {topSeller ? (
                        <div className="flex items-center gap-4 pt-1">
                          <img src={topSeller.image_url} alt={topSeller.name} className="w-14 h-14 object-cover rounded-xl border border-stone-300 dark:border-zinc-800 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <h4 className="font-serif text-base font-bold text-zinc-900 dark:text-zinc-100 truncate">{topSeller.name}</h4>
                            <p className="text-xs text-amber-600 dark:text-amber-400 font-bold">{topSellerQty} Units Sold Across Orders</p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-zinc-500 italic text-xs">No sales recorded yet.</div>
                      )}
                    </div>

                    {/* Card 2: Total Units Sold */}
                    <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-6 shadow-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] tracking-widest text-emerald-600 dark:text-emerald-400 font-bold uppercase block flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5" /> TOTAL UNITS SOLD
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                          ALL ORDERS
                        </span>
                      </div>
                      <h3 className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                        {totalUnitsSold} <span className="text-xs text-zinc-500 font-mono">Copies</span>
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        Cumulative volume of manga volumes and box sets sold to clients.
                      </p>
                    </div>

                    {/* Card 3: Poor Performers Warning */}
                    <div className="bg-red-500/10 border border-red-500/30 rounded-3xl p-6 shadow-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] tracking-widest text-red-600 dark:text-red-400 font-bold uppercase block flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" /> POOR PERFORMERS (LOW SALES / HIGH STOCK)
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-red-500/20 text-red-600 dark:text-red-400 font-bold text-[10px]">
                          ACTION NEEDED
                        </span>
                      </div>
                      <h3 className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                        {poorPerformers.length} <span className="text-xs text-zinc-500 font-mono">Titles Flagged</span>
                      </h3>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        Items with high remaining stock but low sales volume. Consider applying promo discounts.
                      </p>
                    </div>

                  </div>

                  {/* Poor Performers Alert Grid */}
                  {poorPerformers.length > 0 && (
                    <div className="bg-red-500/5 border border-red-500/20 rounded-3xl p-6 space-y-4 shadow-xl font-mono text-xs">
                      <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-bold uppercase tracking-wider">
                        <TrendingDown className="w-4 h-4" /> POOR PERFORMING ITEMS (STOCK VS SALES VELOCITY)
                      </div>
                      <p className="text-zinc-600 dark:text-zinc-400 text-xs">
                        The following products have high inventory stock levels relative to low customer demand:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                        {poorPerformers.map((item) => {
                          const soldCount = productSalesMap[item.id] || 0;
                          return (
                            <div key={item.id} className="bg-stone-100 dark:bg-zinc-950 border border-red-500/30 rounded-2xl p-4 space-y-3 shadow-md flex items-center gap-4">
                              <img src={item.image_url} alt={item.name} className="w-14 h-14 object-cover rounded-xl border border-stone-300 dark:border-zinc-800 shrink-0" />
                              <div className="min-w-0 flex-1 space-y-1">
                                <span className="text-[9px] text-red-500 font-bold uppercase tracking-wider block">LOW SALES VELOCITY</span>
                                <h5 className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">{item.name}</h5>
                                <div className="flex items-center gap-3 text-[10px] text-zinc-500">
                                  <span>Units Sold: <strong className="text-red-500">{soldCount}</strong></span>
                                  <span>|</span>
                                  <span>Unsold Stock: <strong className="text-amber-600">{item.stock_quantity || 20}</strong></span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Most Sold to Least Sold Product Ranking Table */}
                  <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 space-y-6 shadow-xl font-mono text-xs">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-4">
                      <div>
                        <span className="text-[10px] tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                          PRODUCT SALES MATRIX
                        </span>
                        <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">
                          Most Sold to Least Sold Ranking System
                        </h3>
                      </div>
                      <span className="text-[11px] text-zinc-500 font-bold">
                        Showing {(salesRankPage - 1) * salesRankPageSize + 1}–{Math.min(salesRankPage * salesRankPageSize, rankedProducts.length)} of {rankedProducts.length} Ranked Items
                      </span>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-stone-300 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider">
                            <th className="pb-3 px-2">Rank</th>
                            <th className="pb-3 px-2">Product Title</th>
                            <th className="pb-3 px-2">Category</th>
                            <th className="pb-3 px-2">Price</th>
                            <th className="pb-3 px-2">Units Sold</th>
                            <th className="pb-3 px-2">Remaining Stock</th>
                            <th className="pb-3 px-2">Total Sales Generated</th>
                            <th className="pb-3 px-2 text-right">Performance Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-300">
                          {rankedProducts
                            .slice((salesRankPage - 1) * salesRankPageSize, salesRankPage * salesRankPageSize)
                            .map((item, idx) => {
                            const rank = (salesRankPage - 1) * salesRankPageSize + idx + 1;
                            const soldQty = productSalesMap[item.id] || 0;
                            const totalRev = soldQty * Number(item.price || 0);

                            let statusBadge = "AVERAGE DEMAND";
                            let statusStyle = "bg-stone-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300";

                            if (rank === 1) {
                              statusBadge = "#1 TOP BESTSELLER";
                              statusStyle = "bg-amber-500 text-zinc-950 font-black";
                            } else if (soldQty >= 5) {
                              statusBadge = "HIGH VELOCITY";
                              statusStyle = "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 font-bold";
                            } else if (soldQty <= 1 && Number(item.stock_quantity || 20) >= 5) {
                              statusBadge = "POOR PERFORMER";
                              statusStyle = "bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30 font-bold";
                            }

                            return (
                              <tr key={item.id} className="hover:bg-stone-200/60 dark:hover:bg-zinc-800/40 transition">
                                <td className="py-4 px-2 font-bold">
                                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold ${
                                    rank === 1 ? "bg-amber-400 text-zinc-950 shadow-md" : rank <= 3 ? "bg-stone-300 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100" : "text-zinc-500"
                                  }`}>
                                    #{rank}
                                  </span>
                                </td>
                                <td className="py-4 px-2">
                                  <div className="flex items-center gap-3">
                                    <img src={item.image_url} alt={item.name} className="w-10 h-10 object-cover rounded-lg border border-stone-300 dark:border-zinc-800 shrink-0" />
                                    <Link to={`/item/${item.id}`} className="font-bold text-xs text-zinc-900 dark:text-zinc-100 hover:text-amber-600 transition truncate max-w-xs block">
                                      {item.name}
                                    </Link>
                                  </div>
                                </td>
                                <td className="py-4 px-2 text-zinc-500 font-semibold">{item.category}</td>
                                <td className="py-4 px-2 font-bold text-zinc-900 dark:text-zinc-100">৳{Number(item.price).toFixed(0)} BDT</td>
                                <td className="py-4 px-2 font-black text-amber-700 dark:text-amber-400 text-sm">{soldQty} Units</td>
                                <td className="py-4 px-2 text-zinc-500">{item.stock_quantity || 20} In Stock</td>
                                <td className="py-4 px-2 font-bold text-emerald-600 dark:text-emerald-400">৳{totalRev.toFixed(0)} BDT</td>
                                <td className="py-4 px-2 text-right">
                                  <span className={`px-3 py-1 rounded-full text-[9px] uppercase tracking-wider ${statusStyle}`}>
                                    {statusBadge}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>

                    {/* Sales Ranking Pagination Controls */}
                    {rankedProducts.length > 0 && (
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-stone-200 dark:border-zinc-800 pt-4 font-mono text-xs">
                        <div className="flex items-center gap-3 text-zinc-500">
                          <span>
                            Showing {(salesRankPage - 1) * salesRankPageSize + 1}–{Math.min(salesRankPage * salesRankPageSize, rankedProducts.length)} of {rankedProducts.length} Ranked Items
                          </span>
                          <span>|</span>
                          <span>Items per page:</span>
                          <select
                            value={salesRankPageSize}
                            onChange={(e) => {
                              setSalesRankPageSize(Number(e.target.value));
                              setSalesRankPage(1);
                            }}
                            className="bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 px-2 py-1 rounded-lg focus:outline-none cursor-pointer"
                          >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                          </select>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setSalesRankPage((p) => Math.max(1, p - 1))}
                            disabled={salesRankPage === 1}
                            className="px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-300 dark:hover:bg-zinc-800 transition"
                          >
                            Previous
                          </button>

                          <span className="px-3 py-1.5 font-bold text-amber-700 dark:text-amber-300">
                            Page {salesRankPage} of {Math.ceil(rankedProducts.length / salesRankPageSize) || 1}
                          </span>

                          <button
                            onClick={() => setSalesRankPage((p) => Math.min(Math.ceil(rankedProducts.length / salesRankPageSize), p + 1))}
                            disabled={salesRankPage >= Math.ceil(rankedProducts.length / salesRankPageSize)}
                            className="px-3.5 py-1.5 rounded-xl border border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-200 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-stone-300 dark:hover:bg-zinc-800 transition"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              );
            })()}

          </div>
        )}

        {/* --- TAB: PRODUCT RATINGS & REVIEWS ANALYTICS --- */}
        {activeTab === "reviews" && (
          <div className="space-y-8">
            
            {/* Top Scorecards: High Performers vs Needs Attention */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Card 1: Store Average Rating */}
              <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 shadow-xl font-mono space-y-3">
                <span className="text-[10px] tracking-widest text-amber-700 dark:text-amber-400 font-bold uppercase block">
                  AVERAGE SATISFACTION
                </span>
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                    {(() => {
                      if (allReviews.length === 0) return "4.9";
                      const sum = allReviews.reduce((acc, r) => acc + Number(r.rating || 5), 0);
                      return (sum / allReviews.length).toFixed(1);
                    })()}
                  </span>
                  <span className="text-xs text-zinc-500">/ 5.0 Stars</span>
                </div>
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-[11px] text-zinc-500">{allReviews.length} Verified Customer Testimonials</p>
              </div>

              {/* Card 2: High Performers (>= 4.5 Stars) */}
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-3xl p-6 shadow-xl font-mono space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-widest text-emerald-600 dark:text-emerald-400 font-bold uppercase block flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5" /> HIGH PERFORMERS (≥ 4.5★)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px]">
                    TOP RATED
                  </span>
                </div>
                <h3 className="text-xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  {products.filter((p) => Number(p.rating || 4.8) >= 4.5).length} Products
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  These manga titles receive high buyer praise, low return rates, and excellent feedback.
                </p>
              </div>

              {/* Card 3: Needs Attention (< 4.0 Stars) */}
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-3xl p-6 shadow-xl font-mono space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] tracking-widest text-amber-700 dark:text-amber-400 font-bold uppercase block flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> NEEDS ATTENTION (&lt; 4.0★)
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 font-bold text-[10px]">
                    FLAGGED
                  </span>
                </div>
                <h3 className="text-xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  {products.filter((p) => Number(p.rating || 5.0) < 4.0).length} Products
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Products with lower ratings or customer complaints requiring quality check.
                </p>
              </div>

            </div>

            {/* Product Rating Matrix & Bad Impression Tracker */}
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 space-y-6 shadow-xl font-mono text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800 pb-4">
                <div>
                  <span className="text-[10px] tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                    PRODUCT RATING & BAD IMPRESSION AUDIT
                  </span>
                  <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">
                    Product 1-to-5 Star Distribution & Sentiment Tracker
                  </h3>
                </div>

                {/* Star Filter Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] text-zinc-500 uppercase font-bold mr-1">Filter Products By Rating:</span>
                  <button
                    onClick={() => setAdminStarFilter("all")}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                      adminStarFilter === "all"
                        ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-md"
                        : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300"
                    }`}
                  >
                    All Products ({products.length})
                  </button>

                  {[5, 4, 3, 2, 1].map((starNum) => (
                    <button
                      key={starNum}
                      onClick={() => setAdminStarFilter(adminStarFilter === String(starNum) ? "all" : String(starNum))}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                        adminStarFilter === String(starNum)
                          ? starNum <= 2
                            ? "bg-red-500 text-white shadow-md font-bold"
                            : "bg-amber-500 text-zinc-950 shadow-md font-bold"
                          : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-amber-400"
                      }`}
                    >
                      <Star className={`w-3 h-3 ${adminStarFilter === String(starNum) ? "fill-current" : "fill-amber-400 text-amber-400"}`} />
                      {starNum}★
                    </button>
                  ))}
                </div>
              </div>

              {/* Product Star Rating Breakdown Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-stone-300 dark:border-zinc-800 text-zinc-500 uppercase tracking-wider">
                      <th className="pb-3 px-2">Item</th>
                      <th className="pb-3 px-2">Avg Rating</th>
                      <th className="pb-3 px-2">5★ Count</th>
                      <th className="pb-3 px-2">4★ Count</th>
                      <th className="pb-3 px-2">3★ Count</th>
                      <th className="pb-3 px-2">2★ Count</th>
                      <th className="pb-3 px-2">1★ Count</th>
                      <th className="pb-3 px-2 text-right">Impression Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200 dark:divide-zinc-800/60 text-zinc-800 dark:text-zinc-300">
                    {products
                      .filter((item) => {
                        if (adminStarFilter === "all") return true;
                        const itemRevs = allReviews.filter((r) => Number(r.product_id || r.productId) === Number(item.id));
                        const targetStar = Number(adminStarFilter);
                        return itemRevs.some((r) => Math.round(Number(r.rating)) === targetStar);
                      })
                      .map((item) => {
                        const itemRevs = allReviews.filter((r) => Number(r.product_id || r.productId) === Number(item.id));
                        
                        const c5 = itemRevs.filter((r) => Math.round(Number(r.rating)) === 5).length;
                        const c4 = itemRevs.filter((r) => Math.round(Number(r.rating)) === 4).length;
                        const c3 = itemRevs.filter((r) => Math.round(Number(r.rating)) === 3).length;
                        const c2 = itemRevs.filter((r) => Math.round(Number(r.rating)) === 2).length;
                        const c1 = itemRevs.filter((r) => Math.round(Number(r.rating)) === 1).length;

                        const badCount = c1 + c2 + c3;
                        const hasBadImpression = badCount > 0;
                        const isExcellent = (c5 + c4) > 0 && badCount === 0;

                        return (
                          <tr key={item.id} className="hover:bg-stone-200/60 dark:hover:bg-zinc-800/40 transition">
                            <td className="py-4 px-2">
                              <div className="flex items-center gap-3">
                                <img src={item.image_url} alt={item.name} className="w-10 h-10 object-cover rounded-lg border border-stone-300 dark:border-zinc-800 shrink-0" />
                                <div className="min-w-0">
                                  <Link to={`/item/${item.id}`} className="font-bold text-xs text-zinc-900 dark:text-zinc-100 hover:text-amber-600 transition truncate max-w-xs block">
                                    {item.name}
                                  </Link>
                                  <span className="text-[10px] text-zinc-500 block">৳{Number(item.price).toFixed(0)} BDT | {item.category}</span>
                                </div>
                              </div>
                            </td>

                            <td className="py-4 px-2 font-bold text-zinc-900 dark:text-zinc-100">
                              <div className="flex items-center gap-1">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span>{item.rating || (itemRevs.length > 0 ? (itemRevs.reduce((s, r) => s + Number(r.rating), 0) / itemRevs.length).toFixed(1) : "5.0")}</span>
                              </div>
                            </td>

                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 rounded font-bold ${c5 > 0 ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-400" : "text-zinc-500"}`}>
                                {c5}
                              </span>
                            </td>

                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 rounded font-bold ${c4 > 0 ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" : "text-zinc-500"}`}>
                                {c4}
                              </span>
                            </td>

                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 rounded font-bold ${c3 > 0 ? "bg-amber-500/20 text-amber-600 dark:text-amber-400" : "text-zinc-500"}`}>
                                {c3}
                              </span>
                            </td>

                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 rounded font-bold ${c2 > 0 ? "bg-red-500/20 text-red-600 dark:text-red-400" : "text-zinc-500"}`}>
                                {c2}
                              </span>
                            </td>

                            <td className="py-4 px-2">
                              <span className={`px-2 py-0.5 rounded font-bold ${c1 > 0 ? "bg-red-500/30 text-red-600 dark:text-red-400" : "text-zinc-500"}`}>
                                {c1}
                              </span>
                            </td>

                            <td className="py-4 px-2 text-right">
                              {hasBadImpression ? (
                                <span className="px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30">
                                  ⚠️ BAD IMPRESSION ({badCount} LOW RATINGS)
                                </span>
                              ) : isExcellent ? (
                                <span className="px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                                  🟢 EXCELLENT SENTIMENT
                                </span>
                              ) : (
                                <span className="px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider bg-stone-200 dark:bg-zinc-800 text-zinc-500">
                                  ⚪ NO REVIEWS YET
                                </span>
                              )}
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

        {/* --- TAB 5: HERO AUTO-SLIDER BANNERS --- */}
        {activeTab === "hero_banners" && (
          <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-zinc-800 pb-4">
              <div>
                <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                  HOMEPAGE HERO AUTO-SLIDER BANNER CARDS
                </span>
                <h3 className="font-serif text-xl font-bold text-zinc-900 dark:text-zinc-100">Hero Image Card Banners</h3>
              </div>
              <button
                onClick={() => setHeroModalOpen(true)}
                className="px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl flex items-center gap-1.5 shadow-xl transition"
              >
                <Plus className="w-4 h-4" /> Add Hero Slide
              </button>
            </div>

            {heroSlides.length === 0 ? (
              <div className="text-center py-16 text-zinc-500 font-mono text-xs">No hero slides configured. Click Add Hero Slide above.</div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {heroSlides.map((slide, idx) => (
                  <div key={slide.id || idx} className="bg-stone-200/80 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800/80 rounded-2xl overflow-hidden space-y-3 p-4 shadow-md font-mono text-xs">
                    <div className="relative h-44 rounded-xl overflow-hidden border border-stone-300 dark:border-zinc-800">
                      <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" />
                      <button
                        onClick={() => handleDeleteHeroSlide(slide.id)}
                        className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full shadow-lg"
                        title="Delete Hero Slide"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono tracking-widest text-amber-700 dark:text-amber-400 font-bold uppercase block">{slide.badge}</span>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-zinc-100 truncate">{slide.title}</h4>
                      <p className="text-emerald-600 dark:text-emerald-400 font-bold">{slide.price}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* --- TAB: ADMIN CAPABILITIES & FEATURES GUIDE --- */}
        {activeTab === "features" && (
          <div className="bg-stone-100 dark:bg-zinc-900/80 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-8 backdrop-blur-xl space-y-8 shadow-xl font-mono text-xs">
            <div className="border-b border-stone-200 dark:border-zinc-800 pb-6 flex items-center justify-between">
              <div>
                <span className="text-[10px] tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-amber-500" /> OFFICIAL ADMIN MANUAL & CAPABILITIES GUIDE
                </span>
                <h2 className="text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Admin Panel Capabilities & Control Manual
                </h2>
              </div>
              <span className="px-3 py-1 bg-amber-500/20 text-amber-700 dark:text-amber-300 rounded-full font-bold text-xs">
                System Manual v2.5
              </span>
            </div>

            {/* Markdown Documentation Body */}
            <div className="space-y-6 text-zinc-800 dark:text-zinc-300 leading-relaxed font-sans text-sm">
              
              {/* Feature 1 */}
              <div className="space-y-3 bg-stone-200/50 dark:bg-zinc-950/60 p-6 rounded-2xl border border-stone-300 dark:border-zinc-800 font-mono text-xs">
                <h3 className="text-base font-serif font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  1. 📦 Product Catalog & Cost/Profit Margin Audit
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <li><strong>Bought Price (Cost Price) Tracking:</strong> Input cost price (<code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">bought_price</code>) per item when adding/editing volumes to calculate exact net profit per copy.</li>
                  <li><strong>Live Profit & Loss Warning Alert:</strong> Automatic real-time warning in the Product Modal when a promotional discount drops selling price below acquisition cost (<code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">Selling &lt; Cost Price</code>).</li>
                  <li><strong>Catalog Table Pagination:</strong> Page-by-page catalog index with customizable page sizes (5, 10, 20, 50 items per page) so admins don't have to load all products at once.</li>
                  <li><strong>Drag & Drop Multi-Image Uploader:</strong> Upload multiple high-res cover photos simultaneously for product detail galleries.</li>
                </ul>
              </div>

              {/* Feature 2 */}
              <div className="space-y-3 bg-stone-200/50 dark:bg-zinc-950/60 p-6 rounded-2xl border border-stone-300 dark:border-zinc-800 font-mono text-xs">
                <h3 className="text-base font-serif font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  2. 🏆 Sales Velocity Ranking Matrix & Poor Performers Audit
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <li><strong>Most Sold to Least Sold Matrix:</strong> Automatically ranks all catalog titles from #1 Bestseller down to #N based on cumulative units sold across client orders.</li>
                  <li><strong>⚠️ Poor Performers Warning Box:</strong> Identifies products with high remaining stock relative to low customer sales so admins can discount or promote stagnant inventory.</li>
                  <li><strong>Performance Badges:</strong> Labels items as <span className="text-amber-500 font-bold">#1 TOP BESTSELLER</span>, <span className="text-emerald-500 font-bold">HIGH VELOCITY</span>, <span className="text-zinc-400 font-bold">AVERAGE DEMAND</span>, or <span className="text-red-500 font-bold">POOR PERFORMER</span>.</li>
                </ul>
              </div>

              {/* Feature 3 */}
              <div className="space-y-3 bg-stone-200/50 dark:bg-zinc-950/60 p-6 rounded-2xl border border-stone-300 dark:border-zinc-800 font-mono text-xs">
                <h3 className="text-base font-serif font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  3. 📅 Monthly Inventory & Sales Volume Report
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <li><strong>Month Selector Dropdown:</strong> Select target audit months (August 2026, July 2026, June 2026, May 2026).</li>
                  <li><strong>Monthly Stock Sold Count:</strong> Cumulative sum of manga units sold in orders placed within the selected month.</li>
                  <li><strong>Monthly Gross Revenue:</strong> Total sales earnings in BDT for the selected audit period.</li>
                </ul>
              </div>

              {/* Feature 4 */}
              <div className="space-y-3 bg-stone-200/50 dark:bg-zinc-950/60 p-6 rounded-2xl border border-stone-300 dark:border-zinc-800 font-mono text-xs">
                <h3 className="text-base font-serif font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  4. 🔍 Instant Search & Order Dispatch Management
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <li><strong>Global Real-Time Search Bar:</strong> Search across orders (Order ID, Customer Phone, City, Payment Method, Trx ID) and catalog items in real time.</li>
                  <li><strong>One-Click Status Filter Chips:</strong> Instantly filter <code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">Processing Only</code> and <code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">Delivered Only</code> orders.</li>
                  <li><strong>Order Status Timestamps:</strong> Full placement date & time (<code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">Aug 7, 2026, 10:45 PM</code>) and specific <strong>Returned At / Cancelled At</strong> status timestamps.</li>
                </ul>
              </div>

              {/* Feature 5 */}
              <div className="space-y-3 bg-stone-200/50 dark:bg-zinc-950/60 p-6 rounded-2xl border border-stone-300 dark:border-zinc-800 font-mono text-xs">
                <h3 className="text-base font-serif font-bold text-amber-700 dark:text-amber-300 flex items-center gap-2">
                  5. 🎟️ Coupon Generator, Hero Slider Manager & Rating Analytics
                </h3>
                <ul className="list-disc pl-5 space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  <li><strong>Coupon Generator:</strong> Create percentage <code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">%</code> or fixed <code className="bg-stone-300 dark:bg-zinc-800 px-1 py-0.5 rounded">TK</code> discount codes with max usage caps and usage counters.</li>
                  <li><strong>Hero Slider Manager:</strong> Custom banner slider manager for homepage hero banners with custom image URLs, price tags, and links.</li>
                  <li><strong>Customer Reviews Analytics:</strong> Filter customer reviews by 1★ to 5★ and track high-rated vs needs-attention items.</li>
                </ul>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* --- ADD HERO SLIDE MODAL --- */}
      {heroModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-stone-50 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-3xl p-6 shadow-2xl space-y-5 relative">
            <button onClick={() => setHeroModalOpen(false)} className="absolute top-5 right-5 text-zinc-400 hover:text-zinc-900 p-2 rounded-full border border-stone-300 dark:border-zinc-800">
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-amber-700 dark:text-amber-300 uppercase font-bold">HOMEPAGE HERO SLIDER</span>
              <h2 className="text-xl font-serif font-bold">Add Hero Slide Banner</h2>
            </div>

            <form onSubmit={handleAddHeroSlide} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Slide Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Jujutsu Kaisen Box Set"
                  value={heroForm.title}
                  onChange={(e) => setHeroForm({ ...heroForm, title: e.target.value })}
                  className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Badge Subtitle</label>
                <input
                  type="text"
                  placeholder="e.g., FEATURED BOX SET"
                  value={heroForm.badge}
                  onChange={(e) => setHeroForm({ ...heroForm, badge: e.target.value })}
                  className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Price Tag</label>
                <input
                  type="text"
                  placeholder="e.g., ৳ 8,500 BDT"
                  value={heroForm.price}
                  onChange={(e) => setHeroForm({ ...heroForm, price: e.target.value })}
                  className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Slide Image URL</label>
                <input
                  type="text"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={heroForm.imageUrl}
                  onChange={(e) => setHeroForm({ ...heroForm, imageUrl: e.target.value })}
                  className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-stone-200 dark:border-zinc-800">
                <button type="button" onClick={() => setHeroModalOpen(false)} className="px-5 py-2.5 rounded-full border border-stone-300 text-zinc-700 dark:text-zinc-300 font-bold uppercase">Cancel</button>
                <button type="submit" className="px-6 py-2.5 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold uppercase">Add Slide</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD / EDIT PRODUCT MODAL --- */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-3xl bg-stone-50 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto relative">
            <button onClick={() => setModalOpen(false)} className="absolute top-6 right-6 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 p-2 rounded-full border border-stone-300 dark:border-zinc-800">
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-amber-700 dark:text-amber-300 uppercase font-bold">
                {editingProduct ? "UPDATE ITEM" : "CREATE NEW ITEM"}
              </span>
              <h2 className="text-2xl font-serif font-bold">{editingProduct ? `Edit Product #${editingProduct.id}` : "Add Manga Product"}</h2>
            </div>

            <form onSubmit={handleSubmitProductForm} className="space-y-5 text-xs font-mono">
              <div className="space-y-3">
                <label className="block text-zinc-500 uppercase tracking-wider font-semibold">Product Image Gallery (Drag & Drop or Multi-Select)</label>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files) handleFilesSelected(Array.from(e.dataTransfer.files));
                  }}
                  className="border-2 border-dashed border-stone-300 dark:border-zinc-700 hover:border-amber-500 rounded-2xl p-6 text-center space-y-3 cursor-pointer"
                >
                  <UploadCloud className="w-8 h-8 text-amber-600 dark:text-amber-300 mx-auto" />
                  <p className="font-bold text-zinc-800 dark:text-zinc-200">Drag & Drop product images here or browse directory</p>
                  <input type="file" multiple accept="image/*, .jpg, .jpeg, .png, .webp, .avif, .gif, .svg, .bmp, .heic, .heif, .tiff, .ico" onChange={(e) => e.target.files && handleFilesSelected(Array.from(e.target.files))} className="hidden" id="multi-image-input" />
                  <label htmlFor="multi-image-input" className="inline-block px-5 py-2 bg-stone-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold rounded-xl cursor-pointer">
                    Select Local Files
                  </label>
                </div>

                {uploadingImages && <div className="text-amber-600 font-mono font-bold flex items-center gap-2"><RefreshCw className="w-4 h-4 animate-spin" /> Uploading images...</div>}

                {uploadedPreviews.length > 0 && (
                  <div className="grid grid-cols-4 gap-3 pt-2">
                    {uploadedPreviews.map((url, idx) => (
                      <div key={idx} className="relative rounded-xl overflow-hidden border border-stone-300 dark:border-zinc-800 h-20">
                        <img src={url} alt="" className="w-full h-full object-cover" />
                        <button type="button" onClick={() => handleRemoveImage(idx)} className="absolute top-1 right-1 p-1 bg-red-500 text-white rounded-full">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Product Name</label>
                  <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Category</label>
                  <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100">
                    {["Shonen", "Seinen", "Dark Fantasy", "Box Sets", "Action / Adventure", "Romance / Slice of Life"].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Selling Price (TK)</label>
                  <input type="number" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })} className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Original Price (TK)</label>
                  <input type="number" value={formData.original_price} onChange={(e) => setFormData({ ...formData, original_price: Number(e.target.value) })} className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100" />
                </div>
                <div>
                  <label className="block text-amber-700 dark:text-amber-400 uppercase mb-1 font-semibold flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5" /> Bought Price / Cost (TK)
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g., 650"
                    value={formData.bought_price || ""}
                    onChange={(e) => setFormData({ ...formData, bought_price: Number(e.target.value) })}
                    className="w-full bg-stone-100 dark:bg-zinc-950 border border-amber-500/40 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100 font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Live Profit / Loss & Discount Margin Analytics Box */}
              {(() => {
                const sellingPrice = Number(formData.price || 0);
                const boughtPrice = Number(formData.bought_price || 0);
                const originalPrice = Number(formData.original_price || sellingPrice);
                const profit = sellingPrice - boughtPrice;
                const isLoss = profit < 0;
                const isDiscounted = originalPrice > sellingPrice;
                const discountAmount = originalPrice - sellingPrice;
                const profitMargin = sellingPrice > 0 ? ((profit / sellingPrice) * 100).toFixed(1) : 0;

                return (
                  <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono transition ${
                    isLoss
                      ? "bg-red-500/10 border-red-500/40 text-red-600 dark:text-red-400"
                      : "bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                  }`}>
                    <div className="space-y-0.5">
                      <span className="font-bold uppercase tracking-wider block flex items-center gap-1.5">
                        {isLoss ? <AlertCircle className="w-4 h-4 text-red-500" /> : <TrendingUp className="w-4 h-4 text-emerald-500" />}
                        {isLoss ? "⚠️ WARNING: SELLING AT A NET LOSS!" : "PROFIT & MARGIN ANALYTICS"}
                      </span>
                      <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                        Cost: ৳{boughtPrice} BDT | Selling: ৳{sellingPrice} BDT {isDiscounted && `(Discounted by ৳${discountAmount})`}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-lg font-serif font-bold block">
                        {isLoss ? `-৳${Math.abs(profit)} Loss / Unit` : `+৳${profit} Profit / Unit`}
                      </span>
                      <span className="text-[10px] font-bold block">
                        {isLoss ? "⚠️ Selling Below Acquisition Cost" : `Profit Margin: ${profitMargin}%`}
                      </span>
                    </div>
                  </div>
                );
              })()}

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Cover Image URL</label>
                <input type="text" required value={formData.image_url} onChange={(e) => setFormData({ ...formData, image_url: e.target.value })} className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100" />
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Description</label>
                <textarea rows={3} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100" />
              </div>

              {/* Manga Specifications & Editions Section */}
              <div className="space-y-3 pt-3 border-t border-stone-200 dark:border-zinc-800">
                <span className="text-[10px] font-mono tracking-widest text-amber-700 dark:text-amber-300 uppercase font-bold block">
                  MANGA SPECIFICATIONS & EDITIONS
                </span>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">Pages</label>
                    <input
                      type="text"
                      placeholder="e.g. 192 pages"
                      value={formData.pages || ""}
                      onChange={(e) => setFormData({ ...formData, pages: e.target.value })}
                      className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">Publisher</label>
                    <input
                      type="text"
                      placeholder="e.g. VIZ Media"
                      value={formData.publisher || ""}
                      onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                      className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">Language</label>
                    <input
                      type="text"
                      placeholder="e.g. English"
                      value={formData.language || ""}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">ISBN</label>
                    <input
                      type="text"
                      placeholder="e.g. 978-1421582696"
                      value={formData.isbn || ""}
                      onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                      className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-2 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">Edition / Cover Material</label>
                    <input
                      type="text"
                      placeholder="e.g. Standard Tankobon Paperback"
                      value={formData.material || ""}
                      onChange={(e) => setFormData({ ...formData, material: e.target.value })}
                      className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                  <div>
                    <label className="block text-zinc-500 uppercase mb-1 font-semibold">Care Instructions</label>
                    <input
                      type="text"
                      placeholder="e.g. Store in dry place."
                      value={formData.care_instructions || ""}
                      onChange={(e) => setFormData({ ...formData, care_instructions: e.target.value })}
                      className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6 pt-2">
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Stock Quantity</label>
                  <input
                    type="number"
                    value={formData.stock_quantity || 15}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: Number(e.target.value) })}
                    className="w-32 bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2 text-zinc-900 dark:text-zinc-100 font-bold"
                  />
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="modal_is_trending"
                    checked={formData.is_trending || false}
                    onChange={(e) => setFormData({ ...formData, is_trending: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                  <label htmlFor="modal_is_trending" className="text-zinc-800 dark:text-zinc-200 font-bold cursor-pointer">
                    🔥 Feature in Trending Section
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-stone-200 dark:border-zinc-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-6 py-3 rounded-full border border-stone-300 text-zinc-700 dark:text-zinc-300 font-bold uppercase">Cancel</button>
                <button type="submit" className="px-8 py-3 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold uppercase">{editingProduct ? "Save Changes" : "Create Product"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- CREATE COUPON MODAL --- */}
      {couponModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-stone-50 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-3xl p-8 shadow-2xl space-y-6 relative">
            <button onClick={() => setCouponModalOpen(false)} className="absolute top-6 right-6 text-zinc-400 hover:text-zinc-900 p-2 rounded-full border border-stone-300 dark:border-zinc-800">
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-widest text-amber-700 dark:text-amber-300 uppercase font-bold">PROMO CODE CREATOR</span>
              <h2 className="text-2xl font-serif font-bold">Create Coupon</h2>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-semibold">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., SUMMER15"
                  value={couponForm.code}
                  onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                  className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100 uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Discount Type</label>
                  <select
                    value={couponForm.discount_type}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                    className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed_tk">Fixed TK</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Discount Value</label>
                  <input
                    type="number"
                    required
                    value={couponForm.discount_value}
                    onChange={(e) => setCouponForm({ ...couponForm, discount_value: Number(e.target.value) })}
                    className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Max Uses Limit</label>
                  <input
                    type="number"
                    value={couponForm.max_uses}
                    onChange={(e) => setCouponForm({ ...couponForm, max_uses: Number(e.target.value) })}
                    className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                  />
                </div>

                <div>
                  <label className="block text-zinc-500 uppercase mb-1 font-semibold">Expiration Date</label>
                  <input
                    type="date"
                    value={couponForm.expiration_date}
                    onChange={(e) => setCouponForm({ ...couponForm, expiration_date: e.target.value })}
                    className="w-full bg-stone-100 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-stone-200 dark:border-zinc-800">
                <button type="button" onClick={() => setCouponModalOpen(false)} className="px-6 py-3 rounded-full border border-stone-300 text-zinc-700 dark:text-zinc-300 font-bold uppercase">Cancel</button>
                <button type="submit" className="px-8 py-3 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold uppercase">Generate Coupon</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Inline Delete Confirmation Dialog */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-confirm-title"
        >
          <div className="bg-stone-50 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-2xl p-6 max-w-sm w-full mx-4 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 shrink-0">
                <Trash2 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 id="delete-confirm-title" className="text-sm font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Confirm Delete
                </h3>
                <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                  This action cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-xs font-mono text-zinc-700 dark:text-zinc-300 leading-relaxed">
              Are you sure you want to delete{" "}
              <strong className="text-red-500 break-all">{pendingDelete.name || `#${pendingDelete.id}`}</strong>?
            </p>

            <div className="pt-2 flex justify-end gap-3 border-t border-stone-200 dark:border-zinc-800">
              <button
                onClick={() => setPendingDelete(null)}
                className="px-6 py-2.5 rounded-full border border-stone-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-bold uppercase tracking-wider hover:bg-stone-200 dark:hover:bg-zinc-800 transition"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-6 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-bold uppercase tracking-wider transition shadow-lg"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
