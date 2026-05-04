import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', ...defaultTheme.fontFamily.sans],
                display: ['Outfit', ...defaultTheme.fontFamily.sans],
                mono: ['JetBrains Mono', ...defaultTheme.fontFamily.mono],
            },
            colors: {
                // Primary Palette — Identity & Navigation
                navy: {
                    DEFAULT: '#0C2D6B',
                    50:  '#E6F1FB',
                    100: '#C5DBEF',
                    200: '#8AB3DE',
                    300: '#5590CA',
                    400: '#2A6FB4',
                    500: '#185FA5',
                    600: '#0C2D6B',
                    700: '#092352',
                    800: '#061939',
                    900: '#030F20',
                },
                gov: {
                    blue:     '#185FA5',
                    tint:     '#E6F1FB',
                },
                // Severity Palette — Incident Classification
                severity: {
                    high:        '#E2484A',
                    'high-bg':   '#FCEBEB',
                    medium:      '#8A7517',
                    'medium-bg': '#FAEEDA',
                    low:         '#3B6D11',
                    'low-bg':    '#EAF3DE',
                    pending:     '#888780',
                    'pending-bg':'#F2F2F0',
                },
                // Neutral Palette — Surfaces & Text
                neutral: {
                    text:      '#2C2C2A',
                    secondary: '#5F5E5A',
                    surface:   '#F1EFE8',
                    card:      '#FFFFFF',
                },
                // Keep brand alias for backward compat (maps to navy)
                brand: {
                    primary:   '#0C2D6B',
                    secondary: '#185FA5',
                    accent:    '#185FA5',
                    dark:      '#030F20',
                    surface:   '#F1EFE8',
                },
                // Theme-aware semantic tokens (reference CSS variables)
                theme: {
                    bg: 'var(--color-bg)',
                    surface: 'var(--color-surface)',
                    panel: 'var(--color-panel)',
                    border: 'var(--color-border)',
                    text: 'var(--color-text)',
                    muted: 'var(--color-text-muted)',
                },
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                'hero-glow': 'conic-gradient(from 180deg at 50% 50%, #0C2D6B55 0deg, #185FA555 180deg, #E6F1FB55 360deg)',
            }
        },
    },

    plugins: [forms],
};
