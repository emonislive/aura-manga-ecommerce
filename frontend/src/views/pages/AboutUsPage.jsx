import React from "react";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { Link } from "react-router-dom";
import { Sparkles, ShieldCheck, Award, BookOpen, ArrowRight, Heart, Truck, CheckCircle2 } from "lucide-react";

export default function AboutUsPage() {
  return (
    <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
      <TopNavbar />

      <main className="pt-28 pb-20 space-y-20 max-w-[1450px] mx-auto px-4 sm:px-6">
        
        {/* 1. Header Section */}
        <section className="text-center max-w-3xl mx-auto space-y-6 pt-4">
          <div className="inline-flex items-center gap-3">
            <span className="w-8 h-[1px] bg-amber-600 dark:bg-amber-400" />
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase font-bold">
              ABOUT AURA MANGA
            </span>
            <span className="w-8 h-[1px] bg-amber-600 dark:bg-amber-400" />
          </div>

          <h1 className="text-4xl sm:text-6xl xl:text-7xl font-serif tracking-tight leading-tight text-zinc-900 dark:text-zinc-100">
            CURATING THE FINEST <br />
            <span className="italic font-light text-zinc-500 dark:text-zinc-400">MANGA COLLECTIONS.</span>
          </h1>

          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed font-normal">
            Aura Manga is Bangladesh's premier destination for authentic English translated manga, collector box sets, and deluxe hardcover graphic novels. Sourced directly from official publishers VIZ Media, Dark Horse, Kodansha, and Yen Press.
          </p>
        </section>

        {/* 2. Asymmetric Feature Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 relative rounded-none overflow-hidden bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800/80 shadow-2xl h-[440px]">
            <img
              src="https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=1200"
              alt="Manga Collection Gallery"
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-zinc-100 space-y-1">
              <span className="text-[9px] font-mono tracking-widest text-amber-400 uppercase">OFFICIAL EDITIONS</span>
              <p className="text-base font-serif font-bold">100% Authentic English Imports & Deluxe Hardcovers</p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block font-bold">
              AUTHENTICITY & QUALITY GUARANTEE
            </span>
            <h2 className="text-3xl font-serif font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
              Every volume hand-inspected for pristine condition.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We know how important crisp spines, unbent covers, and vibrant paper quality are to manga collectors. Every single volume is carefully wrapped in protective bubble wrap before dispatch to ensure it arrives in mint condition anywhere in Bangladesh.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-200 dark:border-zinc-900 font-mono text-xs">
              <div>
                <span className="text-2xl font-serif text-amber-700 dark:text-amber-300 block font-bold">100%</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Official Print Import</span>
              </div>
              <div>
                <span className="text-2xl font-serif text-zinc-900 dark:text-zinc-100 block font-bold">FAST</span>
                <span className="text-[10px] text-zinc-500 uppercase tracking-wider">Nationwide Delivery</span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Core Pillars Cards */}
        <section className="space-y-10">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block font-bold">
              OUR SERVICE COMMITMENTS
            </span>
            <h2 className="text-3xl font-serif text-zinc-900 dark:text-zinc-100">Why Collectors Choose Us</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-none p-8 space-y-4 backdrop-blur-xl shadow-xl hover:border-amber-500/40 transition">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">Official Publisher Imports</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">
                We import directly from VIZ, Kodansha, Dark Horse, and Yen Press. No low-quality pirated prints—only genuine volumes.
              </p>
            </div>

            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-none p-8 space-y-4 backdrop-blur-xl shadow-xl hover:border-amber-500/40 transition">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">Bangladesh City Delivery</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">
                Express shipping across all major Bangladesh cities including Dhaka, Chittagong, Sylhet, Rajshahi, and Khulna.
              </p>
            </div>

            <div className="bg-stone-100 dark:bg-zinc-900/60 border border-stone-300 dark:border-zinc-800/80 rounded-none p-8 space-y-4 backdrop-blur-xl shadow-xl hover:border-amber-500/40 transition">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100">Safe Cash on Delivery</h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">
                Pay safely via Cash on Delivery or seamless mobile banking (bKash, Nagad, Rocket) with full buyer protection.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Call to Action */}
        <section className="bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800/80 rounded-none p-10 md:p-14 text-center space-y-6 shadow-2xl">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-100">
            Ready to Build Your Manga Shelf?
          </h2>
          <p className="text-xs sm:text-sm font-mono text-zinc-600 dark:text-zinc-400 max-w-lg mx-auto">
            Explore our complete catalog of manga box sets, dark fantasy hardcovers, and shonen volumes today.
          </p>
          <Link
            to="/list"
            className="inline-flex items-center gap-3 px-8 py-4 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-xl transition"
          >
            Explore Product Catalog
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

      </main>

      <Footer />
    </div>
  );
}
