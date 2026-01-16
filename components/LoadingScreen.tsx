import { useTheme } from "@/context/ThemeContext";
import { Film } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View } from "react-native";

export function LoadingScreen() {
    const { colors } = useTheme();
    const pulseAnim = useRef(new Animated.Value(0.5)).current;
    const rotateAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Pulse animation
        Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 0.5,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        ).start();

        // Rotate animation
        Animated.loop(
            Animated.timing(rotateAnim, {
                toValue: 1,
                duration: 2000,
                useNativeDriver: true,
            })
        ).start();
    }, []);

    const spin = rotateAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ["0deg", "360deg"],
    });

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <Animated.View
                style={[
                    styles.iconContainer,
                    {
                        opacity: pulseAnim,
                        transform: [{ rotate: spin }],
                    },
                ]}
            >
                <Film size={64} color={colors.accent} />
            </Animated.View>
            <Animated.Text style={[styles.text, { color: colors.text, opacity: pulseAnim }]}>
                Loading...
            </Animated.Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
    },
    iconContainer: {
        marginBottom: 16,
    },
    text: {
        fontSize: 18,
        fontWeight: "500",
    },
});
