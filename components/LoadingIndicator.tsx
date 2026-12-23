import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { textSize } from "@/theme/typography";

export function LoadingIndicator({ message }: { message: string }) {
  return (
    <View style={styles.container} accessibilityState={{ busy: true }}>
      <ActivityIndicator size="large" color="#0c6740" accessibilityLabel={message} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minHeight: 88, paddingVertical: 20, alignItems: "center", justifyContent: "center", gap: 8 },
  message: { color: "#717171", fontSize: textSize.caption, textAlign: "center" },
});
