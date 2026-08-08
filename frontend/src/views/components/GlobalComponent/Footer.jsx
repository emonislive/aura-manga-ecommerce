import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useToast } from "../../../context/ToastContext";

export default function Footer() {
  const [email, setEmail] = useState("");
  const { addToast } = useToast();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      addToast({ title: "INVALID EMAIL", message: "Please enter a valid email address to subscribe.", type: "error" });
      return;
    }
    setEmail("");
    addToast({ title: "SUBSCRIBED", message: "You're on the list! Watch your inbox for new arrivals & promos." });
  };

  return (
    <footer className="w-full bg-stone-100 dark:bg-zinc-950 border-t border-stone-200 dark:border-zinc-900 text-zinc-600 dark:text-zinc-400 py-16 font-sans transition-colors duration-500">
      <div className="max-w-[1450px] mx-auto px-4 sm:px-6 space-y-16">
        
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
          
          {/* Brand Col (5 Cols) */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 flex items-center justify-center font-serif text-sm font-black">
                M
              </div>
              <span className="text-sm font-bold tracking-[0.25em] uppercase text-zinc-900 dark:text-zinc-100">
                A U R A  M A N G A
              </span>
            </Link>
            <p className="text-xs font-normal text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              Official Manga & Graphic Novel Store in Bangladesh. Premium collector box sets, hardcovers, and volume releases directly imported from VIZ Media, Dark Horse, and Kodansha.
            </p>
          </div>

          {/* Catalogue Index (3 Cols) */}
          <div className="md:col-span-3 space-y-3 font-mono text-xs">
            <h4 className="text-[10px] font-bold tracking-[0.25em] uppercase text-zinc-900 dark:text-zinc-100">GENRE INDEX</h4>
            <ul className="space-y-2 text-zinc-600 dark:text-zinc-400">
              <li><Link to="/list?category=Box+Sets" className="hover:text-amber-600 dark:hover:text-amber-300 transition">Collector Box Sets</Link></li>
              <li><Link to="/list?category=Dark+Fantasy" className="hover:text-amber-600 dark:hover:text-amber-300 transition">Dark Fantasy & Seinen</Link></li>
              <li><Link to="/list?category=Shonen" className="hover:text-amber-600 dark:hover:text-amber-300 transition">Shonen Action & Adventure</Link></li>
              <li><Link to="/list?category=Romance+%2F+Slice+of+Life" className="hover:text-amber-600 dark:hover:text-amber-300 transition">Romance & Slice of Life</Link></li>
            </ul>
          </div>

          {/* Newsletter Input (4 Cols) */}
          <div className="md:col-span-4 space-y-4 font-mono">
            <h4 className="text-[10px] font-bold tracking-[0.25em] uppercase text-zinc-900 dark:text-zinc-100">OTAKU NEWSLETTER</h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Subscribe to get notified about new Manga volume arrivals, box set restocks, and exclusive promo codes.
            </p>
            <form onSubmit={handleSubscribe} className="flex items-center bg-stone-200 dark:bg-zinc-900 border border-stone-300 dark:border-zinc-800 rounded-full p-1">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="otaku@domain.com"
                aria-label="Email address for newsletter"
                className="bg-transparent px-4 py-2 text-xs text-zinc-900 dark:text-zinc-100 placeholder-zinc-500 focus:outline-none w-full"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="w-8 h-8 rounded-full bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 flex items-center justify-center hover:bg-zinc-800 dark:hover:bg-zinc-200 transition shrink-0"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Credits Line */}
        <div className="pt-8 border-t border-stone-200 dark:border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-zinc-500 dark:text-zinc-600">
          <p>© {new Date().getFullYear()} Aura Manga E-Commerce Store. All rights reserved.</p>
          <p>100% Official English Translated Print Edition Guarantee</p>
        </div>

      </div>
    </footer>
  );
}
