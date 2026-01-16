import { useTheme } from "@/context/ThemeContext";
import { ChevronDown, Clapperboard, Film, Moon, Sun, Tv } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import {
    Animated,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export type Category = "home" | "movies" | "series" | "anime";

type HeaderProps = {
    category: Category;
    onCategoryChange: (category: Category) => void;
};

const CATEGORIES = [
    { id: "home" as Category, label: "Discover", icon: null },
    { id: "movies" as Category, label: "Movies", icon: Film },
    { id: "series" as Category, label: "Series", icon: Tv },
    { id: "anime" as Category, label: "Anime", icon: Clapperboard },
];

export function Header({ category, onCategoryChange }: HeaderProps) {
    const { colors, toggleTheme, isDark } = useTheme();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(dropdownAnim, {
            toValue: dropdownOpen ? 1 : 0,
            duration: 200,
            useNativeDriver: true,
        }).start();
    }, [dropdownOpen]);

    const currentCategory = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];

    return (
        <View style={[styles.container, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
            {/* Logo */}
            <Text style={[styles.logo, { color: colors.accent }]}>🎬 CineVault</Text>

            {/* Spacer */}
            <View style={{ flex: 1 }} />

            {/* Category Dropdown - Now on right side */}
            <TouchableOpacity
                style={[styles.categoryButton, { backgroundColor: colors.surface }]}
                onPress={() => setDropdownOpen(!dropdownOpen)}
            >
                {currentCategory.icon && (
                    <currentCategory.icon size={16} color={colors.accent} />
                )}
                <Text style={[styles.categoryText, { color: colors.text }]}>
                    {currentCategory.label}
                </Text>
                <Animated.View
                    style={{
                        transform: [{
                            rotate: dropdownAnim.interpolate({
                                inputRange: [0, 1],
                                outputRange: ["0deg", "180deg"],
                            }),
                        }],
                    }}
                >
                    <ChevronDown size={18} color={colors.text} />
                </Animated.View>
            </TouchableOpacity>

            {/* Dropdown Menu */}
            {dropdownOpen && (
                <Animated.View
                    style={[
                        styles.dropdown,
                        {
                            backgroundColor: colors.surface,
                            borderColor: colors.border,
                            opacity: dropdownAnim,
                            transform: [
                                {
                                    translateY: dropdownAnim.interpolate({
                                        inputRange: [0, 1],
                                        outputRange: [-10, 0],
                                    }),
                                },
                            ],
                        },
                    ]}
                >
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat.id}
                            style={[
                                styles.dropdownItem,
                                category === cat.id && { backgroundColor: colors.accent + "20" },
                            ]}
                            onPress={() => {
                                onCategoryChange(cat.id);
                                setDropdownOpen(false);
                            }}
                        >
                            {cat.icon && <cat.icon size={18} color={category === cat.id ? colors.accent : colors.text} />}
                            <Text
                                style={[
                                    styles.dropdownItemText,
                                    { color: category === cat.id ? colors.accent : colors.text },
                                ]}
                            >
                                {cat.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </Animated.View>
            )}

            {/* Theme Toggle */}
            <TouchableOpacity
                style={[styles.iconButton, { backgroundColor: colors.surface, marginLeft: 10 }]}
                onPress={toggleTheme}
            >
                {isDark ? <Sun size={20} color={colors.accent} /> : <Moon size={20} color={colors.accent} />}
            </TouchableOpacity>

            {/* Backdrop for dropdown */}
            {dropdownOpen && (
                <Pressable style={styles.backdrop} onPress={() => setDropdownOpen(false)} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderBottomWidth: 1,
        zIndex: 100,
    },
    logo: {
        fontSize: 20,
        fontWeight: "bold",
    },
    categoryButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    categoryText: {
        fontSize: 14,
        fontWeight: "600",
    },
    dropdown: {
        position: "absolute",
        top: 56,
        right: 70,
        borderRadius: 12,
        borderWidth: 1,
        paddingVertical: 8,
        minWidth: 160,
        zIndex: 1000,
        ...Platform.select({
            web: {
                boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
            },
            default: {
                elevation: 8,
            },
        }),
    },
    dropdownItem: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 12,
        gap: 10,
    },
    dropdownItemText: {
        fontSize: 14,
        fontWeight: "500",
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: "center",
        alignItems: "center",
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        top: 60,
        zIndex: 99,
    },
});
