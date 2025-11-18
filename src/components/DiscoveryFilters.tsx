import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { AVAILABLE_LANGUAGES } from "../constants/selectors";
import { Language, Proficiency } from "../types";

interface DiscoveryFiltersProps {
  visible: boolean;
  onClose: () => void;
  onApply: (filters: {
    known?: Language[];
    learning?: Language[];
    minLevel?: Proficiency;
    maxLevel?: Proficiency;
  }) => void;
}

export const DiscoveryFilters: React.FC<DiscoveryFiltersProps> = ({
  visible,
  onClose,
  onApply,
}) => {
  const [selectedKnown, setSelectedKnown] = useState<Language[]>([]);
  const [selectedLearning, setSelectedLearning] = useState<Language[]>([]);
  const [minLevel, setMinLevel] = useState<Proficiency | undefined>();
  const [maxLevel, setMaxLevel] = useState<Proficiency | undefined>();

  const toggleKnown = (lang: Language) => {
    setSelectedKnown((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const toggleLearning = (lang: Language) => {
    setSelectedLearning((prev) =>
      prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]
    );
  };

  const handleApply = () => {
    onApply({
      known: selectedKnown.length > 0 ? selectedKnown : undefined,
      learning: selectedLearning.length > 0 ? selectedLearning : undefined,
      minLevel,
      maxLevel,
    });
    onClose();
  };

  const handleReset = () => {
    setSelectedKnown([]);
    setSelectedLearning([]);
    setMinLevel(undefined);
    setMaxLevel(undefined);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={true}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Filters</Text>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollContent}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Language They Know</Text>
              <View style={styles.languageRow}>
                {AVAILABLE_LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.tag,
                      selectedKnown.includes(lang) && styles.tagActive,
                    ]}
                    onPress={() => toggleKnown(lang)}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        selectedKnown.includes(lang) && styles.tagTextActive,
                      ]}
                    >
                      {lang}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Language They're Learning</Text>
              <View style={styles.languageRow}>
                {AVAILABLE_LANGUAGES.map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    style={[
                      styles.tag,
                      selectedLearning.includes(lang) && styles.tagActive,
                    ]}
                    onPress={() => toggleLearning(lang)}
                  >
                    <Text
                      style={[
                        styles.tagText,
                        selectedLearning.includes(lang) && styles.tagTextActive,
                      ]}
                    >
                      {lang}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Proficiency Level</Text>
              <View style={styles.levelRow}>
                <View style={styles.levelSection}>
                  <Text style={styles.levelLabel}>Min</Text>
                  <View style={styles.levelTags}>
                    {Object.values(Proficiency).map((level) => (
                      <TouchableOpacity
                        key={level}
                        style={[
                          styles.tag,
                          minLevel === level && styles.tagActive,
                        ]}
                        onPress={() => setMinLevel(level)}
                      >
                        <Text
                          style={[
                            styles.tagText,
                            minLevel === level && styles.tagTextActive,
                          ]}
                        >
                          {level}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
                <View style={styles.levelSection}>
                  <Text style={styles.levelLabel}>Max</Text>
                  <View style={styles.levelTags}>
                    {Object.values(Proficiency).map((level) => (
                      <TouchableOpacity
                        key={level}
                        style={[
                          styles.tag,
                          maxLevel === level && styles.tagActive,
                        ]}
                        onPress={() => setMaxLevel(level)}
                      >
                        <Text
                          style={[
                            styles.tagText,
                            maxLevel === level && styles.tagTextActive,
                          ]}
                        >
                          {level}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={handleApply}>
              <Text style={styles.applyText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#111827",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "80%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#374151",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#f9fafb",
  },
  closeBtn: {
    fontSize: 28,
    color: "#9ca3af",
    fontWeight: "300",
  },
  scrollContent: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 12,
  },
  languageRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  tag: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: "#374151",
    borderWidth: 1,
    borderColor: "#4b5563",
  },
  tagActive: {
    backgroundColor: "#6366f1",
    borderColor: "#6366f1",
  },
  tagText: {
    fontSize: 12,
    color: "#9ca3af",
    fontWeight: "600",
  },
  tagTextActive: {
    color: "#fff",
  },
  levelRow: {
    gap: 16,
  },
  levelSection: {
    marginBottom: 8,
  },
  levelLabel: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "600",
    marginBottom: 8,
  },
  levelTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  footer: {
    flexDirection: "row",
    gap: 12,
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#374151",
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "#374151",
    alignItems: "center",
  },
  resetText: {
    color: "#f9fafb",
    fontSize: 16,
    fontWeight: "600",
  },
  applyBtn: {
    flex: 2,
    paddingVertical: 14,
    borderRadius: 16,
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  applyText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

