import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../Context/CartContext";
import { useAuth } from "../../../context/AuthContext";
import { useWishlist } from "../../../context/WishlistContext";
import { useTheme } from "../../../context/ThemeContext";
import { ShoppingBag, X, Plus, Minus, Heart, Package, LogOut, LogIn, Sun, Moon, ShieldCheck, ChevronDown, Home, BookOpen, Info, Mail } from "lucide-react";
import BottomNavbar from "./BottomNavbar";
import WishlistDrawer from "./WishlistDrawer";

export default function TopNavbar() {
  const { user, logout } = useAuth();
  const { wishlistItems, setWishlistDrawerOpen } = useWishlist();
  const { items, totalCount, subtotal, inc, dec, remove } = useCart();
  const { theme, toggleTheme } = useTheme();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close user menu on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Close drawers on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setDrawerOpen(false);
        setMobileNavOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b ${scrolled
            ? "bg-base-100/85 backdrop-blur-xl border-base-300 py-4 shadow-xl"
            : "bg-base-100/40 backdrop-blur-md border-transparent py-6"
          }`}
      >
        <div className="max-w-[1450px] mx-auto px-3 sm:px-6 flex items-center justify-between gap-2">

          {/* Left Brand Logo & Mobile Menu Hamburger */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="md:hidden p-2 rounded-xl border border-base-300 hover:border-amber-400 text-base-content transition"
              aria-label="Open Mobile Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 rounded-full bg-base-content text-base-100 flex items-center justify-center font-serif text-sm font-black transition-transform duration-500 group-hover:scale-110">
                M
              </div>
              <div>
                <span className="text-sm font-bold tracking-[0.15em] sm:tracking-[0.25em] uppercase text-base-content group-hover:text-amber-500 transition-colors">
                  A U R A
                </span>
                <span className="hidden min-[360px]:block text-[9px] tracking-[0.3em] uppercase opacity-50 font-medium -mt-0.5">
                  M A N G A
                </span>
              </div>
            </Link>
          </div>

          {/* Center Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-10 text-xs tracking-[0.2em] uppercase font-bold text-base-content/80">
            <Link to="/" className="hover:text-amber-500 transition-colors">
              Home
            </Link>
            <Link to="/list" className="hover:text-amber-500 transition-colors">
              Products
            </Link>
            <Link to="/about-us" className="hover:text-amber-500 transition-colors">
              About Us
            </Link>
            <Link to="/contact-us" className="hover:text-amber-500 transition-colors">
              Contact
            </Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 sm:gap-4">

            {/* Light / Dark Mode Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full border border-base-300 hover:border-amber-400 transition-colors text-base-content"
              title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {theme === "dark" ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-zinc-700" />}
            </button>

            {/* Wishlist Link & Drawer Trigger */}
            <button
              onClick={() => setWishlistDrawerOpen(true)}
              className="relative p-2 opacity-75 hover:opacity-100 transition-opacity hidden sm:block"
              title="View Wishlist / Saved Items"
              aria-label="View wishlist"
            >
              <Heart className="w-4 h-4 text-red-500 fill-red-500/20" />
              {wishlistItems.length > 0 && (
                <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-amber-400 text-zinc-950 font-bold text-[9px] rounded-full flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </button>

            {/* Slide-out Cart Trigger Button */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative p-2 opacity-75 hover:opacity-100 transition-opacity flex items-center gap-2"
              aria-label="Open Shopping Bag Drawer"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCount > 0 && (
                <span className="absolute top-0 right-0 w-3.5 h-3.5 bg-amber-400 text-zinc-950 font-bold text-[9px] rounded-full flex items-center justify-center sm:hidden">
                  {totalCount}
                </span>
              )}
              <span className="text-xs font-mono hidden sm:inline">({totalCount})</span>
            </button>

            {/* User Profile / Admin Menu */}
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className={`flex items-center gap-2 py-1.5 px-3 rounded-full border border-base-300 bg-base-200 text-[11px] font-mono tracking-wider hover:border-amber-400 transition ${userMenuOpen ? "border-amber-400 ring-2 ring-amber-400/20" : ""
                    }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="hidden sm:inline">{user.full_name ? user.full_name.split(" ")[0] : "ACCOUNT"}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${userMenuOpen ? "rotate-180" : ""}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-base-100 border border-base-300 rounded-2xl shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="px-3 py-2 border-b border-base-300">
                      <p className="text-[10px] uppercase tracking-widest opacity-60">Signed In</p>
                      <p className="text-xs font-medium truncate">{user.email}</p>
                    </div>

                    {user.is_admin && (
                      <Link
                        to="/admin"
                        onClick={() => setUserMenuOpen(false)}
                        className="w-full text-left px-3 py-2 text-xs text-amber-500 hover:bg-base-200 rounded-xl flex items-center gap-2 transition font-bold"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Admin Dashboard
                      </Link>
                    )}

                    <Link
                      to="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="w-full text-left px-3 py-2 text-xs hover:bg-base-200 rounded-xl flex items-center gap-2 transition"
                    >
                      <Package className="w-3.5 h-3.5 text-amber-400" />
                      My Orders
                    </Link>

                    <button
                      onClick={() => {
                        setUserMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 text-xs text-red-500 hover:bg-base-200 rounded-xl flex items-center gap-2 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-3 sm:px-4 py-1.5 rounded-full bg-base-content text-base-100 font-bold text-[10px] sm:text-[11px] uppercase tracking-wider transition transform hover:-translate-y-0.5"
              >
                Sign In
              </Link>
            )}

          </div>

        </div>
      </header>

      {/* Mobile Navigation Slide-over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex bg-black/60 backdrop-blur-sm transition-opacity md:hidden">
          <div className="w-4/5 max-w-sm bg-base-100 border-r border-base-300 h-full flex flex-col justify-between p-6 shadow-2xl animate-in slide-in-from-left duration-300">
            <div>
              <div className="flex items-center justify-between border-b border-base-300 pb-5">
                <Link to="/" onClick={() => setMobileNavOpen(false)} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-base-content text-base-100 flex items-center justify-center font-serif text-sm font-black">
                    M
                  </div>
                  <div>
                    <span className="text-sm font-bold tracking-[0.25em] uppercase text-base-content">
                      A U R A
                    </span>
                    <span className="block text-[9px] tracking-[0.3em] uppercase opacity-50 font-medium -mt-0.5">
                      M A N G A
                    </span>
                  </div>
                </Link>
                <button
                  onClick={() => setMobileNavOpen(false)}
                  className="p-2 rounded-full border border-base-300 hover:border-amber-400 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="py-6 flex flex-col gap-2 text-xs font-bold uppercase tracking-[0.2em]">
                <Link
                  to="/"
                  onClick={() => setMobileNavOpen(false)}
                  className="py-3 px-3 rounded-xl hover:bg-base-200 transition flex items-center gap-3"
                >
                  <Home className="w-4 h-4 text-amber-500" />
                  Home
                </Link>
                <Link
                  to="/list"
                  onClick={() => setMobileNavOpen(false)}
                  className="py-3 px-3 rounded-xl hover:bg-base-200 transition flex items-center gap-3"
                >
                  <BookOpen className="w-4 h-4 text-amber-500" />
                  Products Catalog
                </Link>
                <Link
                  to="/about-us"
                  onClick={() => setMobileNavOpen(false)}
                  className="py-3 px-3 rounded-xl hover:bg-base-200 transition flex items-center gap-3"
                >
                  <Info className="w-4 h-4 text-amber-500" />
                  About Us
                </Link>
                <Link
                  to="/contact-us"
                  onClick={() => setMobileNavOpen(false)}
                  className="py-3 px-3 rounded-xl hover:bg-base-200 transition flex items-center gap-3"
                >
                  <Mail className="w-4 h-4 text-amber-500" />
                  Contact Us
                </Link>

                {user && (
                  <Link
                    to="/orders"
                    onClick={() => setMobileNavOpen(false)}
                    className="py-3 px-3 rounded-xl hover:bg-base-200 transition flex items-center gap-3 text-amber-500"
                  >
                    <Package className="w-4 h-4" />
                    My Orders
                  </Link>
                )}

                {user?.is_admin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileNavOpen(false)}
                    className="py-3 px-3 rounded-xl hover:bg-base-200 transition flex items-center gap-3 text-amber-500 font-bold"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    Admin Dashboard
                  </Link>
                )}
              </div>
            </div>

            {/* Bottom Account Controls */}
            <div className="border-t border-base-300 pt-4 space-y-3">
              {user ? (
                <div className="space-y-2">
                  <p className="text-xs font-mono opacity-60 truncate">Signed in as {user.email}</p>
                  <button
                    onClick={() => {
                      setMobileNavOpen(false);
                      logout();
                    }}
                    className="w-full py-2.5 rounded-full border border-red-500/40 text-red-500 text-xs font-bold uppercase tracking-wider hover:bg-red-500/10 transition"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileNavOpen(false)}
                    className="py-2.5 rounded-full border border-base-300 text-center text-xs font-bold uppercase tracking-wider hover:bg-base-200 transition"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileNavOpen(false)}
                    className="py-2.5 rounded-full bg-base-content text-base-100 text-center text-xs font-bold uppercase tracking-wider transition"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-out Cart Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="w-full max-w-md bg-base-100 border-l border-base-300 h-full flex flex-col justify-between p-6 shadow-2xl animate-in slide-in-from-right duration-300">

            <div className="flex items-center justify-between border-b border-base-300 pb-5">
              <div>
                <h3 className="text-sm font-bold tracking-[0.2em] uppercase">Shopping Cart</h3>
                <p className="text-xs font-mono opacity-60">{totalCount} {totalCount === 1 ? "Item" : "Items"}</p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-full border border-base-300 hover:border-amber-400 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-grow overflow-y-auto py-4 space-y-4 divide-y divide-base-200">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
                  <ShoppingBag className="w-10 h-10 opacity-40 stroke-[1.2]" />
                  <p className="text-xs uppercase tracking-widest opacity-60">Your cart is empty</p>
                  <Link
                    to="/list"
                    onClick={() => setDrawerOpen(false)}
                    className="px-6 py-2.5 rounded-full border border-base-300 text-xs font-medium uppercase tracking-wider hover:bg-base-200 transition"
                  >
                    Browse Catalog
                  </Link>
                </div>
              ) : (
                items.map((x) => (
                  <div key={x.id} className="pt-4 grid grid-cols-[64px_1fr_70px] gap-4 items-center">
                    <img src={x.imageUrl} alt={x.name} className="w-16 h-16 rounded-xl object-cover border border-base-300" />

                    <div className="min-w-0 space-y-1">
                      <p className="truncate text-xs font-bold">{x.name}</p>
                      <p className="text-xs font-mono opacity-60">৳{Number(x.price).toFixed(0)} BDT</p>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          onClick={() => dec(x.id, x.selectedColor)}
                          aria-label={`Decrease quantity of ${x.name}`}
                          className="w-9 h-9 rounded bg-base-200 border border-base-300 flex items-center justify-center hover:bg-base-300"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-xs font-mono px-1 w-5 text-center">{x.qty}</span>
                        <button
                          onClick={() => inc(x.id, x.selectedColor)}
                          aria-label={`Increase quantity of ${x.name}`}
                          className="w-9 h-9 rounded bg-base-200 border border-base-300 flex items-center justify-center hover:bg-base-300"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="text-right space-y-2">
                      <button onClick={() => remove(x.id, x.selectedColor)} aria-label={`Remove ${x.name} from cart`} className="opacity-40 hover:opacity-100 hover:text-red-500">
                        <X className="w-3.5 h-3.5 ml-auto" />
                      </button>
                      <p className="text-xs font-mono font-bold">৳{(x.qty * Number(x.price)).toFixed(0)}</p>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-base-300 pt-5 space-y-4">
                <div className="flex justify-between items-center text-xs">
                  <span className="uppercase tracking-widest opacity-60">Estimated Total</span>
                  <span className="font-mono text-lg font-bold">৳{subtotal.toFixed(0)} BDT</span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="py-3 rounded-full border border-base-300 text-center text-xs tracking-wider uppercase font-semibold hover:bg-base-200 transition"
                  >
                    Review Bag
                  </Link>
                  <Link
                    to="/payment"
                    onClick={() => setDrawerOpen(false)}
                    className="py-3 rounded-full bg-base-content text-base-100 text-center text-xs tracking-wider uppercase font-extrabold transition shadow-xl"
                  >
                    Checkout
                  </Link>
                </div>

                <button
                  onClick={() => {
                    setDrawerOpen(false);
                    setWishlistDrawerOpen(true);
                  }}
                  className="w-full py-2.5 rounded-full border border-amber-500/40 text-amber-500 hover:bg-amber-500/10 text-center text-xs font-mono tracking-wider uppercase font-bold transition flex items-center justify-center gap-2"
                >
                  <Heart className="w-3.5 h-3.5 fill-amber-500/20" /> View Wishlist ({wishlistItems.length})
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Slide-out Wishlist Drawer */}
      <WishlistDrawer />

      {/* Floating Mobile Bottom Navigation Bar */}
      <BottomNavbar />
    </>
  );
}
