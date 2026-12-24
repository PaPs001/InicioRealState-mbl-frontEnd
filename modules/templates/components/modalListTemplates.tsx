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
import TemplatesWebView from "./TemplatesWebView";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import { useProfileAvatar } from "@/modules/profile";
import type { SelectedPropertyMapped } from "@/modules/users/properties/types/Property/property.model";

type Props = {
  visible: boolean;
  templates: templateList[];
  isLoading: boolean;
  error: string | null;
  onClose: () => void;
  onRetry: () => void;
  onSelect: (templateId: string) => void;
  property?: SelectedPropertyMapped
};

export function ModalListTemplates({
  visible,
  templates,
  isLoading,
  error,
  onClose,
  onRetry,
  onSelect,
  property,
}: Props) {
  const { currentUser } = useSessionDomain();
  const { profileAvatarUri } = useProfileAvatar();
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
                style={styles.templateItem}
                accessibilityRole="button"
                accessibilityLabel={`Generar flyer con ${template.name}`}
                onPress={() => select(template.id)}
              >
                <TemplatesWebView
                  html={template.html}
                  css={template.css}
                  name={template.name}
                  property={property}
                  parameters={template.parameters}
                  user={currentUser ? {
                    name: currentUser.name,
                    email: currentUser.email,
                    phone: currentUser.phone,
                    country: currentUser.country,
                    profile: profileAvatarUri ?? "",
                  } : undefined}
                />
              </Pressable>
          ))}
        </View>
      )}
    </AppModal>
  );
}
