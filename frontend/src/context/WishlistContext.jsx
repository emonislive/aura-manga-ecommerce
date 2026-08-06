import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchWishlist = async () => {
      if (user) {
        try {
          const items = await api.getWishlist();
          setWishlistItems(items);
        } catch (e) {
          console.error("Failed to load user wishlist", e);
        }
      } else {
        setWishlistItems([]);
      }
    };
    fetchWishlist();
  }, [user]);

  const isInWishlist = (productId) => {
    return wishlistItems.some((w) => w.product_id === productId || w.product?.id === productId);
  };

  const toggleWishlist = async (product) => {
    if (!user) {
      alert("Please sign in to save items to your wishlist.");
      return;
    }
    const productId = product.id;
    const exists = isInWishlist(productId);

    try {
      if (exists) {
        await api.removeFromWishlist(productId);
        setWishlistItems((prev) => prev.filter((w) => w.product_id !== productId && w.product?.id !== productId));
      } else {
        const newItem = await api.addToWishlist(productId);
        setWishlistItems((prev) => [newItem, ...prev]);
      }
    } catch (e) {
      console.error("Wishlist operation failed", e);
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, isInWishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
