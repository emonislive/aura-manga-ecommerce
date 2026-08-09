import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const DEFAULT_SLIDES = [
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

export default function HeroSection() {
  const [slides, setSlides] = useState(DEFAULT_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);

  const FALLBACK_IMG = "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&q=80&w=900";

  // Fall back to a placeholder if a saved admin slide image fails to load
  const handleImgError = (e) => {
    if (e.target.src !== FALLBACK_IMG) e.target.src = FALLBACK_IMG;
  };

  // Load custom admin hero slides from localStorage if present
  useEffect(() => {
    try {
      const saved = localStorage.getItem("aura_hero_slides");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSlides(parsed);
        }
      }
    } catch (e) {
      console.error("Failed to load custom hero slides", e);
    }
  }, []);

  // Auto Slider Timer (4 seconds)
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const activeSlide = slides[currentIndex] || slides[0];

  return (
    <div className="relative w-full bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden pt-28 pb-16 md:pt-36 md:pb-24 border-b border-stone-200 dark:border-zinc-900 transition-colors duration-500">
      <div className="max-w-[1450px] mx-auto px-4 sm:px-6">
        
        {/* Asymmetric Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Editorial Content (7 Columns) */}
          <div className="lg:col-span-7 space-y-8 z-10">
            <div className="inline-flex items-center gap-3">
              <span className="w-8 h-[1px] bg-amber-600 dark:bg-amber-400/80" />
              <span className="text-[11px] font-mono tracking-[0.25em] uppercase text-amber-700 dark:text-amber-300 font-bold">
                PREMIUM MANGA & GRAPHIC NOVEL STORE
              </span>
            </div>

            <h1 className="text-5xl sm:text-7xl xl:text-8xl font-serif tracking-tight leading-[0.95] text-zinc-900 dark:text-zinc-100">
              EXPLORE THE <br />
              <span className="italic font-light text-zinc-500 dark:text-zinc-400">MANGA COLLECTION.</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed font-normal">
              Authentic English translated manga, collector box sets, and deluxe hardcover omnibuses. Sourced directly from VIZ Media, Dark Horse, and Kodansha.
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-4">
              <Link
                to="/list"
                className="px-8 py-4 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-full transition-all duration-300 transform hover:-translate-y-0.5 shadow-2xl flex items-center gap-3"
              >
                Shop Manga Catalog
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>

              <Link
                to="/list?category=Box+Sets"
                className="px-8 py-4 border border-zinc-300 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 text-zinc-700 dark:text-zinc-300 font-semibold text-xs uppercase tracking-[0.2em] rounded-full transition-all duration-300"
              >
                Browse Box Sets
              </Link>
            </div>

            {/* Quick Metrics Line */}
            <div className="pt-10 grid grid-cols-3 gap-4 sm:gap-6 border-t border-stone-200 dark:border-zinc-900 max-w-lg">
              <div>
                <p className="text-lg sm:text-2xl font-serif text-zinc-900 dark:text-zinc-100">100%</p>
                <p className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-zinc-500 font-medium">Official Print</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-serif text-amber-700 dark:text-amber-300">EXPRESS</p>
                <p className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-zinc-500 font-medium">Inside & Outside Dhaka</p>
              </div>
              <div>
                <p className="text-lg sm:text-2xl font-serif text-zinc-900 dark:text-zinc-100">SAFE</p>
                <p className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-zinc-500 font-medium">Bubble Wrap Packaging</p>
              </div>
            </div>
          </div>

          {/* Right Edge Image Card Auto-Slider (5 Columns) */}
          <div className="lg:col-span-5 relative">
            <div className="relative rounded-none overflow-hidden bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800/80 shadow-2xl group min-h-[520px]">
              
              {/* Animated Slide Image */}
              <img
                key={activeSlide.id || currentIndex}
                src={activeSlide.imageUrl}
                onError={handleImgError}
                alt={activeSlide.title}
                className="w-full h-[520px] object-cover transition-opacity duration-1000 ease-in-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent opacity-85" />

              {/* Slider Controls (Next/Prev Buttons) */}
              {slides.length > 1 && (
                <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                  <button
                    onClick={handlePrev}
                    aria-label="Previous slide"
                    className="p-2 rounded-full bg-zinc-950/60 text-zinc-100 border border-zinc-700 hover:bg-amber-500 hover:text-zinc-950 transition"
                    title="Previous Slide"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNext}
                    aria-label="Next slide"
                    className="p-2 rounded-full bg-zinc-950/60 text-zinc-100 border border-zinc-700 hover:bg-amber-500 hover:text-zinc-950 transition"
                    title="Next Slide"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Peek-In Card Info */}
              <div className="absolute bottom-6 left-6 right-6 p-5 rounded-none bg-stone-100/90 dark:bg-zinc-950/90 border border-stone-300 dark:border-zinc-800/80 backdrop-blur-xl flex items-center justify-between shadow-2xl z-10">
                <div>
                  <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-amber-700 dark:text-amber-400 font-bold block mb-0.5">
                    {activeSlide.badge || "FEATURED COLLECTION"}
                  </span>
                  <h3 className="text-sm font-serif font-bold text-zinc-900 dark:text-zinc-100">{activeSlide.title}</h3>
                  <p className="text-xs font-mono font-semibold text-zinc-700 dark:text-zinc-300">{activeSlide.price}</p>
                </div>
                <Link
                  to={activeSlide.link || "/list"}
                  className="w-9 h-9 rounded-none bg-zinc-900 dark:bg-zinc-800 hover:bg-amber-500 hover:text-zinc-950 text-zinc-100 flex items-center justify-center transition shadow shrink-0"
                >
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Slide Indicators / Dots */}
              {slides.length > 1 && (
                <div className="absolute bottom-2 left-0 right-0 z-20 flex justify-center items-center gap-1.5 pb-1">
                  {slides.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-1 rounded-full transition-all duration-300 ${
                        idx === currentIndex ? "w-6 bg-amber-400" : "w-1.5 bg-zinc-500/50"
                      }`}
                    />
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
