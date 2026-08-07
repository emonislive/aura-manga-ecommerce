import React, { createContext, useContext, useState, useEffect } from "react";
import { api } from "../services/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const saved = localStorage.getItem("manga_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const { user } = useAuth();
  const { addToast } = useToast();

  // Save to localStorage whenever local state changes
  useEffect(() => {
    try {
      localStorage.setItem("manga_wishlist", JSON.stringify(wishlistItems));
    } catch (e) {
      console.error("Failed to save wishlist to localStorage", e);
    }
  }, [wishlistItems]);

  // Sync with API when user is logged in
  useEffect(() => {
    const fetchWishlist = async () => {
      if (user) {
        try {
          const apiItems = await api.getWishlist();
          if (Array.isArray(apiItems) && apiItems.length > 0) {
            const normalizedApiItems = apiItems.map((item) => ({
              id: item.product?.id || item.product_id || item.id,
              product_id: item.product_id || item.product?.id || item.id,
              name: item.product?.name || item.name,
              price: item.product?.price || item.price,
              image_url: item.product?.image_url || item.image_url || item.imageUrl,
              rating: item.product?.rating || item.rating || 4.9,
              category: item.product?.category || item.category || "Manga",
            }));

            // Merge local and API items without duplicates
            setWishlistItems((prev) => {
              const combined = [...normalizedApiItems];
              prev.forEach((p) => {
                const pid = p.id || p.product_id;
                if (!combined.some((c) => (c.id || c.product_id) === pid)) {
                  combined.push(p);
                }
              });
              return combined;
            });
          }
        } catch (e) {
          console.error("Failed to load user wishlist from backend API", e);
        }
      }
    };
    fetchWishlist();
  }, [user]);

  const isInWishlist = (productId) => {
    return wishlistItems.some((w) => String(w.id || w.product_id) === String(productId));
  };

  const toggleWishlist = async (product) => {
    if (!product || !product.id) return;
    const productId = product.id;
    const exists = isInWishlist(productId);

    const formattedItem = {
      id: product.id,
      product_id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url || product.imageUrl,
      rating: product.rating || 4.9,
      category: product.category || "Manga",
    };

    if (exists) {
      setWishlistItems((prev) => prev.filter((w) => String(w.id || w.product_id) !== String(productId)));
      addToast({
        title: "WISHLIST UPDATED",
        message: `Removed "${product.name.slice(0, 30)}..." from saved items`,
        image: product.image_url || product.imageUrl,
        type: "wishlist",
        actionLabel: "View Wishlist",
        onAction: () => setWishlistDrawerOpen(true),
      });

      if (user) {
        api.removeFromWishlist(productId).catch((e) => console.error(e));
      }
    } else {
      setWishlistItems((prev) => [formattedItem, ...prev]);
      addToast({
        title: "SAVED TO WISHLIST",
        message: `Saved "${product.name.slice(0, 30)}..." to your wishlist!`,
        image: product.image_url || product.imageUrl,
        type: "wishlist",
        actionLabel: "View Wishlist",
        onAction: () => setWishlistDrawerOpen(true),
      });

      if (user) {
        api.addToWishlist(productId).catch((e) => console.error(e));
      }
    }
  };

  const removeFromWishlist = (productId) => {
    setWishlistItems((prev) => prev.filter((w) => String(w.id || w.product_id) !== String(productId)));
    if (user) {
      api.removeFromWishlist(productId).catch((e) => console.error(e));
    }
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistDrawerOpen,
        setWishlistDrawerOpen,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => useContext(WishlistContext);
