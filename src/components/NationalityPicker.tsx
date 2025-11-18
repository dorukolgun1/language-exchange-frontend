import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Nationality } from "../types";
import { AVAILABLE_NATIONALITIES } from "../constants/selectors";

interface NationalityPickerProps {
  value?: Nationality;
  onChange: (nationality: Nationality) => void;
  error?: string;
}

export const NationalityPicker: React.FC<NationalityPickerProps> = ({
  value,
  onChange,
  error,
}) => {
  const handlePress = () => {
    const buttons = AVAILABLE_NATIONALITIES.map((nat) => ({
      text: nat,
      onPress: () => onChange(nat),
    }));
    Alert.alert("Select Nationality", "", buttons, {
      cancelable: true,
    });
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={handlePress}
        style={[styles.input, error && styles.inputError]}
      >
        <Text style={[styles.inputText, !value && styles.inputPlaceholder]}>
          {value || "Nationality *"}
        </Text>
      </TouchableOpacity>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  input: {
    borderWidth: 1.5,
    borderColor: "#374151",
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    backgroundColor: "#1f2937",
  },
  inputError: {
    borderColor: "#ef4444",
  },
  inputText: {
    color: "#f9fafb",
    fontSize: 16,
  },
  inputPlaceholder: {
    color: "#9ca3af",
  },
  error: {
    fontSize: 13,
    color: "#f87171",
    marginTop: 4,
  },
});
