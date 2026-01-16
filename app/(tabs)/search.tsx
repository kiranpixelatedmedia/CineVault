import { MediaCard } from "@/components/MediaCard";
import { TMDB_API_KEY, TMDB_BASE_URL } from "@/constants/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { Search as SearchIcon, X } from "lucide-react";
import React, { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";

type SearchResult = {
    id: number;
    title?: string;
    name?: string;
    poster_path: string | null;
    vote_average: number;
    media_type: "movie" | "tv";
};

export default function SearchScreen() {
    const { colors } = useTheme();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const searchContent = useCallback(async (searchQuery: string) => {
        if (!searchQuery.trim()) {
            setResults([]);
            setHasSearched(false);
            return;
        }

        setLoading(true);
        setHasSearched(true);

        try {
            const response = await fetch(
                `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(
                    searchQuery
                )}`
            );
            const data = await response.json();
            const filtered = (data.results || []).filter(
                (item: any) => item.media_type === "movie" || item.media_type === "tv"
            );
            setResults(filtered);
        } catch (error) {
            console.error("Search error:", error);
        } finally {
            setLoading(false);
        }
    }, []);

    const handleSearch = (text: string) => {
        setQuery(text);

        // Debounce search
        if (debounceRef.current) {
            clearTimeout(debounceRef.current);
        }
        debounceRef.current = setTimeout(() => {
            searchContent(text);
        }, 500);
    };

    const clearSearch = () => {
        setQuery("");
        setResults([]);
        setHasSearched(false);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Search Bar */}
            <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <SearchIcon size={20} color={colors.textMuted} />
                <TextInput
                    style={[styles.input, { color: colors.text }]}
                    placeholder="Search movies & series..."
                    placeholderTextColor={colors.textMuted}
                    value={query}
                    onChangeText={handleSearch}
                    autoFocus
                />
                {query.length > 0 && (
                    <TouchableOpacity onPress={clearSearch}>
                        <X size={20} color={colors.textMuted} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Results */}
            <ScrollView style={styles.resultsContainer} contentContainerStyle={styles.resultsContent}>
                {loading ? (
                    <View style={styles.centered}>
                        <ActivityIndicator size="large" color={colors.accent} />
                    </View>
                ) : hasSearched && results.length === 0 ? (
                    <View style={styles.centered}>
                        <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                            No results found for "{query}"
                        </Text>
                    </View>
                ) : !hasSearched ? (
                    <View style={styles.centered}>
                        <SearchIcon size={64} color={colors.textMuted} />
                        <Text style={[styles.hintText, { color: colors.textMuted }]}>
                            Search for movies or series
                        </Text>
                    </View>
                ) : (
                    <View style={styles.grid}>
                        {results.map((item) => (
                            <MediaCard
                                key={`${item.media_type}-${item.id}`}
                                id={item.id}
                                title={item.title}
                                name={item.name}
                                poster_path={item.poster_path}
                                vote_average={item.vote_average}
                                media_type={item.media_type}
                            />
                        ))}
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    searchContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginHorizontal: 16,
        marginTop: 16,
        marginBottom: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        gap: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
        outlineStyle: "none",
    } as any,
    resultsContainer: {
        flex: 1,
    },
    resultsContent: {
        paddingBottom: 100,
    },
    centered: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        paddingTop: 100,
        gap: 16,
    },
    emptyText: {
        fontSize: 16,
    },
    hintText: {
        fontSize: 16,
        marginTop: 8,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        gap: 12,
    },
});
