import { useTheme } from "@/context/ThemeContext";
import { clearSeasonProgress, markSeasonWatched, SeriesProgress, toggleEpisodeWatched } from "@/utils/progressTracker";
import { Check, CheckCircle2, ChevronDown, ChevronUp, Circle } from "lucide-react";
import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from "react-native";

type Episode = {
    id: number;
    episode_number: number;
    name: string;
    air_date: string | null;
    still_path: string | null;
};

type Season = {
    id: number;
    season_number: number;
    name: string;
    episode_count: number;
    air_date: string | null;
    episodes?: Episode[];
};

type SeasonListProps = {
    seriesId: number;
    seriesName: string;
    seasons: Season[];
    progress: SeriesProgress | null;
    onProgressUpdate: (progress: SeriesProgress) => void;
    onSeasonExpand: (seasonNumber: number) => void;
    expandedSeason: number | null;
    loadingEpisodes: boolean;
};

export function SeasonList({
    seriesId,
    seriesName,
    seasons,
    progress,
    onProgressUpdate,
    onSeasonExpand,
    expandedSeason,
    loadingEpisodes,
}: SeasonListProps) {
    const { colors } = useTheme();

    const getSeasonProgress = (seasonNumber: number) => {
        if (!progress?.seasons[String(seasonNumber)]) return { watched: 0, total: 0 };
        const season = progress.seasons[String(seasonNumber)];
        return { watched: season.watched.length, total: season.total };
    };

    const isEpisodeWatched = (seasonNumber: number, episodeNumber: number) => {
        return progress?.seasons[String(seasonNumber)]?.watched.includes(episodeNumber) ?? false;
    };

    const handleEpisodeToggle = async (seasonNumber: number, episodeNumber: number, totalEpisodes: number) => {
        const newProgress = await toggleEpisodeWatched(seriesId, seriesName, seasonNumber, episodeNumber, totalEpisodes);
        onProgressUpdate(newProgress);
    };

    const handleMarkAllWatched = async (seasonNumber: number, totalEpisodes: number) => {
        const newProgress = await markSeasonWatched(seriesId, seriesName, seasonNumber, totalEpisodes);
        onProgressUpdate(newProgress);
    };

    const handleClearSeason = async (seasonNumber: number, totalEpisodes: number) => {
        const newProgress = await clearSeasonProgress(seriesId, seriesName, seasonNumber, totalEpisodes);
        onProgressUpdate(newProgress);
    };

    // Filter out season 0 (specials) for cleaner UI
    const regularSeasons = seasons.filter(s => s.season_number > 0);

    return (
        <View style={styles.container}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Seasons & Episodes</Text>

            {regularSeasons.map((season) => {
                const isExpanded = expandedSeason === season.season_number;
                const { watched, total } = getSeasonProgress(season.season_number);
                const progressPercent = total > 0 ? (watched / total) * 100 : 0;
                const isComplete = watched > 0 && watched === total;

                return (
                    <View key={season.id} style={[styles.seasonCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        {/* Season Header */}
                        <TouchableOpacity
                            style={styles.seasonHeader}
                            onPress={() => onSeasonExpand(isExpanded ? 0 : season.season_number)}
                        >
                            <View style={styles.seasonInfo}>
                                <View style={styles.seasonTitleRow}>
                                    {isComplete ? (
                                        <CheckCircle2 size={20} color="#22c55e" />
                                    ) : watched > 0 ? (
                                        <Circle size={20} color={colors.accent} />
                                    ) : (
                                        <Circle size={20} color={colors.textMuted} />
                                    )}
                                    <Text style={[styles.seasonTitle, { color: colors.text }]}>
                                        {season.name || `Season ${season.season_number}`}
                                    </Text>
                                </View>
                                <Text style={[styles.episodeCount, { color: colors.textSecondary }]}>
                                    {watched}/{season.episode_count} episodes
                                </Text>
                            </View>

                            {/* Progress Bar */}
                            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                                <View
                                    style={[
                                        styles.progressFill,
                                        { width: `${progressPercent}%`, backgroundColor: isComplete ? "#22c55e" : colors.accent },
                                    ]}
                                />
                            </View>

                            {isExpanded ? (
                                <ChevronUp size={20} color={colors.textMuted} />
                            ) : (
                                <ChevronDown size={20} color={colors.textMuted} />
                            )}
                        </TouchableOpacity>

                        {/* Episodes List */}
                        {isExpanded && (
                            <View style={styles.episodesContainer}>
                                {/* Quick Actions */}
                                <View style={[styles.quickActions, { borderTopColor: colors.border }]}>
                                    <TouchableOpacity
                                        style={[styles.quickAction, { backgroundColor: colors.accent + "15" }]}
                                        onPress={() => handleMarkAllWatched(season.season_number, season.episode_count)}
                                    >
                                        <Check size={14} color={colors.accent} />
                                        <Text style={[styles.quickActionText, { color: colors.accent }]}>Mark All Watched</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.quickAction, { backgroundColor: colors.border }]}
                                        onPress={() => handleClearSeason(season.season_number, season.episode_count)}
                                    >
                                        <Text style={[styles.quickActionText, { color: colors.textSecondary }]}>Clear</Text>
                                    </TouchableOpacity>
                                </View>

                                {loadingEpisodes ? (
                                    <Text style={[styles.loadingText, { color: colors.textMuted }]}>Loading episodes...</Text>
                                ) : season.episodes && season.episodes.length > 0 ? (
                                    season.episodes.map((episode) => {
                                        const isWatched = isEpisodeWatched(season.season_number, episode.episode_number);
                                        return (
                                            <TouchableOpacity
                                                key={episode.id}
                                                style={[styles.episodeItem, { borderBottomColor: colors.border }]}
                                                onPress={() => handleEpisodeToggle(season.season_number, episode.episode_number, season.episode_count)}
                                            >
                                                <View style={[styles.checkbox, { borderColor: isWatched ? colors.accent : colors.textMuted }]}>
                                                    {isWatched && <Check size={14} color={colors.accent} />}
                                                </View>
                                                <View style={styles.episodeInfo}>
                                                    <Text
                                                        style={[
                                                            styles.episodeName,
                                                            { color: isWatched ? colors.textMuted : colors.text },
                                                            isWatched && styles.watchedText,
                                                        ]}
                                                        numberOfLines={1}
                                                    >
                                                        E{episode.episode_number}. {episode.name}
                                                    </Text>
                                                    {episode.air_date && (
                                                        <Text style={[styles.airDate, { color: colors.textMuted }]}>
                                                            {new Date(episode.air_date).toLocaleDateString()}
                                                        </Text>
                                                    )}
                                                </View>
                                            </TouchableOpacity>
                                        );
                                    })
                                ) : (
                                    // Fallback: Show episode numbers without names
                                    Array.from({ length: season.episode_count }, (_, i) => i + 1).map((epNum) => {
                                        const isWatched = isEpisodeWatched(season.season_number, epNum);
                                        return (
                                            <TouchableOpacity
                                                key={epNum}
                                                style={[styles.episodeItem, { borderBottomColor: colors.border }]}
                                                onPress={() => handleEpisodeToggle(season.season_number, epNum, season.episode_count)}
                                            >
                                                <View style={[styles.checkbox, { borderColor: isWatched ? colors.accent : colors.textMuted }]}>
                                                    {isWatched && <Check size={14} color={colors.accent} />}
                                                </View>
                                                <Text
                                                    style={[
                                                        styles.episodeName,
                                                        { color: isWatched ? colors.textMuted : colors.text },
                                                        isWatched && styles.watchedText,
                                                    ]}
                                                >
                                                    Episode {epNum}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })
                                )}
                            </View>
                        )}
                    </View>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: "bold",
        marginBottom: 16,
    },
    seasonCard: {
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        overflow: "hidden",
    },
    seasonHeader: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        gap: 12,
    },
    seasonInfo: {
        flex: 1,
    },
    seasonTitleRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginBottom: 4,
    },
    seasonTitle: {
        fontSize: 16,
        fontWeight: "600",
    },
    episodeCount: {
        fontSize: 13,
        marginLeft: 28,
    },
    progressBar: {
        width: 60,
        height: 4,
        borderRadius: 2,
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: 2,
    },
    episodesContainer: {
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    quickActions: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 12,
        paddingTop: 12,
        borderTopWidth: 1,
    },
    quickAction: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        gap: 4,
    },
    quickActionText: {
        fontSize: 12,
        fontWeight: "500",
    },
    loadingText: {
        textAlign: "center",
        paddingVertical: 20,
        fontSize: 14,
    },
    episodeItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 12,
        borderBottomWidth: 1,
        gap: 12,
    },
    checkbox: {
        width: 22,
        height: 22,
        borderRadius: 4,
        borderWidth: 2,
        justifyContent: "center",
        alignItems: "center",
    },
    episodeInfo: {
        flex: 1,
    },
    episodeName: {
        fontSize: 14,
        fontWeight: "500",
    },
    watchedText: {
        textDecorationLine: "line-through",
    },
    airDate: {
        fontSize: 12,
        marginTop: 2,
    },
});
