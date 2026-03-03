import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useThemeStore = create(
    persist(
        (set) => ({
            theme: 'dark',
            setTheme: (theme) => {
                set({ theme });
                document.documentElement.setAttribute('data-theme', theme);
            },
            initTheme: () => {
                const savedTheme = localStorage.getItem('theme-storage')
                    ? JSON.parse(localStorage.getItem('theme-storage')).state.theme
                    : 'dark';
                document.documentElement.setAttribute('data-theme', savedTheme);
            }
        }),
        {
            name: 'theme-storage',
        }
    )
);
