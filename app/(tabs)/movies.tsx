import { GenreChips } from "@/components/GenreChips";
import { MediaCard } from "@/components/MediaCard";
import { SkeletonRow } from "@/components/SkeletonCard";
import { GENRES, TMDB_API_KEY, TMDB_BASE_URL } from "@/constants/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { cachedFetch } from "@/utils/cache";
import { Film } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

type Movie = {
    id: number;
    title: string;
    poster_path: string | null;
    vote_average: number;
};

type ApiResponse = { results: Movie[] };

export default function MoviesScreen() {
    const { colors } = useTheme();
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedGenre, setSelectedGenre] = useState<number | null>(null);

    const fetchMovies = useCallback(async (genreId: number | null = null) => {
        try {
            let url = `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&sort_by=popularity.desc`;
            if (genreId) {
                url += `&with_genres=${genreId}`;
            }
            const cacheKey = genreId ? `movies_genre_${genreId}` : "movies_all";
            const data = await cachedFetch<ApiResponse>(url, cacheKey);
            setMovies(data?.results || []);
        } catch (error) {
            console.error("Error fetching movies:", error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchMovies(selectedGenre);
    }, [selectedGenre, fetchMovies]);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchMovies(selectedGenre);
    }, [selectedGenre, fetchMovies]);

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
                <Film size={28} color={colors.accent} />
                <Text style={[styles.headerTitle, { color: colors.text }]}>Movies</Text>
            </View>

            {/* Genre Filter */}
            <GenreChips
                genres={GENRES.movie}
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
                    {movies.map((movie) => (
                        <MediaCard
                            key={movie.id}
                            id={movie.id}
                            title={movie.title}
                            poster_path={movie.poster_path}
                            vote_average={movie.vote_average}
                            media_type="movie"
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
