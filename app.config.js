const { dependencies } = require("./package.json");
const fs = require("node:fs");

module.exports = ({ config }) => {
  if (!dependencies["@react-native-firebase/app"]) return config;
  const androidFile = process.env.GOOGLE_SERVICES_JSON || "./google-services.json";
  const iosFile = process.env.GOOGLE_SERVICE_INFO_PLIST || "./GoogleService-Info.plist";
  let googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  let iosCallback = false;
  try {
    const data = JSON.parse(fs.readFileSync(androidFile, "utf8"));
    const client = data.client.find(
      (item) => item.client_info.android_client_info?.package_name === config.android?.package
    );
    googleWebClientId ||= client?.oauth_client?.find((item) => item.client_type === 3)?.client_id;
    iosCallback = fs.readFileSync(iosFile, "utf8").includes("<key>REVERSED_CLIENT_ID</key>");
  } catch {
    // EAS supplies its platform files when building.
  }

  return {
    ...config,
    android: { ...config.android, googleServicesFile: androidFile },
    ios: { ...config.ios, googleServicesFile: iosFile },
    extra: {
      ...config.extra,
      googleWebClientId,
    },
    plugins: [
      ...(config.plugins ?? []),
      "@react-native-firebase/app",
      ...(dependencies["@react-native-firebase/auth"] ? ["@react-native-firebase/auth"] : []),
      ...(dependencies["@react-native-google-signin/google-signin"] && iosCallback
        ? ["@react-native-google-signin/google-signin"]
        : []),
      [
        "expo-build-properties",
        {
          android: {
            kotlinVersion: "2.4.0",
          },
          ios: {
            useFrameworks: "dynamic",
          },
        },
      ],
    ],
  };
};
