import React from "react";
import { ShieldCheck, Headphones, Sparkles } from "lucide-react";

function ReliabilitySection() {
    return (
        <div className="py-8">
            {/* Grid layout for all screen sizes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-center">
                {/* Element 1 */}
                <div className="p-6 flex flex-col items-center bg-stone-100 dark:bg-zinc-900/60 rounded-none border border-stone-300 dark:border-zinc-800/80 shadow-xl transition-all duration-300 hover:border-amber-500/50">
                    <div className="w-16 h-16 rounded-none bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 shadow-inner">
                        <ShieldCheck className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-serif font-bold mb-2 text-zinc-900 dark:text-zinc-100">Bubble Wrap Mint Protection</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">Every volume & box set is double bubble-wrapped for zero spine corners damage during delivery.</p>
                </div>

                {/* Element 2 */}
                <div className="p-6 flex flex-col items-center bg-stone-100 dark:bg-zinc-900/60 rounded-none border border-stone-300 dark:border-zinc-800/80 shadow-xl transition-all duration-300 hover:border-sky-500/50">
                    <div className="w-16 h-16 rounded-none bg-sky-500/10 border border-sky-500/20 text-sky-600 dark:text-sky-400 flex items-center justify-center mb-4 shadow-inner">
                        <Headphones className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-serif font-bold mb-2 text-zinc-900 dark:text-zinc-100">24/7 Otaku Support</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">Have questions about volume numbers, restocks, or pre-orders? Chat with us anytime.</p>
                </div>

                {/* Element 3 */}
                <div className="p-6 flex flex-col items-center bg-stone-100 dark:bg-zinc-900/60 rounded-none border border-stone-300 dark:border-zinc-800/80 shadow-xl transition-all duration-300 hover:border-emerald-500/50">
                    <div className="w-16 h-16 rounded-none bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 shadow-inner">
                        <Sparkles className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-serif font-bold mb-2 text-zinc-900 dark:text-zinc-100">100% Official Print</h3>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed font-mono">Sourced directly from VIZ Media, Dark Horse, & Kodansha. Inside Dhaka 80 TK / Outside 120 TK.</p>
                </div>
            </div>
        </div>
    );
}

export default ReliabilitySection;
