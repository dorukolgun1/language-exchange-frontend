import React, { useState, useEffect } from "react";
import { Alert } from "react-native";
import { useAuth } from "../hooks/useAuth";
import { usersApi } from "../api/users";
import { ProfileEditForm } from "../components/ProfileEditForm";
import { ProfileView } from "../components/ProfileView";
import { Language, Proficiency } from "../types";
import { imageToBase64 } from "../utils/imageUtils";

const ProfileScreen = () => {
  const { user, logout, refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [nationality, setNationality] = useState(user?.nationality);
  const [bio, setBio] = useState("");
  const [known, setKnown] = useState<Language[]>([]);
  const [learning, setLearning] = useState<Language[]>([]);
  const [level, setLevel] = useState<Proficiency>(Proficiency.BEGINNER);
  const [knownProficiencies, setKnownProficiencies] = useState<
    Partial<Record<Language, Proficiency>>
  >({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user && needsProfileCompletion()) setEditing(true);
    if (user) {
      console.log("ProfileScreen.useEffect - user:", {
        id: user.id,
        knownLanguages: user.knownLanguages,
        knownLanguageProficiencies: user.knownLanguageProficiencies,
        proficiency: user.proficiency,
      });
      setName(user.displayName || "");
      setAge(user.age?.toString() || "");
      setNationality(user.nationality);
      setPhoto(user.profilePhotoUrl || null);
      setLevel(user.proficiency);
      const knownLangs = user.knownLanguages || [];
      setKnown(knownLangs);
      setLearning(user.learningLanguages || []);
      const proficiencies: Partial<Record<Language, Proficiency>> = {};
      knownLangs.forEach((lang) => {
        proficiencies[lang] =
          user.knownLanguageProficiencies?.[lang] ||
          user.proficiency ||
          Proficiency.BEGINNER;
      });
      console.log("ProfileScreen.useEffect - proficiencies:", proficiencies);
      setKnownProficiencies(proficiencies);
    }
  }, [user]);

  function needsProfileCompletion(): boolean {
    if (!user) return false;
    return (
      !user.age ||
      !user.nationality ||
      !user.profilePhotoUrl ||
      (user.knownLanguages.length > 0 &&
        user.knownLanguages[0] === Language.ENGLISH &&
        user.learningLanguages.length > 0 &&
        user.learningLanguages[0] === Language.TURKISH)
    );
  }

  function toggleKnown(lang: Language) {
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
    setErrors({ ...errors, knownLanguages: "" });
  }

  function toggleLearning(lang: Language) {
    const newLearning = learning.includes(lang)
      ? learning.filter((l) => l !== lang)
      : [...learning, lang];
    setLearning(newLearning);
    setErrors({ ...errors, learningLanguages: "" });
  }

  function setLanguageProficiency(lang: Language, prof: Proficiency) {
    setKnownProficiencies({ ...knownProficiencies, [lang]: prof });
  }

  function clearError(key: string) {
    setErrors({ ...errors, [key]: "" });
  }

  function validateProfile(): boolean {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!age.trim()) {
      newErrors.age = "Age is required";
    } else {
      const ageNum = parseInt(age);
      if (isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
        newErrors.age = "Age must be between 13 and 120";
      }
    }
    if (!nationality) newErrors.nationality = "Nationality is required";
    if (known.length === 0)
      newErrors.knownLanguages = "Please select at least one language you know";
    if (learning.length === 0)
      newErrors.learningLanguages =
        "Please select at least one language you're learning";
    if (!photo) newErrors.photo = "Please upload a profile photo";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  async function save() {
    if (!validateProfile()) {
      Alert.alert(
        "Incomplete Profile",
        "Please fill in all required fields to complete your profile."
      );
      return;
    }
    if (!user) return;

    setLoading(true);
    try {
      console.log(
        "ProfileScreen.save - knownProficiencies:",
        knownProficiencies
      );
      const data: any = {
        displayName: name.trim(),
        knownLanguages: known,
        knownLanguageProficiencies: knownProficiencies,
        learningLanguages: learning,
        proficiency: level,
      };
      console.log("ProfileScreen.save - sending data:", JSON.stringify(data));
      if (age) {
        const ageNum = parseInt(age);
        if (ageNum >= 13 && ageNum <= 120) data.age = ageNum;
      }
      if (nationality) data.nationality = nationality;
      if (bio.trim()) {
        data.bio = bio.trim();
      }

      if (photo) {
        let photoUrl: string | null = photo;
        if (photo.startsWith("file://") || photo.startsWith("content://")) {
          try {
            photoUrl = (await imageToBase64(photo)) || photo;
          } catch {
            photoUrl = null;
          }
        }
        if (
          photoUrl &&
          (photoUrl.startsWith("http://") ||
            photoUrl.startsWith("https://") ||
            photoUrl.startsWith("data:"))
        ) {
          data.profilePhotoUrl = photoUrl;
        }
      }

      await usersApi.updateProfile(user.id, data);
      await refreshUser();
      setEditing(false);
      Alert.alert("Success", "Profile updated successfully!");
    } catch (err: any) {
      if (err?.response?.status === 401) {
        Alert.alert("Session Expired", "Please log in again.");
        logout();
        return;
      }
      const errorMessage =
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        err?.message ||
        "Failed to update profile. Please try again.";
      Alert.alert("Error", errorMessage);
    } finally {
      setLoading(false);
    }
  }

  function cancel() {
    if (needsProfileCompletion()) {
      Alert.alert(
        "Profile Incomplete",
        "Please complete your profile to continue. You can log out if needed.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Sign Out", onPress: logout, style: "destructive" },
        ]
      );
      return;
    }
    if (user) {
      setName(user.displayName || "");
      setAge(user.age?.toString() || "");
      setNationality(user.nationality);
      setBio(user.bio || "");
      setPhoto(user.profilePhotoUrl || null);
      setLevel(user.proficiency);
      setKnown(user.knownLanguages || []);
      setLearning(user.learningLanguages || []);
    }
    setEditing(false);
  }

  if (editing) {
    return (
      <ProfileEditForm
        name={name}
        age={age}
        nationality={nationality}
        photo={photo}
        bio={bio}
        known={known}
        learning={learning}
        level={level}
        knownProficiencies={knownProficiencies}
        errors={errors}
        loading={loading}
        isProfileIncomplete={needsProfileCompletion()}
        onNameChange={(text) => {
          setName(text);
          clearError("name");
        }}
        onAgeChange={(text) => {
          setAge(text);
          clearError("age");
        }}
        onNationalityChange={(nat) => {
          setNationality(nat);
          clearError("nationality");
        }}
        onPhotoChange={(uri) => {
          setPhoto(uri);
          clearError("photo");
        }}
        onBioChange={(text) => {
          setBio(text);
        }}
        onKnownToggle={toggleKnown}
        onLearningToggle={toggleLearning}
        onLevelChange={setLevel}
        onProficiencyChange={setLanguageProficiency}
        onSave={save}
        onCancel={cancel}
      />
    );
  }

  if (!user) return null;

  return (
    <ProfileView
      user={user}
      onEdit={() => setEditing(true)}
      onLogout={logout}
    />
  );
};

export default ProfileScreen;
