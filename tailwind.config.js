/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // We use manually toggled class or system preference via CSS media queries normally, but here let's stick to CSS vars
    theme: {
        extend: {
            colors: {
                // Mapping to CSS variables defined in index.css
                background: "var(--bg-background)",
                surface: "var(--bg-surface)",
                surfaceHighlight: "var(--bg-surface-highlight)",

                accent: "var(--color-accent)", // <--- THIS is crucial for the Gold/Champagne

                success: "var(--color-success)",
                error: "var(--color-error)",
                warning: "var(--color-warning)",
                info: "var(--color-info)",
                purple: "var(--color-purple)",

                // Aliases for legacy compatibility if needed
                primary: "var(--color-success)",
                danger: "var(--color-error)",

                text: {
                    primary: "var(--text-primary)",
                    secondary: "var(--text-secondary)",
                    tertiary: "var(--text-tertiary)",
                }
            },
            fontFamily: {
                sans: ['Plus Jakarta Sans', 'SF Pro Display', 'Inter', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
