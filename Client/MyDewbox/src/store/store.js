// store.js
import { create } from 'zustand';
export const useStore = create((set) => ({
    email: '',
    setEmail: (email) => set({ email }),
    formData: {},
    setFormData: (data) => set({ formData: { ...data } }),
}));
