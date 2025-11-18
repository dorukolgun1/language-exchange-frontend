import React, { useMemo } from "react";
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from "react-native";
import { useAuth } from "../hooks/useAuth";
import { useMatches } from "../hooks/useMatches";
import { useConversations } from "../hooks/useConversations";
import { Card } from "../components/Card";

const HomeScreen = () => {
  const { user } = useAuth();
  const { data: matches } = useMatches();
  const { data: conversations } = useConversations();

  const filteredMatches = useMemo(() => {
    if (!matches) return [];
    const conversationParticipantIds = new Set(
      conversations?.map((c) => c.participantId) || []
    );
    return matches.filter(
      (match) => !conversationParticipantIds.has(match.otherUserId)
    );
  }, [matches, conversations]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>Welcome back,</Text>
              <Text style={styles.name}>{user?.displayName}!</Text>
            </View>
            <View style={styles.statsHeader}>
              <View style={styles.statCircle}>
                <Text style={styles.statNumber}>
                  {filteredMatches?.length || 0}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.statCards}>
            <View style={[styles.statCard, styles.statCardPrimary]}>
              <Text style={styles.statCardEmoji}>💬</Text>
              <View style={styles.statCardContent}>
                <Text style={styles.statCardValueWhite}>
                  {conversations?.length || 0}
                </Text>
                <Text style={styles.statCardLabelWhite}>Chats</Text>
              </View>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statCardEmoji}>⭐</Text>
              <View style={styles.statCardContent}>
                <Text style={styles.statCardValue}>
                  {filteredMatches?.length || 0}
                </Text>
                <Text style={styles.statCardLabel}>Matches</Text>
              </View>
            </View>
          </View>

          <Card>
            <Text style={styles.sectionTitle}>Your Languages</Text>
            <View style={styles.langSection}>
              <View style={styles.langItem}>
                <Text style={styles.langEmoji}>🗣️</Text>
                <View style={styles.langInfo}>
                  <Text style={styles.langLabel}>I Speak</Text>
                  <Text style={styles.langValue}>
                    {user?.knownLanguages.join(", ") || "None"}
                  </Text>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.langItem}>
                <Text style={styles.langEmoji}>📚</Text>
                <View style={styles.langInfo}>
                  <Text style={styles.langLabel}>Learning</Text>
                  <Text style={styles.langValue}>
                    {user?.learningLanguages.join(", ") || "None"}
                  </Text>
                </View>
              </View>
            </View>
          </Card>

          <View style={styles.tipCard}>
            <View style={styles.tipHeader}>
              <Text style={styles.tipEmoji}>🚀</Text>
              <View style={styles.tipContent}>
                <Text style={styles.tipTitle}>Ready to practice?</Text>
                <Text style={styles.tipText}>
                  Find language partners and start chatting today!
                </Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  scrollContent: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 32,
  },
  greeting: {
    fontSize: 15,
    color: "#9ca3af",
    marginBottom: 4,
    fontWeight: "500",
  },
  name: {
    fontSize: 34,
    fontWeight: "800",
    color: "#f9fafb",
    letterSpacing: -1.5,
  },
  statsHeader: {
    flexDirection: "row",
    gap: 10,
  },
  statCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#374151",
    borderWidth: 2,
    borderColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#6366f1",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "800",
    color: "#6366f1",
  },
  statCards: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#1f2937",
    borderRadius: 20,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#374151",
  },
  statCardPrimary: {
    backgroundColor: "#6366f1",
    borderColor: "#6366f1",
  },
  statCardEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  statCardContent: {
    flex: 1,
  },
  statCardValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#f9fafb",
    marginBottom: 2,
  },
  statCardLabel: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "600",
  },
  statCardValueWhite: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 2,
  },
  statCardLabelWhite: {
    fontSize: 13,
    color: "rgba(255,255,255,0.9)",
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#f9fafb",
    marginBottom: 16,
  },
  langSection: {
    gap: 0,
  },
  langItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  langEmoji: {
    fontSize: 32,
    marginRight: 16,
  },
  langInfo: {
    flex: 1,
  },
  langLabel: {
    fontSize: 14,
    color: "#9ca3af",
    marginBottom: 4,
    fontWeight: "600",
  },
  langValue: {
    fontSize: 16,
    color: "#f9fafb",
    fontWeight: "600",
  },
  divider: {
    height: 1,
    backgroundColor: "#374151",
    marginVertical: 16,
  },
  tipCard: {
    backgroundColor: "#1f2937",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "#374151",
  },
  tipHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  tipEmoji: {
    fontSize: 36,
    marginRight: 16,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 17,
    fontWeight: "800",
    color: "#f9fafb",
    marginBottom: 6,
  },
  tipText: {
    fontSize: 14,
    color: "#9ca3af",
    lineHeight: 20,
  },
});

export default HomeScreen;
