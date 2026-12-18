import { useRef } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  Text,
  View,
} from "react-native";
import { ChevronRight } from "lucide-react-native";
import { AppModal } from "@/components/AppModal";
import { generalColors } from "@/theme";
import type { templateList } from "../templates.types";
import { styles } from "./styles/modalListTemplates";

type Props = {
  visible: boolean;
  templates: templateList[];
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
  onSelect: (templateId: string) => void;
};

export function ModalListTemplates({
  visible,
  templates,
  isLoading,
  error,
  onClose,
  onRetry,
  onSelect,
}: Props) {
  const pendingSelection = useRef<(() => void) | null>(null);
  const finishSelection = () => {
    const action = pendingSelection.current;
    pendingSelection.current = null;
    action?.();
  };
  const select = (templateId: string) => {
    if (isLoading || pendingSelection.current) return;
    pendingSelection.current = () => onSelect(templateId);
    onClose();
    if (Platform.OS !== "ios") finishSelection();
  };

  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      onDismiss={finishSelection}
      title="Selecciona un template"
      subtitle="Elige el diseño para generar el flyer de esta propiedad."
      showCloseButton
      scrollable
    >
      {isLoading ? (
        <View style={styles.state} accessibilityLiveRegion="polite">
          <ActivityIndicator color={generalColors.greenTitle} size="large" />
          <Text style={styles.message}>Cargando templates...</Text>
        </View>
      ) : error ? (
        <View style={styles.state}>
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onRetry}
            style={styles.retry}
          >
            <Text style={styles.retryText}>Reintentar</Text>
          </Pressable>
        </View>
      ) : templates.length === 0 ? (
        <Text style={styles.message}>
          No hay templates disponibles para esta propiedad.
        </Text>
      ) : (
        <View style={styles.list}>
          {templates.map((template) => (
            <Pressable
              key={template.id}
              accessibilityRole="button"
              accessibilityLabel={`Generar flyer con ${template.name}`}
              onPress={() => select(template.id)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <View style={styles.copy}>
                <Text style={styles.name}>{template.name}</Text>
                <Text style={styles.dates}>
                  {template.startDate} — {template.endDate}
                </Text>
                {template.isDefault && (
                  <Text style={styles.badge}>Predeterminado</Text>
                )}
              </View>
              <ChevronRight size={22} color={generalColors.greenTitle} />
            </Pressable>
          ))}
        </View>
      )}
    </AppModal>
  );
}
