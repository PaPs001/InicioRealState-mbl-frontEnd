import useSessionDomain from "@/contexts/auth/use-session-domain";
import { createPropertyImageToSend } from "@/lib/api/endpoints/pdfReports";
import { useCallback, useRef, useState } from "react";
import * as Sharing from "expo-sharing";
import { Alert, Linking, Platform } from "react-native";

export function usePropertyCatalogImage(propertyId: string | undefined) {
  const { authToken } = useSessionDomain();

  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const imageGenerationLock = useRef<boolean>(isGeneratingImage);

  const generateAndShareImage = useCallback(async () => {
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
        );

        if (!generatedImage.localUri) {
          throw new Error("No se recibio la ruta de la imagen generada.");
        }

        setIsGeneratingImage(false);
        if (Platform.OS === "web") {
          await Linking.openURL(generatedImage.localUri);
        } else {
          await Sharing.shareAsync(generatedImage.localUri, {
            mimeType: "image/png",
            UTI: "public.png",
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
  }, [propertyId, authToken]);

  return {
    setIsGeneratingImage,
    isGeneratingImage,
    generateAndShareImage,
  };
}
