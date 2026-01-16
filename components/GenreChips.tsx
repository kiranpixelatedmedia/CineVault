import { useTheme } from "@/context/ThemeContext";
import React from "react";
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Genre = {
    id: number;
    name: string;
};

type GenreChipsProps = {
    genres: Genre[];
    selectedGenre: number | null;
    onSelectGenre: (id: number | null) => void;
};

export function GenreChips({ genres, selectedGenre, onSelectGenre }: GenreChipsProps) {
    const { colors } = useTheme();

    return (
        <View style={styles.wrapper}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.content}
            >
                <TouchableOpacity
                    style={[
                        styles.chip,
                        {
                            backgroundColor: selectedGenre === null ? colors.accent : colors.surface,
                            borderColor: selectedGenre === null ? colors.accent : colors.border,
                        },
                    ]}
                    onPress={() => onSelectGenre(null)}
                >
                    <Text
                        style={[
                            styles.chipText,
                            { color: selectedGenre === null ? "#000" : colors.text },
                        ]}
                    >
                        All
                    </Text>
                </TouchableOpacity>
                {genres.map((genre) => (
                    <TouchableOpacity
                        key={genre.id}
                        style={[
                            styles.chip,
                            {
                                backgroundColor: selectedGenre === genre.id ? colors.accent : colors.surface,
                                borderColor: selectedGenre === genre.id ? colors.accent : colors.border,
                            },
                        ]}
                        onPress={() => onSelectGenre(genre.id)}
                    >
                        <Text
                            style={[
                                styles.chipText,
                                { color: selectedGenre === genre.id ? "#000" : colors.text },
                            ]}
                        >
                            {genre.name}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        height: 50,
        marginVertical: 8,
    },
    content: {
        paddingHorizontal: 16,
        alignItems: "center",
        height: 50,
    },
    chip: {
        height: 36,
        paddingHorizontal: 18,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 18,
        marginRight: 10,
        borderWidth: 1,
    },
    chipText: {
        fontSize: 14,
        fontWeight: "600",
    },
});
