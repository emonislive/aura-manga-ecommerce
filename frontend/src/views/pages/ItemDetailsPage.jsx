import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { api } from "../../services/api";
import { useCart } from "../components/Context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { ShoppingBag, Heart, Star, ShieldCheck, Truck, RefreshCw, ChevronRight, ChevronLeft, MessageSquare, Plus, CheckCircle, Image as ImageIcon, X, CreditCard, UploadCloud } from "lucide-react";

export default function ItemDetailsPage() {
  const { id } = useParams();
  const productId = Number(id) || 1;
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Real Reviews State
  const [reviewsData, setReviewsData] = useState({ average_rating: 4.9, reviews_count: 0, reviews: [] });
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewImageUrl, setReviewImageUrl] = useState("");
  const [reviewImagePreview, setReviewImagePreview] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const { add } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  // Star rating filter state & memoized calculations (Declared at top level before conditional returns)
  const [starFilter, setStarFilter] = useState("all");

  const filteredReviewsList = useMemo(() => {
    const list = reviewsData?.reviews || [];
    if (starFilter === "all") return list;
    return list.filter((r) => Number(r.rating) === Number(starFilter));
  }, [reviewsData?.reviews, starFilter]);

  const starCounts = useMemo(() => {
    const list = reviewsData?.reviews || [];
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    list.forEach((r) => {
      const star = Math.round(Number(r.rating || 5));
      if (counts[star] !== undefined) counts[star]++;
    });
    return counts;
  }, [reviewsData?.reviews]);

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const revs = await api.getProductReviews(productId);
      setReviewsData(revs || { average_rating: 4.9, reviews_count: 0, reviews: [] });
    } catch {
      setReviewsData({ average_rating: 0, reviews_count: 0, reviews: [] });
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    const fetchItem = async () => {
      setLoading(true);
      try {
        const data = await api.getProductById(productId);
        setProduct(data);
        if (data && data.colors_json) {
          try {
            const colors = typeof data.colors_json === "string" ? JSON.parse(data.colors_json) : data.colors_json;
            if (colors.length > 0) setSelectedColor(colors[0]);
          } catch {
            // ignore
          }
        }
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchItem();
    fetchReviews();
  }, [productId]);

  const parseJsonSafe = (jsonStr, fallback) => {
    if (!jsonStr) return fallback;
    try {
      return typeof jsonStr === "object" ? jsonStr : JSON.parse(jsonStr);
    } catch {
      return fallback;
    }
  };

  const FALLBACK_IMG = "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800";

  const handleImgError = (e) => {
    if (e.target.src !== FALLBACK_IMG) e.target.src = FALLBACK_IMG;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center font-mono text-xs">
        <div className="flex items-center gap-3 text-amber-700 dark:text-amber-300 font-bold">
          <RefreshCw className="w-5 h-5 animate-spin" />
          Loading product details...
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-12 text-center space-y-4">
        <p className="text-xl font-serif text-red-500">Product not found.</p>
        <Link to="/list" className="px-6 py-2.5 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl inline-block">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const images = parseJsonSafe(product.images_json, [product.image_url || FALLBACK_IMG]);
  const colors = parseJsonSafe(product.colors_json, []);
  const dimensions = parseJsonSafe(product.dimensions_json, null);
  const dimensionEntries = dimensions && typeof dimensions === "object" ? Object.entries(dimensions) : [];
  const isSaved = isInWishlist(product.id);

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  // Image File Handling (Drag & Drop + Select from directory - Supports all formats)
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
    if (!reviewComment.trim()) {
      setReviewError("Please enter a review comment.");
      return;
    }

    try {
      setSubmittingReview(true);
      await api.submitProductReview(productId, {
        rating: reviewRating,
        comment: reviewComment.trim(),
        image_url: reviewImageUrl.trim() || null
      });
      setReviewModalOpen(false);
      setReviewComment("");
      setReviewImageUrl("");
      setReviewImagePreview("");
      setReviewRating(5);
      await fetchReviews();
    } catch (err) {
      const msg = err.message || "Failed to submit review.";
      setReviewError(msg.toLowerCase().includes("log in") || msg.toLowerCase().includes("sign in") ? "Please log in first to submit a review." : msg);
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />

      <main className="pt-28 pb-20 space-y-16">
        
        {/* Breadcrumbs */}
        <div className="max-w-[1450px] mx-auto px-4 sm:px-6 flex items-center gap-2 text-xs font-mono text-zinc-500">
          <Link to="/" className="hover:text-zinc-900 dark:hover:text-zinc-200 uppercase">Home</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
          <Link to="/list" className="hover:text-zinc-900 dark:hover:text-zinc-200 uppercase">All Products</Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-40" />
          <span className="text-amber-700 dark:text-amber-300 font-semibold uppercase">{product.category}</span>
        </div>

        {/* Product Details Section */}
        <div className="max-w-[1450px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: Interactive Product Image Slider */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative rounded-none overflow-hidden bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800/80 shadow-2xl group">
              <img
                src={images[activeImageIndex] || product.image_url}
                onError={handleImgError}
                alt={`${product.name} View ${activeImageIndex + 1}`}
                className="w-full h-[320px] sm:h-[450px] lg:h-[520px] object-cover transition-all duration-500"
              />

              {/* Slider Arrows */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    aria-label="Previous photo"
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-stone-900/80 dark:bg-zinc-950/80 border border-zinc-700 dark:border-zinc-800 text-zinc-100 hover:text-amber-400 rounded-none backdrop-blur-md transition shadow-lg opacity-90 group-hover:opacity-100"
                    title="Previous photo"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={handleNextImage}
                    aria-label="Next photo"
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-stone-900/80 dark:bg-zinc-950/80 border border-zinc-700 dark:border-zinc-800 text-zinc-100 hover:text-amber-400 rounded-none backdrop-blur-md transition shadow-lg opacity-90 group-hover:opacity-100"
                    title="Next photo"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <span className="absolute bottom-4 right-4 px-3 py-1 bg-stone-900/80 dark:bg-zinc-950/80 border border-zinc-700 dark:border-zinc-800 rounded-none text-[10px] font-mono text-zinc-300 dark:text-zinc-400">
                Photo {activeImageIndex + 1} / {images.length}
              </span>
            </div>

            {/* Thumbnail Navigation Bar */}
            {images.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2 no-scrollbar">
                {images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    aria-label={`View thumbnail ${idx + 1}`}
                    className={`relative w-24 h-24 shrink-0 rounded-none border-2 overflow-hidden transition-all ${
                      activeImageIndex === idx
                        ? "border-amber-600 dark:border-amber-400 ring-2 ring-amber-500/20 scale-105 shadow-md"
                        : "border-stone-300 dark:border-zinc-800 opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img src={imgUrl} onError={handleImgError} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Specs Panel */}
          <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-8 bg-stone-100 dark:bg-zinc-900/70 border border-stone-300 dark:border-zinc-800/80 rounded-none p-6 sm:p-8 backdrop-blur-xl shadow-xl">
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase font-bold">
                  {product.category}
                </span>
                <div className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {reviewsData.average_rating} ({reviewsData.reviews_count} Customer Reviews)
                </div>
              </div>

              <h1 className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100 leading-tight">{product.name}</h1>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">{product.description}</p>
            </div>

            {/* Pricing Tag */}
            <div className="flex items-baseline gap-4 pt-2 border-t border-stone-200 dark:border-zinc-800/80">
              <span className="text-3xl font-mono font-bold text-zinc-900 dark:text-zinc-100">৳ {Number(product.price).toFixed(0)} <span className="text-xs font-mono text-zinc-500">BDT</span></span>
              {product.original_price && (
                <span className="text-sm font-mono text-zinc-400 dark:text-zinc-600 line-through">৳ {Number(product.original_price).toFixed(0)}</span>
              )}
            </div>

            {/* Color Swatch Radio Buttons */}
            {colors.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-zinc-800/80">
                <label className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-500 dark:text-zinc-400 block font-semibold">
                  Book Cover & Edition: <span className="text-amber-700 dark:text-amber-300 font-bold">{selectedColor?.name}</span>
                </label>
                <div className="flex items-center gap-3">
                  {colors.map((c) => (
                    <button
                      key={c.name}
                      onClick={() => setSelectedColor(c)}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                      aria-label={`Select ${c.name} edition`}
                      aria-pressed={selectedColor?.name === c.name}
                      className={`w-9 h-9 rounded-none border-2 transition-all ${
                        selectedColor?.name === c.name
                          ? "scale-125 border-zinc-900 dark:border-zinc-100 ring-4 ring-zinc-500/20 shadow-xl"
                          : "border-stone-300 dark:border-zinc-800 hover:scale-110"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Stock Availability Indicator from API */}
            <div className="flex items-center gap-2 text-xs font-mono pt-2 border-t border-stone-200 dark:border-zinc-800/80">
              <span className={`w-2 h-2 rounded-full ${product.in_stock !== false ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                {product.in_stock !== false ? `In Stock (${product.stock_quantity ?? 0} available)` : "Out of Stock"}
              </span>
            </div>

            {/* Dynamic Product Specifications from API */}
            {(dimensionEntries.length > 0 || product.material || product.care_instructions) && (
              <div className="space-y-3 pt-4 border-t border-stone-200 dark:border-zinc-800/80">
                <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-500 dark:text-zinc-400 block font-semibold">
                  Product Specifications
                </span>
                {dimensionEntries.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs font-mono">
                    {dimensionEntries.map(([key, val]) => (
                      <div key={key} className="bg-stone-200 dark:bg-zinc-950 p-2.5 rounded-none border border-stone-300 dark:border-zinc-800/80">
                        <span className="text-[9px] text-zinc-500 block uppercase">{key}</span>
                        <span className="font-bold text-zinc-800 dark:text-zinc-200 truncate block">{val}</span>
                      </div>
                    ))}
                  </div>
                )}
                {product.material && (
                  <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400 pt-1">
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 uppercase text-[10px]">Edition / Cover: </span>
                    {product.material}
                  </div>
                )}
                {product.care_instructions && (
                  <div className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 uppercase text-[10px]">Care: </span>
                    {product.care_instructions}
                  </div>
                )}
              </div>
            )}

            {/* Quantity & Actions */}
            <div className="pt-6 border-t border-stone-200 dark:border-zinc-800/80 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-3 bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-2.5">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity" className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 font-bold w-9 h-9 flex items-center justify-center rounded-lg">
                    -
                  </button>
                  <span className="text-xs font-mono font-bold w-5 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock_quantity ?? q + 1, q + 1))}
                    aria-label="Increase quantity"
                    className="text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 font-bold w-9 h-9 flex items-center justify-center rounded-lg"
                  >
                    +
                  </button>
                </div>

                {/* Add to Bag Button */}
                <button
                  onClick={() =>
                    add({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      imageUrl: product.image_url,
                      qty: quantity,
                      selectedColor: selectedColor?.name || null,
                    })
                  }
                  className="flex-1 py-3 px-4 bg-stone-200 dark:bg-zinc-800 hover:bg-stone-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-2 cursor-pointer min-w-[130px]"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Add To Cart
                </button>

                {/* Buy Now Direct Checkout Button (System Theme Matched) */}
                <button
                  onClick={() => {
                    add({
                      id: product.id,
                      name: product.name,
                      price: product.price,
                      imageUrl: product.image_url,
                      qty: quantity,
                      selectedColor: selectedColor?.name || null,
                    });
                    navigate("/payment");
                  }}
                  className="flex-1 py-3 px-5 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl shadow-xl transition flex items-center justify-center gap-2 cursor-pointer min-w-[130px]"
                >
                  <CreditCard className="w-4 h-4" />
                  Buy Now
                </button>

                {/* Wishlist Toggle Button */}
                <button
                  onClick={() => toggleWishlist(product)}
                  className={`p-3 rounded-xl border transition-all flex items-center justify-center ${
                    isSaved ? "bg-red-500/20 border-red-500/50 text-red-500" : "bg-stone-200 dark:bg-zinc-950 border-stone-300 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 hover:text-red-500"
                  }`}
                  title={isSaved ? "Remove from wishlist" : "Add to wishlist"}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
                </button>
              </div>
            </div>

            {/* Service Guarantee */}
            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-stone-200 dark:border-zinc-800/80 text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
              <div className="flex items-center gap-2">
                <Truck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
                Nationwide Shipping
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
                100% Authentic Import
              </div>
            </div>

          </div>

        </div>

        {/* REAL PRODUCT REVIEWS SECTION WITH STAR RATING BREAKDOWN & FILTER */}
        <section className="max-w-[1450px] mx-auto px-4 sm:px-6 pt-12 border-t border-stone-200 dark:border-zinc-900 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-zinc-800/80 pb-6">
            <div className="space-y-1">
              <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block font-bold">
                CUSTOMER REVIEWS & RATINGS
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                  Verified Product Reviews
                </h2>
                <div className="whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-full text-xs font-mono font-bold shrink-0">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                  <span>{Number(reviewsData.average_rating || 5.0).toFixed(1)} / 5.0</span>
                </div>
              </div>
            </div>

            <button
              onClick={() => setReviewModalOpen(true)}
              className="px-5 py-2.5 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-md inline-flex items-center gap-2 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              Write A Review
            </button>
          </div>

          {/* 1 to 5 Star Rating Breakdown & Star Filter Toolbar */}
          {reviewsData.reviews.length > 0 && (
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                
                {/* Overall Score */}
                <div className="md:col-span-4 text-center md:border-r border-stone-200 dark:border-zinc-800 pr-4 space-y-1">
                  <span className="text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
                    {Number(reviewsData.average_rating || 5.0).toFixed(1)}
                  </span>
                  <div className="flex items-center justify-center gap-1 text-amber-400 my-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.round(reviewsData.average_rating || 5) ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-zinc-700"}`} />
                    ))}
                  </div>
                  <p className="text-xs font-mono text-zinc-500">Based on {reviewsData.reviews.length} verified ratings</p>
                </div>

                {/* Rating Distribution Bars */}
                <div className="md:col-span-8 space-y-2 text-xs font-mono">
                  {[5, 4, 3, 2, 1].map((starNum) => {
                    const count = starCounts[starNum] || 0;
                    const total = reviewsData.reviews.length || 1;
                    const percentage = Math.round((count / total) * 100);

                    return (
                      <button
                        key={starNum}
                        onClick={() => setStarFilter(starFilter === String(starNum) ? "all" : String(starNum))}
                        aria-label={`Filter reviews by ${starNum} star`}
                        className="flex items-center gap-3 cursor-pointer group w-full text-left"
                      >
                        <span className="w-12 text-zinc-700 dark:text-zinc-300 font-bold group-hover:text-amber-500 transition">
                          {starNum} Star
                        </span>

                        <div className="flex-1 h-2.5 bg-stone-200 dark:bg-zinc-950 rounded-full overflow-hidden border border-stone-300 dark:border-zinc-800">
                          <div
                            style={{ width: `${percentage}%` }}
                            className={`h-full transition-all duration-500 ${
                              starFilter === String(starNum) ? "bg-amber-500" : "bg-amber-400/80 group-hover:bg-amber-500"
                            }`}
                          />
                        </div>

                        <span className="w-14 text-right text-zinc-500">
                          {count} ({percentage}%)
                        </span>
                      </button>
                    );
                  })}
                </div>

              </div>

              {/* Interactive Star Filter Tabs (All, 5★, 4★, 3★, 2★, 1★) */}
              <div className="pt-4 border-t border-stone-200 dark:border-zinc-800/80 flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono tracking-widest text-zinc-500 uppercase font-bold mr-2">
                  Filter By Rating:
                </span>

                <button
                  onClick={() => setStarFilter("all")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition ${
                    starFilter === "all"
                      ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-md"
                      : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-amber-400"
                  }`}
                >
                  All ({reviewsData.reviews.length})
                </button>

                {[5, 4, 3, 2, 1].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStarFilter(starFilter === String(s) ? "all" : String(s))}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition flex items-center gap-1 ${
                      starFilter === String(s)
                        ? "bg-amber-500 text-zinc-950 shadow-md"
                        : "bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-amber-400"
                    }`}
                  >
                    <Star className={`w-3 h-3 ${starFilter === String(s) ? "fill-zinc-950" : "fill-amber-400 text-amber-400"}`} />
                    {s} Stars ({starCounts[s] || 0})
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="py-12 text-center font-mono text-xs text-amber-600 dark:text-amber-300 flex items-center justify-center gap-2">
              <RefreshCw className="w-4 h-4 animate-spin" /> Loading reviews...
            </div>
          ) : filteredReviewsList.length === 0 ? (
            <div className="py-12 text-center bg-stone-100 dark:bg-zinc-900/40 border border-stone-300 dark:border-zinc-800/80 rounded-none space-y-3">
              <MessageSquare className="w-8 h-8 text-zinc-400 mx-auto" />
              <p className="text-sm font-serif text-zinc-600 dark:text-zinc-400">
                {starFilter === "all" ? "No customer reviews yet for this product." : `No ${starFilter}-star reviews found.`}
              </p>
              {starFilter !== "all" && (
                <button
                  onClick={() => setStarFilter("all")}
                  className="text-xs font-mono font-bold text-amber-700 dark:text-amber-300 underline"
                >
                  Show all reviews
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredReviewsList.map((rev) => (
                <div key={rev.id} className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-2xl overflow-hidden shadow-md flex flex-col sm:flex-row transition">
                  {rev.image_url ? (
                    <>
                      {/* LEFT HALF (50% Width): High-Res Review Photo */}
                      <div className="sm:w-1/2 h-64 sm:h-auto relative bg-stone-200 dark:bg-zinc-950 shrink-0 overflow-hidden group">
                        <img
                          src={rev.image_url}
                          alt="Review photo"
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent sm:hidden" />
                        <span className="absolute bottom-3 left-3 text-[10px] font-mono font-bold text-white bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-md border border-white/20">
                          ★ {rev.rating}.0 Photo
                        </span>
                      </div>

                      {/* RIGHT HALF (50% Width): Stars, Comment & Details */}
                      <div className="sm:w-1/2 p-6 flex flex-col justify-between space-y-4">
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1 text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-zinc-700"}`} />
                              ))}
                            </div>
                            <span className="text-[9px] font-mono tracking-widest text-emerald-600 dark:text-emerald-400 uppercase font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                              <CheckCircle className="w-3 h-3" /> VERIFIED
                            </span>
                          </div>

                          <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-serif italic line-clamp-5">
                            “{rev.comment}”
                          </p>
                        </div>

                        <div className="pt-3 border-t border-stone-200 dark:border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-zinc-900 dark:text-zinc-100 truncate max-w-[120px] sm:max-w-[150px]">{rev.user_name || "Otaku Collector"}</span>
                          <span className="text-[10px] text-zinc-500 shrink-0">{new Date(rev.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </>
                  ) : (
                    /* Standard Text Card */
                    <div className="w-full p-6 space-y-4 flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-amber-400">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-zinc-700"}`} />
                            ))}
                          </div>
                          <span className="text-[9px] font-mono tracking-widest text-emerald-600 dark:text-emerald-400 uppercase font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> VERIFIED BUYER
                          </span>
                        </div>

                        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-serif italic">
                          “{rev.comment}”
                        </p>
                      </div>

                      <div className="pt-3 border-t border-stone-200 dark:border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-zinc-900 dark:text-zinc-100">{rev.user_name || "Otaku Collector"}</span>
                        <span className="text-[10px] text-zinc-500">{new Date(rev.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

      </main>

      {/* WRITE A REVIEW MODAL WITH DRAG & DROP AND DIRECTORY SELECT FILE UPLOAD */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-zinc-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-stone-100 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-none max-w-lg w-full p-6 space-y-6 shadow-2xl relative max-h-[85vh] overflow-y-auto overscroll-contain">
            <button
              onClick={() => setReviewModalOpen(false)}
              aria-label="Close review modal"
              className="absolute top-4 right-4 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-mono tracking-[0.2em] text-amber-700 dark:text-amber-300 uppercase block font-bold">
                SUBMIT CUSTOMER REVIEW
              </span>
              <h3 className="text-xl font-serif font-bold text-zinc-900 dark:text-zinc-100">Review {product.name}</h3>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-zinc-500 uppercase mb-2 font-bold">Rating (1 to 5 Stars)</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                      className="p-1 text-2xl transition hover:scale-125 focus:outline-none"
                    >
                      <Star className={`w-7 h-7 ${star <= reviewRating ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-zinc-700"}`} />
                    </button>
                  ))}
                  <span className="ml-2 font-bold text-sm text-amber-700 dark:text-amber-300">{reviewRating} Stars</span>
                </div>
              </div>

              <div>
                <label className="block text-zinc-500 uppercase mb-1 font-bold">Your Review Comment</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Share details of product quality, packaging, and your overall experience..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-4 py-2.5 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Drag & Drop + Directory Select Photo Upload Zone */}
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

              {reviewError && (
                <p className="text-red-500 font-bold">{reviewError}</p>
              )}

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
                  {submittingReview ? <RefreshCw className="w-4 h-4 animate-spin" /> : "Publish Review"}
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
