import React from "react";
import { View, Text, Image, StyleSheet, Dimensions } from "react-native";
import { User } from "../types";
import { LinearGradient } from "expo-linear-gradient";
import { getLanguageFlag } from "../utils/languageUtils";

const { width, height } = Dimensions.get("window");
const CARD_WIDTH = width;
const CARD_HEIGHT = height * 0.6;

interface DiscoveryCardProps {
  user: User;
}

export const DiscoveryCard: React.FC<DiscoveryCardProps> = React.memo(
  ({ user }) => {
    return (
      <View style={styles.container}>
        {user.profilePhotoUrl ? (
          <Image
            source={{ uri: user.profilePhotoUrl }}
            style={styles.photo}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.initials}>
              {user.displayName[0].toUpperCase()}
            </Text>
          </View>
        )}

        <LinearGradient
          colors={["transparent", "rgba(0,0,0,0.9)"]}
          style={styles.overlay}
        >
          <View style={styles.infoContainer}>
            <Text style={styles.name}>{user.displayName}</Text>

            <View style={styles.infoRow}>
              <View style={styles.infoBadge}>
                <Text style={styles.infoBadgeText}>🗣️ Speaks</Text>
                <View style={styles.languageTags}>
                  {user.knownLanguages.map((lang, i) => (
                    <View
                      key={`known-${user.id}-${lang}-${i}`}
                      style={styles.languageTag}
                    >
                      <Text style={styles.flagEmoji}>
                        {getLanguageFlag(lang)}
                      </Text>
                      <Text style={styles.languageTagText}>{lang}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoBadge}>
                <Text style={styles.infoBadgeText}>📚 Learning</Text>
                <View style={styles.languageTags}>
                  {user.learningLanguages.map((lang, i) => (
                    <View
                      key={`learning-${user.id}-${lang}-${i}`}
                      style={styles.languageTag}
                    >
                      <Text style={styles.flagEmoji}>
                        {getLanguageFlag(lang)}
                      </Text>
                      <Text style={styles.languageTagText}>{lang}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }
);

DiscoveryCard.displayName = "DiscoveryCard";

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#1f2937",
  },
  photo: {
    width: "100%",
    height: "100%",
  },
  photoPlaceholder: {
    width: "100%",
    height: "100%",
    backgroundColor: "#374151",
    justifyContent: "center",
    alignItems: "center",
  },
  initials: {
    fontSize: 120,
    fontWeight: "800",
    color: "#6366f1",
  },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingTop: 40,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  infoContainer: {
    gap: 4,
  },
  name: {
    fontSize: 32,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
    textShadowColor: "rgba(0,0,0,0.75)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 6,
  },
  infoRow: {
    marginBottom: 3,
  },
  infoBadge: {
    backgroundColor: "rgba(0,0,0,0.6)",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  infoBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "rgba(255,255,255,0.8)",
    marginBottom: 4,
  },
  infoBadgeValue: {
    fontSize: 15,
    fontWeight: "600",
    color: "#fff",
  },
  languageTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginTop: 4,
  },
  languageTag: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(99, 102, 241, 0.2)",
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: "rgba(99, 102, 241, 0.5)",
    marginRight: 4,
    marginBottom: 4,
  },
  flagEmoji: {
    fontSize: 12,
    marginRight: 2,
  },
  languageTagText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#fff",
  },
});
