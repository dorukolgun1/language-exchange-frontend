export default {
  expo: {
    name: "LangX",
    slug: "langx-mobile",
    version: "1.0.0",
    orientation: "portrait",
    userInterfaceStyle: "light",
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.langx.mobile",
    },
    android: {
      package: "com.langx.mobile",
    },
    extra: {
      API_BASE_URL: process.env.API_BASE_URL || "http://localhost:8080",
      AGORA_APP_ID: process.env.AGORA_APP_ID || "",
    },
  },
};
