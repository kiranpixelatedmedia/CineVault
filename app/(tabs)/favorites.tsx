import { MediaCard } from "@/components/MediaCard";
import { useTheme } from "@/context/ThemeContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { useRouter } from "expo-router";
import { Heart } from "lucide-react";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export default function FavoritesScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { favorites } = useWatchlist();

    if (favorites.length === 0) {
        return (
            <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
                <Heart size={64} color={colors.textMuted} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                    No Favorites Yet
                </Text>
                <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                    Heart your favorite movies and series
                </Text>
                <TouchableOpacity
                    style={[styles.exploreButton, { backgroundColor: colors.accent }]}
                    onPress={() => router.push("/(tabs)/series")}
                >
                    <Text style={styles.exploreButtonText}>Explore Series</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.content}
        >
            <View style={styles.header}>
                <Heart size={28} color="#ef4444" />
                <Text style={[styles.headerTitle, { color: colors.text }]}>Favorites</Text>
                <Text style={[styles.count, { color: colors.textSecondary }]}>
                    {favorites.length} items
                </Text>
            </View>

            <View style={styles.grid}>
                {favorites.map((item) => (
                    <MediaCard
                        key={item.id}
                        id={item.id}
                        title={item.title}
                        name={item.name}
                        poster_path={item.poster_path}
                        media_type={item.media_type}
                    />
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        paddingBottom: 100,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: 8,
        gap: 10,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: "bold",
        flex: 1,
    },
    count: {
        fontSize: 14,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        paddingHorizontal: 16,
        gap: 12,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 24,
        gap: 12,
    },
    emptyTitle: {
        fontSize: 22,
        fontWeight: "600",
        marginTop: 16,
    },
    emptySubtitle: {
        fontSize: 14,
        textAlign: "center",
    },
    exploreButton: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    exploreButtonText: {
        color: "#000",
        fontWeight: "600",
        fontSize: 15,
    },
});
