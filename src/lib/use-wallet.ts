"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "./supabase";
import { useAuth } from "./auth-context";

export interface CoinTransaction {
  id: string;
  type: "deposit" | "purchase" | "refund";
  amount: number;
  description: string;
  date: string;
  status: "completed" | "pending" | "failed";
  order_id?: string;
}

export function useWallet() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<CoinTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch wallet balance
  const fetchBalance = useCallback(async () => {
    if (!user || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setBalance(0);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("wallets")
      .select("balance")
      .eq("user_id", user.id)
      .single();

    if (!error && data) {
      setBalance(data.balance);
    }
    setLoading(false);
  }, [user]);

  // Fetch transactions
  const fetchTransactions = useCallback(async () => {
    if (!user || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
      setTransactions([]);
      return;
    }

    const { data, error } = await supabase
      .from("coin_transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) {
      setTransactions(
        data.map((t) => ({
          id: t.id,
          type: t.type as CoinTransaction["type"],
          amount: t.amount,
          description: t.description,
          date: new Date(t.created_at).toLocaleDateString("en-NG"),
          status: t.status as CoinTransaction["status"],
          order_id: t.order_id,
        }))
      );
    }
  }, [user]);

  useEffect(() => {
    fetchBalance();
    fetchTransactions();
  }, [fetchBalance, fetchTransactions]);

  // Request a coin deposit (payment pending admin verification).
  // Does NOT touch the balance — admin credits it via mark-paid.
  const requestDeposit = useCallback(
    async (amount: number, description: string, reference?: string) => {
      if (!user || !process.env.NEXT_PUBLIC_SUPABASE_URL) return false;

      const fullDescription = reference
        ? `${description} · Ref: ${reference}`
        : description;

      const { error } = await supabase
        .from("coin_transactions")
        .insert({
          user_id: user.id,
          type: "deposit",
          amount,
          description: fullDescription,
          status: "pending",
        });

      if (error) return false;

      await fetchTransactions();
      return true;
    },
    [user, fetchTransactions]
  );

  // Add coins (deposit)
  const addCoins = useCallback(
    async (amount: number, description: string, orderId?: string) => {
      if (!user || !process.env.NEXT_PUBLIC_SUPABASE_URL) return false;

      // Insert transaction
      const { error: txnError } = await supabase
        .from("coin_transactions")
        .insert({
          user_id: user.id,
          type: "deposit",
          amount,
          description,
          status: "completed",
          order_id: orderId,
        });

      if (txnError) return false;

      // Update balance
      const { error: balError } = await supabase.rpc("increment_balance", {
        p_user_id: user.id,
        p_amount: amount,
      });

      // Fallback: direct update if RPC doesn't exist
      if (balError) {
        const { data: wallet } = await supabase
          .from("wallets")
          .select("balance")
          .eq("user_id", user.id)
          .single();

        if (wallet) {
          await supabase
            .from("wallets")
            .update({ balance: wallet.balance + amount, updated_at: new Date().toISOString() })
            .eq("user_id", user.id);
        }
      }

      await fetchBalance();
      await fetchTransactions();
      return true;
    },
    [user, fetchBalance, fetchTransactions]
  );

  // Spend coins (purchase)
  const spendCoins = useCallback(
    async (amount: number, description: string, orderId?: string) => {
      if (!user || !process.env.NEXT_PUBLIC_SUPABASE_URL) return false;

      // Check balance
      const { data: wallet } = await supabase
        .from("wallets")
        .select("balance")
        .eq("user_id", user.id)
        .single();

      if (!wallet || wallet.balance < amount) return false;

      // Insert transaction
      const { error: txnError } = await supabase
        .from("coin_transactions")
        .insert({
          user_id: user.id,
          type: "purchase",
          amount: -amount,
          description,
          status: "completed",
          order_id: orderId,
        });

      if (txnError) return false;

      // Update balance atomically via RPC (SECURITY DEFINER)
      const { error: rpcError } = await supabase.rpc("increment_balance", {
        p_user_id: user.id,
        p_amount: -amount,
      });

      // Fallback: direct update if RPC doesn't exist
      if (rpcError) {
        const { error: upError } = await supabase
          .from("wallets")
          .update({
            balance: wallet.balance - amount,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);

        if (upError) return false;
      }

      await fetchBalance();
      await fetchTransactions();
      return true;
    },
    [user, fetchBalance, fetchTransactions]
  );

  // Refund coins
  const refundCoins = useCallback(
    async (amount: number, description: string, orderId?: string) => {
      if (!user || !process.env.NEXT_PUBLIC_SUPABASE_URL) return false;

      const { error: txnError } = await supabase
        .from("coin_transactions")
        .insert({
          user_id: user.id,
          type: "refund",
          amount,
          description,
          status: "completed",
          order_id: orderId,
        });

      if (txnError) return false;

      const { data: wallet } = await supabase
        .from("wallets")
        .select("balance")
        .eq("user_id", user.id)
        .single();

      if (wallet) {
        await supabase
          .from("wallets")
          .update({
            balance: wallet.balance + amount,
            updated_at: new Date().toISOString(),
          })
          .eq("user_id", user.id);
      }

      await fetchBalance();
      await fetchTransactions();
      return true;
    },
    [user, fetchBalance, fetchTransactions]
  );

  const hasEnough = useCallback(
    (amount: number) => balance >= amount,
    [balance]
  );

  return {
    balance,
    transactions,
    loading,
    addCoins,
    requestDeposit,
    spendCoins,
    refundCoins,
    hasEnough,
    refresh: () => {
      fetchBalance();
      fetchTransactions();
    },
  };
}
