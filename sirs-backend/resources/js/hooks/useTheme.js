import { useState, useEffect } from 'react';

/**
 * useTheme — manages dark/light mode for the SIRS web dashboard.
 * Persists the user preference to localStorage and toggles the `dark`
 * class on <html> so Tailwind's `darkMode: 'class'` strategy works.
 */
export function useTheme() {
    const [isDark, setIsDark] = useState(() => {
        // 1. Check stored preference
        const stored = localStorage.getItem('sirs-theme');
        if (stored) return stored === 'dark';
        // 2. Default to light mode for government-grade palette
        return false;
    });

    useEffect(() => {
        const root = document.documentElement;
        if (isDark) {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.add('light');
            root.classList.remove('dark');
        }
        localStorage.setItem('sirs-theme', isDark ? 'dark' : 'light');
    }, [isDark]);

    const toggleTheme = () => setIsDark(prev => !prev);

    return { isDark, toggleTheme };
}
