"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";
import { useAuth } from "./auth-context";

export interface Order {
  id: string;
  product_id: string;
  product_title: string;
  platform: string;
  price: number;
  quantity: number;
  status: "pending" | "processing" | "delivered" | "cancelled";
  login_details?: {
    email: string;
    password: string;
    recovery?: string;
  };
  created_at: string;
}

export function useOrders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(
        data.map((o) => ({
          id: o.id,
          product_id: o.product_id,
          product_title: o.product_title,
          platform: o.platform,
          price: o.price,
          quantity: o.quantity,
          status: o.status,
          login_details: o.login_details,
          created_at: o.created_at,
        }))
      );
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Create order
  const createOrder = useCallback(
    async (
      orderId: string,
      productId: string,
      productTitle: string,
      platform: string,
      price: number,
      quantity: number
    ) => {
      if (!user) return false;

      const { error } = await supabase.from("orders").insert({
        id: orderId,
        user_id: user.id,
        product_id: productId,
        product_title: productTitle,
        platform,
        price,
        quantity,
        status: "pending",
      });

      if (error) return false;
      await fetchOrders();
      return true;
    },
    [user, fetchOrders]
  );

  // Cancel order (e.g. payment failed after order rows were created)
  const cancelOrder = useCallback(
    async (orderId: string) => {
      if (!user) return false;

      const { error } = await supabase
        .from("orders")
        .update({ status: "cancelled", updated_at: new Date().toISOString() })
        .eq("id", orderId)
        .eq("user_id", user.id);

      if (error) return false;
      await fetchOrders();
      return true;
    },
    [user, fetchOrders]
  );

  return {
    orders,
    loading,
    createOrder,
    cancelOrder,
    refresh: fetchOrders,
  };
}
