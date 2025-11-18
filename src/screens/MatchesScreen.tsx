import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  SafeAreaView,
  Image,
} from "react-native";
import Constants from "expo-constants";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation";
import { useMatches, useUnmatch } from "../hooks/useMatches";
import {
  useCreateConversation,
  useConversations,
} from "../hooks/useConversations";
import { Loading } from "../components/Loading";
import { UserProfileModal } from "../components/UserProfileModal";
import { Match } from "../types";
import { format } from "date-fns";
import { Alert } from "react-native";

type MatchesScreenNavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

const MatchesScreen = () => {
  const navigation = useNavigation<MatchesScreenNavigationProp>();
  const { data: matches, isLoading, refetch } = useMatches();
  const { data: conversations = [] } = useConversations();
  const createConversation = useCreateConversation();
  const unmatchMutation = useUnmatch();
  const [refreshing, setRefreshing] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  React.useEffect(() => {
    if (matches && matches.length > 0) {
      console.log(
        "Matches data:",
        matches.map((m) => ({
          otherUserId: m.otherUserId,
          otherDisplayName: m.otherDisplayName,
          otherProfilePhotoUrl: m.otherProfilePhotoUrl,
        }))
      );
    }
  }, [matches]);

  const filteredMatches = useMemo(() => {
    if (!matches) return [];
    const conversationParticipantIds = new Set(
      conversations.map((c) => c.participantId)
    );
    const filtered = matches.filter(
      (match) => !conversationParticipantIds.has(match.otherUserId)
    );
    const seen = new Set<number>();
    return filtered.filter((match) => {
      if (seen.has(match.otherUserId)) {
        return false;
      }
      seen.add(match.otherUserId);
      return true;
    });
  }, [matches, conversations]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleProfilePress = useCallback((userId: number) => {
    setSelectedUserId(userId);
    setProfileModalVisible(true);
  }, []);

  const handleMatchPress = useCallback(
    async (match: Match) => {
      try {
        const conversation = await createConversation.mutateAsync({
          participantId: match.otherUserId,
        });
        navigation.navigate("Chat", {
          conversationId: conversation.id,
          participantName: match.otherDisplayName,
        });
      } catch (error) {
        Alert.alert("Error", "Failed to start conversation.");
      }
    },
    [createConversation, navigation]
  );

  const handleUnmatch = useCallback(
    (match: Match) => {
      Alert.alert(
        "Unmatch",
        `Are you sure you want to unmatch with ${match.otherDisplayName}?`,
        [
          {
            text: "Cancel",
            style: "cancel",
          },
          {
            text: "Unmatch",
            style: "destructive",
            onPress: async () => {
              try {
                await unmatchMutation.mutateAsync({
                  targetUserId: match.otherUserId,
                });
              } catch {
                Alert.alert("Error", "Failed to unmatch. Please try again.");
              }
            },
          },
        ]
      );
    },
    [unmatchMutation]
  );

  if (isLoading && !matches) {
    return <Loading />;
  }

  const renderMatch = useCallback(
    ({ item }: { item: Match }) => (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => handleProfilePress(item.otherUserId)}
          activeOpacity={0.7}
          style={styles.cardContent}
        >
          <View style={styles.avatar}>
            {(() => {
              const photoUrl = item.otherProfilePhotoUrl;
              const photoUrlPreview = photoUrl
                ? photoUrl.length > 50
                  ? photoUrl.substring(0, 50) + "..."
                  : photoUrl
                : "null";
              console.log(
                `[MatchesScreen] User ${item.otherUserId} (${
                  item.otherDisplayName
                }): photoUrl length=${
                  photoUrl?.length || 0
                }, preview=${photoUrlPreview}`
              );

              if (
                !photoUrl ||
                photoUrl.trim() === "" ||
                photoUrl === "null" ||
                photoUrl === "undefined"
              ) {
                return (
                  <Text style={styles.avatarText}>
                    {item.otherDisplayName[0].toUpperCase()}
                  </Text>
                );
              }

              let imageUri: string;

              if (photoUrl.startsWith("data:image/")) {
                imageUri = photoUrl;
                console.log(
                  `[MatchesScreen] Using data URI for ${item.otherDisplayName}`
                );
              } else if (
                photoUrl.startsWith("http://") ||
                photoUrl.startsWith("https://")
              ) {
                imageUri = photoUrl;
                console.log(
                  `[MatchesScreen] Using HTTP URL for ${item.otherDisplayName}`
                );
              } else if (
                photoUrl.length > 100 &&
                /^[A-Za-z0-9+/=]+$/.test(photoUrl)
              ) {
                imageUri = `data:image/jpeg;base64,${photoUrl}`;
                console.log(
                  `[MatchesScreen] Converting base64 to data URI for ${item.otherDisplayName} (length: ${photoUrl.length})`
                );
              } else {
                const baseUrl =
                  Constants.expoConfig?.extra?.API_BASE_URL ||
                  "http://localhost:8080";
                const cleanUrl = photoUrl.startsWith("/")
                  ? photoUrl
                  : `/${photoUrl}`;
                imageUri = `${baseUrl}${cleanUrl}`;
                console.log(
                  `[MatchesScreen] Using relative URL for ${
                    item.otherDisplayName
                  }: ${imageUri.substring(0, 80)}...`
                );
              }

              if (imageUri.startsWith("data:")) {
                return (
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                    onLoad={() => {
                      console.log(
                        `[MatchesScreen] ✓ Image loaded for ${item.otherDisplayName}`
                      );
                    }}
                    onError={(error) => {
                      console.log(
                        `[MatchesScreen] ✗ Image error for ${item.otherDisplayName}`
                      );
                    }}
                  />
                );
              }

              try {
                new URL(imageUri);
                return (
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.avatarImage}
                    resizeMode="cover"
                    onLoad={() => {
                      console.log(
                        `[MatchesScreen] ✓ Image loaded for ${item.otherDisplayName}`
                      );
                    }}
                    onError={(error) => {
                      console.log(
                        `[MatchesScreen] ✗ Image error for ${item.otherDisplayName}`
                      );
                    }}
                  />
                );
              } catch (e) {
                console.log(
                  `[MatchesScreen] ✗ Invalid URI for ${item.otherDisplayName}`
                );
                return (
                  <Text style={styles.avatarText}>
                    {item.otherDisplayName[0].toUpperCase()}
                  </Text>
                );
              }
            })()}
          </View>
          <View style={styles.matchInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.matchName}>{item.otherDisplayName}</Text>
              {item.matchedAt && (
                <Text style={styles.matchDate}>
                  {format(new Date(item.matchedAt), "MMM d")}
                </Text>
              )}
            </View>
            {item.lastMessagePreview && (
              <Text style={styles.lastMessage} numberOfLines={2}>
                {item.lastMessagePreview}
              </Text>
            )}
          </View>
          <View style={styles.heartBadge}>
            <Text style={styles.heartEmoji}>♥</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.chatButton}
            onPress={() => handleMatchPress(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.chatButtonText}>💬 Chat</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.unmatchButton}
            onPress={() => handleUnmatch(item)}
            activeOpacity={0.7}
          >
            <Text style={styles.unmatchText}>Unmatch</Text>
          </TouchableOpacity>
        </View>
      </View>
    ),
    [handleProfilePress, handleMatchPress, handleUnmatch]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Matches</Text>
        <Text style={styles.subtitle}>Your language partners</Text>
      </View>

      {filteredMatches && filteredMatches.length > 0 ? (
        <FlatList
          data={filteredMatches}
          keyExtractor={(item, index) => `match-${item.otherUserId}-${index}`}
          renderItem={renderMatch}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#6366f1"
            />
          }
          showsVerticalScrollIndicator={false}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={5}
          initialNumToRender={10}
        />
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>💕</Text>
          <Text style={styles.emptyText}>No matches yet</Text>
          <Text style={styles.emptySubtext}>
            Start swiping to find language partners!
          </Text>
        </View>
      )}

      {selectedUserId && (
        <UserProfileModal
          visible={profileModalVisible}
          userId={selectedUserId}
          onClose={() => setProfileModalVisible(false)}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  header: {
    padding: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 34,
    fontWeight: "800",
    color: "#f9fafb",
    marginBottom: 4,
    letterSpacing: -1.5,
  },
  subtitle: {
    fontSize: 15,
    color: "#9ca3af",
    fontWeight: "500",
  },
  list: {
    padding: 20,
    paddingTop: 8,
  },
  card: {
    backgroundColor: "#1f2937",
    borderRadius: 24,
    padding: 0,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#374151",
  },
  cardContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#6366f1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    overflow: "hidden",
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "800",
  },
  matchInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  matchName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#f9fafb",
  },
  matchDate: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "600",
  },
  lastMessage: {
    fontSize: 14,
    color: "#9ca3af",
    lineHeight: 20,
  },
  heartBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#f87171",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
  },
  heartEmoji: {
    fontSize: 18,
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: "700",
    color: "#9ca3af",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 15,
    color: "#9ca3af",
    textAlign: "center",
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#374151",
  },
  chatButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRightWidth: 1,
    borderRightColor: "#374151",
  },
  chatButtonText: {
    color: "#6366f1",
    fontSize: 14,
    fontWeight: "700",
  },
  unmatchButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  unmatchText: {
    color: "#f87171",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default MatchesScreen;
