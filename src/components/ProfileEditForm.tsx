import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { Card } from "./Card";
import { Input } from "./Input";
import { PhotoUploader } from "./PhotoUploader";
import { LanguageSelector } from "./LanguageSelector";
import { NationalityPicker } from "./NationalityPicker";
import { ProficiencySelector } from "./ProficiencySelector";
import { LanguageProficiencySelector } from "./LanguageProficiencySelector";
import { Language, Proficiency, Nationality } from "../types";
import { AVAILABLE_LANGUAGES } from "../constants/selectors";

interface ProfileEditFormProps {
  name: string;
  age: string;
  nationality?: Nationality;
  photo: string | null;
  bio: string;
  known: Language[];
  learning: Language[];
  level: Proficiency;
  knownProficiencies: Partial<Record<Language, Proficiency>>;
  errors: Record<string, string>;
  loading: boolean;
  isProfileIncomplete: boolean;
  onNameChange: (text: string) => void;
  onAgeChange: (text: string) => void;
  onNationalityChange: (nat: Nationality) => void;
  onPhotoChange: (uri: string) => void;
  onBioChange: (text: string) => void;
  onKnownToggle: (lang: Language) => void;
  onLearningToggle: (lang: Language) => void;
  onLevelChange: (level: Proficiency) => void;
  onProficiencyChange: (lang: Language, prof: Proficiency) => void;
  onSave: () => void;
  onCancel: () => void;
}

export const ProfileEditForm: React.FC<ProfileEditFormProps> = ({
  name,
  age,
  nationality,
  photo,
  bio,
  known,
  learning,
  level,
  knownProficiencies,
  errors,
  loading,
  isProfileIncomplete,
  onNameChange,
  onAgeChange,
  onNationalityChange,
  onPhotoChange,
  onBioChange,
  onKnownToggle,
  onLearningToggle,
  onLevelChange,
  onProficiencyChange,
  onSave,
  onCancel,
}) => {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>
            {isProfileIncomplete ? "Complete Your Profile" : "Edit Profile"}
          </Text>
          {isProfileIncomplete && (
            <Text style={styles.subtitle}>
              Add your information to start matching with language partners
            </Text>
          )}
        </View>

        <PhotoUploader
          photo={photo}
          onPhotoChange={onPhotoChange}
          error={errors.photo}
        />

        <Card>
          <View style={styles.inputGroup}>
            <Input
              value={name}
              onChangeText={onNameChange}
              placeholder="Full Name *"
              error={errors.name}
            />
            {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
          </View>
          <View style={styles.inputGroup}>
            <Input
              value={age}
              onChangeText={onAgeChange}
              placeholder="Age *"
              keyboardType="numeric"
              error={errors.age}
            />
            {errors.age && <Text style={styles.errorText}>{errors.age}</Text>}
          </View>
          <NationalityPicker
            value={nationality}
            onChange={onNationalityChange}
            error={errors.nationality}
          />
          <View style={styles.inputGroup}>
            <Input
              value={bio}
              onChangeText={onBioChange}
              placeholder="Bio (optional)"
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: "top" }}
            />
          </View>
        </Card>

        <LanguageSelector
          title="Languages I Speak *"
          languages={AVAILABLE_LANGUAGES}
          selectedLanguages={known}
          onToggle={onKnownToggle}
          error={errors.knownLanguages}
        />
        <LanguageProficiencySelector
          languages={known}
          proficiencies={knownProficiencies}
          onProficiencyChange={onProficiencyChange}
        />
        <LanguageSelector
          title="Languages I'm Learning *"
          languages={AVAILABLE_LANGUAGES}
          selectedLanguages={learning}
          onToggle={onLearningToggle}
          error={errors.learningLanguages}
        />

        <Card>
          <Text style={styles.title}>My Proficiency Level</Text>
          <ProficiencySelector selected={level} onSelect={onLevelChange} />
        </Card>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.btnCancel, styles.buttonSpacing]}
            onPress={onCancel}
          >
            <Text style={styles.btnCancelText}>
              {isProfileIncomplete ? "Skip" : "Cancel"}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btnSave, loading && styles.btnDisabled]}
            onPress={onSave}
            disabled={loading}
          >
            <Text style={styles.btnSaveText}>
              {loading ? "Saving..." : "Save"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#111827" },
  header: { padding: 20, paddingTop: 12 },
  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#f9fafb",
    letterSpacing: -1,
  },
  subtitle: { fontSize: 14, color: "#9ca3af", marginTop: 8, lineHeight: 20 },
  inputGroup: { marginBottom: 16 },
  errorText: { fontSize: 13, color: "#f87171", marginTop: 4, marginLeft: 4 },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 16,
  },
  buttons: { flexDirection: "row", padding: 20 },
  buttonSpacing: { marginRight: 12 },
  btnCancel: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#374151",
    alignItems: "center",
  },
  btnCancelText: { fontSize: 16, fontWeight: "700", color: "#9ca3af" },
  btnSave: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.5 },
  btnSaveText: { fontSize: 16, fontWeight: "700", color: "#fff" },
});
