import { create } from 'zustand';

export const useUIStore = create((set) => ({
    isAddLogModalOpen: false,
    selectedDate: new Date(),
    toasts: [],

    setAddLogModalOpen: (isOpen) => set({ isAddLogModalOpen: isOpen }),
    setSelectedDate: (date) => set({ selectedDate: date }),

    showToast: (message, type = 'success') => {
        const id = Date.now();
        set((state) => ({
            toasts: [...state.toasts, { id, message, type }]
        }));
        setTimeout(() => {
            set((state) => ({
                toasts: state.toasts.filter(t => t.id !== id)
            }));
        }, 3000);
    },

    removeToast: (id) => set((state) => ({
        toasts: state.toasts.filter(t => t.id !== id)
    }))
}));
