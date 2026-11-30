import { useEffect, useRef, useState } from "react";
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { generalColors } from "@/theme";
import {
  PROPERTY_IMAGES_ALBUM,
  type PropertyPhotoPermission,
} from "../hooks/useDownloadImages";

type Props = {
  permission: PropertyPhotoPermission | null;
  onContinue: () => void;
  onCancel: () => void;
};

export function PropertyPhotosPermissionModal({
  permission,
  onContinue,
  onCancel,
}: Props) {
  const [closing, setClosing] = useState(false);
  const pendingAction = useRef<(() => void) | null>(null);

  useEffect(() => {
    setClosing(false);
    pendingAction.current = null;
  }, [permission]);

  const finishClosing = () => {
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  };

  const close = (action: () => void) => {
    if (closing || pendingAction.current) return;
    pendingAction.current = action;
    setClosing(true);
    // iOS must finish dismissing this modal before presenting its permission dialog.
    if (Platform.OS !== "ios") finishClosing();
  };

  return (
    <Modal
      visible={permission !== null && !closing}
      transparent
      animationType="fade"
      onDismiss={finishClosing}
      onRequestClose={() => close(onCancel)}
    >
      <View style={styles.overlay}>
        <View style={styles.panel} accessibilityViewIsModal>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.title} accessibilityRole="header">
              Guardar imágenes en tus fotos
            </Text>
            <Text style={styles.body}>
              Usaremos el permiso de fotos para guardar las imágenes de
              propiedades que elijas descargar.
            </Text>
            {permission === "save" && (
              <Text style={styles.notice}>
                Como no tenemos acceso completo, el siguiente permiso será solo
                para guardar las imágenes en tu galería.
              </Text>
            )}
            <View style={styles.option}>
              <Text style={styles.optionTitle}>Acceso completo</Text>
              <Text style={styles.body}>
                Permite buscar o crear el álbum «{PROPERTY_IMAGES_ALBUM}» y
                guardar ahí tus descargas.
              </Text>
            </View>
            <View style={styles.option}>
              <Text style={styles.optionTitle}>
                Acceso limitado o solo para guardar
              </Text>
              <Text style={styles.body}>
                Las imágenes se guardarán directamente en tu galería, sin crear
                ni utilizar el álbum. Si hace falta, te pediremos un permiso
                adicional solo para guardar fotos.
              </Text>
            </View>
            <Text style={styles.body}>
              Al continuar, tu dispositivo mostrará las opciones de permiso
              disponibles. Puedes cancelar esta descarga.
            </Text>
            <Pressable
              accessibilityRole="button"
              style={styles.continueButton}
              onPress={() => close(onContinue)}
            >
              <Text style={styles.continueText}>Continuar</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={styles.cancelButton}
              onPress={() => close(onCancel)}
            >
              <Text style={styles.cancelText}>Cancelar descarga</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  panel: {
    width: "100%",
    maxWidth: 460,
    maxHeight: "90%",
    borderRadius: 20,
    backgroundColor: generalColors.surface,
  },
  content: { padding: 24, gap: 16 },
  title: { color: generalColors.greenTitle, fontSize: 22, fontWeight: "700" },
  body: { color: generalColors.text, fontSize: 15, lineHeight: 22 },
  notice: {
    color: generalColors.greenTitle,
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "600",
  },
  option: {
    backgroundColor: generalColors.surfaceSoft,
    borderRadius: 12,
    padding: 16,
    gap: 6,
  },
  optionTitle: {
    color: generalColors.greenTitle,
    fontSize: 16,
    fontWeight: "600",
  },
  continueButton: {
    minHeight: 48,
    borderRadius: 12,
    padding: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: generalColors.greenTitle,
  },
  continueText: { color: generalColors.white, fontSize: 16, fontWeight: "600" },
  cancelButton: {
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
  },
  cancelText: {
    color: generalColors.textMuted,
    fontSize: 16,
    fontWeight: "600",
  },
});
