import { useTheme } from "@/context/ThemeContext";
import { Calendar, Check, ChevronDown, Globe, X } from "lucide-react";
import React, { useState } from "react";
import {
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const YEARS = [
    { id: null, label: "All Years" },
    { id: 2026, label: "2026" },
    { id: 2025, label: "2025" },
    { id: 2024, label: "2024" },
    { id: 2023, label: "2023" },
    { id: 2022, label: "2022" },
    { id: 2021, label: "2021" },
    { id: 2020, label: "2020" },
];

const LANGUAGES = [
    { id: null, label: "All Languages", code: null },
    { id: "en", label: "English", code: "en" },
    { id: "hi", label: "Hindi", code: "hi" },
    { id: "ml", label: "Malayalam", code: "ml" },
    { id: "ta", label: "Tamil", code: "ta" },
    { id: "te", label: "Telugu", code: "te" },
    { id: "kn", label: "Kannada", code: "kn" },
    { id: "ja", label: "Japanese", code: "ja" },
    { id: "ko", label: "Korean", code: "ko" },
    { id: "es", label: "Spanish", code: "es" },
    { id: "fr", label: "French", code: "fr" },
    { id: "de", label: "German", code: "de" },
    { id: "zh", label: "Chinese", code: "zh" },
];

type FilterBarProps = {
    selectedYear: number | null;
    selectedLanguage: string | null;
    onYearChange: (year: number | null) => void;
    onLanguageChange: (language: string | null) => void;
};

export function FilterBar({
    selectedYear,
    selectedLanguage,
    onYearChange,
    onLanguageChange,
}: FilterBarProps) {
    const { colors } = useTheme();
    const [yearModalOpen, setYearModalOpen] = useState(false);
    const [langModalOpen, setLangModalOpen] = useState(false);

    const currentYear = YEARS.find((y) => y.id === selectedYear) || YEARS[0];
    const currentLang = LANGUAGES.find((l) => l.id === selectedLanguage) || LANGUAGES[0];

    return (
        <View style={[styles.container, { borderBottomColor: colors.border }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                {/* Year Filter */}
                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        {
                            backgroundColor: selectedYear ? colors.accent + "20" : colors.surface,
                            borderColor: selectedYear ? colors.accent : colors.border,
                        },
                    ]}
                    onPress={() => setYearModalOpen(true)}
                >
                    <Calendar size={16} color={selectedYear ? colors.accent : colors.textSecondary} />
                    <Text
                        style={[
                            styles.filterText,
                            { color: selectedYear ? colors.accent : colors.text },
                        ]}
                    >
                        {currentYear.label}
                    </Text>
                    <ChevronDown size={14} color={selectedYear ? colors.accent : colors.textMuted} />
                </TouchableOpacity>

                {/* Language Filter */}
                <TouchableOpacity
                    style={[
                        styles.filterButton,
                        {
                            backgroundColor: selectedLanguage ? colors.accent + "20" : colors.surface,
                            borderColor: selectedLanguage ? colors.accent : colors.border,
                        },
                    ]}
                    onPress={() => setLangModalOpen(true)}
                >
                    <Globe size={16} color={selectedLanguage ? colors.accent : colors.textSecondary} />
                    <Text
                        style={[
                            styles.filterText,
                            { color: selectedLanguage ? colors.accent : colors.text },
                        ]}
                    >
                        {currentLang.label}
                    </Text>
                    <ChevronDown size={14} color={selectedLanguage ? colors.accent : colors.textMuted} />
                </TouchableOpacity>

                {/* Clear Filters */}
                {(selectedYear || selectedLanguage) && (
                    <TouchableOpacity
                        style={[styles.clearButton, { backgroundColor: colors.surface }]}
                        onPress={() => {
                            onYearChange(null);
                            onLanguageChange(null);
                        }}
                    >
                        <X size={14} color={colors.textMuted} />
                        <Text style={[styles.clearText, { color: colors.textMuted }]}>Clear</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>

            {/* Year Modal */}
            <Modal visible={yearModalOpen} transparent animationType="fade">
                <Pressable style={styles.modalBackdrop} onPress={() => setYearModalOpen(false)}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Year</Text>
                            <TouchableOpacity onPress={() => setYearModalOpen(false)}>
                                <X size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalList}>
                            {YEARS.map((year) => (
                                <TouchableOpacity
                                    key={year.label}
                                    style={[
                                        styles.modalItem,
                                        selectedYear === year.id && { backgroundColor: colors.accent + "15" },
                                    ]}
                                    onPress={() => {
                                        onYearChange(year.id);
                                        setYearModalOpen(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.modalItemText,
                                            { color: selectedYear === year.id ? colors.accent : colors.text },
                                        ]}
                                    >
                                        {year.label}
                                    </Text>
                                    {selectedYear === year.id && <Check size={18} color={colors.accent} />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>

            {/* Language Modal */}
            <Modal visible={langModalOpen} transparent animationType="fade">
                <Pressable style={styles.modalBackdrop} onPress={() => setLangModalOpen(false)}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: colors.text }]}>Select Language</Text>
                            <TouchableOpacity onPress={() => setLangModalOpen(false)}>
                                <X size={20} color={colors.textMuted} />
                            </TouchableOpacity>
                        </View>
                        <ScrollView style={styles.modalList}>
                            {LANGUAGES.map((lang) => (
                                <TouchableOpacity
                                    key={lang.label}
                                    style={[
                                        styles.modalItem,
                                        selectedLanguage === lang.id && { backgroundColor: colors.accent + "15" },
                                    ]}
                                    onPress={() => {
                                        onLanguageChange(lang.id);
                                        setLangModalOpen(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.modalItemText,
                                            { color: selectedLanguage === lang.id ? colors.accent : colors.text },
                                        ]}
                                    >
                                        {lang.label}
                                    </Text>
                                    {selectedLanguage === lang.id && <Check size={18} color={colors.accent} />}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderBottomWidth: 1,
        paddingVertical: 12,
    },
    scrollContent: {
        paddingHorizontal: 16,
        gap: 10,
    },
    filterButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        gap: 6,
    },
    filterText: {
        fontSize: 13,
        fontWeight: "500",
    },
    clearButton: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 4,
    },
    clearText: {
        fontSize: 12,
        fontWeight: "500",
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.6)",
        justifyContent: "center",
        alignItems: "center",
    },
    modalContent: {
        width: 300,
        maxHeight: 400,
        borderRadius: 16,
        overflow: "hidden",
    },
    modalHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: "rgba(255,255,255,0.1)",
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: "600",
    },
    modalList: {
        maxHeight: 320,
    },
    modalItem: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: 16,
        paddingVertical: 14,
    },
    modalItemText: {
        fontSize: 15,
        fontWeight: "500",
    },
});
