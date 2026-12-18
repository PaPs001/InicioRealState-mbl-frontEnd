import { useState } from "react";
import { PropertyImage } from "./PropertyImage";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { styles } from "./styles/ImagesRoulette.style";

import { capitalizeFirstLetter } from "@/modules/users/main/utils/dashboard-formatters";
import { icons } from "@/assets";
import { removeEmojis } from "@/lib/utils/text";
import { Download } from "lucide-react-native";

const MAX_VISIBLE_IMAGES = 4;
const IMAGES_GAP = 6;
const HORIZONTAL_PADDING = 8;

type ImagesRoulleteProps = {
  images: string[];
  onBack: () => void;
  onFavorite: () => void;
  onShare: () => void;
  onOpenGallery: () => void;
  onDownload?: () => void;
  downloadDisabled?: boolean;
  isDownloading?: boolean;
  status?: string | null | undefined;
};

export const ImagesRoulette = ({
  images,
  onBack,
  onFavorite,
  onShare,
  onOpenGallery,
  onDownload,
  downloadDisabled = false,
  isDownloading = false,
  status,
}: ImagesRoulleteProps) => {
  const [imagesRowWidth, setImagesRowWidth] = useState(0);
  const [firstImage, ...otherImages] = images;
  const imageCount = images.length;
  const canOpenGallery = imageCount > 1;
  const availableWidth = imagesRowWidth - HORIZONTAL_PADDING * 2;

  const imageWidth = Math.max(
    0,
    (availableWidth - IMAGES_GAP * (MAX_VISIBLE_IMAGES - 1)) / MAX_VISIBLE_IMAGES,
  );
  const visibleImagesCount = imageWidth > 0 ? MAX_VISIBLE_IMAGES : 0;

  const visibleImages = otherImages.slice(0, visibleImagesCount);

  const hiddenImagesCount = Math.max(0, imageCount - 1 - visibleImagesCount);

  return (
    <View style={styles.container}>
      {firstImage ? (
        <Pressable
          disabled={!canOpenGallery}
          onPress={canOpenGallery ? onOpenGallery : undefined}
          accessibilityRole={canOpenGallery ? "button" : "image"}
          accessibilityLabel={
            canOpenGallery ? "Abrir galería" : "Imagen de la propiedad"
          }
          style={styles.principalImageContainer}
        >
          <PropertyImage uri={firstImage} style={styles.principalImage} />
          <View style={styles.statusContainer}>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={styles.statusText}
            >
              {capitalizeFirstLetter(removeEmojis(status))}
            </Text>
          </View>
        </Pressable>
      ) : (
        <View
          style={[
            styles.principalImage,
            { alignItems: "center", justifyContent: "center" },
          ]}
        >
          <Text style={styles.emptyImagesText}>Sin fotos disponibles</Text>
        </View>
      )}

      <View
        onLayout={(event) => setImagesRowWidth(event.nativeEvent.layout.width)}
        style={styles.scrollImagesContainer}
      >
        {visibleImages.map((image, index) => {
          const isLastVisibleImage = index === visibleImages.length - 1;

          return (
            <Pressable
              accessibilityLabel={
                isLastVisibleImage ? `Abrir las ${imageCount} fotos` : undefined
              }
              accessibilityRole={isLastVisibleImage ? "button" : undefined}
              key={`${image}-${index}`}
              onPress={onOpenGallery}
              style={[styles.imagesContainer, { width: imageWidth }]}
            >
              <PropertyImage uri={image} style={styles.imagesInScroll} />

              {isLastVisibleImage && hiddenImagesCount > 0 ? (
                <View style={styles.imagesCountOverlay}>
                  <Text style={styles.imagesCountText}>
                    + {hiddenImagesCount}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onBack}
        style={[styles.buttonOverImage, styles.backButton]}
      >
        <icons.ArrowRight />
      </Pressable>
      <View style={styles.leftButtonsContainer}>
        <Pressable
          onPress={onDownload}
          disabled={!onDownload || downloadDisabled || isDownloading}
          accessibilityRole="button"
          accessibilityLabel={
            isDownloading
              ? "Descarga de imágenes en curso"
              : "Descargar todas las imágenes"
          }
          accessibilityState={{
            disabled: !onDownload || downloadDisabled || isDownloading,
            busy: isDownloading,
          }}
          style={[
            styles.buttonOverImage,
            (!onDownload || downloadDisabled || isDownloading) && {
              opacity: 0.5,
            },
          ]}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color="#356b2d" />
          ) : (
            <Download width={25} height={25} color="#356b2d" />
          )}
        </Pressable>
        <Pressable onPress={onShare} style={styles.buttonOverImage}>
          <icons.Send width={25} height={25} />
        </Pressable>
        <Pressable onPress={onFavorite} style={styles.buttonOverImage}>
          <icons.Heart width={25} height={25} />
        </Pressable>
      </View>
    </View>
  );
};
