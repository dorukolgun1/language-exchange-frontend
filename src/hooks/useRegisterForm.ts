import { useState } from "react";
import { Language, Proficiency, Nationality } from "../types";

interface RegisterFormData {
  email: string;
  displayName: string;
  password: string;
  nationality?: Nationality;
  age: string;
  photo: string | null;
  knownLanguages: Language[];
  learningLanguages: Language[];
  proficiency: Proficiency;
}

interface FormErrors {
  [key: string]: string;
}

export const useRegisterForm = () => {
  const [formData, setFormData] = useState<RegisterFormData>({
    email: "",
    displayName: "",
    password: "",
    age: "",
    photo: null,
    knownLanguages: [],
    learningLanguages: [],
    proficiency: Proficiency.BEGINNER,
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = <K extends keyof RegisterFormData>(
    field: K,
    value: RegisterFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.displayName.trim()) {
      newErrors.displayName = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.password.trim()) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!formData.nationality) {
      newErrors.nationality = "Nationality is required";
    }

    if (!formData.age.trim()) {
      newErrors.age = "Age is required";
    } else {
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 13 || ageNum > 120) {
        newErrors.age = "Age must be between 13 and 120";
      }
    }

    if (!formData.photo) {
      newErrors.photo = "Please upload a profile photo";
    }

    if (formData.knownLanguages.length === 0) {
      newErrors.knownLanguages =
        "Please select at least one language you speak";
    }

    if (formData.learningLanguages.length === 0) {
      newErrors.learningLanguages =
        "Please select at least one language you're learning";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const toggleLanguage = (lang: Language, isKnown: boolean) => {
    const field = isKnown ? "knownLanguages" : "learningLanguages";
    const current = formData[field];

    setFormData((prev) => ({
      ...prev,
      [field]: current.includes(lang)
        ? current.filter((l) => l !== lang)
        : [...current, lang],
    }));

    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return {
    formData,
    errors,
    updateField,
    validate,
    toggleLanguage,
  };
};
