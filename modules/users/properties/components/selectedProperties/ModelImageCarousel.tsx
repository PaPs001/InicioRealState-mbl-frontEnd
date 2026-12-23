import { useEffect, useRef, useState } from "react";
import { Image, Pressable, ScrollView, Text, View } from "react-native";
import { styles } from "./styles/ModelImageCarousel.styles";

type ModelImage = { uri: string; name: string };

type ModelImageCarouselProps = {
  images: readonly ModelImage[];
  selectedImage?: string;
  onSelectImage: (uri: string) => void;
};

export function ModelImageCarousel({
  images,
  selectedImage,
  onSelectImage,
}: ModelImageCarouselProps) {
  const [width, setWidth] = useState(0);
  const [activePage, setActivePage] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  const { paddingHorizontal, gap } = styles.page;
  const availableWidth = Math.max(0, width - paddingHorizontal * 2);
  const cardWidth = Math.min(styles.card.width, availableWidth);
  const imagesPerPage = Math.max(
    1,
    Math.floor((availableWidth + gap) / (styles.card.width + gap)),
  );
  const pageCount = Math.ceil(images.length / imagesPerPage);

  useEffect(() => {
    setActivePage(0);
    scrollRef.current?.scrollTo({ x: 0, animated: false });
  }, [width, pageCount]);

  if (!images.length) return null;

  return (
    <View
      style={styles.container}
      onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}
    >
      {width > 0 ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          snapToInterval={width}
          disableIntervalMomentum
          decelerationRate="fast"
          scrollEnabled={pageCount > 1}
          showsHorizontalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
          scrollEventThrottle={16}
          onScroll={({ nativeEvent }) => {
            const page = Math.round(nativeEvent.contentOffset.x / width);
            setActivePage(Math.max(0, Math.min(pageCount - 1, page)));
          }}
        >
          {Array.from({ length: pageCount }, (_, page) => (
            <View key={page} style={[styles.page, { width }]}>
              {images
                .slice(page * imagesPerPage, (page + 1) * imagesPerPage)
                .map((image, index) => (
                  <Pressable
                    key={`${image.uri}-${index}`}
                    style={[styles.card, { width: cardWidth }]}
                    onPress={() => onSelectImage(image.uri)}
                    accessibilityRole="button"
                    accessibilityLabel={`Ver foto: ${image.name}`}
                    accessibilityState={{
                      selected: selectedImage === image.uri,
                    }}
                  >
                    <Image source={{ uri: image.uri }} style={styles.image} />
                    <Text
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      style={styles.label}
                    >
                      {image.name}
                    </Text>
                  </Pressable>
                ))}
            </View>
          ))}
        </ScrollView>
      ) : null}
      {width > 0 && pageCount > 1 ? (
        <View style={styles.pagination}>
          {Array.from({ length: pageCount }, (_, page) => (
            <Pressable
              key={page}
              accessibilityRole="button"
              accessibilityLabel={`Ver grupo ${page + 1} de ${pageCount}`}
              accessibilityState={{ selected: activePage === page }}
              onPress={() =>
                scrollRef.current?.scrollTo({ x: page * width, animated: true })
              }
              style={styles.dotButton}
            >
              <View
                style={[styles.dot, activePage === page && styles.activeDot]}
              />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}
