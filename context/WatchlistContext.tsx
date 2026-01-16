import { getStorageItem, setStorageItem } from "@/hooks/useLocalStorage";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type MediaItem = {
    id: number;
    title?: string;
    name?: string;
    poster_path: string | null;
    media_type: "movie" | "tv";
};

type WatchlistContextType = {
    watchlist: MediaItem[];
    favorites: MediaItem[];
    addToWatchlist: (item: MediaItem) => void;
    removeFromWatchlist: (id: number) => void;
    isInWatchlist: (id: number) => boolean;
    addToFavorites: (item: MediaItem) => void;
    removeFromFavorites: (id: number) => void;
    isInFavorites: (id: number) => boolean;
};

const WatchlistContext = createContext<WatchlistContextType | undefined>(undefined);

const WATCHLIST_KEY = "movie_app_watchlist";
const FAVORITES_KEY = "movie_app_favorites";

export function WatchlistProvider({ children }: { children: ReactNode }) {
    const [watchlist, setWatchlist] = useState<MediaItem[]>([]);
    const [favorites, setFavorites] = useState<MediaItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    // Load from storage on mount
    useEffect(() => {
        const loadData = async () => {
            const storedWatchlist = await getStorageItem<MediaItem[]>(WATCHLIST_KEY);
            const storedFavorites = await getStorageItem<MediaItem[]>(FAVORITES_KEY);
            if (storedWatchlist) setWatchlist(storedWatchlist);
            if (storedFavorites) setFavorites(storedFavorites);
            setIsLoaded(true);
        };
        loadData();
    }, []);

    // Persist watchlist changes
    useEffect(() => {
        if (isLoaded) {
            setStorageItem(WATCHLIST_KEY, watchlist);
        }
    }, [watchlist, isLoaded]);

    // Persist favorites changes
    useEffect(() => {
        if (isLoaded) {
            setStorageItem(FAVORITES_KEY, favorites);
        }
    }, [favorites, isLoaded]);

    const addToWatchlist = (item: MediaItem) => {
        setWatchlist((prev) => {
            if (prev.find((i) => i.id === item.id)) return prev;
            return [...prev, item];
        });
    };

    const removeFromWatchlist = (id: number) => {
        setWatchlist((prev) => prev.filter((item) => item.id !== id));
    };

    const isInWatchlist = (id: number) => {
        return watchlist.some((item) => item.id === id);
    };

    const addToFavorites = (item: MediaItem) => {
        setFavorites((prev) => {
            if (prev.find((i) => i.id === item.id)) return prev;
            return [...prev, item];
        });
    };

    const removeFromFavorites = (id: number) => {
        setFavorites((prev) => prev.filter((item) => item.id !== id));
    };

    const isInFavorites = (id: number) => {
        return favorites.some((item) => item.id === id);
    };

    return (
        <WatchlistContext.Provider
            value={{
                watchlist,
                favorites,
                addToWatchlist,
                removeFromWatchlist,
                isInWatchlist,
                addToFavorites,
                removeFromFavorites,
                isInFavorites,
            }}
        >
            {children}
        </WatchlistContext.Provider>
    );
}

export function useWatchlist() {
    const context = useContext(WatchlistContext);
    if (!context) {
        throw new Error("useWatchlist must be used within a WatchlistProvider");
    }
    return context;
}
