import { User } from "../types";

export function isProfileIncomplete(user: User | null): boolean {
  if (!user) return false;
  return (
    !user.profilePhotoUrl ||
    !user.age ||
    !user.nationality ||
    !user.knownLanguages?.length ||
    !user.learningLanguages?.length
  );
}

