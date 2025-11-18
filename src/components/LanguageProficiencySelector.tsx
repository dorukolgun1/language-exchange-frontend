import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Card } from "./Card";
import { ProficiencySelector } from "./ProficiencySelector";
import { Language, Proficiency } from "../types";

interface LanguageProficiencySelectorProps {
  languages: Language[];
  proficiencies: Partial<Record<Language, Proficiency>>;
  onProficiencyChange: (lang: Language, prof: Proficiency) => void;
}

export const LanguageProficiencySelector: React.FC<
  LanguageProficiencySelectorProps
> = ({ languages, proficiencies, onProficiencyChange }) => {
  if (languages.length === 0) {
    return null;
  }

  return (
    <Card>
      <Text style={styles.title}>Proficiency Level for Each Language</Text>
      {languages.map((lang) => {
        const currentProf = proficiencies[lang] || Proficiency.BEGINNER;
        return (
          <View key={lang} style={styles.row}>
            <Text style={styles.label}>{lang}</Text>
            <View style={styles.selectorContainer}>
              <ProficiencySelector
                selected={currentProf}
                onSelect={(prof) => onProficiencyChange(lang, prof)}
              />
            </View>
          </View>
        );
      })}
    </Card>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 16,
  },
  row: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#d1d5db",
    marginBottom: 8,
  },
  selectorContainer: {
    width: "100%",
  },
});
