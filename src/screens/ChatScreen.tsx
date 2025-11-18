import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation";
import {
  useMessages,
  useSendMessage,
  useConversations,
} from "../hooks/useConversations";
import { Message } from "../types";
import { wsService } from "../api/ws";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../hooks/useAuth";
import { blocksApi } from "../api/blocks";
import { reportsApi, ReportCategory } from "../api/reports";
import { matchesApi } from "../api/matches";

type Props = NativeStackScreenProps<RootStackParamList, "Chat">;

const NEW_MESSAGE_TOPIC = (conversationId: number) =>
  `/topic/conversations.${conversationId}`;
const TYPING_TOPIC = (conversationId: number) =>
  `/topic/conversations.${conversationId}.typing`;

const ChatScreen = ({ route, navigation }: Props) => {
  const { conversationId, participantName } = route.params;
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { data: messagesRaw = [] } = useMessages(conversationId);

  const messages = useMemo(() => {
    const seen = new Set<number>();
    return messagesRaw.filter((msg) => {
      if (seen.has(msg.id)) {
        return false;
      }
      seen.add(msg.id);
      return true;
    });
  }, [messagesRaw]);
  const { data: conversations = [] } = useConversations();
  const { mutateAsync: sendMessage } = useSendMessage();

  const [input, setInput] = useState("");
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const flatListRef = useRef<FlatList<Message>>(null);

  const conversation = conversations.find((c) => c.id === conversationId);
  const participantId = conversation?.participantId;

  const handleReport = useCallback(
    async (category: ReportCategory) => {
      if (!participantId) return;
      try {
        await reportsApi.report({ targetUserId: participantId, category });
        Alert.alert("Success", "Report submitted");
      } catch {
        Alert.alert("Error", "Failed to submit report");
      }
    },
    [participantId]
  );

  const showMenu = useCallback(() => {
    if (!participantId) return;

    Alert.alert(participantName, "What would you like to do?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Unmatch",
        onPress: () => {
          Alert.alert("Unmatch", `Unmatch with ${participantName}?`, [
            { text: "Cancel", style: "cancel" },
            {
              text: "Unmatch",
              style: "destructive",
              onPress: async () => {
                try {
                  await matchesApi.unmatch({ targetUserId: participantId });
                  queryClient.invalidateQueries({
                    queryKey: ["conversations"],
                  });
                  queryClient.invalidateQueries({ queryKey: ["matches"] });
                  navigation.goBack();
                } catch {
                  Alert.alert("Error", "Failed to unmatch");
                }
              },
            },
          ]);
        },
      },
      {
        text: "Block",
        style: "destructive",
        onPress: () => {
          Alert.alert("Block User", `Block ${participantName}?`, [
            { text: "Cancel", style: "cancel" },
            {
              text: "Block",
              style: "destructive",
              onPress: async () => {
                try {
                  await blocksApi.block(participantId);
                  queryClient.invalidateQueries({
                    queryKey: ["conversations"],
                  });
                  queryClient.invalidateQueries({ queryKey: ["matches"] });
                  Alert.alert("Success", "User blocked", [
                    { text: "OK", onPress: () => navigation.goBack() },
                  ]);
                } catch {
                  Alert.alert("Error", "Failed to block");
                }
              },
            },
          ]);
        },
      },
      {
        text: "Report",
        style: "destructive",
        onPress: () => {
          Alert.alert("Report User", "Why are you reporting this user?", [
            { text: "Cancel", style: "cancel" },
            { text: "Hate Speech", onPress: () => handleReport("HATE_SPEECH") },
            { text: "Profanity", onPress: () => handleReport("PROFANITY") },
            { text: "Spam", onPress: () => handleReport("SPAM") },
            { text: "Harassment", onPress: () => handleReport("HARASSMENT") },
            { text: "Other", onPress: () => handleReport("OTHER") },
          ]);
        },
      },
    ]);
  }, [participantId, participantName, navigation, queryClient, handleReport]);

  const handleVideoCall = useCallback(() => {
    Alert.alert(
      "Development Build Required",
      "Video calling is not available in Expo Go.\n\nTo use video calls, you need to build a development version:\n\n1. Run: eas build --profile development --platform ios\n2. Install the build on your device\n3. Run: npx expo start --dev-client\n\nSee BUILD_VIDEO_CALL_iOS.md for details.",
      [{ text: "OK" }]
    );
  }, []);

  useEffect(() => {
    navigation.setOptions({
      title: participantName,
      headerStyle: {
        backgroundColor: "#111827",
      },
      headerTintColor: "#f9fafb",
      headerTitleStyle: {
        color: "#f9fafb",
        fontWeight: "700",
      },
      headerRight: () => (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TouchableOpacity
            onPress={handleVideoCall}
            style={{ marginRight: 8, padding: 8 }}
          >
            <Ionicons name="videocam-outline" size={26} color="#f9fafb" />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={showMenu}
            style={{ marginRight: 16, padding: 8 }}
          >
            <Ionicons name="ellipsis-vertical" size={28} color="#f9fafb" />
          </TouchableOpacity>
        </View>
      ),
    });
  }, [navigation, participantName, showMenu, handleVideoCall]);

  useEffect(() => {
    const subs: Array<{ unsubscribe: () => void }> = [];

    const subMsg = wsService.subscribe(
      NEW_MESSAGE_TOPIC(conversationId),
      (frame) => {
        try {
          const payload = JSON.parse(frame.body);
          if (!payload) return;
          queryClient.setQueryData<Message[]>(
            ["messages", conversationId],
            (old = []) => {
              const exists = old.some((m) => m.id === payload.id);
              if (exists) return old;
              const filtered = old.filter(
                (m) =>
                  !(
                    m.id > 1000000000000 &&
                    m.text === payload.text &&
                    m.senderId === payload.senderId
                  )
              );
              return [...filtered, payload];
            }
          );
          queryClient.invalidateQueries({ queryKey: ["conversations"] });
          requestAnimationFrame(() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          );
        } catch {}
      }
    );
    if (subMsg) subs.push(subMsg);

    const subTyping = wsService.subscribe(
      TYPING_TOPIC(conversationId),
      (frame) => {
        try {
          const payload = JSON.parse(frame.body);
          if (payload?.typing === true) {
            setIsPartnerTyping(true);
            if (typingTimeoutRef.current)
              clearTimeout(typingTimeoutRef.current);
            typingTimeoutRef.current = setTimeout(
              () => setIsPartnerTyping(false),
              2000
            );
          } else {
            setIsPartnerTyping(false);
          }
        } catch {}
      }
    );
    if (subTyping) subs.push(subTyping);

    return () => subs.forEach((s) => s.unsubscribe());
  }, [conversationId, queryClient]);

  useEffect(() => {
    if (!messages.length) return;
    const lastId = messages[messages.length - 1].id;
    wsService.appSend(`/conversations/${conversationId}/read`, {
      lastReadMessageId: lastId,
    });
  }, [messages, conversationId]);

  const handleSend = useCallback(async () => {
    const text = input.trim();
    if (!text || !user) return;
    setInput("");

    const tempId = Date.now();
    const optimistic: Message = {
      id: tempId,
      conversationId,
      senderId: user.id,
      text,
      createdAt: new Date().toISOString(),
    };
    queryClient.setQueryData<Message[]>(
      ["messages", conversationId],
      (old = []) => [...old, optimistic]
    );
    requestAnimationFrame(() =>
      flatListRef.current?.scrollToEnd({ animated: true })
    );

    try {
      await sendMessage({ conversationId, text });
    } catch (e) {
      queryClient.setQueryData<Message[]>(
        ["messages", conversationId],
        (old = []) => old.filter((m) => m.id !== tempId)
      );
    }
  }, [input, conversationId, sendMessage, queryClient, user]);

  const handleTyping = useCallback(
    (text: string) => {
      setInput(text);
      wsService.appSend(`/conversations/${conversationId}/typing`, {
        typing: true,
      });
    },
    [conversationId]
  );

  const renderItem = useCallback(
    ({ item }: { item: Message }) => {
      const isMe = user ? item.senderId === user.id : false;
      return (
        <View style={[styles.messageRow, isMe ? styles.me : styles.them]}>
          <Text style={isMe ? styles.messageTextMe : styles.messageText}>
            {item.text}
          </Text>
          <Text style={styles.messageTime}>
            {new Date(item.createdAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      );
    },
    [user]
  );

  const keyExtractor = useCallback((item: Message) => {
    return `msg-${item.id}`;
  }, []);

  const contentContainerStyle = useMemo(() => ({ padding: 16 }), []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View style={styles.container}>
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={keyExtractor}
            renderItem={renderItem}
            contentContainerStyle={contentContainerStyle}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
            removeClippedSubviews={true}
            maxToRenderPerBatch={10}
            windowSize={5}
            initialNumToRender={15}
          />
          {isPartnerTyping && (
            <View style={styles.typingIndicator}>
              <Text style={styles.typingText}>
                {participantName} is typing...
              </Text>
            </View>
          )}
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              placeholder="Type a message"
              placeholderTextColor="#6b7280"
              onChangeText={handleTyping}
              multiline={false}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
              <Text style={styles.sendText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#111827",
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#111827",
  },
  messageRow: {
    marginBottom: 12,
    maxWidth: "80%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  me: {
    backgroundColor: "#6366f1",
    alignSelf: "flex-end",
  },
  them: {
    backgroundColor: "#1f2937",
    borderWidth: 1,
    borderColor: "#374151",
  },
  messageText: {
    color: "#f9fafb",
    fontSize: 15,
    lineHeight: 22,
  },
  messageTextMe: {
    color: "#fff",
    fontSize: 15,
    lineHeight: 22,
  },
  messageTime: {
    fontSize: 11,
    color: "#9ca3af",
    marginTop: 4,
    alignSelf: "flex-end",
  },
  typingIndicator: {
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  typingText: {
    fontSize: 13,
    color: "#9ca3af",
    fontStyle: "italic",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#374151",
    backgroundColor: "#1f2937",
  },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1.5,
    borderColor: "#374151",
    borderRadius: 16,
    paddingHorizontal: 16,
    marginRight: 12,
    backgroundColor: "#111827",
    color: "#f9fafb",
    fontSize: 15,
  },
  sendButton: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
  },
  sendText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});

export default ChatScreen;
