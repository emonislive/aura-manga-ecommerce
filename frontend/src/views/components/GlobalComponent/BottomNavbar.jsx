import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, BookOpen, ShoppingBag, Heart, User, Package } from "lucide-react";
import { useCart } from "../Context/CartContext";
import { useWishlist } from "../../../context/WishlistContext";
import { useAuth } from "../../../context/AuthContext";

export default function BottomNavbar() {
  const location = useLocation();
  const { totalCount } = useCart();
  const { wishlistItems, setWishlistDrawerOpen } = useWishlist();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-base-100/95 backdrop-blur-2xl border-t border-base-300 px-3 py-2 flex items-center justify-around shadow-[0_-8px_30px_rgb(0,0,0,0.12)]">
      {/* Home */}
      <Link
        to="/"
        className={`flex flex-col items-center gap-1 transition-all duration-300 ${
          isActive("/") 
            ? "text-amber-500 font-bold scale-105" 
            : "opacity-60 hover:opacity-100 text-base-content"
        }`}
      >
        <Home className="w-4 h-4 stroke-[1.75]" />
        <span className="text-[9px] tracking-[0.15em] uppercase font-mono">Home</span>
        {isActive("/") && <span className="w-1 h-1 rounded-full bg-amber-500 -mt-0.5 animate-pulse" />}
      </Link>

      {/* Catalog */}
      <Link
        to="/list"
        className={`flex flex-col items-center gap-1 transition-all duration-300 ${
          isActive("/list") 
            ? "text-amber-500 font-bold scale-105" 
            : "opacity-60 hover:opacity-100 text-base-content"
        }`}
      >
        <BookOpen className="w-4 h-4 stroke-[1.75]" />
        <span className="text-[9px] tracking-[0.15em] uppercase font-mono">Catalog</span>
        {isActive("/list") && <span className="w-1 h-1 rounded-full bg-amber-500 -mt-0.5 animate-pulse" />}
      </Link>

      {/* Wishlist */}
      <button
        onClick={() => setWishlistDrawerOpen(true)}
        className="relative flex flex-col items-center gap-1 transition-all duration-300 opacity-60 hover:opacity-100 text-base-content"
      >
        <div className="relative">
          <Heart className={`w-4 h-4 stroke-[1.75] ${wishlistItems.length > 0 ? "text-red-500 fill-red-500/20" : ""}`} />
          {wishlistItems.length > 0 && (
            <span className="absolute -top-1.5 -right-2 w-3.5 h-3.5 bg-amber-400 text-zinc-950 font-bold text-[8px] font-mono rounded-full flex items-center justify-center shadow-sm">
              {wishlistItems.length}
            </span>
          )}
        </div>
        <span className="text-[9px] tracking-[0.15em] uppercase font-mono">Saved</span>
      </button>

      {/* Cart */}
      <Link
        to="/checkout"
        className={`relative flex flex-col items-center gap-1 transition-all duration-300 ${
          isActive("/checkout") || isActive("/payment") 
            ? "text-amber-500 font-bold scale-105" 
            : "opacity-60 hover:opacity-100 text-base-content"
        }`}
      >
        <div className="relative">
          <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
          {totalCount > 0 && (
            <span className="absolute -top-1.5 -right-2 w-3.5 h-3.5 bg-amber-400 text-zinc-950 font-bold text-[8px] font-mono rounded-full flex items-center justify-center shadow-sm">
              {totalCount}
            </span>
          )}
        </div>
        <span className="text-[9px] tracking-[0.15em] uppercase font-mono">Cart</span>
        {(isActive("/checkout") || isActive("/payment")) && <span className="w-1 h-1 rounded-full bg-amber-500 -mt-0.5 animate-pulse" />}
      </Link>

      {/* Account / Orders */}
      <Link
        to={user ? "/orders" : "/login"}
        className={`flex flex-col items-center gap-1 transition-all duration-300 ${
          isActive("/orders") || isActive("/login") 
            ? "text-amber-500 font-bold scale-105" 
            : "opacity-60 hover:opacity-100 text-base-content"
        }`}
      >
        {user ? <Package className="w-4 h-4 stroke-[1.75]" /> : <User className="w-4 h-4 stroke-[1.75]" />}
        <span className="text-[9px] tracking-[0.15em] uppercase font-mono">
          {user ? "Orders" : "Account"}
        </span>
        {(isActive("/orders") || isActive("/login")) && <span className="w-1 h-1 rounded-full bg-amber-500 -mt-0.5 animate-pulse" />}
      </Link>
    </nav>
  );
}
