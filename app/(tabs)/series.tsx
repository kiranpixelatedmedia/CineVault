import { GenreChips } from "@/components/GenreChips";
import { MediaCard } from "@/components/MediaCard";
import { SkeletonRow } from "@/components/SkeletonCard";
import { GENRES, TMDB_API_KEY, TMDB_BASE_URL } from "@/constants/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { cachedFetch } from "@/utils/cache";
import { Tv } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

type Series = {
    id: number;
    name: string;
    poster_path: string | null;
    vote_average: number;
};

type ApiResponse = { results: Series[] };

export default function SeriesScreen() {
    const { colors } = useTheme();
    const [series, setSeries] = useState<Series[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState<number | null>(null);

    const fetchSeries = useCallback(async (genreId: number | null = null) => {
        try {
            let url = `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&sort_by=popularity.desc`;
            if (genreId) {
                url += `&with_genres=${genreId}`;
            }
            const cacheKey = genreId ? `series_genre_${genreId}` : "series_all";
            const data = await cachedFetch<ApiResponse>(url, cacheKey);
            setSeries(data?.results || []);
        } catch (error) {
            console.error("Error fetching series:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchSeries(selectedGenre);
    }, [selectedGenre, fetchSeries]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchSeries(selectedGenre);
    }, [selectedGenre, fetchSeries]);

    const handleGenreSelect = (genreId: number | null) => {
        setLoading(true);
        setSelectedGenre(genreId);
    };

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />
            }
        >
            {/* Header */}
            <View style={styles.header}>
                <Tv size={28} color={colors.accent} />
                <Text style={[styles.headerTitle, { color: colors.text }]}>Series</Text>
            </View>

            {/* Genre Filter */}
            <GenreChips
                genres={GENRES.tv}
                selectedGenre={selectedGenre}
                onSelectGenre={handleGenreSelect}
            />

            {/* Content */}
            {loading ? (
                <View style={styles.skeletonContainer}>
                    <SkeletonRow count={4} />
                    <View style={{ height: 20 }} />
                    <SkeletonRow count={4} />
                </View>
            ) : (
                <View style={styles.grid}>
                    {series.map((show) => (
                        <MediaCard
                            key={show.id}
                            id={show.id}
                            name={show.name}
                            poster_path={show.poster_path}
                            vote_average={show.vote_average}
                            media_type="tv"
                        />
                    ))}
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 16,
        gap: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "bold",
    },
    skeletonContainer: {
        paddingTop: 16,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        paddingBottom: 100,
        gap: 12,
    },
});
