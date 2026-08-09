import React, { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import { useToast } from "../../../context/ToastContext";

const CartContext = createContext();

function load() {
    try {
        const raw = localStorage.getItem("sf_cart_v1");
        return raw ? JSON.parse(raw) : { items: [] };
    } catch {
        return { items: [] };
    }
}

function save(state) {
    try { localStorage.setItem("sf_cart_v1", JSON.stringify(state)); } catch { /* ignore */ }
}

function cartReducer(state, action) {
    switch (action.type) {
        case "ADD": {
            const item = action.payload; // {id, name, price, imageUrl, qty, selectedColor}
            const addQty = item.qty && Number(item.qty) > 0 ? Number(item.qty) : 1;
            const variantKey = `${item.id}::${item.selectedColor || ""}`;
            const idx = state.items.findIndex((x) => `${x.id}::${x.selectedColor || ""}` === variantKey);
            const items = [...state.items];
            if (idx >= 0) items[idx] = { ...items[idx], qty: items[idx].qty + addQty };
            else items.push({ ...item, qty: addQty });
            return { items };
        }
        case "INC": {
            const items = state.items.map((x) => (x.id === action.id && (x.selectedColor || "") === (action.selectedColor || "") ? { ...x, qty: x.qty + 1 } : x));
            return { items };
        }
        case "DEC": {
            const items = state.items
                .map((x) => (x.id === action.id && (x.selectedColor || "") === (action.selectedColor || "") ? { ...x, qty: x.qty - 1 } : x))
                .filter((x) => x.qty > 0);
            return { items };
        }
        case "REMOVE": {
            const items = state.items.filter((x) => !(x.id === action.id && (x.selectedColor || "") === (action.selectedColor || "")));
            return { items };
        }
        case "CLEAR":
            return { items: [] };
        default:
            return state;
    }
}

export function CartProvider({ children }) {
    const [state, dispatch] = useReducer(cartReducer, undefined, load);
    const { addToast } = useToast();

    useEffect(() => save(state), [state]);

    const value = useMemo(() => {
        const totalCount = state.items.reduce((s, x) => s + x.qty, 0);
        const subtotal = state.items.reduce((s, x) => s + x.qty * Number(x.price || 0), 0);
        
        const handleAdd = (item) => {
            dispatch({ type: "ADD", payload: item });
            if (item && item.name) {
                addToast({
                    title: "ADDED TO CART",
                    message: `Added "${item.name.slice(0, 30)}..." to cart`,
                    image: item.imageUrl || item.image_url,
                    type: "cart",
                    actionLabel: "View Checkout",
                    onAction: () => {
                        window.location.href = "/checkout";
                    },
                });
            }
        };

        return {
            items: state.items,
            totalCount,
            subtotal,
            add: handleAdd,
            addItem: handleAdd,
            inc: (id, selectedColor) => dispatch({ type: "INC", id, selectedColor }),
            dec: (id, selectedColor) => dispatch({ type: "DEC", id, selectedColor }),
            remove: (id, selectedColor) => dispatch({ type: "REMOVE", id, selectedColor }),
            clear: () => dispatch({ type: "CLEAR" }),
            clearCart: () => dispatch({ type: "CLEAR" }),
        };
    }, [state, addToast]);

    return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCart must be used within CartProvider");
    return ctx;
}
