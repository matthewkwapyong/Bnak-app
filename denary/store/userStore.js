import { create } from "zustand";

export const useUserStore = create((set) => ({
  user: null,
  accounts: [],
  requests: [],
  transactions: [],
  isLoading: true,

  setUserData: (data) =>
    set({
      user: data,
      accounts: data.accounts || [],
      requests: data.requests || [],
      isLoading: false,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  addRequest: (request) =>
    set((state) => ({ requests: [request, ...state.requests] })),

  setAccounts: (accounts) => set({ accounts }),

  setTransactions: (transactions) => set({ transactions }),

  clearUserData: () =>
    set({
      user: null,
      accounts: [],
      requests: [],
      transactions: [],
      isLoading: false,
    }),
}));
