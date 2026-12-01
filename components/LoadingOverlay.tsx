import { ActivityIndicator, Modal, StyleSheet, Text, View } from "react-native";

import { generalColors } from "@/theme";

type LoadingOverlayProps = {
  visible: boolean;
  message?: string;
  inline?: boolean;
};

export function LoadingOverlay({
  visible,
  message = "Cargando...",
  inline = false,
}: LoadingOverlayProps) {
  const content = (
    <View
      style={[styles.overlay, inline && styles.inlineOverlay]}
      onStartShouldSetResponder={() => true}
      accessibilityViewIsModal
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={message || "Cargando"}
      accessibilityState={{ busy: true }}
    >
      <ActivityIndicator size="large" color={generalColors.greenTitle} />
      {message ? (
        <Text adjustsFontSizeToFit numberOfLines={2} style={styles.message}>
          {message}
        </Text>
      ) : null}
    </View>
  );
  if (inline) return visible ? content : null;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      presentationStyle="overFullScreen"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={() => {}}
    >
      {content}
    </Modal>
  );
}

const styles = StyleSheet.create({
  inlineOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.65)",
    padding: 24,
  },
  message: {
    marginTop: 12,
    color: generalColors.greenTitle,
    fontSize: 16,
    textAlign: "center",
  },
});
