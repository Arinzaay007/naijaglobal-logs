"use client";

import { create } from "zustand";

export interface CoinTransaction {
  id: string;
  type: "deposit" | "purchase" | "refund";
  amount: number;
  description: string;
  date: string;
  status: "completed" | "pending" | "failed";
  orderId?: string;
}

export interface CoinPackage {
  id: string;
  coins: number;
  price: number; // in NGN
  bonus?: number;
  popular?: boolean;
}

export const coinPackages: CoinPackage[] = [
  {
    id: "starter",
    coins: 1000,
    price: 1000,
  },
  {
    id: "basic",
    coins: 2500,
    price: 2500,
  },
  {
    id: "standard",
    coins: 5000,
    price: 5000,
    bonus: 250,
    popular: true,
  },
  {
    id: "premium",
    coins: 10000,
    price: 10000,
    bonus: 750,
  },
  {
    id: "whale",
    coins: 25000,
    price: 25000,
    bonus: 2500,
  },
  {
    id: "custom",
    coins: 0,
    price: 0,
  },
];

interface WalletState {
  balance: number;
  transactions: CoinTransaction[];
  addCoins: (amount: number, description: string, orderId?: string) => void;
  spendCoins: (amount: number, description: string, orderId?: string) => boolean;
  refundCoins: (amount: number, description: string, orderId?: string) => void;
  hasEnough: (amount: number) => boolean;
}

const initialTransactions: CoinTransaction[] = [
  {
    id: "txn-001",
    type: "deposit",
    amount: 5000,
    description: "Coin deposit — Standard package (+250 bonus)",
    date: "2026-08-25",
    status: "completed",
  },
  {
    id: "txn-002",
    type: "purchase",
    amount: -1500,
    description: "USA Facebook · 0–100 friends · 2025/2026",
    date: "2026-08-26",
    status: "completed",
    orderId: "NGL-2608431",
  },
  {
    id: "txn-003",
    type: "purchase",
    amount: -3000,
    description: "Instagram profile · 5–7 years · 2FA",
    date: "2026-08-26",
    status: "completed",
    orderId: "NGL-2608192",
  },
];

export const useWalletStore = create<WalletState>((set, get) => ({
  balance: 750, // 5000 + 250 bonus - 1500 - 3000 = 750
  transactions: initialTransactions,

  addCoins: (amount, description, orderId) =>
    set((state) => ({
      balance: state.balance + amount,
      transactions: [
        {
          id: `txn-${Date.now()}`,
          type: "deposit",
          amount,
          description,
          date: new Date().toISOString().split("T")[0],
          status: "completed",
          orderId,
        },
        ...state.transactions,
      ],
    })),

  spendCoins: (amount, description, orderId) => {
    const { balance } = get();
    if (balance < amount) return false;

    set((state) => ({
      balance: state.balance - amount,
      transactions: [
        {
          id: `txn-${Date.now()}`,
          type: "purchase",
          amount: -amount,
          description,
          date: new Date().toISOString().split("T")[0],
          status: "completed",
          orderId,
        },
        ...state.transactions,
      ],
    }));
    return true;
  },

  refundCoins: (amount, description, orderId) =>
    set((state) => ({
      balance: state.balance + amount,
      transactions: [
        {
          id: `txn-${Date.now()}`,
          type: "refund",
          amount,
          description,
          date: new Date().toISOString().split("T")[0],
          status: "completed",
          orderId,
        },
        ...state.transactions,
      ],
    })),

  hasEnough: (amount) => get().balance >= amount,
}));
