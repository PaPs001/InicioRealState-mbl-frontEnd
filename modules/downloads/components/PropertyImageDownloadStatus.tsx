import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import type { useDownloadImages } from "../hooks/useDownloadImages";
import { PROPERTY_IMAGES_ALBUM } from "../hooks/useDownloadImages";
import { generalColors } from "@/theme";

export type PropertyImageDownload = ReturnType<typeof useDownloadImages>;

export function PropertyImageDownloadStatus({
  download,
  showCancel = true,
}: {
  download: PropertyImageDownload;
  showCancel?: boolean;
}) {
  const {
    progress,
    isDownloading,
    error,
    cancelDownload,
    queuePosition,
  } = download;
  if (!progress.total && !error) return null;
  const percentage = progress.total
    ? Math.round((progress.processed / progress.total) * 100)
    : 0;
  return (
    <View style={styles.container}>
      {progress.total > 0 && (
        <>
          <View
            style={styles.track}
            accessibilityRole="progressbar"
            accessibilityLabel="Progreso de descarga de imágenes"
            accessibilityValue={{
              min: 0,
              max: progress.total,
              now: progress.processed,
            }}
          >
            <View style={[styles.fill, { width: `${percentage}%` }]} />
          </View>
          <Text style={styles.text} accessibilityLiveRegion="polite">
            {progress.status === "queued"
              ? `En cola · turno ${queuePosition}. `
              : progress.status === "preparing"
                ? "Preparando descarga… "
                : progress.status === "cancelling"
                  ? "Cancelando… "
                  : progress.status === "cancelled"
                    ? "Descarga cancelada. "
                    : isDownloading
                      ? `Descargando ${progress.current} de ${progress.total}. `
                      : ""}
            {progress.processed} de {progress.total} procesadas ({percentage}%).{" "}
            {progress.saved}{" "}
            {Platform.OS === "web"
              ? "enviadas al navegador"
              : progress.destination === "album"
                ? `guardadas en el álbum ${PROPERTY_IMAGES_ALBUM}`
                : "guardadas en tu galería"}
            {progress.failed ? ` · ${progress.failed} fallidas` : ""}
          </Text>
        </>
      )}
      {error && (
        <Text style={styles.error} accessibilityRole="alert">
          {error}
        </Text>
      )}
      {isDownloading && showCancel && (
        <Pressable
          accessibilityRole="button"
          disabled={progress.status === "cancelling"}
          onPress={cancelDownload}
        >
          <Text style={styles.action}>
            {progress.status === "queued" ? "Quitar de la cola" : "Cancelar descarga"}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8, paddingVertical: 8 },
  track: {
    height: 6,
    backgroundColor: "#dce4db",
    borderRadius: 3,
    overflow: "hidden",
  },
  fill: { height: "100%", backgroundColor: generalColors.greenTitle },
  text: { color: generalColors.textMuted, fontSize: 14 },
  error: { color: generalColors.error, fontSize: 14 },
  action: {
    color: generalColors.greenTitle,
    fontWeight: "600",
    paddingVertical: 8,
    textDecorationLine: "underline",
  },
});
