import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Card } from "./Card";
import { Language } from "../types";

interface LanguageSelectorProps {
  title: string;
  languages: Language[];
  selectedLanguages: Language[];
  onToggle: (lang: Language) => void;
  error?: string;
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  title,
  languages,
  selectedLanguages,
  onToggle,
  error,
}) => {
  return (
    <Card>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.row}>
        {languages.map((lang) => (
          <TouchableOpacity
            key={lang}
            style={[
              styles.tag,
              selectedLanguages.includes(lang) && styles.tagActive,
            ]}
            onPress={() => onToggle(lang)}
          >
            <Text
              style={[
                styles.tagText,
                selectedLanguages.includes(lang) && styles.tagTextActive,
              ]}
            >
              {lang}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 12,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
    backgroundColor: "#374151",
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  tagActive: {
    backgroundColor: "#6366f1",
    borderColor: "#6366f1",
  },
  tagText: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "600",
  },
  tagTextActive: {
    color: "#fff",
  },
  error: {
    fontSize: 13,
    color: "#f87171",
    marginTop: 8,
  },
});

