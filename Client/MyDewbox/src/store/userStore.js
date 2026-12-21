import { create } from "zustand";
import axios from "axios";

export const useAuthStore = create((set) => ({
  isSignedIn: false,
  users: {},
  setIsSignedIn: (status) => set({ isSignedIn: status }),
  fetchUsers: async () => {
    try {
      const response = await axios.get("/api/users");
      set({ users: response.data });
    } catch {
      // Error handled silently for security
    }
  },
  clearAuth: () => set({ isSignedIn: false, users: {} }),
}));
