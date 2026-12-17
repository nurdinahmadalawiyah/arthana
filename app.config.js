const { dependencies } = require("./package.json");

module.exports = ({ config }) => {
  // Keep Expo Go usable during UI slicing until the Firebase SDK is installed.
  if (!dependencies["@react-native-firebase/app"]) return config;

  return {
    ...config,
    android: {
      ...config.android,
      googleServicesFile: process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
    },
    ios: {
      ...config.ios,
      googleServicesFile: process.env.GOOGLE_SERVICE_INFO_PLIST || "./GoogleService-Info.plist",
    },
    plugins: [
      ...(config.plugins ?? []),
      "@react-native-firebase/app",
      ["expo-build-properties", { ios: { useFrameworks: "dynamic" } }],
    ],
  };
};
