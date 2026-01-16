import { useTheme } from "@/context/ThemeContext";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

type SkeletonCardProps = {
    width?: number;
    height?: number;
};

export function SkeletonCard({ width = 160, height = 240 }: SkeletonCardProps) {
    const { colors } = useTheme();
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const shimmer = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmerAnim, {
                    toValue: 1,
                    duration: 1000,
                    useNativeDriver: true,
                }),
                Animated.timing(shimmerAnim, {
                    toValue: 0,
                    duration: 1000,
                    useNativeDriver: true,
                }),
            ])
        );
        shimmer.start();
        return () => shimmer.stop();
    }, [shimmerAnim]);

    const opacity = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [0.3, 0.7],
    });

    return (
        <View style={[styles.container, { width, height, backgroundColor: colors.skeleton }]}>
            <Animated.View
                style={[
                    styles.shimmer,
                    {
                        backgroundColor: colors.skeletonShimmer,
                        opacity,
                    },
                ]}
            />
        </View>
    );
}

type SkeletonRowProps = {
    count?: number;
    cardWidth?: number;
    cardHeight?: number;
};

export function SkeletonRow({ count = 6, cardWidth = 160, cardHeight = 240 }: SkeletonRowProps) {
    return (
        <View style={styles.row}>
            {Array.from({ length: count }).map((_, i) => (
                <SkeletonCard key={i} width={cardWidth} height={cardHeight} />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 12,
        overflow: "hidden",
        marginRight: 12,
    },
    shimmer: {
        ...StyleSheet.absoluteFillObject,
    },
    row: {
        flexDirection: "row",
        paddingHorizontal: 16,
    },
});
