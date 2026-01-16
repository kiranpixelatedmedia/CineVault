import { imageUrl } from "@/constants/tmdb";
import { useTheme } from "@/context/ThemeContext";
import { useRouter } from "expo-router";
import { Star } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Image,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View
} from "react-native";

type MediaCardProps = {
    id: number;
    title?: string;
    name?: string;
    poster_path: string | null;
    vote_average?: number;
    media_type: "movie" | "tv";
    trailerKey?: string;
};

export function MediaCard({
    id,
    title,
    name,
    poster_path,
    vote_average,
    media_type,
    trailerKey,
}: MediaCardProps) {
    const router = useRouter();
    const { colors } = useTheme();
    const [isHovered, setIsHovered] = useState(false);
    const [showTrailer, setShowTrailer] = useState(false);
    const scaleAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        Animated.spring(scaleAnim, {
            toValue: isHovered ? 1.05 : 1,
            friction: 8,
            tension: 100,
            useNativeDriver: true,
        }).start();

        // Show trailer after hovering for 1 second
        if (isHovered && trailerKey) {
            const timer = setTimeout(() => setShowTrailer(true), 1000);
            return () => clearTimeout(timer);
        } else {
            setShowTrailer(false);
        }
    }, [isHovered, trailerKey]);

    const handlePress = () => {
        router.push({
            pathname: "/details/[id]",
            params: { id, type: media_type },
        });
    };

    const displayTitle = title || name || "Untitled";
    const rating = vote_average?.toFixed(1) || "N/A";

    return (
        <Animated.View
            style={[
                styles.container,
                {
                    transform: [{ scale: scaleAnim }],
                },
            ]}
        >
            <Pressable
                onPress={handlePress}
                onHoverIn={() => Platform.OS === "web" && setIsHovered(true)}
                onHoverOut={() => Platform.OS === "web" && setIsHovered(false)}
                style={[styles.card, { backgroundColor: colors.cardBg }]}
            >
                {/* Poster or Trailer */}
                {showTrailer && trailerKey ? (
                    <View style={styles.trailerContainer}>
                        <iframe
                            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&loop=1`}
                            style={styles.trailer}
                            allow="autoplay; encrypted-media"
                        />
                    </View>
                ) : poster_path ? (
                    <Image
                        source={{ uri: imageUrl(poster_path, "w500")! }}
                        style={styles.poster}
                    />
                ) : (
                    <View style={[styles.poster, styles.placeholder]}>
                        <Text style={{ color: colors.textMuted }}>No Image</Text>
                    </View>
                )}

                {/* Rating Badge */}
                <View style={[styles.ratingBadge, { backgroundColor: "rgba(0,0,0,0.7)" }]}>
                    <Star size={12} color="#eab308" fill="#eab308" />
                    <Text style={styles.ratingText}>{rating}</Text>
                </View>

                {/* Title */}
                <View style={[styles.titleContainer, { backgroundColor: colors.cardBg }]}>
                    <Text numberOfLines={2} style={[styles.title, { color: colors.text }]}>
                        {displayTitle}
                    </Text>
                </View>

                {/* Hover Overlay */}
                {isHovered && (
                    <View style={[styles.hoverOverlay, { backgroundColor: "rgba(234, 179, 8, 0.1)" }]} />
                )}
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginRight: 12,
    },
    card: {
        width: 160,
        borderRadius: 12,
        overflow: "hidden",
        elevation: 4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    poster: {
        width: 160,
        height: 240,
        resizeMode: "cover",
    },
    placeholder: {
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#1a1a2e",
    },
    trailerContainer: {
        width: 160,
        height: 240,
        overflow: "hidden",
    },
    trailer: {
        width: "100%",
        height: "100%",
        border: "none",
    } as any,
    ratingBadge: {
        position: "absolute",
        top: 8,
        right: 8,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        gap: 4,
    },
    ratingText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "600",
    },
    titleContainer: {
        padding: 10,
    },
    title: {
        fontSize: 13,
        fontWeight: "500",
        textAlign: "center",
    },
    hoverOverlay: {
        ...StyleSheet.absoluteFillObject,
        borderRadius: 12,
    },
});
