import { useRef } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { AppModal } from "@/components/AppModal";
import { generalColors } from "@/theme";

type Props = {
  visible: boolean;
  total: number;
  disabled?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function DownloadAllImagesModal({ visible, total, disabled, onClose, onConfirm }: Props) {
  const pendingDownload = useRef<(() => void) | null>(null);
  const finishConfirmation = () => {
    const action = pendingDownload.current;
    pendingDownload.current = null;
    action?.();
  };
  const confirm = () => {
    if (disabled || !total || pendingDownload.current) return;
    pendingDownload.current = onConfirm;
    onClose();
    // Dismiss this modal before the queue can present the iOS photo permission dialog.
    if (Platform.OS !== "ios") finishConfirmation();
  };
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      onDismiss={finishConfirmation}
      title="¿Descargar todas las imágenes?"
      size="small"
      showCloseButton
      footer={
        <View style={styles.actions}>
          <Pressable style={styles.cancelButton} accessibilityRole="button" onPress={onClose}>
            <Text style={styles.cancelText}>Cancelar</Text>
          </Pressable>
          <Pressable style={styles.confirmButton} accessibilityRole="button" disabled={disabled || !total} onPress={confirm}>
            <Text style={styles.confirmText}>Confirmar descarga</Text>
          </Pressable>
        </View>
      }
    >
      <Text style={styles.message}>
        No seleccionaste ninguna imagen. Si continúas, se solicitará la descarga
        de todas las imágenes de esta propiedad.
      </Text>
      <Text style={styles.total} accessibilityLiveRegion="polite">
        Total: {total} {total === 1 ? "imagen" : "imágenes"}
      </Text>
    </AppModal>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: "row", gap: 10 },
  cancelButton: { padding: 12, borderWidth: 1, borderColor: generalColors.greenTitle, borderRadius: 10 },
  cancelText: { color: generalColors.greenTitle, fontWeight: "600" },
  confirmButton: { flex: 1, justifyContent: "center", alignItems: "center", padding: 12, borderRadius: 10, backgroundColor: generalColors.greenTitle },
  confirmText: { color: "#fff", fontWeight: "600" },
  message: { color: generalColors.text, fontSize: 15, lineHeight: 22, marginBottom: 16 },
  total: { color: generalColors.greenTitle, fontSize: 15, fontWeight: "600" },
});
