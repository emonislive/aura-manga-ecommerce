import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { api } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { Package, Truck, RefreshCw, ShoppingBag, RotateCcw, CheckCircle, Clock, XCircle, Star, MessageSquare, X, UploadCloud, MapPin, DollarSign, ExternalLink, ArrowRight } from "lucide-react";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  // Review Modal State
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewImageUrl, setReviewImageUrl] = useState("");
  const [reviewImagePreview, setReviewImagePreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [reviewSuccessMsg, setReviewSuccessMsg] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      if (user) {
        setLoading(true);
        try {
          const data = await api.getOrders();
          setOrders(Array.isArray(data) ? data : []);
          
          // Fetch product details map for item names & cover images
          const prodRes = await api.getProducts({ page_size: 100 });
          const pList = prodRes.items || (Array.isArray(prodRes) ? prodRes : []);
          const map = {};
          pList.forEach((p) => {
            map[p.id] = p;
          });
          setProductsMap(map);
        } catch (e) {
          console.error("Failed to fetch user orders", e);
          setOrders([]);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchOrders();
  }, [user]);

  const handleOpenReviewModal = (productId) => {
    setSelectedProductId(productId);
    setReviewRating(5);
    setReviewComment("");
    setReviewImageUrl("");
    setReviewImagePreview("");
    setReviewError("");
    setReviewSuccessMsg("");
    setReviewModalOpen(true);
  };

  const processImageFile = (file) => {
    if (!file) return;
    const isImage =
      (file.type && file.type.startsWith("image/")) ||
      /\.(jpg|jpeg|png|webp|avif|gif|svg|bmp|heic|heif|tiff|ico|jfif|pjpeg|pjp)$/i.test(file.name || "");

    if (!isImage) {
      setReviewError("Please select a valid image file (JPG, PNG, WebP, AVIF, GIF, SVG, BMP, HEIC, TIFF).");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setReviewImagePreview(e.target.result);
      setReviewImageUrl(e.target.result);
      setReviewError("");
    };
    reader.readAsDataURL(file);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewError("");
    setReviewSuccessMsg("");

    if (!reviewComment.trim()) {
      setReviewError("Please enter your review experience.");
      return;
    }

    try {
      setSubmittingReview(true);
      await api.submitProductReview(selectedProductId, {
        rating: reviewRating,
        comment: reviewComment.trim(),
        image_url: reviewImageUrl.trim() || null
      });
      setReviewSuccessMsg("Review published successfully! Thank you for your feedback.");
      setTimeout(() => {
        setReviewModalOpen(false);
      }, 1500);
    } catch (err) {
      setReviewError(err.message || "Failed to submit product review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Calculate User Spending & Analytics Metrics
  const totalSpent = orders.reduce((sum, ord) => sum + Number(ord.total_amount || 0), 0);
  const totalOrdersCount = orders.length;
  const activeDeliveriesCount = orders.filter(
    (o) => o.status !== "Delivered" && o.status !== "paid" && o.status !== "Cancelled" && o.status !== "Returned"
  ).length;

  if (!user) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans transition-colors duration-500">
        <TopNavbar />
        <div className="pt-32 pb-20 px-6 text-center space-y-6 max-w-md mx-auto">
          <Package className="w-12 h-12 text-amber-600 dark:text-amber-300 mx-auto stroke-[1.2]" />
          <h2 className="text-2xl font-serif">Authentication Required</h2>
          <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">Please sign in to access your order history and tracking status.</p>
          <Link to="/login" className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl inline-block">
            Sign In
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "Delivered":
      case "paid":
        return (
          <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-bold rounded-none flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            Delivered / Completed
          </span>
        );
      case "Shipped":
        return (
          <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/30 text-blue-600 dark:text-blue-400 text-xs font-mono font-bold rounded-none flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5" />
            Shipped / In Transit
          </span>
        );
      case "Returned":
        return (
          <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-mono font-bold rounded-none flex items-center gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" />
            Returned & Refunded
          </span>
        );
      case "Cancelled":
        return (
          <span className="px-3 py-1 bg-zinc-500/10 border border-zinc-500/30 text-zinc-500 text-xs font-mono font-bold rounded-none flex items-center gap-1.5">
            <XCircle className="w-3.5 h-3.5" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400 text-xs font-mono font-bold rounded-none flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            Processing Order
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />

      <main className="max-w-[1350px] mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-10 flex-grow w-full">
        
        {/* Header Title */}
        <div className="border-b border-stone-200 dark:border-zinc-900 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
              ACCOUNT / MY ORDERS
            </span>
            <h1 className="text-4xl font-serif text-zinc-900 dark:text-zinc-100">Order History & Tracking</h1>
          </div>
        </div>

        {/* User Spending & Order Metrics Scorecards */}
        {!loading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-mono">
            
            {/* Metric 1: Total Money Spent */}
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-2 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-widest text-amber-700 dark:text-amber-400 uppercase font-bold">
                  TOTAL SPENT SO FAR
                </span>
                <DollarSign className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                ৳{totalSpent.toFixed(0)} <span className="text-xs text-zinc-500 font-mono">BDT</span>
              </p>
              <p className="text-[10px] text-zinc-500">Cumulative purchases across all orders</p>
            </div>

            {/* Metric 2: Total Orders Placed */}
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-2 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-widest text-amber-700 dark:text-amber-400 uppercase font-bold">
                  TOTAL ORDERS PLACED
                </span>
                <ShoppingBag className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                {totalOrdersCount} <span className="text-xs text-zinc-500 font-mono">Orders</span>
              </p>
              <p className="text-[10px] text-zinc-500">Completed and active order history</p>
            </div>

            {/* Metric 3: Active Deliveries */}
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl space-y-2 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-[10px] tracking-widest text-amber-700 dark:text-amber-400 uppercase font-bold">
                  ACTIVE DELIVERIES
                </span>
                <Truck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
              </div>
              <p className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                {activeDeliveriesCount} <span className="text-xs text-zinc-500 font-mono">In Transit</span>
              </p>
              <p className="text-[10px] text-zinc-500">Orders currently being processed or shipped</p>
            </div>

          </div>
        )}

        {loading ? (
          <div className="flex justify-center items-center py-20 text-amber-600 dark:text-amber-300 font-mono text-xs gap-3">
            <RefreshCw className="w-5 h-5 animate-spin" />
            Loading order details...
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16 bg-stone-100 dark:bg-zinc-900/40 border border-stone-300 dark:border-zinc-800/80 rounded-none space-y-4 shadow-xl">
            <ShoppingBag className="w-10 h-10 text-zinc-500 mx-auto stroke-[1.2]" />
            <h3 className="text-lg font-serif">No Previous Orders</h3>
            <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Browse our product catalog to make your first purchase.</p>
            <Link to="/list" className="px-6 py-3 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl inline-block">
              Explore Product Catalog
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((ord) => {
              const isDelivered = ord.status === "Delivered" || ord.status === "paid";
              return (
                <div key={ord.id} className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-6 space-y-4 backdrop-blur-xl shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800/80 pb-4">
                    <div>
                      <span className="text-[10px] font-mono tracking-widest text-amber-700 dark:text-amber-400 uppercase font-bold block">
                        ORDER REFERENCE #{ord.id}
                      </span>
                      <p className="text-xs font-mono text-zinc-500">Placed on {new Date(ord.created_at).toLocaleDateString()}</p>
                    </div>

                    <div className="flex items-center gap-4">
                      {getStatusBadge(ord.status)}
                      <span className="text-lg font-mono font-bold text-zinc-900 dark:text-zinc-100">৳{Number(ord.total_amount).toFixed(0)} BDT</span>
                    </div>
                  </div>

                  {/* Item List with Clickable Name Links & Image Covers */}
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono tracking-wider uppercase text-zinc-500 font-semibold block">
                      Purchased Manga Titles ({ord.items?.length || 0})
                    </span>
                    <div className="space-y-3">
                      {ord.items?.map((it) => {
                        const prod = productsMap[it.product_id] || productsMap[it.productId] || {};
                        const itemTitle = prod.name || it.name || `Manga Volume #${it.product_id || it.productId || 1}`;
                        const itemImg = prod.image_url || it.image_url || "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=300";

                        return (
                          <div key={it.id || it.product_id} className="flex flex-col sm:flex-row sm:items-center justify-between bg-stone-200/80 dark:bg-zinc-950 p-4 rounded-xl border border-stone-300 dark:border-zinc-800/80 gap-4 text-xs font-mono">
                            <div className="flex items-center gap-4 min-w-0">
                              <img
                                src={itemImg}
                                alt={itemTitle}
                                className="w-14 h-14 object-cover rounded-lg border border-stone-300 dark:border-zinc-800 shrink-0 shadow-sm"
                              />
                              <div className="min-w-0 flex-1">
                                <Link
                                  to={`/item/${it.product_id || it.productId}`}
                                  className="font-bold text-sm text-zinc-900 dark:text-zinc-100 hover:text-amber-600 dark:hover:text-amber-400 transition flex items-center gap-1.5 truncate group"
                                >
                                  <span className="truncate">{itemTitle}</span>
                                  <ExternalLink className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 shrink-0" />
                                </Link>
                                <div className="flex items-center gap-3 text-[11px] text-zinc-500 mt-1">
                                  <span>Qty: <strong className="text-zinc-800 dark:text-zinc-200">{it.quantity}</strong></span>
                                  <span>|</span>
                                  <span className="font-bold text-amber-700 dark:text-amber-400">
                                    ৳{(it.unit_price * it.quantity).toFixed(0)} BDT
                                  </span>
                                </div>
                              </div>
                            </div>

                            {isDelivered && (
                              <button
                                onClick={() => handleOpenReviewModal(it.product_id || it.productId)}
                                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-[10px] uppercase tracking-wider rounded-xl transition shadow flex items-center gap-1.5 self-start sm:self-auto shrink-0"
                              >
                                <Star className="w-3.5 h-3.5 fill-zinc-950 text-zinc-950" />
                                Write Item Review
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400 pt-3 border-t border-stone-200 dark:border-zinc-800/60 flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      City: <strong className="text-zinc-900 dark:text-zinc-100">{ord.city || "Dhaka"}</strong> | Address: {ord.shipping_address || "Standard Address"}
                    </span>
                    <span className="text-zinc-700 dark:text-zinc-300">
                      Payment Method: <strong>{ord.payment_method === "COD" ? "Cash on Delivery" : ord.payment_method}</strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* DELIVERED ORDER ITEM REVIEW MODAL WITH DRAG & DROP PHOTO UPLOAD */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-100 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-none max-w-lg w-full p-6 space-y-6 shadow-2xl relative max-h-[85vh] overflow-y-auto overscroll-contain">
            <button
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-mono tracking-[0.2em] text-amber-700 dark:text-amber-300 uppercase block font-bold">
                DELIVERED PRODUCT REVIEW
              </span>
              <h3 className="text-xl font-serif font-bold text-zinc-900 dark:text-zinc-100">Rate Product #{selectedProductId}</h3>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-zinc-500 uppercase mb-2 font-bold">Rating Stars (1 to 5)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 text-2xl transition hover:scale-125 focus:outline-none"
                    >
                      <Star className={`w-7 h-7 ${star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-zinc-700"}`} />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-sm text-amber-700 dark:text-amber-300">{reviewRating} Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-bold">Comment & Experience</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share details of item quality, packaging, and delivery experience..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Drag & Drop Photo Upload */}
              <div>
                <label className="block text-zinc-500 uppercase mb-1.5 font-bold">Attach Photo (Drag & Drop or Select file)</label>
                
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleFileDrop}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition ${
                    isDragging
                      ? "border-amber-500 bg-amber-500/10"
                      : "border-stone-300 dark:border-zinc-800 bg-stone-200 dark:bg-zinc-950 hover:border-amber-500/50"
                  }`}
                >
                  {reviewImagePreview ? (
                    <div className="space-y-2">
                      <img src={reviewImagePreview} alt="Review attachment preview" className="w-24 h-24 object-cover mx-auto rounded-lg border border-stone-300 dark:border-zinc-800" />
                      <button
                        type="button"
                        onClick={() => { setReviewImagePreview(""); setReviewImageUrl(""); }}
                        className="text-red-500 text-[10px] uppercase font-bold hover:underline"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <label className="cursor-pointer space-y-2 block">
                      <UploadCloud className="w-8 h-8 text-zinc-400 mx-auto stroke-[1.5]" />
                      <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                        Drag and drop image here, or <span className="text-amber-600 dark:text-amber-400 underline">browse files</span>
                      </p>
                      <p className="text-[10px] text-zinc-400">Supports all image formats (PNG, JPG, JPEG, WebP, AVIF, GIF, SVG, BMP, HEIC, TIFF)</p>
                      <input
                        type="file"
                        accept="image/*, .jpg, .jpeg, .png, .webp, .avif, .gif, .svg, .bmp, .heic, .heif, .tiff, .ico"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>

                <p className="text-[10px] text-zinc-400 mt-2 text-center">Or paste image URL:</p>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={reviewImageUrl}
                  onChange={(e) => { setReviewImageUrl(e.target.value); setReviewImagePreview(e.target.value); }}
                  className="w-full mt-1 bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              {reviewError && <p className="text-red-500 font-bold">{reviewError}</p>}
              {reviewSuccessMsg && <p className="text-emerald-500 font-bold">{reviewSuccessMsg}</p>}

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-5 py-2.5 bg-stone-200 dark:bg-zinc-800 text-zinc-800 dark:text-zinc-200 font-bold text-xs uppercase tracking-wider rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2.5 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-lg disabled:opacity-50 flex items-center gap-2"
                >
                  {submittingReview ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
