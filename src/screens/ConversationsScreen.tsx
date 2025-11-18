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
import { useConversations } from "../hooks/useConversations";
import { Loading } from "../components/Loading";
import { UserProfileModal } from "../components/UserProfileModal";
import { Conversation } from "../types";
import { format, parseISO } from "date-fns";

type ConversationsScreenNavigationProp =
  NativeStackNavigationProp<RootStackParamList>;

const ConversationsScreen = () => {
  const navigation = useNavigation<ConversationsScreenNavigationProp>();
  const { data: conversations, isLoading, refetch } = useConversations();
  const [refreshing, setRefreshing] = useState(false);
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const uniqueConversations = useMemo(() => {
    if (!conversations) return [];
    const seen = new Set<number>();
    return conversations.filter((conv) => {
      if (seen.has(conv.id)) {
        return false;
      }
      seen.add(conv.id);
      return true;
    });
  }, [conversations]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleConversationPress = useCallback(
    (conversation: Conversation) => {
      navigation.navigate("Chat", {
        conversationId: conversation.id,
        participantName: conversation.participantName,
      });
    },
    [navigation]
  );

  const handleAvatarPress = useCallback(
    (userId: number, conversation: Conversation, event: any) => {
      event.stopPropagation();
      setSelectedUserId(userId);
      setProfileModalVisible(true);
    },
    []
  );

  if (isLoading && !conversations) {
    return <Loading />;
  }

  const renderConversation = useCallback(
    ({ item }: { item: Conversation }) => (
      <TouchableOpacity
        onPress={() => handleConversationPress(item)}
        activeOpacity={0.7}
      >
        <View style={styles.card}>
          <TouchableOpacity
            onPress={(e) => handleAvatarPress(item.participantId, item, e)}
          >
            <View style={styles.avatar}>
              {(() => {
                const photoUrl = item.participantProfilePhotoUrl;
                const photoUrlPreview = photoUrl
                  ? photoUrl.length > 50
                    ? photoUrl.substring(0, 50) + "..."
                    : photoUrl
                  : "null";
                console.log(
                  `[ConversationsScreen] Participant ${item.participantId} (${
                    item.participantName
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
                      {item.participantName[0].toUpperCase()}
                    </Text>
                  );
                }

                let imageUri: string;

                if (photoUrl.startsWith("data:image/")) {
                  imageUri = photoUrl;
                  console.log(
                    `[ConversationsScreen] Using data URI for ${item.participantName}`
                  );
                } else if (
                  photoUrl.startsWith("http://") ||
                  photoUrl.startsWith("https://")
                ) {
                  imageUri = photoUrl;
                  console.log(
                    `[ConversationsScreen] Using HTTP URL for ${item.participantName}`
                  );
                } else if (
                  photoUrl.length > 100 &&
                  /^[A-Za-z0-9+/=]+$/.test(photoUrl)
                ) {
                  imageUri = `data:image/jpeg;base64,${photoUrl}`;
                  console.log(
                    `[ConversationsScreen] Converting base64 to data URI for ${item.participantName} (length: ${photoUrl.length})`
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
                    `[ConversationsScreen] Using relative URL for ${
                      item.participantName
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
                          `[ConversationsScreen] ✓ Image loaded for ${item.participantName}`
                        );
                      }}
                      onError={(error) => {
                        console.log(
                          `[ConversationsScreen] ✗ Image error for ${item.participantName}`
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
                          `[ConversationsScreen] ✓ Image loaded for ${item.participantName}`
                        );
                      }}
                      onError={(error) => {
                        console.log(
                          `[ConversationsScreen] ✗ Image error for ${item.participantName}`
                        );
                      }}
                    />
                  );
                } catch (e) {
                  console.log(
                    `[ConversationsScreen] ✗ Invalid URI for ${item.participantName}`
                  );
                  return (
                    <Text style={styles.avatarText}>
                      {item.participantName[0].toUpperCase()}
                    </Text>
                  );
                }
              })()}
            </View>
          </TouchableOpacity>
          <View style={styles.conversationInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.participantName}>{item.participantName}</Text>
              {item.lastMessageTime && (
                <Text style={styles.time}>
                  {format(parseISO(item.lastMessageTime), "HH:mm")}
                </Text>
              )}
            </View>
            {item.lastMessage ? (
              <Text style={styles.lastMessage} numberOfLines={1}>
                {item.lastMessage}
              </Text>
            ) : (
              <Text style={styles.noMessages}>No messages yet</Text>
            )}
          </View>
          {item.unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.unreadCount}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    ),
    [handleConversationPress, handleAvatarPress]
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Conversations</Text>
        <Text style={styles.subtitle}>Chat with your matches</Text>
      </View>

      {uniqueConversations && uniqueConversations.length > 0 ? (
        <FlatList
          data={uniqueConversations}
          keyExtractor={(item, index) =>
            `conv-${item.id}-${item.participantId}-${index}`
          }
          renderItem={renderConversation}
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
          <Text style={styles.emptyEmoji}>💬</Text>
          <Text style={styles.emptyText}>No conversations yet</Text>
          <Text style={styles.emptySubtext}>
            Start chatting with your matches!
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
    padding: 20,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#374151",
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
  conversationInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  participantName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#f9fafb",
  },
  time: {
    fontSize: 13,
    color: "#9ca3af",
    fontWeight: "600",
  },
  lastMessage: {
    fontSize: 14,
    color: "#9ca3af",
    lineHeight: 20,
  },
  noMessages: {
    fontSize: 14,
    color: "#9ca3af",
    fontStyle: "italic",
  },
  badge: {
    backgroundColor: "#6366f1",
    borderRadius: 14,
    minWidth: 28,
    height: 28,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 8,
    marginLeft: 12,
  },
  badgeText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "800",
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
});

export default ConversationsScreen;
