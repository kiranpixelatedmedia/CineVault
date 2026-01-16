import { MediaCard } from "@/components/MediaCard";
import { SeasonList } from "@/components/SeasonList";
import { TMDB_API_KEY, TMDB_BASE_URL, imageUrl } from "@/constants/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { MediaItem, useWatchlist } from "@/context/WatchlistContext";
import { SeriesProgress, calculateTotalProgress, getSeriesProgress } from "@/utils/progressTracker";
import { Ionicons } from "@expo/vector-icons";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { AlertCircle, Calendar, CheckCircle2, Clock, Play, Star } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Dimensions,
    Image,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const { width } = Dimensions.get("window");

type Season = {
    id: number;
    season_number: number;
    name: string;
    episode_count: number;
    air_date: string | null;
    episodes?: any[];
};

type DetailData = {
    id: number;
    title?: string;
    name?: string;
    overview: string;
    poster_path: string | null;
    backdrop_path: string | null;
    vote_average: number;
    release_date?: string;
    first_air_date?: string;
    genres: { id: number; name: string }[];
    runtime?: number;
    episode_run_time?: number[];
    status?: string;
    number_of_seasons?: number;
    number_of_episodes?: number;
    seasons?: Season[];
    credits?: {
        cast: { id: number; name: string; profile_path: string | null; character: string }[];
    };
    videos?: {
        results: { key: string; type: string; site: string }[];
    };
};

type RecommendationItem = {
    id: number;
    title?: string;
    name?: string;
    poster_path: string | null;
    vote_average: number;
};

export default function DetailsScreen() {
    const { id, type } = useLocalSearchParams();
    const router = useRouter();
    const { colors } = useTheme();
    const [details, setDetails] = useState<DetailData | null>(null);
    const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [progress, setProgress] = useState<SeriesProgress | null>(null);
    const [expandedSeason, setExpandedSeason] = useState<number | null>(null);
    const [loadingEpisodes, setLoadingEpisodes] = useState(false);

    const {
        addToWatchlist,
        removeFromWatchlist,
        isInWatchlist,
        addToFavorites,
        removeFromFavorites,
        isInFavorites,
    } = useWatchlist();

    const mediaType = (type === "tv" ? "tv" : "movie") as "movie" | "tv";
    const inWatchlist = isInWatchlist(Number(id));
    const inFavorites = isInFavorites(Number(id));

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await fetch(
                    `${TMDB_BASE_URL}/${mediaType}/${id}?api_key=${TMDB_API_KEY}&append_to_response=credits,videos`
                );
                const data = await response.json();
                setDetails(data);

                // Fetch recommendations
                const recResponse = await fetch(
                    `${TMDB_BASE_URL}/${mediaType}/${id}/recommendations?api_key=${TMDB_API_KEY}`
                );
                const recData = await recResponse.json();
                setRecommendations(recData.results?.slice(0, 10) || []);

                // Load progress for TV shows
                if (mediaType === "tv") {
                    const savedProgress = await getSeriesProgress(Number(id));
                    setProgress(savedProgress);
                }
            } catch (error) {
                console.error("Error fetching details:", error);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchDetails();
        }
    }, [id, type, mediaType]);

    // Fetch episodes when season is expanded
    const handleSeasonExpand = useCallback(async (seasonNumber: number) => {
        if (seasonNumber === 0) {
            setExpandedSeason(null);
            return;
        }

        setExpandedSeason(seasonNumber);

        if (!details?.seasons) return;

        const season = details.seasons.find(s => s.season_number === seasonNumber);
        if (season?.episodes && season.episodes.length > 0) return; // Already loaded

        setLoadingEpisodes(true);
        try {
            const response = await fetch(
                `${TMDB_BASE_URL}/tv/${id}/season/${seasonNumber}?api_key=${TMDB_API_KEY}`
            );
            const data = await response.json();

            // Update seasons with episode data
            setDetails(prev => {
                if (!prev?.seasons) return prev;
                return {
                    ...prev,
                    seasons: prev.seasons.map(s =>
                        s.season_number === seasonNumber
                            ? { ...s, episodes: data.episodes || [] }
                            : s
                    )
                };
            });
        } catch (error) {
            console.error("Error fetching episodes:", error);
        } finally {
            setLoadingEpisodes(false);
        }
    }, [id, details?.seasons]);

    if (loading) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.accent} />
            </View>
        );
    }

    if (!details) {
        return (
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <Text style={[styles.errorText, { color: colors.text }]}>Could not load details.</Text>
            </View>
        );
    }

    const title = details.title || details.name;
    const year = (details.release_date || details.first_air_date || "").split("-")[0];
    const duration = details.runtime
        ? `${Math.floor(details.runtime / 60)}h ${details.runtime % 60}m`
        : details.episode_run_time?.[0]
            ? `${details.episode_run_time[0]}m/ep`
            : "";

    const trailer = details.videos?.results.find(
        (v) => v.type === "Trailer" && v.site === "YouTube"
    );

    const isTV = mediaType === "tv";
    const isCompleted = details.status === "Ended" || details.status === "Canceled";
    const totalProgress = calculateTotalProgress(progress);

    const handleWatchlistToggle = () => {
        const item: MediaItem = {
            id: details.id,
            title: details.title,
            name: details.name,
            poster_path: details.poster_path,
            media_type: mediaType,
        };
        if (inWatchlist) {
            removeFromWatchlist(details.id);
        } else {
            addToWatchlist(item);
        }
    };

    const handleFavoritesToggle = () => {
        const item: MediaItem = {
            id: details.id,
            title: details.title,
            name: details.name,
            poster_path: details.poster_path,
            media_type: mediaType,
        };
        if (inFavorites) {
            removeFromFavorites(details.id);
        } else {
            addToFavorites(item);
        }
    };

    const handleTrailerPress = () => {
        if (trailer) {
            Linking.openURL(`https://www.youtube.com/watch?v=${trailer.key}`);
        }
    };

    return (
        <>
            <Stack.Screen
                options={{
                    headerShown: true,
                    headerTransparent: true,
                    headerTitle: "",
                    headerTintColor: "#fff",
                }}
            />
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Backdrop */}
                <View style={styles.backdropContainer}>
                    {details.backdrop_path ? (
                        <Image
                            source={{ uri: imageUrl(details.backdrop_path, "w780")! }}
                            style={styles.backdrop}
                        />
                    ) : (
                        <View style={[styles.backdrop, { backgroundColor: colors.surface }]} />
                    )}
                    <View style={styles.backdropOverlay} />
                </View>

                {/* Content */}
                <View style={styles.content}>
                    {/* Poster and Info */}
                    <View style={styles.headerRow}>
                        <Image
                            source={{ uri: imageUrl(details.poster_path)! }}
                            style={styles.poster}
                        />
                        <View style={styles.infoContainer}>
                            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                            <View style={styles.metaRow}>
                                <Calendar size={14} color={colors.textSecondary} />
                                <Text style={[styles.metaText, { color: colors.textSecondary }]}>{year}</Text>
                                {duration ? (
                                    <>
                                        <Clock size={14} color={colors.textSecondary} />
                                        <Text style={[styles.metaText, { color: colors.textSecondary }]}>{duration}</Text>
                                    </>
                                ) : null}
                                <Star size={14} color={colors.accent} />
                                <Text style={[styles.metaText, { color: colors.accent }]}>
                                    {details.vote_average.toFixed(1)}
                                </Text>
                            </View>

                            {/* TV Status Badge */}
                            {isTV && (
                                <View style={styles.statusRow}>
                                    {isCompleted ? (
                                        <View style={[styles.statusBadge, { backgroundColor: "#22c55e20" }]}>
                                            <CheckCircle2 size={14} color="#22c55e" />
                                            <Text style={[styles.statusText, { color: "#22c55e" }]}>Completed</Text>
                                        </View>
                                    ) : (
                                        <View style={[styles.statusBadge, { backgroundColor: colors.accent + "20" }]}>
                                            <AlertCircle size={14} color={colors.accent} />
                                            <Text style={[styles.statusText, { color: colors.accent }]}>Ongoing</Text>
                                        </View>
                                    )}
                                    <Text style={[styles.episodeInfo, { color: colors.textSecondary }]}>
                                        {details.number_of_seasons} Seasons • {details.number_of_episodes} Episodes
                                    </Text>
                                </View>
                            )}

                            {/* Watch Progress for TV */}
                            {isTV && totalProgress.total > 0 && (
                                <View style={styles.progressContainer}>
                                    <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                                        <View
                                            style={[
                                                styles.progressFill,
                                                {
                                                    width: `${(totalProgress.watched / totalProgress.total) * 100}%`,
                                                    backgroundColor: totalProgress.watched === totalProgress.total ? "#22c55e" : colors.accent,
                                                },
                                            ]}
                                        />
                                    </View>
                                    <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                                        {totalProgress.watched}/{totalProgress.total} episodes watched
                                    </Text>
                                </View>
                            )}

                            {/* Genre Tags */}
                            <View style={styles.genreList}>
                                {details.genres?.slice(0, 3).map((g) => (
                                    <View key={g.id} style={[styles.genreTag, { backgroundColor: colors.accent + "15", borderColor: colors.accent + "40" }]}>
                                        <Text style={[styles.genreText, { color: colors.accent }]}>{g.name}</Text>
                                    </View>
                                ))}
                            </View>
                        </View>
                    </View>

                    {/* Action Buttons */}
                    <View style={styles.actionRow}>
                        <TouchableOpacity
                            style={[styles.button, styles.primaryButton, !trailer && styles.disabledButton]}
                            onPress={handleTrailerPress}
                            disabled={!trailer}
                        >
                            <Play size={18} color="#000" fill="#000" />
                            <Text style={styles.buttonText}>Watch Trailer</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.iconButton, { backgroundColor: colors.surface }]}
                            onPress={handleWatchlistToggle}
                        >
                            <Ionicons
                                name={inWatchlist ? "bookmark" : "bookmark-outline"}
                                size={22}
                                color={inWatchlist ? colors.accent : colors.text}
                            />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.iconButton, { backgroundColor: colors.surface }]}
                            onPress={handleFavoritesToggle}
                        >
                            <Ionicons
                                name={inFavorites ? "heart" : "heart-outline"}
                                size={22}
                                color={inFavorites ? "#ef4444" : colors.text}
                            />
                        </TouchableOpacity>
                    </View>

                    {/* Overview */}
                    <View style={styles.section}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
                        <Text style={[styles.overview, { color: colors.textSecondary }]}>{details.overview}</Text>
                    </View>

                    {/* Seasons & Episodes (TV Only) */}
                    {isTV && details.seasons && details.seasons.length > 0 && (
                        <SeasonList
                            seriesId={details.id}
                            seriesName={details.name || ""}
                            seasons={details.seasons}
                            progress={progress}
                            onProgressUpdate={setProgress}
                            onSeasonExpand={handleSeasonExpand}
                            expandedSeason={expandedSeason}
                            loadingEpisodes={loadingEpisodes}
                        />
                    )}

                    {/* Cast */}
                    {details.credits?.cast && details.credits.cast.length > 0 && (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Cast</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {details.credits.cast.slice(0, 10).map((actor) => (
                                    <View key={actor.id} style={styles.castCard}>
                                        {actor.profile_path ? (
                                            <Image
                                                source={{ uri: imageUrl(actor.profile_path)! }}
                                                style={styles.castImage}
                                            />
                                        ) : (
                                            <View style={[styles.castImage, { backgroundColor: colors.surface }]} />
                                        )}
                                        <Text numberOfLines={1} style={[styles.castName, { color: colors.text }]}>
                                            {actor.name}
                                        </Text>
                                        <Text numberOfLines={1} style={[styles.characterName, { color: colors.textMuted }]}>
                                            {actor.character}
                                        </Text>
                                    </View>
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Recommendations */}
                    {recommendations.length > 0 && (
                        <View style={styles.section}>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>You May Also Like</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                                {recommendations.map((item) => (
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
                        </View>
                    )}
                </View>
            </ScrollView>
        </>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    center: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    errorText: {
        fontSize: 16,
    },
    backdropContainer: {
        width: width,
        height: 280,
    },
    backdrop: {
        width: "100%",
        height: "100%",
    },
    backdropOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(0,0,0,0.4)",
        backgroundImage: "linear-gradient(to bottom, transparent 50%, #111 100%)",
    },
    content: {
        marginTop: -60,
        paddingHorizontal: 16,
    },
    headerRow: {
        flexDirection: "row",
        gap: 16,
    },
    poster: {
        width: 120,
        height: 180,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: "rgba(255,255,255,0.1)",
    },
    infoContainer: {
        flex: 1,
        paddingTop: 20,
    },
    title: {
        fontSize: 22,
        fontWeight: "bold",
        marginBottom: 8,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginBottom: 8,
        flexWrap: "wrap",
    },
    metaText: {
        fontSize: 13,
        marginRight: 8,
    },
    statusRow: {
        marginBottom: 8,
    },
    statusBadge: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        alignSelf: "flex-start",
        marginBottom: 4,
    },
    statusText: {
        fontSize: 12,
        fontWeight: "600",
    },
    episodeInfo: {
        fontSize: 12,
        marginTop: 4,
    },
    progressContainer: {
        marginBottom: 8,
    },
    progressBar: {
        height: 4,
        borderRadius: 2,
        marginBottom: 4,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: 2,
    },
    progressText: {
        fontSize: 11,
    },
    genreList: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
        marginTop: 4,
    },
    genreTag: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
    },
    genreText: {
        fontSize: 11,
        fontWeight: "600",
    },
    actionRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginTop: 20,
        marginBottom: 24,
    },
    button: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 14,
        borderRadius: 25,
        gap: 8,
    },
    primaryButton: {
        backgroundColor: "#eab308",
    },
    disabledButton: {
        opacity: 0.5,
    },
    buttonText: {
        color: "#000",
        fontWeight: "600",
        fontSize: 15,
    },
    iconButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: "center",
        alignItems: "center",
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 12,
    },
    overview: {
        fontSize: 14,
        lineHeight: 22,
    },
    castCard: {
        width: 80,
        marginRight: 12,
    },
    castImage: {
        width: 80,
        height: 100,
        borderRadius: 8,
        marginBottom: 6,
    },
    castName: {
        fontSize: 12,
        fontWeight: "500",
    },
    characterName: {
        fontSize: 11,
    },
});
