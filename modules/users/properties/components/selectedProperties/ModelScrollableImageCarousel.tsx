import { Image, Pressable, ScrollView, Text } from "react-native";
import { styles } from "./styles/ModelScrollableImageCarousel.styles";

type ModelScrollableImageCarouselProps = {
  images: readonly { uri: string; name: string }[];
  selectedImage?: string;
  onSelectImage: (uri: string) => void;
};

export function ModelScrollableImageCarousel({
  images,
  selectedImage,
  onSelectImage,
}: ModelScrollableImageCarouselProps) {
  if (!images.length) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {images.map((image, index) => (
        <Pressable
          key={`${image.uri}-${index}`}
          style={styles.card}
          onPress={() => onSelectImage(image.uri)}
          accessibilityRole="button"
          accessibilityLabel={`Ver foto: ${image.name}`}
          accessibilityState={{ selected: selectedImage === image.uri }}
        >
          <Image source={{ uri: image.uri }} style={styles.image} />
          <Text numberOfLines={2} adjustsFontSizeToFit style={styles.label}>
            {image.name}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
