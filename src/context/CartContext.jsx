"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

const emptyCart = {
  items: [],
  itemCount: 0,
  subtotal: 0,
  savings: 0,
  deliveryFee: 0,
  total: 0,
  store: null,
};

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const userId = user?.userId || user?._id || "";
  const [storedCart, setStoredCart] = useState({ userId: "", data: emptyCart });
  const [loadedFor, setLoadedFor] = useState("");
  const [loadError, setLoadError] = useState({ userId: "", message: "" });
  const [refreshing, setRefreshing] = useState(false);
  const cart = userId && storedCart.userId === userId ? storedCart.data : emptyCart;
  const loading = refreshing || Boolean(userId && loadedFor !== userId);
  const error = loadError.userId === userId ? loadError.message : "";

  const refreshCart = useCallback(async () => {
    if (!userId) return emptyCart;
    setRefreshing(true);
    try {
      const response = await apiFetch("/api/cart");
      setStoredCart({ userId, data: response.data });
      setLoadError({ userId, message: "" });
      return response.data;
    } catch (err) {
      setLoadError({ userId, message: err.data?.message || "Your cart could not be loaded." });
      throw err;
    } finally {
      setLoadedFor(userId);
      setRefreshing(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    apiFetch("/api/cart")
      .then((response) => {
        if (active) {
          setStoredCart({ userId, data: response.data });
          setLoadError({ userId, message: "" });
        }
      })
      .catch((err) => {
        if (active) setLoadError({ userId, message: err.data?.message || "Your cart could not be loaded." });
      })
      .finally(() => {
        if (active) setLoadedFor(userId);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const addItem = async (productId, quantity = 1) => {
    const response = await apiFetch("/api/cart/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    });
    setStoredCart({ userId, data: response.data });
    setLoadError({ userId, message: "" });
    return response.data;
  };

  const updateItem = async (productId, quantity) => {
    const response = await apiFetch(`/api/cart/items/${productId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity }),
    });
    setStoredCart({ userId, data: response.data });
    return response.data;
  };

  const removeItem = async (productId) => {
    const response = await apiFetch(`/api/cart/items/${productId}`, { method: "DELETE" });
    setStoredCart({ userId, data: response.data });
    return response.data;
  };

  const value = { cart, loading, error, refreshCart, addItem, updateItem, removeItem };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within CartProvider");
  return context;
}
