import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  BackHandler,
} from "react-native";
import { useAuth } from "../hooks/useAuth";
import { usersApi } from "../api/users";
import { Card } from "../components/Card";
import { Input } from "../components/Input";
import { PhotoUploader } from "../components/PhotoUploader";
import { LanguageSelector } from "../components/LanguageSelector";
import { LanguageProficiencySelector } from "../components/LanguageProficiencySelector";
import { NationalityPicker } from "../components/NationalityPicker";
import { Language, Proficiency } from "../types";
import { AVAILABLE_LANGUAGES } from "../constants/selectors";
import { imageToBase64 } from "../utils/imageUtils";

const SetupProfileScreen = () => {
  const { user, refreshUser, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [age, setAge] = useState("");
  const [nationality, setNationality] = useState(user?.nationality);
  const [known, setKnown] = useState<Language[]>(user?.knownLanguages || []);
  const [learning, setLearning] = useState<Language[]>(
    user?.learningLanguages || []
  );
  const [knownProficiencies, setKnownProficiencies] = useState<
    Partial<Record<Language, Proficiency>>
  >({});
  const [bio, setBio] = useState("");

  useEffect(() => {
    if (user) {
      setPhoto(user.profilePhotoUrl || null);
      setAge(user.age?.toString() || "");
      setNationality(user.nationality);
      setBio(user.bio || "");
      const knownLangs = user.knownLanguages || [];
      setKnown(knownLangs);
      setLearning(user.learningLanguages || []);
      const proficiencies: Partial<Record<Language, Proficiency>> = {};
      knownLangs.forEach((lang) => {
        proficiencies[lang] = Proficiency.BEGINNER;
      });
      setKnownProficiencies(proficiencies);
    }
  }, [user]);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        Alert.alert(
          "Profile Incomplete",
          "Please complete all required fields."
        );
        return true;
      }
    );
    return () => backHandler.remove();
  }, []);

  const handleSave = async () => {
    if (
      !photo ||
      !age ||
      !nationality ||
      known.length === 0 ||
      learning.length === 0
    ) {
      Alert.alert("Incomplete Information", "Please fill all required fields.");
      return;
    }
    if (!user) return;

    setLoading(true);
    try {
      let photoUrl: string | null = photo;
      if (
        photo &&
        (photo.startsWith("file://") || photo.startsWith("content://"))
      ) {
        try {
          const base64 = await Promise.race([
            imageToBase64(photo),
            new Promise<string | null>((_, reject) =>
              setTimeout(
                () => reject(new Error("Image conversion timeout")),
                15000
              )
            ),
          ] as [Promise<string | null>, Promise<string | null>]);
          photoUrl = base64 || photo;
        } catch {
          photoUrl = null;
        }
      }

      if (
        photoUrl &&
        photoUrl.startsWith("data:") &&
        photoUrl.length > 1000000
      ) {
        Alert.alert(
          "Image Too Large",
          "The image is too large. Please choose a smaller image or skip photo upload."
        );
        photoUrl = null;
      }

      const updateData: any = {
        displayName: user?.displayName || "User",
        knownLanguages: known,
        learningLanguages: learning,
        proficiency: Proficiency.BEGINNER,
        age: parseInt(age),
        nationality,
      };

      if (bio.trim()) {
        updateData.bio = bio.trim();
      }

      if (
        photoUrl &&
        (photoUrl.startsWith("http://") ||
          photoUrl.startsWith("https://") ||
          (photoUrl.startsWith("data:") && photoUrl.length < 1000000))
      ) {
        updateData.profilePhotoUrl = photoUrl;
      }

      await usersApi.updateProfile(user.id, updateData);
      await refreshUser();
    } catch (err: any) {
      if (err?.response?.status === 401) {
        Alert.alert("Session Expired", "Please log in again.");
        logout();
        return;
      }

      let errorMessage = "Failed to save. Please try again.";
      if (err?.code === "ECONNABORTED" || err?.message?.includes("timeout")) {
        errorMessage =
          "Request timed out. Please try again or check your connection.";
      } else if (
        err?.code === "ERR_NETWORK" ||
        err?.message?.includes("Network Error")
      ) {
        errorMessage =
          "Network error. Please check your internet connection and try again.";
      } else if (err?.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err?.message) {
        errorMessage = err.message;
      }

      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Complete Your Profile</Text>
        </View>

        <PhotoUploader photo={photo} onPhotoChange={setPhoto} />

        <Card>
          <Input
            value={age}
            onChangeText={setAge}
            placeholder="Age *"
            keyboardType="numeric"
          />
          <NationalityPicker value={nationality} onChange={setNationality} />
          <Input
            value={bio}
            onChangeText={setBio}
            placeholder="Bio (optional)"
            multiline
            numberOfLines={4}
            style={{ minHeight: 100, textAlignVertical: "top" }}
          />
        </Card>

        <LanguageSelector
          title="Languages I Speak *"
          languages={AVAILABLE_LANGUAGES}
          selectedLanguages={known}
          onToggle={(lang) => {
            const newKnown = known.includes(lang)
              ? known.filter((l) => l !== lang)
              : [...known, lang];
            setKnown(newKnown);
            if (newKnown.includes(lang) && !knownProficiencies[lang]) {
              setKnownProficiencies({
                ...knownProficiencies,
                [lang]: Proficiency.BEGINNER,
              });
            } else if (!newKnown.includes(lang)) {
              const newProfs = { ...knownProficiencies };
              delete newProfs[lang];
              setKnownProficiencies(newProfs);
            }
          }}
        />

        <LanguageProficiencySelector
          languages={known}
          proficiencies={knownProficiencies}
          onProficiencyChange={(lang, prof) => {
            setKnownProficiencies({ ...knownProficiencies, [lang]: prof });
          }}
        />

        <LanguageSelector
          title="Languages I'm Learning *"
          languages={AVAILABLE_LANGUAGES}
          selectedLanguages={learning}
          onToggle={(lang) =>
            setLearning(
              learning.includes(lang)
                ? learning.filter((l) => l !== lang)
                : [...learning, lang]
            )
          }
        />

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleSave}
          disabled={loading}
        >
          <Text style={styles.btnText}>
            {loading ? "Saving..." : "Complete"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#111827" },
  scroll: { flex: 1 },
  header: { padding: 20 },
  title: { fontSize: 24, fontWeight: "700", color: "#f9fafb" },
  btn: {
    margin: 20,
    padding: 16,
    borderRadius: 12,
    backgroundColor: "#6366f1",
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default SetupProfileScreen;
