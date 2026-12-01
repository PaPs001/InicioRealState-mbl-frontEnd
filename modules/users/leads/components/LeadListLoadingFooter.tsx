import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { textSize } from "@/theme/typography";

type Props = {
  loading: boolean;
  hasLeads: boolean;
  error?: string | null;
  onRetry: () => void;
};

export function LeadListLoadingFooter({
  loading,
  hasLeads,
  error,
  onRetry,
}: Props) {
  if (loading) {
    const message = hasLeads ? "Cargando más leads..." : "Cargando leads...";
    return (
      <View style={styles.loadingFooter} accessibilityState={{ busy: true }}>
        <ActivityIndicator
          size="large"
          color="#0c6740"
          accessibilityLabel={message}
        />
        <Text style={styles.loadingFooterText}>{message}</Text>
      </View>
    );
  }
  if (error) {
    return (
      <View style={styles.loadingFooter}>
        <Text accessibilityRole="alert">{error}</Text>
        <Pressable accessibilityRole="button" onPress={onRetry}>
          <Text>Reintentar</Text>
        </Pressable>
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  loadingFooter: {
    minHeight: 88,
    paddingVertical: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  loadingFooterText: {
    color: "#717171",
    fontSize: textSize.caption,
    textAlign: "center",
  },
});
