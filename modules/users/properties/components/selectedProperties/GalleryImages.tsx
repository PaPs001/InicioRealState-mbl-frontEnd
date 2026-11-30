import {
  View,
  Pressable,
  Text,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { styles } from "./styles/GalleryImages.styles";
import { createContext, useContext, useMemo, useRef, useState } from "react";
import type { ViewToken, StyleProp, ImageStyle } from "react-native";
import { PropertyImage } from "./PropertyImage";
import { ImagePreviewModal } from "../ImagePreviewModal";
import { FlashList } from "@shopify/flash-list";
import { icons } from "@/assets";
import { Download } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { PropertyDownloadImage } from "../../types/Property/property.model";
import {
  PropertyImageDownloadStatus,
  DownloadAllImagesModal,
  type PropertyImageDownload,
} from "@/modules/downloads";
type GalleryProps = {
  images: string[];
  onClose: () => void;
  onFavorite: () => void;
  downloadableImages?: PropertyDownloadImage[];
  download?: PropertyImageDownload;
};

const DownloadSelectionContext = createContext<{
  selecting: boolean;
  selectedKeys: Set<string>;
  byUri: Map<string, PropertyDownloadImage>;
  busy: boolean;
} | null>(null);

type GalleryPattern =
  | "twoColumns"
  | "threeColumns"
  | "fourBlocks"
  | "fourBlocksInverted";

type GalleryBlock = {
  pattern: GalleryPattern;
  images: string[];
};

const galleryPatterns = [
  {
    type: "threeColumns",
    count: 3,
  },
  {
    type: "twoColumns",
    count: 2,
  },
  {
    type: "fourBlocks",
    count: 4,
  },
  {
    type: "fourBlocksInverted",
    count: 4,
  },
] as const;

const createImageBlock = (images: string[]): GalleryBlock[] => {
  const blocks: GalleryBlock[] = [];

  let imageIndex = 0;
  let patternIndex = 0;

  while (imageIndex < images.length) {
    const pattern = galleryPatterns[patternIndex % galleryPatterns.length];

    const blockImages = images.slice(imageIndex, imageIndex + pattern.count);

    blocks.push({
      pattern: pattern.type,
      images: blockImages,
    });

    imageIndex += pattern.count;
    patternIndex++;
  }

  return blocks;
};
export const GalleryImages = ({
  images,
  onClose,
  onFavorite,
  downloadableImages = [],
  download,
}: GalleryProps) => {
  const insets = useSafeAreaInsets();
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [confirmDownloadAll, setConfirmDownloadAll] = useState(false);
  const requestDownload = () => {
    if (!download || download.isDownloading || !downloadableImages.length) return;
    if (!selectedKeys.size) {
      setConfirmDownloadAll(true);
      return;
    }
    void download.downloadAllImages(downloadableImages, [...selectedKeys]);
  };
  const byUri = useMemo(() => {
    const entries = new Map<string, PropertyDownloadImage>();
    for (const image of downloadableImages) {
      if (image.previewUri) entries.set(image.previewUri, image);
      if (image.sourceUrl) entries.set(image.sourceUrl, image);
    }
    return entries;
  }, [downloadableImages]);
  const handlePhotoPress = (uri: string) => {
    if (!isSelecting) {
      setSelectedImage(uri);
      return;
    }
    const image = byUri.get(uri);
    if (!image || download?.isDownloading) return;
    setSelectedKeys((previous) => {
      const next = new Set(previous);
      if (next.has(image.key)) next.delete(image.key);
      else next.add(image.key);
      return next;
    });
  };
  const [mainImage, ...galleryImages] = images;
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const imageBlocks = createImageBlock(galleryImages);
  const [visibleBlocks, setVisibleBlocks] = useState<Set<number>>(new Set());
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 1 }).current;
  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      setVisibleBlocks(
        new Set(
          viewableItems.flatMap((item) =>
            item.index === null ? [] : [item.index],
          ),
        ),
      );
    },
  ).current;

  return (
    <DownloadSelectionContext.Provider
      value={{
        selecting: isSelecting,
        selectedKeys,
        byUri,
        busy: download?.isDownloading ?? false,
      }}
    >
      <View style={styles.container}>
        <FlashList
          data={imageBlocks}
          extraData={{
            visibleBlocks,
            isSelecting,
            selectedKeys,
            busy: download?.isDownloading,
          }}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
          ListHeaderComponent={
            mainImage ? (
              <GalleryPhoto
                uri={mainImage}
                onSelect={handlePhotoPress}
                style={styles.mainImage}
              />
            ) : null
          }
          renderItem={({ item, index }) => (
            <GalleryBlock
              images={item.images}
              pattern={item.pattern}
              enabled={visibleBlocks.has(index) || visibleBlocks.has(index - 1)}
              onSelect={handlePhotoPress}
            />
          )}
          keyExtractor={(_, index) => index.toString()}
        />
        <Pressable
          onPress={onClose}
          style={[styles.buttonOverImage, styles.backButton]}
          accessibilityRole="button"
          accessibilityLabel="Volver a la propiedad"
        >
          <icons.ArrowRight />
        </Pressable>
        {!isSelecting && (
          <View style={styles.leftButtonsContainer}>
            <Pressable
              onPress={() => {
                setSelectedKeys(new Set());
                setIsSelecting(true);
              }}
              disabled={
                !download ||
                !downloadableImages.length ||
                download.isDownloading
              }
              accessibilityRole="button"
              accessibilityLabel="Seleccionar imágenes para descargar"
              style={styles.buttonOverImage}
            >
              <Download width={25} height={25} color="#356b2d" />
            </Pressable>
            <Pressable onPress={onFavorite} style={styles.buttonOverImage}>
              <icons.Heart width={25} height={25} />
            </Pressable>
          </View>
        )}
        {(isSelecting ||
          (download && (download.progress.total > 0 || download.error))) && (
          <View
            style={[
              styles.downloadPanel,
              { paddingBottom: Math.max(insets.bottom, 12) },
            ]}
          >
            {isSelecting && (
              <>
                <Text
                  style={styles.selectionTitle}
                  accessibilityLiveRegion="polite"
                >
                  {selectedKeys.size
                    ? `${selectedKeys.size} imágenes seleccionadas`
                    : "Selecciona imágenes o descarga todas"}
                </Text>
                <View style={styles.downloadActions}>
                  <Pressable
                    style={styles.cancelButton}
                    accessibilityRole="button"
                    onPress={() => {
                      if (download?.isDownloading) download.cancelDownload();
                      setSelectedKeys(new Set());
                      setIsSelecting(false);
                    }}
                  >
                    <Text style={styles.cancelButtonText}>Cancelar</Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.downloadButton,
                      download?.isDownloading && styles.disabledButton,
                    ]}
                    accessibilityRole="button"
                    disabled={
                      !download ||
                      download.isDownloading ||
                      !downloadableImages.length
                    }
                    onPress={requestDownload}
                  >
                    {download?.isDownloading && (
                      <ActivityIndicator size="small" color="#fff" />
                    )}
                    <Text style={styles.downloadButtonText}>
                      {download?.isDownloading
                        ? download.progress.status === "queued"
                          ? "En cola…"
                          : "Descargando…"
                        : selectedKeys.size
                          ? `Descargar (${selectedKeys.size})`
                          : "Descargar todo"}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
            {download && (
              <ScrollView style={styles.downloadStatus}>
                <PropertyImageDownloadStatus
                  download={download}
                  showCancel={!isSelecting}
                />
              </ScrollView>
            )}
          </View>
        )}
        <DownloadAllImagesModal
          visible={confirmDownloadAll}
          total={downloadableImages.length}
          disabled={!download || download.isDownloading}
          onClose={() => setConfirmDownloadAll(false)}
          onConfirm={() => { void download?.downloadAllImages(downloadableImages); }}
        />
        {selectedImage ? (
          <ImagePreviewModal
            images={images}
            initialIndex={Math.max(0, images.indexOf(selectedImage))}
            onClose={() => setSelectedImage(null)}
          />
        ) : null}
      </View>
    </DownloadSelectionContext.Provider>
  );
};

type GalleryBlockProps = {
  images: string[];
  pattern: GalleryPattern;
  enabled: boolean;
  onSelect: (uri: string) => void;
};

const GalleryBlock = ({
  images,
  pattern,
  enabled,
  onSelect,
}: GalleryBlockProps) => {
  const [topLeftImage, topRightImage, bottomLeftImage, bottomRightImage] =
    images;

  switch (pattern) {
    case "threeColumns":
      return (
        <View style={styles.threeColumns}>
          {images.map((image, index) => (
            <GalleryPhoto
              key={`${image}-${index}`}
              onSelect={onSelect}
              uri={image}
              enabled={enabled}
              style={styles.threeColumnImage}
            />
          ))}
        </View>
      );
    case "twoColumns":
      return (
        <View style={styles.twoColumns}>
          {images.map((image, index) => (
            <GalleryPhoto
              key={`${image}-${index}`}
              onSelect={onSelect}
              uri={image}
              enabled={enabled}
              style={styles.twoColumnImage}
            />
          ))}
        </View>
      );
    case "fourBlocks":
      return (
        <View style={styles.fourColumn}>
          <View style={styles.leftColumn}>
            <GalleryPhoto
              onSelect={onSelect}
              uri={topLeftImage}
              enabled={enabled}
              style={styles.topLeftImage}
            />
            <GalleryPhoto
              onSelect={onSelect}
              uri={bottomLeftImage}
              enabled={enabled}
              style={styles.bottomLeftImage}
            />
          </View>
          <View style={styles.rightColumn}>
            <GalleryPhoto
              onSelect={onSelect}
              uri={topRightImage}
              enabled={enabled}
              style={styles.topRightImage}
            />
            <GalleryPhoto
              onSelect={onSelect}
              uri={bottomRightImage}
              enabled={enabled}
              style={styles.bottomRightImage}
            />
          </View>
        </View>
      );
    case "fourBlocksInverted":
      return (
        <View style={styles.fourColumn}>
          <View style={styles.rightColumn}>
            <GalleryPhoto
              onSelect={onSelect}
              uri={topRightImage}
              enabled={enabled}
              style={styles.topRightImage}
            />
            <GalleryPhoto
              onSelect={onSelect}
              uri={bottomRightImage}
              enabled={enabled}
              style={styles.bottomRightImage}
            />
          </View>
          <View style={styles.leftColumn}>
            <GalleryPhoto
              onSelect={onSelect}
              uri={topLeftImage}
              enabled={enabled}
              style={styles.topLeftImage}
            />
            <GalleryPhoto
              onSelect={onSelect}
              uri={bottomLeftImage}
              enabled={enabled}
              style={styles.bottomLeftImage}
            />
          </View>
        </View>
      );
  }
};

function GalleryPhoto({
  uri,
  enabled = true,
  style,
  onSelect,
}: {
  uri?: string;
  enabled?: boolean;
  style: StyleProp<ImageStyle>;
  onSelect: (uri: string) => void;
}) {
  const selection = useContext(DownloadSelectionContext);
  if (!uri) return null;
  const image = selection?.byUri.get(uri);
  const selecting = selection?.selecting ?? false;
  const checked = image ? selection?.selectedKeys.has(image.key) : false;
  return (
    <Pressable
      style={style}
      disabled={!enabled || (selecting && (!image || selection?.busy))}
      accessibilityRole={selecting ? "checkbox" : "button"}
      accessibilityState={
        selecting
          ? { checked: !!checked, disabled: !image || selection?.busy }
          : undefined
      }
      accessibilityLabel={
        selecting
          ? image
            ? `Seleccionar ${image.originalName || "imagen"}`
            : "Vista previa sin archivo descargable"
          : "Ver imagen completa"
      }
      onPress={() => onSelect(uri)}
    >
      <PropertyImage
        uri={uri}
        enabled={enabled}
        resizeMode="cover"
        style={{ width: "100%", height: "100%" }}
      />
      {selecting && (
        <View
          pointerEvents="none"
          style={[styles.selectionOverlay, checked && styles.selectedOverlay]}
        >
          <View
            style={[styles.selectionBadge, checked && styles.selectedBadge]}
          >
            <Text style={styles.selectionBadgeText}>
              {image ? (checked ? "✓" : "") : "No se puede descargar"}
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}
