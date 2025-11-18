import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Dimensions,
} from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
} from "react-native-reanimated";
import { useDiscovery } from "../hooks/useDiscovery";
import { useLike, usePass } from "../hooks/useMatches";
import { DiscoveryCard } from "../components/DiscoveryCard";
import { Loading } from "../components/Loading";
import { DiscoveryFilters } from "../components/DiscoveryFilters";
import { UserProfileModal } from "../components/UserProfileModal";
import { notificationService } from "../services/notifications";
import { User, DiscoveryParams } from "../types";

const { width, height } = Dimensions.get("window");

const DiscoveryScreen = () => {
  const [filters, setFilters] = useState<DiscoveryParams>({ limit: 20 });
  const { data: users, isLoading, refetch } = useDiscovery(filters);
  const likeMutation = useLike();
  const passMutation = usePass();
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [profileModalUserId, setProfileModalUserId] = useState<number | null>(
    null
  );

  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const cardRotation = useSharedValue(0);
  const opacity = useSharedValue(1);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleLike = async (user: User) => {
    try {
      const match = await likeMutation.mutateAsync({ targetUserId: user.id });
      if (match) {
        Alert.alert(
          "🎉 It's a Match!",
          `You and ${user.displayName} liked each other!`,
          [{ text: "Awesome!" }]
        );
        notificationService
          .sendMatchNotification(user.displayName)
          .catch(() => {});
      }
      if (users && activeIndex < users.length - 1) {
        setActiveIndex(activeIndex + 1);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to like user. Please try again.");
    }
  };

  const handlePass = async (user: User) => {
    try {
      await passMutation.mutateAsync({ targetUserId: user.id });
      if (users && activeIndex < users.length - 1) {
        setActiveIndex(activeIndex + 1);
      }
    } catch (error) {
      Alert.alert("Error", "Failed to pass user. Please try again.");
    }
  };

  useEffect(() => {
    setActiveIndex(0);
    translateX.value = 0;
    translateY.value = 0;
    cardRotation.value = 0;
    opacity.value = 1;
  }, [users]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      translateX.value = event.translationX;
      translateY.value = event.translationY;
      cardRotation.value = (event.translationX / width) * 10;
    })
    .onEnd((event) => {
      const threshold = width * 0.3;

      if (Math.abs(event.translationX) > threshold) {
        const swipeDirection = event.translationX > 0 ? "like" : "pass";

        translateX.value = withSpring(
          swipeDirection === "like" ? width : -width
        );
        translateY.value = withSpring(0);
        opacity.value = withSpring(0);

        if (users && users[activeIndex]) {
          const currentUser = users[activeIndex];
          if (swipeDirection === "like") {
            runOnJS(handleLike)(currentUser);
          } else {
            runOnJS(handlePass)(currentUser);
          }
        }
      } else {
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
        cardRotation.value = withSpring(0);
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${cardRotation.value}deg` },
    ],
    opacity: opacity.value,
  }));

  if (isLoading && !users) {
    return <Loading />;
  }

  const filterCount =
    (filters.known?.length || 0) +
    (filters.learning?.length || 0) +
    (filters.minLevel ? 1 : 0) +
    (filters.maxLevel ? 1 : 0);

  const currentUser = users && users[activeIndex];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Discover</Text>
          <Text style={styles.subtitle}>
            {users ? `${users.length} language partners` : "Find your match"}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, filterCount > 0 && styles.filterBtnActive]}
          onPress={() => setShowFilters(true)}
        >
          <Text style={styles.filterIcon}>⚙️</Text>
          {filterCount > 0 && (
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{filterCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <DiscoveryFilters
        visible={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={(newFilters) => setFilters({ ...filters, ...newFilters })}
      />

      {profileModalUserId && (
        <UserProfileModal
          visible={!!profileModalUserId}
          userId={profileModalUserId}
          onClose={() => setProfileModalUserId(null)}
        />
      )}

      {currentUser ? (
        <>
          <View style={styles.cardContainer}>
            <GestureDetector gesture={panGesture}>
              <Animated.View style={animatedCardStyle}>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => setProfileModalUserId(currentUser.id)}
                >
                  <DiscoveryCard user={currentUser} />
                </TouchableOpacity>
              </Animated.View>
            </GestureDetector>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.passBtn]}
              onPress={() => handlePass(currentUser)}
              activeOpacity={0.7}
            >
              <Text style={styles.passIcon}>✕</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.likeBtn]}
              onPress={() => handleLike(currentUser)}
              activeOpacity={0.7}
            >
              <Text style={styles.likeIcon}>♥</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              {activeIndex + 1} / {users.length}
            </Text>
          </View>
        </>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🌍</Text>
          <Text style={styles.emptyText}>All caught up!</Text>
          <Text style={styles.emptySubtext}>
            Check back later for more language partners
          </Text>
          <TouchableOpacity
            style={styles.refreshBtn}
            onPress={onRefresh}
            disabled={refreshing}
          >
            <Text style={styles.refreshBtnText}>Refresh</Text>
          </TouchableOpacity>
        </View>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  headerLeft: {
    flex: 1,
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
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#1f2937",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#374151",
    position: "relative",
  },
  filterBtnActive: {
    backgroundColor: "#6366f1",
    borderColor: "#6366f1",
  },
  filterIcon: {
    fontSize: 22,
  },
  filterBadge: {
    position: "absolute",
    top: -6,
    right: -6,
    backgroundColor: "#ef4444",
    borderRadius: 12,
    minWidth: 24,
    height: 24,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
    borderWidth: 2,
    borderColor: "#111827",
  },
  filterBadgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "800",
  },
  cardContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 0,
    paddingTop: 40,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 24,
    paddingHorizontal: 60,
    gap: 60,
  },
  actionBtn: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  passBtn: {
    backgroundColor: "#dc2626",
  },
  likeBtn: {
    backgroundColor: "#16a34a",
  },
  passIcon: {
    fontSize: 36,
    color: "#fff",
    fontWeight: "100",
  },
  likeIcon: {
    fontSize: 36,
    color: "#fff",
  },
  footer: {
    paddingBottom: 20,
    alignItems: "center",
  },
  footerText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#9ca3af",
  },
  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 24,
    fontWeight: "800",
    color: "#d1d5db",
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 16,
    color: "#9ca3af",
    textAlign: "center",
    lineHeight: 24,
    marginBottom: 24,
  },
  refreshBtn: {
    backgroundColor: "#6366f1",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 24,
  },
  refreshBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default DiscoveryScreen;
