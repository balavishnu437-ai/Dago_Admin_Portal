/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
    darkMode: 'class',
    theme: {
        container: { center: true, padding: '1rem' },
        extend: {
            colors: {
                background: { DEFAULT: 'var(--background)' },
                foreground: { DEFAULT: 'var(--foreground)' },
                primary: { DEFAULT: 'var(--primary)', foreground: 'var(--primary-foreground)' },
                secondary: { DEFAULT: 'var(--secondary)', foreground: 'var(--secondary-foreground)' },
                accent: { DEFAULT: 'var(--accent)', foreground: 'var(--accent-foreground)' },
                muted: { DEFAULT: 'var(--muted)', foreground: 'var(--muted-foreground)' },
                card: { DEFAULT: 'var(--card)', foreground: 'var(--card-foreground)' },
                border: { DEFAULT: 'var(--border)' },
                input: { DEFAULT: 'var(--input)' },
                ring: { DEFAULT: 'var(--ring)' },
                success: { DEFAULT: 'var(--success)' },
                warning: { DEFAULT: 'var(--warning)' },
                error: { DEFAULT: 'var(--error)' },
                info: { DEFAULT: 'var(--info)' },
            },
            borderRadius: {
                DEFAULT: 'var(--radius)',
                sm: 'calc(var(--radius) - 4px)',
                md: 'var(--radius)',
                lg: 'calc(var(--radius) + 4px)',
                xl: 'calc(var(--radius) + 8px)',
            },
            fontFamily: {
                sans: ['var(--font-plus-jakarta)', 'Plus Jakarta Sans', 'sans-serif'],
            },
            backgroundImage: {
                'gradient-orange': 'linear-gradient(135deg, var(--primary), var(--accent))',
            },
        },
    },
    plugins: [require('@tailwindcss/typography')],
};