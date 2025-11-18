import * as FileSystem from "expo-file-system/legacy";

export const imageToBase64 = async (uri: string): Promise<string | null> => {
  if (
    uri.startsWith("http://") ||
    uri.startsWith("https://") ||
    uri.startsWith("data:")
  ) {
    return null;
  }

  if (!uri.startsWith("file://") && !uri.startsWith("content://")) {
    return null;
  }

  try {
    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const type = uri.toLowerCase().includes(".png")
      ? "image/png"
      : "image/jpeg";
    return `data:${type};base64,${base64}`;
  } catch {
    return null;
  }
};
