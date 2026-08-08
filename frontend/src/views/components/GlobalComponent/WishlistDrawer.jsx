import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useWishlist } from "../../../context/WishlistContext";
import { useCart } from "../Context/CartContext";
import { X, Heart, ShoppingBag, Trash2, Star, ArrowRight } from "lucide-react";

export default function WishlistDrawer() {
  const navigate = useNavigate();
  const { wishlistItems, wishlistDrawerOpen, setWishlistDrawerOpen, removeFromWishlist } = useWishlist();
  const { add } = useCart();

  if (!wishlistDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
      <div className="w-full max-w-md bg-base-100 border-l border-base-300 h-full flex flex-col justify-between p-6 shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-base-300 pb-5">
          <div>
            <span className="text-[10px] font-mono tracking-[0.25em] text-amber-500 uppercase font-bold block mb-0.5">
              SAVED ITEMS
            </span>
            <h3 className="text-sm font-bold tracking-[0.2em] uppercase flex items-center gap-2">
              <Heart className="w-4 h-4 text-red-500 fill-red-500/20" /> My Wishlist
            </h3>
          </div>
          <button
            onClick={() => setWishlistDrawerOpen(false)}
            className="p-2 rounded-full border border-base-300 hover:border-amber-400 transition text-base-content"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Item List */}
        <div className="flex-grow overflow-y-auto py-4 space-y-4 divide-y divide-base-200">
          {wishlistItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
              <div className="p-4 rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
                <Heart className="w-8 h-8 stroke-[1.5]" />
              </div>
              <p className="text-xs uppercase tracking-widest font-mono opacity-60">Your wishlist is empty</p>
              <p className="text-xs text-base-content/70 max-w-xs">
                Save your favorite manga box sets and graphic novels to read or purchase later.
              </p>
              <Link
                to="/list"
                onClick={() => setWishlistDrawerOpen(false)}
                className="mt-2 px-6 py-2.5 rounded-full border border-base-300 text-xs font-mono font-bold uppercase tracking-wider hover:bg-base-200 transition"
              >
                Browse Products
              </Link>
            </div>
          ) : (
            wishlistItems.map((item) => (
              <div key={item.id || item.product_id} className="pt-4 grid grid-cols-[64px_1fr_32px] gap-4 items-center">
                <img
                  src={item.image_url || item.imageUrl}
                  alt={item.name}
                  onClick={() => {
                    setWishlistDrawerOpen(false);
                    navigate(`/item/${item.id || item.product_id}`);
                  }}
                  className="w-16 h-16 rounded-xl object-cover border border-base-300 cursor-pointer hover:opacity-80 transition"
                />

                <div className="min-w-0 space-y-1">
                  <p
                    onClick={() => {
                      setWishlistDrawerOpen(false);
                      navigate(`/item/${item.id || item.product_id}`);
                    }}
                    className="truncate text-xs font-bold hover:text-amber-500 cursor-pointer transition"
                  >
                    {item.name}
                  </p>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono font-bold">৳{Number(item.price).toFixed(0)} BDT</p>
                    <div className="flex items-center gap-1 text-[10px] font-mono opacity-70">
                      <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      {item.rating || 4.9}
                    </div>
                  </div>

                  <div className="pt-1 flex items-center gap-2">
                    <button
                      onClick={() => {
                        add({
                          id: item.id || item.product_id,
                          name: item.name,
                          price: item.price,
                          imageUrl: item.image_url || item.imageUrl,
                        });
                      }}
                      className="px-3 py-1 rounded-full bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-mono font-bold uppercase tracking-wider transition flex items-center gap-1"
                    >
                      <ShoppingBag className="w-3 h-3" /> Move To Cart
                    </button>
                  </div>
                </div>

                <div className="text-right">
                  <button
                    onClick={() => removeFromWishlist(item.id || item.product_id)}
                    className="p-2.5 opacity-50 hover:opacity-100 hover:text-red-500 transition"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        {wishlistItems.length > 0 && (
          <div className="border-t border-base-300 pt-5 space-y-3">
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="uppercase tracking-widest opacity-60">Total Saved Items</span>
              <span className="font-bold text-sm">{wishlistItems.length} Volumes</span>
            </div>

            <Link
              to="/list"
              onClick={() => setWishlistDrawerOpen(false)}
              className="w-full py-3 rounded-full bg-base-content text-base-100 text-center text-xs tracking-wider uppercase font-extrabold transition shadow-xl block"
            >
              Explore Full Manga Catalog
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}
