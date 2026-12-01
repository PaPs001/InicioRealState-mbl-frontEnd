module.exports = ({ config }) => ({
  ...config,
  plugins: [
    ...(config.plugins ?? []),
    "expo-sharing",
    [
      "react-native-maps",
      {
        androidGoogleMapsApiKey: process.env.MAPS_ANDROID_API_KEY,
        iosGoogleMapsApiKey: process.env.MAPS_IOS_API_KEY,
      },
    ],
  ],
});
