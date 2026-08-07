import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Home, BookOpen, ShoppingBag, Heart, User } from "lucide-react";
import { useCart } from "../Context/CartContext";
import { useWishlist } from "../../../context/WishlistContext";
import { useAuth } from "../../../context/AuthContext";

export default function BottomNavbar() {
  const location = useLocation();
  const { totalCount } = useCart();
  const { wishlistItems } = useWishlist();
  const { user } = useAuth();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-base-100/95 backdrop-blur-xl border-t border-base-300 px-4 py-2 flex items-center justify-around shadow-2xl">
      {/* Home */}
      <Link
        to="/"
        className={`flex flex-col items-center gap-1 transition ${isActive("/") ? "text-amber-500 font-bold scale-105" : "text-base-content/60 hover:text-base-content"}`}
      >
        <Home className="w-5 h-5" />
        <span className="text-[10px] tracking-wider uppercase font-medium">Home</span>
      </Link>

      {/* Catalog / Shop */}
      <Link
        to="/list"
        className={`flex flex-col items-center gap-1 transition ${isActive("/list") ? "text-amber-500 font-bold scale-105" : "text-base-content/60 hover:text-base-content"}`}
      >
        <BookOpen className="w-5 h-5" />
        <span className="text-[10px] tracking-wider uppercase font-medium">Catalog</span>
      </Link>

      {/* Wishlist */}
      <Link
        to="/list"
        className={`relative flex flex-col items-center gap-1 transition ${isActive("/wishlist") ? "text-amber-500 font-bold scale-105" : "text-base-content/60 hover:text-base-content"}`}
      >
        <div className="relative">
          <Heart className="w-5 h-5" />
          {wishlistItems.length > 0 && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 text-zinc-950 font-bold text-[8px] rounded-full flex items-center justify-center">
              {wishlistItems.length}
            </span>
          )}
        </div>
        <span className="text-[10px] tracking-wider uppercase font-medium">Saved</span>
      </Link>

      {/* Checkout / Cart */}
      <Link
        to="/checkout"
        className={`relative flex flex-col items-center gap-1 transition ${isActive("/checkout") || isActive("/payment") ? "text-amber-500 font-bold scale-105" : "text-base-content/60 hover:text-base-content"}`}
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5" />
          {totalCount > 0 && (
            <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-amber-400 text-zinc-950 font-bold text-[8px] rounded-full flex items-center justify-center">
              {totalCount}
            </span>
          )}
        </div>
        <span className="text-[10px] tracking-wider uppercase font-medium">Cart</span>
      </Link>

      {/* Profile / Orders */}
      <Link
        to={user ? "/orders" : "/login"}
        className={`flex flex-col items-center gap-1 transition ${isActive("/orders") || isActive("/login") ? "text-amber-500 font-bold scale-105" : "text-base-content/60 hover:text-base-content"}`}
      >
        <User className="w-5 h-5" />
        <span className="text-[10px] tracking-wider uppercase font-medium">
          {user ? "Orders" : "Account"}
        </span>
      </Link>
    </nav>
  );
}
