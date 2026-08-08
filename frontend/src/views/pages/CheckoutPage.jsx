import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import TopNavbar from "../components/GlobalComponent/TopNavbar";
import Footer from "../components/GlobalComponent/Footer";
import { useCart } from "../components/Context/CartContext";
import { Trash2, ArrowRight, Truck, ShoppingBag, Plus, Minus, ArrowLeft, ShieldCheck } from "lucide-react";

export default function CheckoutPage() {
    const { items, subtotal, inc, dec, remove, clearCart } = useCart();
    const navigate = useNavigate();
    const [confirmClear, setConfirmClear] = useState(false);

    const FREE_SHIP_THRESHOLD = 5000;
    const progress = Math.min(100, Math.round((subtotal / FREE_SHIP_THRESHOLD) * 100));
    const remaining = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);

    return (
        <div className="min-h-screen bg-stone-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col justify-between font-sans selection:bg-zinc-900 selection:text-zinc-100 dark:selection:bg-zinc-100 dark:selection:text-zinc-950 transition-colors duration-500">
            <TopNavbar />

            <main className="pt-28 pb-20 max-w-[1450px] mx-auto px-4 sm:px-6 space-y-8 flex-grow w-full">
                
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone-200 dark:border-zinc-900 pb-6">
                    <div>
                        <span className="text-[10px] font-mono tracking-[0.25em] text-amber-700 dark:text-amber-300 uppercase block mb-1 font-bold">
                            SHOPPING BAG DETAILS
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-zinc-900 dark:text-zinc-100">Review Shopping Bag</h1>
                    </div>

                    <Link
                        to="/list"
                        className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 border border-stone-300 dark:border-zinc-800 bg-stone-100 dark:bg-zinc-900 hover:bg-zinc-900 hover:text-zinc-100 dark:hover:bg-zinc-100 dark:hover:text-zinc-950 text-xs font-mono font-bold transition shadow-sm self-start md:self-auto"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Continue Shopping
                    </Link>
                </div>

                {/* Free shipping progress banner */}
                <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/60 p-5 backdrop-blur-xl space-y-3 font-mono text-xs shadow-md">
                    <div className="flex items-center gap-2 text-zinc-800 dark:text-zinc-200 font-bold">
                        <Truck className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                        {remaining > 0 ? (
                            <span>
                                Add <strong className="text-amber-700 dark:text-amber-300">৳{remaining.toFixed(0)} BDT</strong> more to unlock <strong className="text-emerald-600 dark:text-emerald-400">FREE SHIPPING</strong>.
                            </span>
                        ) : (
                            <span className="text-emerald-600 dark:text-emerald-400">You have unlocked FREE SHIPPING on this order!</span>
                        )}
                    </div>
                    <div className="h-2 w-full bg-stone-300 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-amber-500 transition-all duration-500"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>

                {/* Empty State */}
                {items.length === 0 ? (
                    <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/40 p-12 text-center space-y-4 shadow-xl max-w-md mx-auto">
                        <ShoppingBag className="w-12 h-12 text-amber-600 dark:text-amber-300 mx-auto stroke-[1.2]" />
                        <h3 className="text-xl font-serif font-bold">Your Bag is Empty</h3>
                        <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400">Browse our product catalog and select items to add to your shopping bag.</p>
                        <Link
                            to="/list"
                            className="px-8 py-3 bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-widest rounded-xl inline-block shadow-lg"
                        >
                            Browse Catalog
                        </Link>
                    </div>
                ) : (
                    <div className="grid lg:grid-cols-12 gap-8 items-start">
                        
                        {/* Items List (8 Columns) */}
                        <section className="lg:col-span-8 space-y-4">
                            {items.map((x) => (
                                <div
                                    key={x.id}
                                    className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/60 p-5 shadow-md font-mono text-xs justify-between"
                                >
                                    <div className="flex items-center gap-4 min-w-0">
                                        <Link to={`/item/${x.id}`}>
                                            <img
                                                src={x.imageUrl}
                                                alt={x.name}
                                                className="w-20 h-20 rounded-none object-cover border border-stone-300 dark:border-zinc-800 shrink-0"
                                            />
                                        </Link>

                                        <div className="space-y-1 min-w-0">
                                            <Link to={`/item/${x.id}`} className="font-bold text-sm text-zinc-900 dark:text-zinc-100 hover:text-amber-600 truncate block">
                                                {x.name}
                                            </Link>
                                            <p className="text-amber-700 dark:text-amber-300 font-bold">
                                                ৳{Number(x.price).toFixed(0)} BDT
                                            </p>
                                        </div>
                                    </div>

                                    {/* Quantity Controls & Remove Button */}
                                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-200 dark:border-zinc-800">
                                        <div className="flex items-center gap-3 bg-stone-200 dark:bg-zinc-950 border border-stone-300 dark:border-zinc-800 rounded-xl px-3 py-1.5">
                                            <button onClick={() => dec(x.id, x.selectedColor)} aria-label={`Decrease quantity of ${x.name}`} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-bold w-9 h-9 flex items-center justify-center rounded-lg">
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="font-bold w-5 text-center">{x.qty}</span>
                                            <button onClick={() => inc(x.id, x.selectedColor)} aria-label={`Increase quantity of ${x.name}`} className="text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 font-bold w-9 h-9 flex items-center justify-center rounded-lg">
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>

                                        <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100 w-24 text-right">
                                            ৳{(x.qty * Number(x.price)).toFixed(0)}
                                        </span>

                                        <button
                                            onClick={() => remove(x.id, x.selectedColor)}
                                            className="p-2 text-zinc-400 hover:text-red-500 transition"
                                            aria-label={`Remove ${x.name} from bag`}
                                            title="Remove Item"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}

                            <div className="pt-2 flex items-center gap-3 text-xs font-mono">
                                {confirmClear ? (
                                    <>
                                        <span className="text-zinc-500 dark:text-zinc-400">Clear all items?</span>
                                        <button
                                            onClick={() => { clearCart(); setConfirmClear(false); }}
                                            className="text-red-500 font-bold hover:underline uppercase"
                                        >
                                            Yes, Clear
                                        </button>
                                        <button
                                            onClick={() => setConfirmClear(false)}
                                            className="text-zinc-500 dark:text-zinc-400 font-bold hover:underline uppercase"
                                        >
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <button
                                        onClick={() => setConfirmClear(true)}
                                        className="text-red-500 font-bold hover:underline uppercase"
                                    >
                                        Clear Shopping Bag
                                    </button>
                                )}
                            </div>
                        </section>

                        {/* Order Summary Side Panel (4 Columns) */}
                        <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
                            <div className="rounded-none border border-stone-300 dark:border-zinc-800/80 bg-stone-100 dark:bg-zinc-900/70 p-6 backdrop-blur-xl space-y-6 shadow-xl font-mono text-xs">
                                <h2 className="text-lg font-serif font-bold text-zinc-900 dark:text-zinc-100 border-b border-stone-200 dark:border-zinc-800/80 pb-4">
                                    Summary Order
                                </h2>

                                <div className="space-y-3">
                                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                        <span>Items Subtotal</span>
                                        <span className="font-bold text-zinc-900 dark:text-zinc-100">৳{subtotal.toFixed(0)} BDT</span>
                                    </div>
                                    <div className="flex justify-between text-zinc-600 dark:text-zinc-400">
                                        <span>Estimated Shipping</span>
                                        <span>{subtotal >= FREE_SHIP_THRESHOLD ? "FREE" : "Calculated at checkout"}</span>
                                    </div>
                                    <div className="flex justify-between text-base font-bold text-zinc-900 dark:text-zinc-100 pt-3 border-t border-stone-200 dark:border-zinc-800/80">
                                        <span>Subtotal</span>
                                        <span className="text-amber-700 dark:text-amber-300">৳{subtotal.toFixed(0)} BDT</span>
                                    </div>
                                </div>

                                <button
                                    onClick={() => navigate("/payment")}
                                    className="w-full py-4 bg-zinc-900 dark:bg-zinc-100 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-100 dark:text-zinc-950 font-bold text-xs uppercase tracking-[0.2em] rounded-xl shadow-2xl transition flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    Proceed to Delivery
                                    <ArrowRight className="w-4 h-4" />
                                </button>

                                <div className="text-[10px] text-zinc-500 text-center flex items-center justify-center gap-1.5 pt-2">
                                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                                    SSL 256-Bit Encrypted Secure Checkout
                                </div>
                            </div>
                        </aside>

                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
}
