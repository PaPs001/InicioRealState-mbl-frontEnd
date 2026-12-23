import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { LoadingIndicator } from "@/components/LoadingIndicator";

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
    return <LoadingIndicator message={message} />;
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
});
