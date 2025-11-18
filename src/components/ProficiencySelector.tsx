import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Proficiency } from "../types";

interface ProficiencySelectorProps {
  selected: Proficiency;
  onSelect: (prof: Proficiency) => void;
}

export const ProficiencySelector: React.FC<ProficiencySelectorProps> = ({
  selected,
  onSelect,
}) => {
  const proficiencyValues = Object.values(Proficiency);

  if (!proficiencyValues || proficiencyValues.length === 0) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No proficiency levels available</Text>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      {proficiencyValues.map((prof) => (
        <TouchableOpacity
          key={prof}
          style={[styles.tag, selected === prof && styles.tagActive]}
          onPress={() => onSelect(prof)}
        >
          <Text
            style={[styles.tagText, selected === prof && styles.tagTextActive]}
          >
            {prof}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap" },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "#374151",
    borderWidth: 1,
    borderColor: "#4b5563",
    marginRight: 8,
    marginBottom: 8,
  },
  tagActive: {
    backgroundColor: "#22c55e",
    borderColor: "#22c55e",
  },
  tagText: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "600",
  },
  tagTextActive: {
    color: "#fff",
  },
  errorContainer: {
    padding: 12,
    backgroundColor: "#1f2937",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ef4444",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    fontWeight: "600",
  },
});
