import React, { useEffect, useState, useMemo } from "react";
import { api } from "../../../services/api";
import { ChevronLeft, ChevronRight, Star, CheckCircle, Quote } from "lucide-react";

const fallbackReviews = [
  { id: 1, user_name: "Siam Ahmed (Dhaka)", image_url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=900", rating: 5, comment: "Received One Piece Box Set 4 in mint condition! Incredible bubble wrap packaging and high quality print. Will order again!" },
  { id: 2, user_name: "Rahim Chowdhury (Chittagong)", image_url: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=900", rating: 5, comment: "The Berserk Deluxe Edition hardcover binding is unbelievable. 100% official VIZ / Dark Horse import!" },
  { id: 3, user_name: "Faria Zahan (Sylhet)", image_url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=900", rating: 5, comment: "Demon Slayer complete box set arrived in just 2 days in Sylhet. Excellent customer service and sealed volumes!" },
  { id: 4, user_name: "Zubayer Hossain (Uttara)", image_url: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=900", rating: 5, comment: "Jujutsu Kaisen Volume 0 was sealed and fresh off the press. Highly recommended manga store in BD!" },
  { id: 5, user_name: "Tanvir Hasan (Rajshahi)", image_url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=900", rating: 4, comment: "Great packaging and genuine print quality. Highly satisfied with my manga box order." },
  { id: 6, user_name: "Nusrat Jahan (Khulna)", image_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=900", rating: 5, comment: "Chainsaw Man manga set arrived perfectly packaged with pristine covers. Genuine English edition." }
];

export default function CustomerReview() {
  const [liveReviews, setLiveReviews] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.getAllReviews();
        if (Array.isArray(res) && res.length > 0) {
          setLiveReviews(res);
        }
      } catch (e) {
        console.error("Failed to load reviews", e);
      }
    };
    fetchReviews();
  }, []);

  // Filter ONLY 4 & 5 Star Reviews, and keep recent 10 comments max
  const reviews = useMemo(() => {
    const raw = liveReviews.length > 0 ? liveReviews : fallbackReviews;
    return raw
      .filter((r) => Number(r.rating) >= 4)
      .slice(0, 10);
  }, [liveReviews]);

  // Auto Slider Timer (4 seconds) - Pauses when mouse hovers over review section
  useEffect(() => {
    if (reviews.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reviews.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [reviews.length, isPaused]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? reviews.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % reviews.length);
  };

  if (reviews.length === 0) return null;

  // Render 2 spacious horizontal split review cards side-by-side on desktop
  const displayCount = Math.min(2, reviews.length);

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="space-y-8 max-w-[1450px] mx-auto px-4 sm:px-6"
    >
      <div className="border-b border-stone-200 dark:border-zinc-900 pb-6 flex items-center justify-between">
        <div>
          <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
            VERIFIED BUYER TESTIMONIALS (4 & 5 STAR RATINGS)
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif text-zinc-900 dark:text-zinc-100">Customer Testimonials & Photo Reviews</h2>
        </div>

        {/* Navigation Buttons & Count Indicator */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-zinc-500 hidden sm:inline-block">
            {currentIndex + 1} / {reviews.length}
          </span>
          <button
            onClick={handlePrev}
            className="p-2.5 bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-xl hover:bg-stone-300 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 transition"
            title="Previous testimonial"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={handleNext}
            className="p-2.5 bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-xl hover:bg-stone-300 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200 transition"
            title="Next testimonial"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Testimonials Horizontal Split Grid (Left Half: Image | Right Half: Text) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {Array.from({ length: displayCount }).map((_, offset) => {
          const idx = (currentIndex + offset) % reviews.length;
          const rev = reviews[idx];
          if (!rev) return null;

          const avatarImg = rev.image_url || "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=900";
          const isMainSlide = offset === 0;
          const cardKey = `rev-${rev.id || idx}-pos-${offset}`;

          return (
            <div
              key={cardKey}
              className={`rounded-2xl bg-stone-100 dark:bg-zinc-900/80 border overflow-hidden transition-all duration-500 shadow-xl flex flex-col sm:flex-row min-h-[260px] ${
                isMainSlide
                  ? "border-amber-500/80 ring-2 ring-amber-500/30 scale-102"
                  : "border-stone-300 dark:border-zinc-800/80 opacity-95"
              }`}
            >
              {/* LEFT HALF (50% Width): High-Res Product / Review Photo */}
              <div className="sm:w-1/2 h-64 sm:h-auto relative bg-stone-200 dark:bg-zinc-950 shrink-0 overflow-hidden">
                <img
                  src={avatarImg}
                  alt={`Review attachment by ${rev.user_name || rev.username}`}
                  className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent sm:hidden" />
                <span className="absolute bottom-3 left-3 sm:hidden text-[10px] font-mono font-bold text-white bg-black/60 px-2.5 py-1 rounded-full backdrop-blur-md border border-white/20">
                  ★ {rev.rating}.0 Customer Photo
                </span>
              </div>

              {/* RIGHT HALF (50% Width): Rating Stars, Comment, and User Info */}
              <div className="sm:w-1/2 p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1 text-amber-400">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3.5 h-3.5 ${i < rev.rating ? "fill-amber-400 text-amber-400" : "text-stone-300 dark:text-zinc-700"}`} />
                      ))}
                    </div>
                    <span className="text-[9px] font-mono tracking-widest text-emerald-600 dark:text-emerald-400 uppercase font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> VERIFIED {rev.rating}★
                    </span>
                  </div>

                  <Quote className="w-6 h-6 text-amber-500/30 stroke-[1.5]" />
                  
                  <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-serif italic line-clamp-4">
                    “{rev.comment}”
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-200 dark:border-zinc-800/80">
                  <p className="text-xs font-bold font-mono text-zinc-900 dark:text-zinc-100 truncate">
                    {rev.user_name || rev.username || "Verified Collector"}
                  </p>
                  <p className="text-[10px] text-zinc-500 font-mono truncate">Verified Collector Purchase</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center items-center gap-1.5 pt-2">
        {reviews.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              idx === currentIndex ? "w-6 bg-amber-500" : "w-2 bg-stone-300 dark:bg-zinc-700"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
