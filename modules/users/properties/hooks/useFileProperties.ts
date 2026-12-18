import useSessionDomain from "@/contexts/auth/use-session-domain";
import { createPropertyImageToSend } from "@/modules/templates/templates.service";
import { useTemplatePicker } from "@/modules/templates/hooks/useTemplatePicker";
import { useCallback, useRef, useState } from "react";
import * as Sharing from "expo-sharing";
import { Alert, Linking, Platform } from "react-native";

export function usePropertyCatalogImage(propertyId: string | undefined) {
  const { authToken, currentUser } = useSessionDomain();
  const userPhone = currentUser?.phone ?? "";

  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const imageGenerationLock = useRef<boolean>(isGeneratingImage);
  const templatePicker = useTemplatePicker(propertyId, authToken);

  const generateAndShareImage = useCallback(async (templateId: string) => {
    if (imageGenerationLock.current === true) return;
    if (propertyId) {
      try {
        imageGenerationLock.current = true;
        setIsGeneratingImage(true);
        if (Platform.OS !== "web" && !(await Sharing.isAvailableAsync())) {
          throw new Error(
            "La opción de compartir archivos no está disponible en este dispositivo.",
          );
        }
        const generatedImage = await createPropertyImageToSend(
          authToken,
          propertyId,
          userPhone,
          templateId,
        );

        if (!generatedImage.localUri) {
          throw new Error("No se recibio la ruta de la imagen generada.");
        }

        setIsGeneratingImage(false);
        if (Platform.OS === "web") {
          await Linking.openURL(generatedImage.localUri);
        } else {
          await Sharing.shareAsync(generatedImage.localUri, {
            mimeType: generatedImage.contentType,
            UTI: "public.jpeg",
            dialogTitle: "Compartir flyer de la propiedad",
          });
        }
      } catch (imageGenerationError) {
        Alert.alert(
          "No se pudo compartir el flyer",
          imageGenerationError instanceof Error
            ? imageGenerationError.message
            : "Revisa la conexión con el generador de la imagen.",
        );
      } finally {
        imageGenerationLock.current = false;
        setIsGeneratingImage(false);
      }
    }
  }, [propertyId, authToken, userPhone]);

  return {
    templatePicker,
    openTemplatePicker: () => {
      if (!imageGenerationLock.current) templatePicker.open();
    },
    isGeneratingImage,
    generateAndShareImage,
  };
}
