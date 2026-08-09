const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "https://aura-manga-backend.onrender.com/api/v1";

export const getAuthHeader = () => {
  const token = localStorage.getItem("manga_shop_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Auth Endpoints
  async login(email, password) {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Login failed" }));
      throw new Error(err.detail || "Invalid email or password");
    }
    return await res.json();
  },

  async register(email, password, full_name) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, full_name }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Registration failed" }));
      throw new Error(err.detail || "Could not register user account");
    }
    return await res.json();
  },

  async getMe() {
    const res = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
    });
    if (!res.ok) return null;
    return await res.json();
  },

  // Products & Catalog Endpoints (Supports Pagination)
  async getProducts(params = {}) {
    try {
      const searchParams = new URLSearchParams();
      if (params.category && params.category !== "All") searchParams.append("category", params.category);
      if (params.search) searchParams.append("search", params.search);
      if (params.min_price) searchParams.append("min_price", params.min_price);
      if (params.max_price) searchParams.append("max_price", params.max_price);
      if (params.sort_by) searchParams.append("sort_by", params.sort_by);
      if (params.in_stock_only) searchParams.append("in_stock_only", "true");
      if (params.featured_only) searchParams.append("featured_only", "true");
      if (params.trending_only) searchParams.append("trending_only", "true");
      if (params.page) searchParams.append("page", params.page);
      if (params.page_size) searchParams.append("page_size", params.page_size);

      const res = await fetch(`${API_BASE_URL}/products?${searchParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch catalog from backend");
      const data = await res.json();
      
      if (data && data.items) {
        return data;
      }
      return { items: data, total: data.length, page: 1, page_size: data.length, total_pages: 1 };
    } catch (e) {
      console.warn("Backend API unavailable, using local fallback manga catalog.", e);
      const filtered = FALLBACK_PRODUCTS.filter((p) => {
        const matchesCat = !params.category || params.category === "All" || p.category.toLowerCase() === params.category.toLowerCase();
        const matchesSearch = !params.search || p.name.toLowerCase().includes(params.search.toLowerCase());
        const matchesPrice = !params.max_price || p.price <= params.max_price;
        return matchesCat && matchesSearch && matchesPrice;
      });

      const page = params.page || 1;
      const pageSize = params.page_size || 6;
      const start = (page - 1) * pageSize;
      const items = filtered.slice(start, start + pageSize);

      return {
        items,
        total: filtered.length,
        page,
        page_size: pageSize,
        total_pages: Math.ceil(filtered.length / pageSize) || 1,
      };
    }
  },

  async getProductById(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${id}`);
      if (!res.ok) throw new Error("Product not found");
      return await res.json();
    } catch (e) {
      return FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id)) || FALLBACK_PRODUCTS[0];
    }
  },

  // Review Endpoints
  async getProductReviews(productId) {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`);
      if (!res.ok) throw new Error("Failed to fetch product reviews");
      return await res.json();
    } catch (e) {
      return { average_rating: 4.9, reviews_count: 2, reviews: [] };
    }
  },

  async submitProductReview(productId, reviewData) {
    const res = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(reviewData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Review submission failed" }));
      throw new Error(err.detail || "Failed to submit product review");
    }
    return await res.json();
  },

  async getAllReviews() {
    try {
      const res = await fetch(`${API_BASE_URL}/products/reviews/all`);
      if (!res.ok) throw new Error("Failed to fetch recent reviews");
      return await res.json();
    } catch (e) {
      return [];
    }
  },

  // Admin Product CRUD & Image Upload Endpoints
  async uploadProductImages(files) {
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append("files", files[i]);
    }

    const res = await fetch(`${API_BASE_URL}/products/upload-images`, {
      method: "POST",
      headers: { ...getAuthHeader() },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Upload failed" }));
      throw new Error(err.detail || "Failed to upload product images");
    }
    return await res.json();
  },

  async createProduct(productData) {
    const res = await fetch(`${API_BASE_URL}/products`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(productData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Create product failed" }));
      throw new Error(err.detail || "Failed to create product");
    }
    return await res.json();
  },

  async updateProduct(id, productData) {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(productData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Update product failed" }));
      throw new Error(err.detail || "Failed to update product");
    }
    return await res.json();
  },

  async deleteProduct(id) {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: "DELETE",
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Delete product failed" }));
      throw new Error(err.detail || "Failed to delete product");
    }
    return true;
  },

  // Coupon Endpoints
  async applyCoupon(code, subtotal) {
    const res = await fetch(`${API_BASE_URL}/coupons/apply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, subtotal }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Invalid coupon" }));
      throw new Error(err.detail || "Failed to apply coupon");
    }
    return await res.json();
  },

  async getCoupons() {
    const res = await fetch(`${API_BASE_URL}/coupons`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return await res.json();
  },

  async createCoupon(couponData) {
    const res = await fetch(`${API_BASE_URL}/coupons`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(couponData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Create coupon failed" }));
      throw new Error(err.detail || "Failed to create coupon");
    }
    return await res.json();
  },

  async deleteCoupon(id) {
    const res = await fetch(`${API_BASE_URL}/coupons/${id}`, {
      method: "DELETE",
      headers: { ...getAuthHeader() },
    });
    return res.ok;
  },

  // Wishlist Endpoints
  async getWishlist() {
    const res = await fetch(`${API_BASE_URL}/wishlist`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return await res.json();
  },

  async addToWishlist(productId) {
    const res = await fetch(`${API_BASE_URL}/wishlist/${productId}`, {
      method: "POST",
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) throw new Error("Failed to add item to wishlist");
    return await res.json();
  },

  async removeFromWishlist(productId) {
    const res = await fetch(`${API_BASE_URL}/wishlist/${productId}`, {
      method: "DELETE",
      headers: { ...getAuthHeader() },
    });
    return res.ok;
  },

  // Order & Tracking Endpoints
  async createOrder(orderData) {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(orderData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Order creation failed" }));
      throw new Error(err.detail || "Checkout failed");
    }
    return await res.json();
  },

  async getOrders() {
    const res = await fetch(`${API_BASE_URL}/orders`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return await res.json();
  },

  async getAdminOrders() {
    const res = await fetch(`${API_BASE_URL}/orders/admin/all`, {
      headers: { ...getAuthHeader() },
    });
    if (!res.ok) return [];
    return await res.json();
  },

  async updateOrderStatus(orderId, status) {
    const res = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Update status failed" }));
      throw new Error(err.detail || "Failed to update order status");
    }
    return await res.json();
  },

  // Contact Endpoints
  async submitContactMessage(messageData) {
    const res = await fetch(`${API_BASE_URL}/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(messageData),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: "Message submission failed" }));
      throw new Error(err.detail || "Failed to send message");
    }
    return await res.json();
  },
};

// Fallback catalog dataset (Manga & Graphic Novels)
export const FALLBACK_PRODUCTS = [
  {
    id: 1,
    name: "One Piece Box Set 4: Dressrosa to Reverie (Vols. 71-90)",
    description: "The fourth One Piece box set contains volumes 71-90, covering the Dressrosa, Zou, Whole Cake Island, and Reverie arcs. Includes an exclusive mini-comic and double-sided color poster.",
    price: 12500.00,
    original_price: 14500.00,
    category: "Box Sets",
    image_url: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800",
    images_json: JSON.stringify([
      "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=800",
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&q=80&w=800"
    ]),
    colors_json: JSON.stringify([
      { name: "Collector Box", hex: "#dc2626" },
      { name: "Limited Edition", hex: "#d97706" }
    ]),
    dimensions_json: JSON.stringify({ pages: "4200 pages", publisher: "VIZ Media", language: "English" }),
    material: "Hardbound Outer Slipcase & Premium Glossy Covers",
    care_instructions: "Keep away from moisture.",
    rating: 5.0,
    reviews_count: 142,
    in_stock: true,
    stock_quantity: 15,
    is_featured: true,
    is_new: true,
  },
  {
    id: 2,
    name: "Berserk Deluxe Edition Volume 1 (Hardcover)",
    description: "Kentaro Miura's legendary dark fantasy masterpiece presented in oversized 7x10 deluxe hardcover editions, collecting volumes 1-3. Features leatherette cover with foil stamping.",
    price: 3800.00,
    original_price: 4500.00,
    category: "Dark Fantasy",
    image_url: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800",
    images_json: JSON.stringify([
      "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?auto=format&fit=crop&q=80&w=800"
    ]),
    colors_json: JSON.stringify([
      { name: "Embossed Leatherette", hex: "#18181b" }
    ]),
    dimensions_json: JSON.stringify({ pages: "696 pages", publisher: "Dark Horse Manga", language: "English" }),
    material: "Faux Leather Hardcover Binding",
    care_instructions: "Store flat or upright.",
    rating: 4.95,
    reviews_count: 210,
    in_stock: true,
    stock_quantity: 20,
    is_featured: true,
    is_new: false,
  },
  {
    id: 3,
    name: "Demon Slayer: Kimetsu no Yaiba Complete Box Set",
    description: "Includes all 23 volumes of the global hit manga series, plus an exclusive booklet and a double-sided full-color poster featuring Tanjiro and Nezuko.",
    price: 14500.00,
    original_price: 16800.00,
    category: "Box Sets",
    image_url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800",
    images_json: JSON.stringify([
      "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800"
    ]),
    colors_json: JSON.stringify([
      { name: "Chestnut Collector Box", hex: "#78350f" }
    ]),
    dimensions_json: JSON.stringify({ pages: "4480 pages", publisher: "VIZ Media", language: "English" }),
    material: "High-Grade Graphic Paper",
    care_instructions: "Dust gently with dry cloth.",
    rating: 4.98,
    reviews_count: 310,
    in_stock: true,
    stock_quantity: 10,
    is_featured: true,
    is_new: true,
  }
];
