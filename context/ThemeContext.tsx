import { getStorageItem, setStorageItem } from "@/hooks/useLocalStorage";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";

type ThemeMode = "dark" | "light";

type ThemeColors = {
    background: string;
    backgroundGradient: string[];
    surface: string;
    surfaceHover: string;
    text: string;
    textSecondary: string;
    textMuted: string;
    accent: string;
    accentHover: string;
    border: string;
    cardBg: string;
    tabBar: string;
    skeleton: string;
    skeletonShimmer: string;
};

const darkTheme: ThemeColors = {
    background: "#0a0a1a",
    backgroundGradient: ["#0a0a1a", "#1a1a3e", "#0d0d2b"],
    surface: "#151528",
    surfaceHover: "#1f1f3d",
    text: "#ffffff",
    textSecondary: "#b0b0c0",
    textMuted: "#6b6b80",
    accent: "#eab308",
    accentHover: "#fbbf24",
    border: "#2a2a4a",
    cardBg: "#12122a",
    tabBar: "#0d0d20",
    skeleton: "#1f1f3d",
    skeletonShimmer: "#2a2a5a",
};

const lightTheme: ThemeColors = {
    background: "#f8f9fa",
    backgroundGradient: ["#f8f9fa", "#e9ecef", "#f8f9fa"],
    surface: "#ffffff",
    surfaceHover: "#f1f3f4",
    text: "#1a1a2e",
    textSecondary: "#495057",
    textMuted: "#868e96",
    accent: "#d97706",
    accentHover: "#b45309",
    border: "#dee2e6",
    cardBg: "#ffffff",
    tabBar: "#ffffff",
    skeleton: "#e9ecef",
    skeletonShimmer: "#f8f9fa",
};

type ThemeContextType = {
    mode: ThemeMode;
    colors: ThemeColors;
    toggleTheme: () => void;
    isDark: boolean;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_KEY = "movie_app_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [mode, setMode] = useState<ThemeMode>("dark");
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        const loadTheme = async () => {
            const storedTheme = await getStorageItem<ThemeMode>(THEME_KEY);
            if (storedTheme) setMode(storedTheme);
            setIsLoaded(true);
        };
        loadTheme();
    }, []);

    useEffect(() => {
        if (isLoaded) {
            setStorageItem(THEME_KEY, mode);
        }
    }, [mode, isLoaded]);

    const toggleTheme = () => {
        setMode((prev) => (prev === "dark" ? "light" : "dark"));
    };

    const colors = mode === "dark" ? darkTheme : lightTheme;

    return (
        <ThemeContext.Provider value={{ mode, colors, toggleTheme, isDark: mode === "dark" }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
