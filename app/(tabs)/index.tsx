import { FilterBar } from "@/components/FilterBar";
import { GenreChips } from "@/components/GenreChips";
import { Category, Header } from "@/components/Header";
import { MediaCard } from "@/components/MediaCard";
import { SkeletonRow } from "@/components/SkeletonCard";
import { GENRES, TMDB_API_KEY, TMDB_BASE_URL } from "@/constants/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { cachedFetch } from "@/utils/cache";
import { useRouter } from "expo-router";
import { Clapperboard, TrendingUp } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";

type Item = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  vote_average: number;
  media_type?: "movie" | "tv";
};

type ApiResponse = { results: Item[] };

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  // State
  const [category, setCategory] = useState<Category>("home");
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Data
  const [trendingMovies, setTrendingMovies] = useState<Item[]>([]);
  const [trendingSeries, setTrendingSeries] = useState<Item[]>([]);
  const [anime, setAnime] = useState<Item[]>([]);
  const [categoryContent, setCategoryContent] = useState<Item[]>([]);
  const [searchResults, setSearchResults] = useState<Item[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Build API URL with filters
  const buildUrl = useCallback((baseEndpoint: string, mediaType: "movie" | "tv") => {
    let url = `${TMDB_BASE_URL}${baseEndpoint}?api_key=${TMDB_API_KEY}&sort_by=popularity.desc`;

    if (selectedYear) {
      const dateField = mediaType === "movie" ? "primary_release_year" : "first_air_date_year";
      url += `&${dateField}=${selectedYear}`;
    }
    if (selectedLanguage) {
      url += `&with_original_language=${selectedLanguage}`;
    }
    if (selectedGenre) {
      url += `&with_genres=${selectedGenre}`;
    }
    return url;
  }, [selectedYear, selectedLanguage, selectedGenre]);

  // Fetch home content
  const fetchHomeData = useCallback(async () => {
    try {
      const [movies, series, animeData] = await Promise.all([
        cachedFetch<ApiResponse>(`${TMDB_BASE_URL}/trending/movie/day?api_key=${TMDB_API_KEY}`, "trending_movies"),
        cachedFetch<ApiResponse>(`${TMDB_BASE_URL}/trending/tv/day?api_key=${TMDB_API_KEY}`, "trending_tv"),
        cachedFetch<ApiResponse>(`${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_genres=16&with_original_language=ja`, "anime"),
      ]);
      setTrendingMovies(movies?.results || []);
      setTrendingSeries(series?.results || []);
      setAnime(animeData?.results || []);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  }, []);

  // Fetch category content (movies/series/anime)
  const fetchCategoryData = useCallback(async () => {
    let url = "";
    let cacheKey = "";

    if (category === "movies") {
      url = buildUrl("/discover/movie", "movie");
      cacheKey = `movies_${selectedYear}_${selectedLanguage}_${selectedGenre}`;
    } else if (category === "series") {
      url = buildUrl("/discover/tv", "tv");
      cacheKey = `series_${selectedYear}_${selectedLanguage}_${selectedGenre}`;
    } else if (category === "anime") {
      url = `${TMDB_BASE_URL}/discover/tv?api_key=${TMDB_API_KEY}&with_genres=16&with_original_language=ja&sort_by=popularity.desc`;
      if (selectedYear) url += `&first_air_date_year=${selectedYear}`;
      cacheKey = `anime_${selectedYear}`;
    }

    if (url) {
      const data = await cachedFetch<ApiResponse>(url, cacheKey);
      setCategoryContent(data?.results || []);
    }
  }, [category, buildUrl, selectedYear, selectedLanguage, selectedGenre]);

  // Search
  const handleSearch = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    const data = await cachedFetch<ApiResponse>(
      `${TMDB_BASE_URL}/search/multi?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}`,
      `search_${query}`
    );
    const filtered = (data?.results || []).filter(
      (item: any) => item.media_type === "movie" || item.media_type === "tv"
    );
    setSearchResults(filtered);
  }, []);

  // Initial load
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      if (category === "home") {
        await fetchHomeData();
      } else {
        await fetchCategoryData();
      }
      setLoading(false);
      setRefreshing(false);
    };
    load();
  }, [category, selectedYear, selectedLanguage, selectedGenre, fetchHomeData, fetchCategoryData]);

  const onRefresh = () => {
    setRefreshing(true);
    if (category === "home") fetchHomeData();
    else fetchCategoryData();
  };

  const genres = category === "movies" ? GENRES.movie : GENRES.tv;

  // Section Component
  const Section = ({ title, icon, data, mediaType }: { title: string; icon: React.ReactNode; data: Item[]; mediaType: "movie" | "tv" }) => (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <View style={styles.sectionTitleRow}>
          {icon}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
        </View>
      </View>
      {loading ? (
        <SkeletonRow count={6} />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.row}>
          {data.slice(0, 10).map((item) => (
            <MediaCard
              key={item.id}
              id={item.id}
              title={item.title}
              name={item.name}
              poster_path={item.poster_path}
              vote_average={item.vote_average}
              media_type={mediaType}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <Header category={category} onCategoryChange={setCategory} />

      {/* Filter Bar (only for category views) */}
      {category !== "home" && (
        <>
          <FilterBar
            selectedYear={selectedYear}
            selectedLanguage={selectedLanguage}
            onYearChange={setSelectedYear}
            onLanguageChange={setSelectedLanguage}
          />
          {category !== "anime" && (
            <GenreChips
              genres={genres}
              selectedGenre={selectedGenre}
              onSelectGenre={setSelectedGenre}
            />
          )}
        </>
      )}

      {/* Search Results */}
      {searchQuery ? (
        <ScrollView style={styles.content} contentContainerStyle={styles.grid}>
          {searchResults.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                No results for "{searchQuery}"
              </Text>
            </View>
          ) : (
            searchResults.map((item) => (
              <MediaCard
                key={`${item.media_type}-${item.id}`}
                id={item.id}
                title={item.title}
                name={item.name}
                poster_path={item.poster_path}
                vote_average={item.vote_average}
                media_type={item.media_type || "movie"}
              />
            ))
          )}
        </ScrollView>
      ) : category === "home" ? (
        /* Home View */
        <ScrollView
          style={styles.content}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        >
          <Section
            title="Trending Movies"
            icon={<TrendingUp size={22} color={colors.accent} />}
            data={trendingMovies}
            mediaType="movie"
          />
          <Section
            title="Trending Series"
            icon={<TrendingUp size={22} color={colors.accent} />}
            data={trendingSeries}
            mediaType="tv"
          />
          <Section
            title="Anime"
            icon={<Clapperboard size={22} color="#ff69b4" />}
            data={anime}
            mediaType="tv"
          />
          <View style={{ height: 100 }} />
        </ScrollView>
      ) : (
        /* Category View (Movies/Series/Anime) */
        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.grid}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
        >
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.accent} />
            </View>
          ) : categoryContent.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                No content found with selected filters
              </Text>
            </View>
          ) : (
            categoryContent.map((item) => (
              <MediaCard
                key={item.id}
                id={item.id}
                title={item.title}
                name={item.name}
                poster_path={item.poster_path}
                vote_average={item.vote_average}
                media_type={category === "movies" ? "movie" : "tv"}
              />
            ))
          )}
          <View style={{ height: 100, width: "100%" }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  row: {
    paddingLeft: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
    width: "100%",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 100,
    width: "100%",
  },
  emptyText: {
    fontSize: 16,
  },
});
