import { memo, useEffect, useRef, useState } from "react";
import { Pressable, Text, View, type ViewToken } from "react-native";
import { FlatList } from "react-native-gesture-handler";
import type { PropertyDetailRoom } from "../../types/Property/property.model";
import { ImagePreviewModal } from "../ImagePreviewModal";
import { PropertyImage } from "./PropertyImage";
import { styles } from "./styles/RoomsRow.style";
import { capitalizeFirstLetter } from "@/modules/users/main/utils/dashboard-formatters";
import { normalizeText } from "@/modules/users/properties/utils/property-catalog";
import { capitalizeWords } from "@/lib/utils/text";

export const PropertyCarousel = memo(function PropertyCarousel({ items, enabled = true }: { items: PropertyDetailRoom[]; enabled?: boolean }) {
  const listRef = useRef<FlatList<PropertyDetailRoom>>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const currentIndex = useRef(0);
  const [listWidth, setListWidth] = useState(0);
  const [visibleItems, setVisibleItems] = useState<Set<number>>(new Set([0, 1]));
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 1 }).current;
  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    setVisibleItems(new Set(viewableItems.flatMap(item => item.index === null ? [] : [item.index])));
  }).current;
  const LIST_PADDING = 10;
  const GAP = 12;
  const cardWidth = Math.max(0, (listWidth - LIST_PADDING * 2 - GAP) / 2);
  const step = cardWidth + GAP;

  const previewImages = items.flatMap((item) => item.images.length ? item.images : [item.image]);
  const lastIndex = Math.max(0, items.length - 2);

  useEffect(() => {
    currentIndex.current = 0;
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [step, lastIndex]);

  useEffect(() => {
    if (!enabled || cardWidth <= 0 || lastIndex === 0 || selectedIndex !== null) return;

    const interval = setInterval(() => {
      const nextIndex =
        currentIndex.current >= lastIndex
          ? 0
          : Math.min(currentIndex.current + 2, lastIndex);
      currentIndex.current = nextIndex;
      listRef.current?.scrollToOffset({
        offset: nextIndex * step,
        animated: true,
      });
    }, 7000);

    return () => clearInterval(interval);
  }, [enabled, cardWidth, lastIndex, step, selectedIndex]);

  return (
    <View
      style={{ paddingHorizontal: LIST_PADDING }}
      onLayout={({ nativeEvent }) => setListWidth(nativeEvent.layout.width)}
    >
      {cardWidth > 0 && (
        <FlatList
          ref={listRef}
          data={items}
          extraData={{ cardWidth, enabled, visibleItems }}
          initialNumToRender={2}
          maxToRenderPerBatch={2}
          windowSize={3}
          viewabilityConfig={viewabilityConfig}
          onViewableItemsChanged={onViewableItemsChanged}
          horizontal
          snapToInterval={step}
          snapToAlignment="start"
          decelerationRate="fast"
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={{ width: GAP }} />}
          onMomentumScrollEnd={({ nativeEvent }) => {
            currentIndex.current = Math.max(
              0,
              Math.min(
                Math.round(nativeEvent.contentOffset.x / step),
                lastIndex,
              ),
            );
          }}
          renderItem={({ item, index }) => (
            <Pressable
              style={[styles.roomCard, { width: cardWidth }]}
              onPress={() => setSelectedIndex(index)}
              accessibilityRole="button"
              accessibilityLabel={`Ver imagen de ${item.name}`}
            >
              <PropertyImage
                uri={item.image}
                enabled={enabled && visibleItems.has(index)}
                style={styles.roomImage}
              />
              <View style={styles.roomTextContainer}>
                <Text style={styles.roomTitle}>{capitalizeWords(item.name)}</Text>
              </View>
            </Pressable>
          )}
        />
      )}
      {selectedIndex !== null && (
        <ImagePreviewModal
          images={previewImages}
          initialIndex={items.slice(0, selectedIndex).reduce(
            (count, item) => count + Math.max(1, item.images.length), 0,
          )}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </View>
  );
});

