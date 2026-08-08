import React, { useEffect, useState } from "react";
import { useSearchParams, Link, useNavigate } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { api } from "../../services/api";
import { useCart } from "../components/Context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { Sparkles, Eye, ShoppingBag, Heart, Star, Filter, RefreshCw, ArrowUpDown, SlidersHorizontal, ChevronLeft, ChevronRight, CreditCard } from "lucide-react";

export default function ListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const catParam = searchParams.get("category") || "All";

  // Catalog State
  const [products, setProducts] = useState([]);
  const [selectedCat, setSelectedCat] = useState(catParam);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(20000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [featuredOnly, setFeaturedOnly] = useState(false);

  // Pagination State
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Compact page list: always show first/last + current window with ellipsis separators
  const pageList = () => {
    const total = totalPages;
    const curr = page;
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
    if (total <= 7) return range(1, total);
    if (curr <= 3) return [...range(1, 4), "…", total];
    if (curr >= total - 2) return [1, "…", ...range(total - 3, total)];
    return [1, "…", ...range(curr - 1, curr + 1), "…", total];
  };

  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const { add } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const FALLBACK_IMG = "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800";
  const handleImgError = (e) => {
    if (e.target.src !== FALLBACK_IMG) e.target.src = FALLBACK_IMG;
  };

  // Debounced search to avoid an API call on every keystroke
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  useEffect(() => {
    const fetchCatalog = async () => {
      setLoading(true);
      setFetchError(false);
      try {
        const res = await api.getProducts({
          category: selectedCat,
          search: debouncedSearch,
          sort_by: sortBy,
          min_price: minPrice,
          max_price: maxPrice,
          in_stock_only: inStockOnly,
          featured_only: featuredOnly,
          page: page,
          page_size: pageSize
        });

        if (res && res.items) {
          setProducts(res.items);
          setTotalItems(res.total);
          setTotalPages(res.total_pages);
        } else {
          const list = Array.isArray(res) ? res : [];
          setProducts(list);
          setTotalItems(list.length);
          setTotalPages(1);
        }
      } catch (e) {
        console.error("Failed to fetch products on ListPage", e);
        setFetchError(true);
        setProducts([]);
        setTotalItems(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };
    fetchCatalog();
  }, [selectedCat, debouncedSearch, sortBy, minPrice, maxPrice, inStockOnly, featuredOnly, page, pageSize, retryCount]);

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const handleResetFilters = () => {
    setSelectedCat("All");
    setSearchQuery("");
    setSortBy("newest");
    setMinPrice(0);
    setMaxPrice(20000);
    setInStockOnly(false);
    setFeaturedOnly(false);
    setPage(1);
    setMobileFilterOpen(false);
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />

      <main className="max-w-[1450px] mx-auto px-4 sm:px-6 pt-28 pb-24 space-y-12 flex-grow w-full">
        
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 dark:border-zinc-900 pb-8">
          <div>
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
              SHOP PRODUCTS
            </span>
            <h1 className="text-3xl sm:text-5xl font-serif text-zinc-900 dark:text-zinc-100">
              Manga & Graphic Novels
            </h1>
          </div>

          {/* Search Bar, Filter Toggle & Sort Dropdown */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Mobile Filter Toggle Button */}
            <button
              onClick={() => setMobileFilterOpen((prev) => !prev)}
              aria-expanded={mobileFilterOpen}
              aria-controls="catalog-filters"
              className="lg:hidden flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-300 rounded-full px-4 py-2 text-xs font-mono font-bold"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {mobileFilterOpen ? "Close Filters" : "Filter Catalog"}
            </button>

            <input
              type="text"
              placeholder="Search catalog..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="bg-stone-100 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-full px-5 py-2.5 text-xs font-mono text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:border-zinc-500 flex-1 sm:w-64"
            />

            <div className="flex items-center gap-2 bg-stone-100 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-full px-4 py-2 text-xs font-mono text-zinc-700 dark:text-zinc-300">
              <ArrowUpDown className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" />
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
                className="bg-transparent text-zinc-800 dark:text-zinc-200 font-semibold focus:outline-none cursor-pointer"
              >
                <option value="newest" className="bg-stone-100 dark:bg-zinc-900">Newest Arrivals</option>
                <option value="price_asc" className="bg-stone-100 dark:bg-zinc-900">Price: Low → High</option>
                <option value="price_desc" className="bg-stone-100 dark:bg-zinc-900">Price: High → Low</option>
                <option value="rating" className="bg-stone-100 dark:bg-zinc-900">Highest Rated</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sidebar Filters & Asymmetric Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Sidebar (3 Columns - Responsive & Collapsible on Mobile) */}
          <div className={`lg:col-span-3 space-y-8 bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-3xl p-6 backdrop-blur-xl lg:sticky lg:top-28 shadow-xl ${mobileFilterOpen ? "block" : "hidden lg:block"}`} id="catalog-filters">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-zinc-800/80 pb-4">
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] font-bold text-zinc-800 dark:text-zinc-200 flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-amber-600 dark:text-amber-300" /> Product Filters
              </h3>
              <button
                onClick={handleResetFilters}
                className="text-[10px] font-mono text-amber-700 dark:text-amber-400 hover:underline uppercase font-bold"
              >
                Reset All
              </button>
            </div>

            {/* Category Options */}
            <div className="space-y-3">
              <label className="text-[10px] font-mono tracking-[0.2em] uppercase text-zinc-500 dark:text-zinc-400 block font-semibold">Manga Genre</label>
              <div className="space-y-1">
                {["All", "Shonen", "Seinen", "Dark Fantasy", "Box Sets", "Action / Adventure", "Romance / Slice of Life"].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => {
                      setSelectedCat(cat);
                      setSearchParams(cat === "All" ? {} : { category: cat });
                      setPage(1);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-mono tracking-wider transition ${
                      selectedCat === cat
                        ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold"
                        : "text-zinc-600 dark:text-zinc-400 hover:bg-stone-200 dark:hover:bg-zinc-800/80 hover:text-zinc-900 dark:hover:text-zinc-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Min - Max Price Filter */}
            <div className="space-y-4 pt-6 border-t border-stone-200 dark:border-zinc-800/80">
              <div className="flex items-center justify-between text-xs font-mono">
                <label className="text-[10px] tracking-[0.2em] uppercase text-zinc-500 dark:text-zinc-400 font-semibold">
                  Price Range (BDT)
                </label>
                <span className="font-bold text-amber-700 dark:text-amber-300">
                  ৳{minPrice} - ৳{maxPrice}
                </span>
              </div>

              {/* Quick Min / Max Number Inputs */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Min (৳)</span>
                  <input
                    type="number"
                    min="0"
                    max={maxPrice}
                    step="100"
                    value={minPrice}
                    onChange={(e) => {
                      setMinPrice(Math.max(0, Number(e.target.value)));
                      setPage(1);
                    }}
                    className="w-full bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-zinc-900 dark:text-zinc-100 font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <span className="text-[9px] text-zinc-500 uppercase font-bold block mb-1">Max (৳)</span>
                  <input
                    type="number"
                    min={minPrice}
                    max="50000"
                    step="500"
                    value={maxPrice}
                    onChange={(e) => {
                      setMaxPrice(Math.max(minPrice, Number(e.target.value)));
                      setPage(1);
                    }}
                    className="w-full bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-zinc-900 dark:text-zinc-100 font-bold focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Max Price Range Slider */}
              <div className="space-y-1">
                <input
                  type="range"
                  min="0"
                  max="30000"
                  step="500"
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setPage(1);
                  }}
                  className="w-full accent-amber-500 cursor-pointer"
                />
              </div>
            </div>

            {/* In Stock & Featured Toggles */}
            <div className="space-y-3 pt-6 border-t border-stone-200 dark:border-zinc-800/80 text-xs font-mono">
              <label className="flex items-center justify-between cursor-pointer text-zinc-700 dark:text-zinc-300">
                <span>In Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => {
                    setInStockOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="accent-amber-500 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer text-zinc-700 dark:text-zinc-300">
                <span>Featured Items Only</span>
                <input
                  type="checkbox"
                  checked={featuredOnly}
                  onChange={(e) => {
                    setFeaturedOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="accent-amber-500 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Right Column: Catalog Grid & Pagination */}
          <div className="lg:col-span-9 space-y-8">
            
            {/* Filter Summary & Page Size Controls */}
            <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400 border-b border-stone-200 dark:border-zinc-900 pb-4">
              <span>
                Showing {products.length > 0 ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, totalItems)} of {totalItems} items
              </span>

              <div className="flex items-center gap-2">
                <span>Items Per Page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="bg-stone-100 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-zinc-800 dark:text-zinc-200 px-2 py-1 rounded-lg focus:outline-none"
                >
                  <option value={6}>6</option>
                  <option value={9}>9</option>
                  <option value={12}>12</option>
                  <option value={18}>18</option>
                </select>
              </div>
            </div>

            {/* Product Cards Grid */}
            {loading ? (
              <div className="flex justify-center items-center py-20 text-amber-600 dark:text-amber-300 font-mono text-xs gap-3">
                <RefreshCw className="w-5 h-5 animate-spin" />
                LOADING CATALOGUE INDEX...
              </div>
            ) : fetchError ? (
              <div className="text-center py-20 bg-stone-100 dark:bg-zinc-900/40 border border-stone-300 dark:border-zinc-800/80 rounded-3xl space-y-4">
                <RefreshCw className="w-8 h-8 text-red-500 dark:text-red-400 mx-auto" />
                <p className="text-zinc-600 dark:text-zinc-400 text-xs font-mono">Failed to load the catalog. Please check your connection and try again.</p>
                <button
                  onClick={() => setRetryCount((c) => c + 1)}
                  className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-full"
                >
                  Retry
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 bg-stone-100 dark:bg-zinc-900/40 border border-stone-300 dark:border-zinc-800/80 rounded-3xl space-y-4">
                <Filter className="w-8 h-8 text-zinc-400 dark:text-zinc-600 mx-auto" />
                <p className="text-zinc-600 dark:text-zinc-400 text-xs font-mono">No objects match your filter parameters.</p>
                <button
                  onClick={handleResetFilters}
                  className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-full"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((item) => {
                  const isSaved = isInWishlist(item.id);
                  return (
                    <div
                      key={item.id}
                      role="link"
                      tabIndex={0}
                      onClick={() => navigate(`/item/${item.id}`)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/item/${item.id}`);
                        }
                      }}
                      aria-label={`View details for ${item.name}`}
                      className="group relative rounded-none bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 overflow-hidden transition-all duration-500 hover:border-stone-400 dark:hover:border-zinc-700 shadow-xl flex flex-col justify-between h-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      {/* Full-Width Flush Image Frame */}
                      <div className="relative w-full h-72 bg-stone-200 dark:bg-zinc-950 shrink-0 overflow-hidden">
                        <img
                          src={item.image_url}
                          onError={handleImgError}
                          alt={item.name}
                          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWishlist(item);
                          }}
                          aria-label={isSaved ? `Remove ${item.name} from wishlist` : `Add ${item.name} to wishlist`}
                          className={`absolute top-3 right-3 p-2.5 rounded-full border backdrop-blur-md transition-all ${
                            isSaved
                              ? "bg-red-500/20 border-red-500/50 text-red-500"
                              : "bg-stone-900/80 dark:bg-zinc-950/80 border-zinc-700 dark:border-zinc-800 text-zinc-300 hover:text-red-400"
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
                        </button>
                      </div>

                      {/* Info Details with Internal Padding */}
                      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono tracking-[0.2em] text-amber-700 dark:text-amber-300 uppercase font-bold">{item.category}</span>
                            <div className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 font-mono">
                              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                              {item.rating || 4.8}
                            </div>
                          </div>

                          {/* Title Left, Price Right Side */}
                          <div className="flex items-start justify-between gap-3">
                            <h3 className="text-base font-serif font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-amber-700 dark:group-hover:text-amber-200 transition-colors flex-1 leading-snug">
                              {item.name}
                            </h3>
                            <span className="text-sm font-mono font-bold text-zinc-900 dark:text-zinc-100 shrink-0 pt-0.5">
                              ৳ {Number(item.price).toFixed(0)} BDT
                            </span>
                          </div>

                          {/* Snippet Description */}
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed font-normal">
                            {item.description}
                          </p>
                        </div>

                        {/* Bottom Actions Row: Buy Now on Left, Add To Cart on Right */}
                        <div className="pt-3 border-t border-stone-200 dark:border-zinc-800/80 flex items-center justify-between gap-3">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              add({
                                id: item.id,
                                name: item.name,
                                price: item.price,
                                imageUrl: item.image_url,
                              });
                              navigate("/payment");
                            }}
                            className="flex-1 py-2.5 px-3 bg-stone-200 dark:bg-zinc-800 hover:bg-stone-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 font-bold text-xs uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Buy Now
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              add({
                                id: item.id,
                                name: item.name,
                                price: item.price,
                                imageUrl: item.image_url,
                              });
                            }}
                            className="flex-1 py-2.5 px-3 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-md flex items-center justify-center gap-1.5 transform active:scale-95 cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Add To Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-8 border-t border-stone-200 dark:border-zinc-900 font-mono text-xs">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Go to previous page"
                  className="p-2.5 rounded-xl border border-stone-300 dark:border-zinc-800 hover:border-stone-400 dark:hover:border-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {pageList().map((pNum, idx) =>
                  pNum === "…" ? (
                    <span key={`ellipsis-${idx}`} className="px-1 text-zinc-400 dark:text-zinc-600 select-none">
                      …
                    </span>
                  ) : (
                    <button
                      key={pNum}
                      onClick={() => setPage(pNum)}
                      className={`w-9 h-9 rounded-xl font-bold transition ${
                        page === pNum
                          ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 shadow-lg"
                          : "bg-stone-100 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                      }`}
                    >
                      {pNum}
                    </button>
                  )
                )}

                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Go to next page"
                  className="p-2.5 rounded-xl border border-stone-300 dark:border-zinc-800 hover:border-stone-400 dark:hover:border-zinc-700 disabled:opacity-30 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </div>

        </div>

      </main>

      <Footer />
    </div>
  );
}
