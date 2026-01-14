import { User } from "@/types";
import { create } from "zustand";

export interface UserStore {
  user: User | null;
  bootstrapped: boolean;
  setUser: (user: User | null) => void;
  setBootstrapped: (bootstrapped: boolean) => void;
  clearUser: () => void;
}

const useUserStore = create<UserStore>((set) => ({
  user: null,
  bootstrapped: false,
  setUser: (user) => set({ user }),
  setBootstrapped: (bootstrapped) => set({ bootstrapped }),
  clearUser: () => set({ user: null }),
}));

export default useUserStore;
