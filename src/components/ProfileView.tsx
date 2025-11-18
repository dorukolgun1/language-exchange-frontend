import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from "react-native";
import { Card } from "./Card";
import { User } from "../types";
import { getLanguageFlag } from "../utils/languageUtils";

interface ProfileViewProps {
  user: User;
  onEdit: () => void;
  onLogout: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  onEdit,
  onLogout,
}) => {
  return (
    <SafeAreaView style={styles.page}>
      <ScrollView>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        <View style={styles.top}>
          {user.profilePhotoUrl ? (
            <Image source={{ uri: user.profilePhotoUrl }} style={styles.img} />
          ) : (
            <View style={styles.imgBox}>
              <Text style={styles.letter}>
                {user.displayName[0]?.toUpperCase() || "?"}
              </Text>
            </View>
          )}
          <Text style={styles.name}>{user.displayName || "User"}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <Card style={styles.profileInfoCardInner}>
          <Field label="Age" value={user.age?.toString() || "Not set"} />
          {user.nationality && (
            <Field label="Nationality" value={user.nationality} />
          )}
          {user.bio && (
            <View style={styles.bioContainer}>
              <Text style={styles.label}>Bio</Text>
              <Text style={styles.bioText}>{user.bio}</Text>
            </View>
          )}
        </Card>

        <Card>
          <Text style={styles.cardTitle}>🗣️ Languages I Know</Text>
          <View style={styles.languagesContainer}>
            {user.knownLanguages.length > 0 ? (
              user.knownLanguages.map((lang, i) => (
                <View key={`known-${lang}-${i}`} style={styles.languageChip}>
                  <Text style={styles.flagEmoji}>{getLanguageFlag(lang)}</Text>
                  <Text style={styles.languageChipText}>{lang}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No languages added yet</Text>
            )}
          </View>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>📚 Languages I'm Learning</Text>
          <View style={styles.languagesContainer}>
            {user.learningLanguages.length > 0 ? (
              user.learningLanguages.map((lang, i) => (
                <View key={`learning-${lang}-${i}`} style={styles.languageChip}>
                  <Text style={styles.flagEmoji}>{getLanguageFlag(lang)}</Text>
                  <Text style={styles.languageChipText}>{lang}</Text>
                </View>
              ))
            ) : (
              <Text style={styles.emptyText}>No languages added yet</Text>
            )}
          </View>
        </Card>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.btnEdit} onPress={onEdit}>
            <Text style={styles.btnEditText}>Edit Profile</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.btnLogout} onPress={onLogout}>
            <Text style={styles.btnLogoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const Field = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <Text style={styles.value}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#111827" },
  header: { padding: 20, paddingTop: 12 },
  headerTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#f9fafb",
    letterSpacing: -1,
  },
  top: { paddingBottom: 32, alignItems: "center" },
  img: {
    width: 96,
    height: 96,
    borderRadius: 48,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#6366f1",
  },
  imgBox: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#374151",
  },
  letter: { color: "#fff", fontSize: 40, fontWeight: "800" },
  name: { fontSize: 26, fontWeight: "800", color: "#f9fafb", marginTop: 8 },
  email: { fontSize: 15, color: "#9ca3af", marginTop: 4 },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 16,
  },
  profileInfoCardInner: {
    paddingBottom: 4,
  },
  field: { marginBottom: 20 },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: "#9ca3af",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: { fontSize: 17, color: "#f9fafb", fontWeight: "600" },
  buttonsContainer: {
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 20,
    gap: 12,
  },
  btnEdit: {
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#6366f1",
    alignItems: "center",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  btnEditText: { fontSize: 16, fontWeight: "700", color: "#fff" },
  btnLogout: {
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#1f2937",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#f87171",
  },
  btnLogoutText: { fontSize: 16, fontWeight: "700", color: "#f87171" },
  languagesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  languageChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151",
  },
  flagEmoji: {
    fontSize: 14,
    marginRight: 3,
  },
  languageChipText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#f9fafb",
  },
  emptyText: {
    fontSize: 14,
    color: "#9ca3af",
    fontStyle: "italic",
  },
  bioContainer: {
    marginTop: 20,
  },
  bioText: {
    fontSize: 15,
    color: "#f9fafb",
    lineHeight: 22,
    marginTop: 6,
  },
});
