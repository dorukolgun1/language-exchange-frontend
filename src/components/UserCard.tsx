import React from "react";
import { View, Text, Image, StyleSheet, TouchableOpacity } from "react-native";
import { User, Language } from "../types";

interface UserCardProps {
  user: User;
  onPress?: () => void;
  showActions?: boolean;
  onLike?: () => void;
  onPass?: () => void;
}

export const UserCard: React.FC<UserCardProps> = ({
  user,
  onPress,
  showActions = false,
  onLike,
  onPass,
}) => {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <View style={styles.avatar}>
          {user.profilePhotoUrl ? (
            <Image source={{ uri: user.profilePhotoUrl }} style={styles.avatarImage} />
          ) : (
            <Text style={styles.avatarText}>
              {user.displayName[0].toUpperCase()}
            </Text>
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.name}>{user.displayName}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{user.proficiency}</Text>
          </View>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.languages}>
        <View style={styles.languageSection}>
          <Text style={styles.languageLabel}>🗣️ Speaks</Text>
          <Text style={styles.languageText}>
            {user.knownLanguages.join(", ")}
          </Text>
        </View>
        <View style={styles.languageSection}>
          <Text style={styles.languageLabel}>📚 Learning</Text>
          <Text style={styles.languageText}>
            {user.learningLanguages.join(", ")}
          </Text>
        </View>
      </View>

      {showActions && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.passBtn]}
            onPress={onPass}
            activeOpacity={0.7}
          >
            <Text style={styles.actionText}>✕</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.likeBtn]}
            onPress={onLike}
            activeOpacity={0.7}
          >
            <Text style={styles.actionText}>♥</Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1f2937",
    borderRadius: 24,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#374151",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 32,
  },
  avatarText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "800",
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#374151",
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    color: "#6366f1",
    fontWeight: "700",
    textTransform: "uppercase",
  },
  divider: {
    height: 1,
    backgroundColor: "#374151",
    marginVertical: 16,
  },
  languages: {
    marginBottom: 16,
  },
  languageSection: {
    marginBottom: 12,
  },
  languageLabel: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "600",
    marginBottom: 6,
  },
  languageText: {
    fontSize: 15,
    color: "#f9fafb",
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 8,
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  passBtn: {
    backgroundColor: "#ef4444",
  },
  likeBtn: {
    backgroundColor: "#22c55e",
  },
  actionText: {
    fontSize: 28,
    color: "#fff",
  },
});
