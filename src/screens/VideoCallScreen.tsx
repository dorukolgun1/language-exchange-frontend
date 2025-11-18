import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  PermissionsAndroid,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation";
import {
  RtcSurfaceView,
  VideoSourceType,
  IRtcEngineEventHandler,
} from "react-native-agora";
import { agoraService } from "../services/agora";
import { videocallApi } from "../api/videocall";
import { useAuth } from "../hooks/useAuth";
import { Ionicons } from "@expo/vector-icons";

type Props = NativeStackScreenProps<RootStackParamList, "VideoCall">;

const VideoCallScreen = ({ route, navigation }: Props) => {
  const { participantId, participantName, conversationId } = route.params || {
    participantId: 0,
    participantName: "",
    conversationId: 0,
  };
  const { user } = useAuth();

  const [isJoined, setIsJoined] = useState(false);
  const [remoteUid, setRemoteUid] = useState<number | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const requestPermissions = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);

        const cameraGranted =
          granted["android.permission.CAMERA"] ===
          PermissionsAndroid.RESULTS.GRANTED;
        const audioGranted =
          granted["android.permission.RECORD_AUDIO"] ===
          PermissionsAndroid.RESULTS.GRANTED;

        if (!cameraGranted || !audioGranted) {
          Alert.alert(
            "Permissions Required",
            "Camera and microphone permissions are required for video calls"
          );
          return false;
        }
        return true;
      } catch (err) {
        console.warn("Permission request error:", err);
        return false;
      }
    }
    return true;
  };

  const setupVideoCall = useCallback(async () => {
    try {
      setIsLoading(true);

      const hasPermissions = await requestPermissions();
      if (!hasPermissions) {
        navigation.goBack();
        return;
      }

      await agoraService.initialize();

      const channelName = `conversation_${conversationId}`;

      let token: string | null = null;
      try {
        const tokenResponse = await videocallApi.getToken({
          channelName,
          uid: user?.id || 0,
        });
        token = tokenResponse.token;
      } catch (error) {
        console.log("Failed to get token, joining without token:", error);
      }

      const engine = agoraService.getEngine();
      if (!engine) {
        throw new Error("Engine not initialized");
      }

      const eventHandler: IRtcEngineEventHandler = {
        onJoinChannelSuccess: () => {
          console.log("Successfully joined channel");
          setIsJoined(true);
          setIsLoading(false);
        },
        onUserJoined: (connection, uid) => {
          console.log("Remote user joined:", uid);
          setRemoteUid(uid);
        },
        onUserOffline: (connection, uid) => {
          console.log("Remote user left:", uid);
          setRemoteUid(null);
        },
        onError: (err, msg) => {
          console.error("Agora error:", err, msg);
        },
      };

      engine.registerEventHandler(eventHandler);

      await agoraService.joinChannel(token, channelName, user?.id || 0);
    } catch (error) {
      console.error("Failed to setup video call:", error);
      Alert.alert("Error", "Failed to start video call");
      setIsLoading(false);
      navigation.goBack();
    }
  }, [conversationId, user, navigation]);

  useEffect(() => {
    setupVideoCall();

    return () => {
      agoraService.leaveChannel();
    };
  }, [setupVideoCall]);

  const handleEndCall = useCallback(async () => {
    try {
      await agoraService.leaveChannel();
      navigation.goBack();
    } catch (error) {
      console.error("Failed to end call:", error);
      navigation.goBack();
    }
  }, [navigation]);

  const handleToggleAudio = useCallback(async () => {
    const newMutedState = !isAudioMuted;
    await agoraService.muteLocalAudio(newMutedState);
    setIsAudioMuted(newMutedState);
  }, [isAudioMuted]);

  const handleToggleVideo = useCallback(async () => {
    const newMutedState = !isVideoMuted;
    await agoraService.muteLocalVideo(newMutedState);
    setIsVideoMuted(newMutedState);
  }, [isVideoMuted]);

  const handleSwitchCamera = useCallback(async () => {
    await agoraService.switchCamera();
  }, []);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#6366f1" />
          <Text style={styles.loadingText}>Connecting...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.videoContainer}>
        {isJoined && remoteUid ? (
          <RtcSurfaceView
            style={styles.remoteVideo}
            canvas={{
              uid: remoteUid,
              sourceType: VideoSourceType.VideoSourceRemote,
            }}
          />
        ) : (
          <View style={styles.waitingView}>
            <Ionicons name="person" size={80} color="#6b7280" />
            <Text style={styles.waitingText}>
              Waiting for {participantName}...
            </Text>
          </View>
        )}

        {isJoined && !isVideoMuted && (
          <View style={styles.localVideoContainer}>
            <RtcSurfaceView
              style={styles.localVideo}
              canvas={{
                uid: 0,
                sourceType: VideoSourceType.VideoSourceCamera,
              }}
            />
          </View>
        )}

        <View style={styles.nameOverlay}>
          <Text style={styles.participantName}>{participantName}</Text>
        </View>

        <View style={styles.controlsContainer}>
          <TouchableOpacity
            style={[styles.controlButton, isAudioMuted && styles.mutedButton]}
            onPress={handleToggleAudio}
          >
            <Ionicons
              name={isAudioMuted ? "mic-off" : "mic"}
              size={28}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, styles.endCallButton]}
            onPress={handleEndCall}
          >
            <Ionicons name="call" size={28} color="#fff" />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.controlButton, isVideoMuted && styles.mutedButton]}
            onPress={handleToggleVideo}
          >
            <Ionicons
              name={isVideoMuted ? "videocam-off" : "videocam"}
              size={28}
              color="#fff"
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.controlButton}
            onPress={handleSwitchCamera}
          >
            <Ionicons name="camera-reverse" size={28} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#111827",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#f9fafb",
  },
  videoContainer: {
    flex: 1,
    position: "relative",
  },
  remoteVideo: {
    flex: 1,
    backgroundColor: "#000",
  },
  waitingView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1f2937",
  },
  waitingText: {
    marginTop: 16,
    fontSize: 18,
    color: "#f9fafb",
    fontWeight: "500",
  },
  localVideoContainer: {
    position: "absolute",
    top: 60,
    right: 20,
    width: 120,
    height: 160,
    borderRadius: 12,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#6366f1",
    backgroundColor: "#000",
  },
  localVideo: {
    flex: 1,
  },
  nameOverlay: {
    position: "absolute",
    top: 20,
    left: 20,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  participantName: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  controlsContainer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 20,
  },
  controlButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#374151",
    justifyContent: "center",
    alignItems: "center",
  },
  endCallButton: {
    backgroundColor: "#ef4444",
    width: 70,
    height: 70,
    borderRadius: 35,
  },
  mutedButton: {
    backgroundColor: "#991b1b",
  },
});

export default VideoCallScreen;
