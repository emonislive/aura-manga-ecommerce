import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import HeroSection from "../components/HomePage/HeroSection";
import Footer from "../components/GlobalComponent/Footer";
import ReliabilitySection from "../components/HomePage/ReliabilitySection";
import CustomerReview from "../components/HomePage/CustomerReview";
import { api } from "../../services/api";
import { useCart } from "../components/Context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { Sparkles, ShoppingBag, Heart, Star, ArrowRight, Eye, RefreshCw, CreditCard, ChevronLeft, ChevronRight } from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);
  const { add } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  useEffect(() => {
    const fetchHomeProducts = async () => {
      setLoading(true);
      setFetchError(false);
      try {
        const res = await api.getProducts({ page_size: 12, trending_only: true });
        let list = res.items || (Array.isArray(res) ? res : []);
        if (list.length === 0) {
          const fallback = await api.getProducts({ page_size: 6 });
          list = fallback.items || [];
        }
        setProducts(list);
      } catch (e) {
        console.error("Failed to load home page products", e);
        setFetchError(true);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeProducts();
  }, []);

  const filteredProducts = products.filter((p) => {
    if (selectedCategory === "All") return true;
    return p.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const [activeTrendingIndex, setActiveTrendingIndex] = useState(0);

  // Auto slide timer for trending products (4 seconds)
  useEffect(() => {
    if (filteredProducts.length <= 1) return;
    const timer = setInterval(() => {
      setActiveTrendingIndex((prev) => (prev + 1) % filteredProducts.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [filteredProducts.length]);

  const categoriesList = [
    { name: "Box Sets", title: "COLLECTOR BOX SETS", img: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800", span: "md:col-span-1" },
    { name: "Dark Fantasy", title: "DARK FANTASY & SEINEN", img: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800", span: "md:col-span-1" },
    { name: "Shonen", title: "SHONEN ACTION & ADVENTURE", img: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800", span: "md:col-span-1" },
  ];

  const FALLBACK_IMG = "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=800";
  const handleImgError = (e) => {
    if (e.target.src !== FALLBACK_IMG) e.target.src = FALLBACK_IMG;
  };

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />
      <HeroSection />

      <main className="max-w-[1450px] mx-auto px-4 sm:px-6 py-20 space-y-28">
        
        {/* 1. Category Gallery */}
        <section className="space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-200 dark:border-zinc-900 pb-6">
            <div>
              <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                01 / PRODUCT CATEGORIES
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif text-zinc-900 dark:text-zinc-100">Explore By Genre</h2>
            </div>
            <Link to="/list" className="text-xs uppercase tracking-[0.2em] font-semibold text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition flex items-center gap-2">
              View Entire Index <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {categoriesList.map((c) => (
              <Link
                key={c.name}
                to={`/list?category=${c.name}`}
                className={`group relative h-80 rounded-none overflow-hidden bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800/80 shadow-xl ${c.span}`}
              >
                <img
                  src={c.img}
                  onError={handleImgError}
                  alt={c.title}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                  <div>
                    <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-zinc-300 block mb-1">
                      GENRE
                    </span>
                    <h3 className="text-lg font-serif font-bold text-zinc-100 group-hover:text-amber-300 transition-colors">
                      {c.title}
                    </h3>
                  </div>
                  <div className="w-8 h-8 rounded-xl border border-zinc-700 bg-zinc-900/80 flex items-center justify-center text-zinc-300 group-hover:bg-zinc-100 group-hover:text-zinc-950 transition">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 2. Featured Catalog Section - Hero-Style Auto-Slider */}
        <section className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 dark:border-zinc-900 pb-6">
            <div>
              <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                02 / FEATURED VOLUMES
              </span>
              <h2 className="text-3xl sm:text-4xl font-serif text-zinc-900 dark:text-zinc-100">
                Trending Manga & Box Sets
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {["All", "Shonen", "Seinen", "Dark Fantasy", "Box Sets"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    setActiveTrendingIndex(0);
                  }}
                  className={`px-4 py-2 rounded-xl text-[11px] font-mono uppercase tracking-wider transition-all duration-300 ${
                    selectedCategory === cat
                      ? "bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold shadow-xl"
                      : "bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Hero-Style Auto-Slider Display */}
          {loading ? (
            <div className="flex justify-center items-center py-20 text-amber-600 dark:text-amber-300 font-mono text-xs gap-3">
              <RefreshCw className="w-5 h-5 animate-spin" />
              LOADING TRENDING MANGA...
            </div>
          ) : fetchError ? (
            <div className="text-center py-16 bg-stone-100 dark:bg-zinc-900/40 border border-stone-300 dark:border-zinc-800/80 rounded-3xl space-y-4">
              <RefreshCw className="w-8 h-8 text-red-500 dark:text-red-400 mx-auto" />
              <p className="text-xs font-mono text-zinc-600 dark:text-zinc-400">Failed to load the catalog. Please try again.</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-wider rounded-full"
              >
                Retry
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-16 font-mono text-xs text-zinc-500">No trending items found for this category.</div>
          ) : (
            (() => {
              const currentItem = filteredProducts[activeTrendingIndex % filteredProducts.length] || filteredProducts[0];
              const isSaved = isInWishlist(currentItem.id);

              return (
                <div className="relative rounded-none bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 overflow-hidden shadow-2xl transition-all duration-500">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-6 lg:p-10">
                    
                    {/* Left Column Image (5 Columns) */}
                    <div
                      onClick={() => navigate(`/item/${currentItem.id}`)}
                      role="link"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          navigate(`/item/${currentItem.id}`);
                        }
                      }}
                      aria-label={`View details for ${currentItem.name}`}
                      className="lg:col-span-5 relative h-[380px] sm:h-[420px] rounded-none overflow-hidden bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      <img
                        key={currentItem.id}
                        src={currentItem.image_url}
                        onError={handleImgError}
                        alt={currentItem.name}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(currentItem);
                        }}
                        aria-label={isSaved ? `Remove ${currentItem.name} from wishlist` : `Add ${currentItem.name} to wishlist`}
                        className={`absolute top-4 right-4 p-3 rounded-full border backdrop-blur-md transition-all z-10 ${
                          isSaved
                            ? "bg-red-500/20 border-red-500/50 text-red-500"
                            : "bg-stone-900/80 dark:bg-zinc-950/80 border-zinc-700 dark:border-zinc-800 text-zinc-300 hover:text-red-400"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isSaved ? "fill-red-500 text-red-500" : ""}`} />
                      </button>
                    </div>

                    {/* Right Column Slide Info (7 Columns) */}
                    <div className="lg:col-span-7 space-y-6 flex flex-col justify-between h-full">
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase font-bold">
                            {currentItem.category}
                          </span>
                          <div className="flex items-center gap-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400 bg-stone-200 dark:bg-zinc-950 px-3 py-1 border border-stone-300 dark:border-zinc-800 rounded-full">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span className="font-bold text-zinc-900 dark:text-zinc-100">{currentItem.rating || 4.9}</span>
                          </div>
                        </div>

                        <h3
                          onClick={() => navigate(`/item/${currentItem.id}`)}
                          className="text-2xl sm:text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-100 hover:text-amber-600 cursor-pointer transition-colors leading-tight"
                        >
                          {currentItem.name}
                        </h3>

                        <p className="text-xl font-mono font-extrabold text-zinc-900 dark:text-zinc-100">
                          ৳ {Number(currentItem.price).toFixed(0)} BDT
                        </p>

                        <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed font-normal">
                          {currentItem.description}
                        </p>
                      </div>

                      {/* Controls Row */}
                      <div className="pt-6 border-t border-stone-200 dark:border-zinc-800/80 flex flex-wrap items-center justify-between gap-4">
                        <Link
                          to={`/item/${currentItem.id}`}
                          className="inline-flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 hover:text-amber-500 transition"
                        >
                          View Volume Details
                          <ArrowRight className="w-4 h-4" />
                        </Link>

                        {/* Slider Prev / Next Controls & Dots */}
                        {filteredProducts.length > 1 && (
                          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                            <button
                              onClick={() => setActiveTrendingIndex((prev) => (prev - 1 + filteredProducts.length) % filteredProducts.length)}
                              className="p-2 sm:p-2.5 rounded-full border border-stone-300 dark:border-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-800 transition"
                              title="Previous Trending Item"
                            >
                              <ChevronLeft className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                            </button>

                            <div className="flex flex-wrap items-center gap-1.5">
                              {filteredProducts.map((_, idx) => (
                                <button
                                  key={idx}
                                  onClick={() => setActiveTrendingIndex(idx)}
                                  className={`h-1.5 rounded-full transition-all duration-300 ${
                                    idx === (activeTrendingIndex % filteredProducts.length)
                                      ? "w-5 sm:w-6 bg-amber-500"
                                      : "w-1.5 sm:w-2 bg-stone-300 dark:bg-zinc-700"
                                  }`}
                                />
                              ))}
                            </div>

                            <button
                              onClick={() => setActiveTrendingIndex((prev) => (prev + 1) % filteredProducts.length)}
                              className="p-2 sm:p-2.5 rounded-full border border-stone-300 dark:border-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-800 transition"
                              title="Next Trending Item"
                            >
                              <ChevronRight className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
                            </button>
                          </div>
                        )}

                      </div>
                    </div>

                  </div>
                </div>
              );
            })()
          )}
        </section>

        {/* 3. Promotional Banner */}
        <section className="relative rounded-none bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 p-8 sm:p-14 overflow-hidden shadow-2xl text-zinc-900 dark:text-zinc-100 transition-colors duration-500">
          <div className="relative z-10 max-w-2xl space-y-6">
            <span className="px-3.5 py-1 bg-stone-200 dark:bg-zinc-800 border border-stone-300 dark:border-zinc-700 text-amber-700 dark:text-amber-300 font-mono text-[10px] uppercase tracking-[0.25em] rounded-xl font-bold">
              EXCLUSIVE PROMO
            </span>
            <h2 className="text-4xl sm:text-6xl font-serif tracking-tight leading-tight text-zinc-900 dark:text-zinc-100">
              COLLECTOR <br />
              <span className="italic font-light text-zinc-500 dark:text-zinc-400">BOX SETS SALE.</span>
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-lg font-normal">
              Get complete box sets of Demon Slayer, One Piece, and Tokyo Ghoul with exclusive mini-books and posters.
            </p>
            <div className="pt-2">
              <Link
                to="/list?category=Box+Sets"
                className="px-8 py-4 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-2xl inline-flex items-center gap-3 transition"
              >
                Shop Box Sets <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 4. Reliability & Reviews */}
        <ReliabilitySection />
        <CustomerReview />

      </main>

      <Footer />
    </div>
  );
}
