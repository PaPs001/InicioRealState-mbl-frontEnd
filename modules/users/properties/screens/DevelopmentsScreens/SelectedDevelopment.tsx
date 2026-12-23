import { View, Pressable, Image, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { icons } from "@/assets";
import type {
  SelectedDevelopment,
  DevelopmentModel,
} from "../../types/Development/development.model";
import { styles } from "../styles/SelectedDevelopment.styles";
import { useState } from "react";
import { generalColors } from "@/theme";
import { SelectedModelScreen } from "./SelectedModelScreen";
import { AppModal } from "@/components/AppModal";
import { getCheapestModelIndex } from "../../utils/development-models";
import { PropertyLocationMap } from "../../components/selectedProperties/PropertyLocationMap";

// Coordenadas temporales para previsualizar la ubicación del desarrollo.
const mockDevelopmentCoordinates = { latitude: 20.96737, longitude: -89.592586 };

type SelectedDevelopmentsProps = {
  onPress?: () => void;
  developmentData: SelectedDevelopment;
  developmentModel: DevelopmentModel[];
  onSend?: () => void;
  onFavorite?: () => void;
};

export const mockIncludedModel = [
  "Recamara en planta baja",
  "Persianas",
  "Cocina Integral",
  "Patio",
  "Area de lavado",
];

export const imagesDevelopment = [
  {
    uri: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
    name: "Fachada",
  },
  {
    uri: "https://images.unsplash.com/photo-1572331165267-854da2b10ccc?auto=format&fit=crop&w=1200&q=80",
    name: "Alberca",
  },
  {
    uri: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=80",
    name: "Acceso",
  },
  {
    uri: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80",
    name: "Área común",
  },
  {
    uri: "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1200&q=80",
    name: "Exterior",
  },
];

export const SelectedDevelopments = ({
  onPress,
  onSend,
  onFavorite,
  developmentData,
  developmentModel,
}: SelectedDevelopmentsProps) => {
  const [selectedModelIndex, setSelectedModelIndex] = useState<number | null>(
    () => getCheapestModelIndex(developmentModel),
  );
  const [showModel, setShowModel] = useState(false);
  const selectedModel =
    selectedModelIndex === null ? null : developmentModel[selectedModelIndex];
  const widthIcon = 26;
  const heightIcon = 26;

  if (showModel && selectedModel) {
    return (
      <SelectedModelScreen
        key={selectedModel.id}
        modelId={selectedModel.id}
        onBack={() => setShowModel(false)}
      />
    );
  }
  const firstImage = developmentData.developmentGallery[0];
  const hasMultipleImages = developmentData.developmentGallery.length > 1;
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      <View style={styles.container}>
        <ScrollView
          scrollEnabled
          removeClippedSubviews={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.developmentContainer}
        >
          <View style={styles.optionsContainer}>
            <Pressable onPress={onPress}>
              <icons.BackButton width={widthIcon} height={heightIcon} />
            </Pressable>
            <View style={styles.rightOptionsContainer}>
              <Pressable onPress={onSend}>
                <icons.ActionIcon width={widthIcon} height={heightIcon} />
              </Pressable>
              <Pressable onPress={onFavorite}>
                <icons.ActionIcon width={widthIcon} height={heightIcon} />
              </Pressable>
            </View>
          </View>
          <View style={styles.headerContainer}>
            <Text numberOfLines={2} style={styles.titleDevelopment}>
              {developmentData.name}
            </Text>
            {/**{developmentData.sellStatus ? (
              <Text style={styles.ubicationText}>
              {developmentData.sellStatus}
              </Text>
              ) : null}
              {developmentData.rangeRooms ? (
                <Text style={styles.ubicationText}>
                Recámaras: {developmentData.rangeRooms}
                </Text>
                ) : null}**/}
          </View>
          <View style={styles.firstSectionContainer}>
            <View style={styles.firstSectionInformation}>
              <View style={styles.ubicationContainer}>
                <icons.Place width={15} height={15} />
                <Text
                  style={styles.ubicationText}
                  adjustsFontSizeToFit
                  numberOfLines={1}
                >
                  {developmentData.neighborhoodName},{" "}
                  {developmentData.locationState}
                </Text>
              </View>
              {developmentData.description ? (
                <DevelopmentDescription
                  key={developmentData.description}
                  description={developmentData.description}
                />
              ) : null}
            </View>
            {firstImage ? (
              <View style={styles.imageContainer}>
                <Image style={styles.image} source={{ uri: firstImage.url }} />
              </View>
            ) : null}
          </View>
          <View style={styles.secondSectionContainer}>
            <Text style={styles.sectionTitle}>Galeria del desarrollo</Text>
            <ScrollView
              scrollEnabled
              showsHorizontalScrollIndicator={false}
              horizontal
              contentContainerStyle={styles.galleryContainer}
            >
              {imagesDevelopment.map((gallery, index) => (
                <View
                  style={styles.galleryBlock}
                  key={`${gallery.uri}-${index}`}
                >
                  <Image
                    style={styles.galleryImage}
                    source={{ uri: gallery.uri }}
                  />
                  <View style={styles.galleryTextContainer}>
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={styles.galleryText}
                    >
                      {gallery.name}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
          {hasMultipleImages && (
            <View style={styles.secondSectionContainer}>
              <Text style={styles.titleSections}>Galeria del desarrollo</Text>
              <ScrollView
                scrollEnabled
                showsHorizontalScrollIndicator={false}
                horizontal
                contentContainerStyle={styles.galleryContainer}
              >
                {developmentData.developmentGallery.map((gallery, index) => (
                  <View
                    style={styles.galleryBlock}
                    key={`${gallery.url}-${index}`}
                  >
                    <Image
                      style={styles.galleryImage}
                      source={{ uri: gallery.url }}
                    />
                    <View style={styles.galleryTextContainer}>
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={styles.galleryText}
                      >
                        {gallery.label}
                      </Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
            </View>
          )}
          <View style={styles.thirdSection}>
            <Text style={styles.sectionTitle}>Modelos disponibles</Text>
            <ScrollView
              contentContainerStyle={styles.modelsContainer}
              horizontal
              showsHorizontalScrollIndicator={false}
            >
              {developmentModel.map((model, index) => {
                const isSelected = selectedModelIndex === index;
                const minPrice = model.minPrice?.toLocaleString("es-MX", {
                  style: "currency",
                  currency: "MXN",
                });
                const maxPrice = model.maxPrice?.toLocaleString("es-MX", {
                  style: "currency",
                  currency: "MXN",
                });
                const hasPriceRange =
                  minPrice != null && maxPrice != null && minPrice !== maxPrice;

                return (
                  <Pressable
                    style={[
                      styles.modelPressable,
                      isSelected && {
                        backgroundColor: generalColors.development,
                      },
                    ]}
                    key={`${model.id}-${index}`}
                    onPress={() =>
                      setSelectedModelIndex((currentIndex) =>
                        currentIndex === index ? null : index,
                      )
                    }
                  >
                    <Text
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      style={[
                        styles.nameModelText,
                        isSelected && {
                          color: generalColors.white,
                        },
                      ]}
                    >
                      {model.name}
                    </Text>
                    {model.minPrice != null && (
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        style={[
                          styles.priceModelText,
                          isSelected && {
                            color: generalColors.white,
                          },
                        ]}
                      >
                        {hasPriceRange ? `Desde ${minPrice}` : minPrice}
                      </Text>
                    )}
                    {model.maxPrice != null &&
                      (hasPriceRange || minPrice == null) && (
                        <Text
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          style={[
                            styles.priceModelText,
                            isSelected && {
                              color: generalColors.white,
                            },
                          ]}
                        >
                          {hasPriceRange ? `Hasta ${maxPrice}` : maxPrice}
                        </Text>
                      )}
                  </Pressable>
                );
              })}
            </ScrollView>
            {selectedModel ? (
              <View style={styles.modelInformationBlock}>
                {/** Tarjeta de informacion del modelo seleccionado */}
                <Pressable
                  disabled={!selectedModel.id}
                  onPress={() => setShowModel(true)}
                  style={styles.insideBlock}
                >
                  <View style={styles.modelImage}>
                    {selectedModel.portraitImage ? (
                      <Image
                        style={styles.image}
                        source={{ uri: selectedModel.portraitImage }}
                        resizeMode="cover"
                      />
                    ) : null}
                  </View>
                  <View style={styles.informationContainer}>
                    <View style={styles.headerModelBlock}>
                      <Text
                        style={styles.titleSections}
                        adjustsFontSizeToFit
                        numberOfLines={1}
                      >
                        {selectedModel.name}
                      </Text>
                      <View style={styles.typeContainer}>
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.typeText}
                        >
                          {selectedModel.type}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.contentContainer}>
                      {/** datos de numero de habitaciones del modelo */}
                      <View style={styles.contentBlock}>
                        <icons.ActionIcon />
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentNumberText}
                        >
                          {selectedModel.rec}
                        </Text>
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentText}
                        >
                          Recamaras
                        </Text>
                      </View>
                      <View style={styles.contentBlock}>
                        <icons.ActionIcon />
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentNumberText}
                        >
                          {selectedModel.bath}
                        </Text>
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentText}
                        >
                          Baños
                        </Text>
                      </View>
                      <View style={styles.contentBlock}>
                        <icons.ActionIcon />
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentNumberText}
                        >
                          {selectedModel.parking}
                        </Text>
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentText}
                        >
                          Parkings
                        </Text>
                      </View>
                      <View style={styles.contentBlock}>
                        <icons.ActionIcon />
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentNumberText}
                        >
                          {selectedModel.area}
                        </Text>
                        <Text
                          adjustsFontSizeToFit
                          numberOfLines={1}
                          style={styles.contentText}
                        >
                          Superficie
                        </Text>
                      </View>
                    </View>
                    {mockIncludedModel.length > 0 && (
                      <View style={styles.addedContainer}>
                        <Text style={styles.addedText}>Incluye</Text>
                        <View style={styles.addedAmenitiesContainer}>
                          {mockIncludedModel.slice(0, 4).map((things) => (
                            <View key={things} style={styles.amenitieObject}>
                              <View
                                style={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: 99,
                                  borderWidth: 1.5,
                                  borderColor: generalColors.development,
                                }}
                              />
                              <Text
                                adjustsFontSizeToFit
                                numberOfLines={1}
                                style={styles.amenitieObjectText}
                              >
                                {things}
                              </Text>
                            </View>
                          ))}
                          {selectedModel.has.length > 5 && (
                            <Text style={styles.amenitieObjectText}>
                              +{selectedModel.has.length - 5} amenidades más
                            </Text>
                          )}
                        </View>
                      </View>
                    )}
                  </View>
                </Pressable>
              </View>
            ) : null}
          </View>
          <View style={styles.fourthSection}>
            <DevelopmentAmenities amenities={developmentData.amenities} />
          </View>
          <View style={styles.locationSection}>
            <Text style={styles.sectionTitle}>Ubicación</Text>
            <View style={styles.locationMapContainer}>
              <PropertyLocationMap
                latitude={mockDevelopmentCoordinates.latitude}
                longitude={mockDevelopmentCoordinates.longitude}
                markerColor={generalColors.development}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

function DevelopmentDescription({ description }: { description: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [availableHeight, setAvailableHeight] = useState(0);
  const [textLayout, setTextLayout] = useState({ height: 0, lineHeight: 0 });
  const overflows = availableHeight > 0 && textLayout.height > availableHeight;
  const previewHeight = availableHeight - (overflows ? 28 : 0);
  const lines =
    textLayout.lineHeight > 0
      ? Math.max(1, Math.floor(previewHeight / textLayout.lineHeight))
      : 1;

  return (
    <View style={styles.descriptionContainer}>
      <Text style={styles.sectionTitle}>Conoce el desarrollo</Text>
      <View
        style={styles.descriptionPreview}
        onLayout={({ nativeEvent }) =>
          setAvailableHeight(nativeEvent.layout.height)
        }
      >
        <Text
          style={[styles.descriptionText, styles.descriptionMeasurement]}
          accessible={false}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          onTextLayout={({ nativeEvent }) => {
            const firstLine = nativeEvent.lines[0];
            const lastLine = nativeEvent.lines[nativeEvent.lines.length - 1];
            setTextLayout({
              height: lastLine ? lastLine.y + lastLine.height : 0,
              lineHeight: firstLine?.height ?? 0,
            });
          }}
        >
          {description}
        </Text>
        <Text
          style={styles.descriptionText}
          numberOfLines={lines}
          ellipsizeMode="tail"
        >
          {description}
        </Text>
        {overflows ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Leer todo sobre el desarrollo"
            style={styles.descriptionAction}
            onPress={() => setIsOpen(true)}
          >
            <Text style={styles.descriptionActionText}>Leer todo</Text>
          </Pressable>
        ) : null}
      </View>
      <AppModal
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title="Conoce el desarrollo"
        showCloseButton
        scrollable
        size="large"
      >
        <Text selectable style={styles.descriptionText}>
          {description}
        </Text>
      </AppModal>
    </View>
  );
}

function DevelopmentAmenities({ amenities }: { amenities: string[] }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const { width: cardWidth } = styles.amenitieBlock;
  const { gap, paddingHorizontal } = styles.amenitiesContainer;
  const availableWidth = Math.max(0, containerWidth - paddingHorizontal * 2);
  const visibleCount = Math.max(
    0,
    Math.floor((availableWidth + gap) / (cardWidth + gap)),
  );
  const visibleAmenities = isExpanded ? amenities : amenities.slice(0, visibleCount);
  const hasMoreAmenities = containerWidth > 0 && amenities.length > visibleCount;

  return (
    <>
      <View style={styles.amenitiesHeader}>
        <Text style={styles.sectionTitle} adjustsFontSizeToFit numberOfLines={1}>
          Amenidades
        </Text>
      </View>
      <View
        style={styles.amenitiesViewport}
        onLayout={({ nativeEvent }) => setContainerWidth(nativeEvent.layout.width)}
      >
        <View style={[styles.amenitiesContainer, isExpanded && { flexWrap: "wrap" }]}>
          {visibleAmenities.map((amenity, index) => (
            <View style={styles.amenitieBlock} key={`${amenity}-${index}`}>
              <icons.ArrowDown />
              <Text numberOfLines={2} adjustsFontSizeToFit style={styles.amenitieText}>
                {amenity}
              </Text>
            </View>
          ))}
        </View>
      </View>
      {hasMoreAmenities ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isExpanded ? "Ver menos amenidades" : "Ver más amenidades"}
          accessibilityState={{ expanded: isExpanded }}
          onPress={() => setIsExpanded((expanded) => !expanded)}
          style={[
            styles.amenitiesAction,
            {
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              gap: 7,
              width: "100%",
            },
          ]}
        >
          <View style={{ flex: 1, borderWidth: 0.5 }} />
          <Text style={styles.descriptionActionText}>
            {isExpanded ? "Ver menos" : "Ver más"}
          </Text>
          <View style={{ flex: 1, borderWidth: 0.5 }} />
        </Pressable>
      ) : null}
    </>
  );
}
