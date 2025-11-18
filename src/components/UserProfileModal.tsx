import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Image,
  ActivityIndicator,
} from "react-native";
import { usersApi } from "../api/users";
import { User, Language, Proficiency } from "../types";
import { getLanguageFlag } from "../utils/languageUtils";

interface UserProfileModalProps {
  visible: boolean;
  userId: number;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  visible,
  userId,
  onClose,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible && userId) {
      setLoading(true);
      usersApi
        .getById(userId)
        .then(setUser)
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [visible, userId]);

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>Profile</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.content}
            showsVerticalScrollIndicator={false}
          >
            {loading ? (
              <View style={styles.center}>
                <ActivityIndicator size="large" color="#6366f1" />
              </View>
            ) : user ? (
              <>
                <View style={styles.profileHeader}>
                  {user.profilePhotoUrl ? (
                    <Image
                      source={{ uri: user.profilePhotoUrl }}
                      style={styles.avatarImg}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.avatar}>
                      <Text style={styles.initials}>
                        {user.displayName[0].toUpperCase()}
                      </Text>
                    </View>
                  )}
                  <Text style={styles.name}>{user.displayName}</Text>
                </View>

                <View style={styles.card}>
                  {user.age && <Row label="Age" value={user.age.toString()} />}
                  {user.nationality && (
                    <Row label="Nationality" value={user.nationality} />
                  )}
                  {user.bio && (
                    <View style={styles.bioContainer}>
                      <Text style={styles.label}>Bio</Text>
                      <Text style={styles.bioText}>{user.bio}</Text>
                    </View>
                  )}
                </View>

                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>🗣️ Speaks</Text>
                  <View style={styles.chips}>
                    {user.knownLanguages.map((lang, i) => {
                      const proficiency =
                        user.knownLanguageProficiencies?.[lang];
                      return (
                        <ChipWithProficiency
                          key={`known-${user.id}-${lang}-${i}`}
                          lang={lang}
                          proficiency={proficiency}
                        />
                      );
                    })}
                  </View>
                </View>

                <View style={styles.card}>
                  <Text style={styles.sectionTitle}>📚 Learning</Text>
                  <View style={styles.chips}>
                    {user.learningLanguages.map((lang, i) => (
                      <Chip
                        key={`learning-${user.id}-${lang}-${i}`}
                        text={lang}
                        lang={lang}
                      />
                    ))}
                  </View>
                </View>
              </>
            ) : (
              <View style={styles.center}>
                <Text style={styles.error}>Failed to load profile</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const Row: React.FC<{
  label: string;
  value: string;
  badge?: boolean;
  isLast?: boolean;
}> = ({ label, value, badge, isLast }) => (
  <View style={[styles.row, isLast && styles.rowLast]}>
    <Text style={styles.label}>{label}</Text>
    {badge ? (
      <View style={styles.badge}>
        <Text style={styles.badgeText}>{value}</Text>
      </View>
    ) : (
      <Text style={styles.value}>{value}</Text>
    )}
  </View>
);

const Chip: React.FC<{ text: string; lang?: Language }> = ({ text, lang }) => (
  <View style={styles.chip}>
    {lang && <Text style={styles.flagEmoji}>{getLanguageFlag(lang)}</Text>}
    <Text style={styles.chipText}>{text}</Text>
  </View>
);

const ChipWithProficiency: React.FC<{
  lang: Language;
  proficiency?: Proficiency;
}> = ({ lang, proficiency }) => (
  <View style={styles.chipWithProficiency}>
    <Text style={styles.flagEmoji}>{getLanguageFlag(lang)}</Text>
    <Text style={styles.chipText}>{lang}</Text>
    {proficiency && (
      <View style={styles.proficiencyBadge}>
        <Text style={styles.proficiencyBadgeText}>{proficiency}</Text>
      </View>
    )}
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "flex-end",
  },
  modal: {
    backgroundColor: "#1f2937",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#374151",
  },
  title: { fontSize: 22, fontWeight: "800", color: "#f9fafb" },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#374151",
    justifyContent: "center",
    alignItems: "center",
  },
  closeText: { fontSize: 20, color: "#f9fafb", fontWeight: "300" },
  content: { padding: 20 },
  center: { padding: 40, alignItems: "center" },
  error: { fontSize: 16, color: "#ef4444" },
  profileHeader: { alignItems: "center", marginBottom: 24 },
  avatarImg: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: "#6366f1",
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 3,
    borderColor: "#6366f1",
  },
  initials: { fontSize: 40, fontWeight: "800", color: "#fff" },
  name: { fontSize: 24, fontWeight: "800", color: "#f9fafb" },
  card: {
    backgroundColor: "#374151",
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  rowLast: {
    marginBottom: 0,
  },
  label: {
    fontSize: 14,
    color: "#9ca3af",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  value: { fontSize: 16, color: "#f9fafb", fontWeight: "600" },
  badge: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  badgeText: { fontSize: 12, fontWeight: "800", color: "#fff" },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 12,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#111827",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151",
  },
  flagEmoji: {
    fontSize: 14,
    marginRight: 4,
  },
  chipText: { fontSize: 13, color: "#f9fafb", fontWeight: "600" },
  chipWithProficiency: {
    backgroundColor: "#111827",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#374151",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  proficiencyBadge: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  proficiencyBadgeText: { fontSize: 10, color: "#fff", fontWeight: "800" },
  bioContainer: {
    marginTop: 12,
  },
  bioText: {
    fontSize: 15,
    color: "#f9fafb",
    lineHeight: 22,
    marginTop: 6,
  },
});
