import { View, Pressable, Image, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { icons } from "@/assets";
import type { SelectedDevelopmentModel } from "../../types/Development/development.model";
import { styles } from "../styles/ModelSelected.styles";
import { useEffect, useState } from "react";
import { BlurView } from "expo-blur";
import { ImagePreviewModal } from "../../components/ImagePreviewModal";
import { ModelObjects } from "../../components/selectedProperties/ModelObjects";
import { imagesDevelopment, mockIncludedModel } from "./SelectedDevelopment";
import { ModelScrollableImageCarousel } from "../../components/selectedProperties/ModelScrollableImageCarousel";
import { AppModal } from "@/components/AppModal";
import { capitalizeFirstLetter } from "@/modules/users/main/utils/dashboard-formatters";
import { colors } from "@/lib/theme";
import { generalColors, userColors } from "@/theme";
type ModelSelectedProps = {
  onBack?: () => void;
  modelData: SelectedDevelopmentModel;
};

export const ModelSelected = ({ onBack, modelData }: ModelSelectedProps) => {
  const iconHeight = 26;
  const iconWidth = 26;
  const [typeBelow, setTypeBelow] = useState(false);
  const [selectedImage, setSelectedImage] = useState(modelData.portraitImage);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [rendersWidth, setRendersWidth] = useState(0);
  const scrollRenders = modelData.renders.length > 2;
  const visibleRenders = Math.min(modelData.renders.length, 2);
  const renderWidth =
    rendersWidth > 0 && visibleRenders > 0
      ? Math.max(0, (rendersWidth - 8 * (visibleRenders - 1)) / visibleRenders)
      : 120;
  useEffect(() => {
    setSelectedImage(modelData.portraitImage);
  }, [modelData.id, modelData.portraitImage]);
  useEffect(() => {
    setTypeBelow(false);
  }, [modelData.id]);

  const renderImage = modelData.renders[0].render;
  return (
    <SafeAreaView edges={["top", "bottom"]} style={styles.safeArea}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        scrollEnabled
        contentContainerStyle={styles.container}
      >
        <Pressable onPress={onBack}>
          <icons.BackButton height={iconHeight} width={iconWidth} />
        </Pressable>
        <View style={styles.headerContainer}>
          <View
            style={[
              styles.headerTitleContainer,
              typeBelow && styles.headerTitleContainerStacked,
            ]}
          >
            <Text
              numberOfLines={2}
              adjustsFontSizeToFit
              style={[styles.titleText, typeBelow && styles.titleTextStacked]}
              onTextLayout={({ nativeEvent }) => {
                if (nativeEvent.lines.length > 1) {
                  setTypeBelow(true);
                }
              }}
            >
              {modelData.type} {capitalizeFirstLetter(modelData.name)}
            </Text>
            {/*{modelData.type ? (
              <View style={styles.typeContainer}>
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={styles.typeText}
                >
                  {modelData.type}
                </Text>
              </View>
            ) : null}*/}
          </View>
        </View>
        <View style={styles.roulleteContainer}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "stretch",
              height: 190,
              gap: 12,
            }}
          >
            {modelData.description ? (
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={styles.sectionTitle}>Conoce el modelo</Text>
                <ModelDescription
                  key={modelData.id}
                  description={modelData.description}
                  compact
                />
              </View>
            ) : null}
            {selectedImage ? (
              <View
                style={{
                  flex: 1,
                  minWidth: 0,
                  borderRadius: 12,
                  overflow: "hidden",
                }}
              >
                <Image
                  source={{ uri: selectedImage }}
                  resizeMode="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
            ) : null}
          </View>
          <ModelScrollableImageCarousel
            key={modelData.id}
            images={imagesDevelopment}
            selectedImage={selectedImage}
            onSelectImage={setSelectedImage}
          />
        </View>
        {/**{modelData.photos.length > 1 ? <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.imagesRoulleteContainer}
          >
            {imagesDevelopment.map((photo, index) => (
              <Pressable
                style={styles.imagesHouseContainer}
                key={index}
                onPress={() => setSelectedImage(photo.uri)}
                accessibilityRole="button"
                accessibilityLabel={`Ver foto: ${photo.name}`}
                accessibilityState={{ selected: selectedImage === photo.uri }}
              >
                <Image
                  style={styles.imageRoullete}
                  source={{ uri: photo.uri }}
                />
                <Text
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  style={styles.titleImageText}
                >
                  {photo.name}
                </Text>
              </Pressable>
            ))}
          </ScrollView> : null}
        </View>**/}
        <ModelObjects
          rooms={modelData.rec}
          baths={modelData.bath}
          parkings={modelData.parking}
          flex={modelData.flex}
          area={modelData.area}
        />
        {/*
        <View
          style={{
            gap: 8,
          }}
        >
          <Text style={styles.sectionTitle}>Conoce el modelo</Text>
          <Image
            style={[
              styles.imageRoullete,
              {
                height: 250,
              },
            ]}
            source={{
              uri: renderImage,
            }}
          />
        </View>
        {modelData.description ? (
          <ModelDescription
            key={modelData.id}
            description={modelData.description}
          />
        ) : null}*/}

        {mockIncludedModel.length > 0 ? (
          <View style={styles.addedContainer}>
            <Text style={styles.sectionTitle}>Incluye</Text>
            <View style={styles.addedAmenitiesContainer}>
              {mockIncludedModel.map((things, index) => (
                <View style={styles.amenitieObject} key={`${things}-${index}`}>
                  <View style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    borderWidth: 1.5,
                    borderColor: generalColors.development
                  }}/>
                  <Text
                    adjustsFontSizeToFit
                    numberOfLines={1}
                    style={styles.amenitieObjectText}
                  >
                    {things}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        ) : null}
        {modelData.renders.length > 0 ? (
          <View style={styles.principalRenderContainer}>
            <Text style={styles.sectionTitle}>Renders y detalles</Text>
            <ScrollView
              horizontal
              scrollEnabled={scrollRenders}
              bounces={false}
              overScrollMode="never"
              showsHorizontalScrollIndicator={scrollRenders}
              onLayout={({ nativeEvent }) =>
                setRendersWidth(nativeEvent.layout.width)
              }
              contentContainerStyle={styles.rendersContainer}
            >
              {modelData.renders.map((render, index) => (
                <Pressable
                  onPress={() => setPreviewImage(render.render)}
                  key={index}
                  style={[styles.renderBlock, { width: renderWidth }]}
                >
                  <Image
                    style={styles.renderImage}
                    source={{ uri: render.render }}
                  />
                  <View style={styles.renderTextContainer}>
                    <icons.ActionIcon />
                    <View>
                      <Text numberOfLines={2} style={styles.renderTitle}>
                        {render.name}
                      </Text>
                      {render.columnName ? (
                        <Text numberOfLines={2} style={styles.renderText}>
                          {render.columnName}
                        </Text>
                      ) : null}
                    </View>
                  </View>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ) : null}
      </ScrollView>
      <BlurView
        intensity={45}
        tint="light"
        experimentalBlurMethod="dimezisBlurView"
        style={styles.buttonsContainer}
      >
        <Pressable style={styles.availabilityButton}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={styles.availabilityTextButton}
          >
            Ver disponibilidad
          </Text>
        </Pressable>
        <Pressable style={styles.dateButton}>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            style={styles.dateTextButton}
          >
            Agendar Cita
          </Text>
        </Pressable>
      </BlurView>
      {previewImage !== null && (
        <ImagePreviewModal
          image={previewImage}
          onClose={() => setPreviewImage(null)}
        />
      )}
    </SafeAreaView>
  );
};

function ModelDescription({
  description,
  compact = false,
}: {
  description: string;
  compact?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const fullDescription = description.trim();
  const firstParagraph = fullDescription.split(/\r\n|\r|\n/, 1)[0].trim();
  const hasMoreDescription =
    fullDescription.slice(firstParagraph.length).trim().length > 0;

  if (!fullDescription) return null;

  return (
    <View style={[styles.addedContainer, compact && { flex: 1, minWidth: 0 }]}>
      <Text
        style={styles.descriptionText}
        numberOfLines={compact ? 6 : undefined}
      >
        {firstParagraph}
      </Text>
      {hasMoreDescription || compact ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Leer toda la descripción del modelo"
          onPress={() => setIsOpen(true)}
          style={styles.descriptionAction}
        >
          <Text style={styles.descriptionActionText}>
            {compact ? "Leer todo" : "Leer toda la descripcion"}
          </Text>
        </Pressable>
      ) : null}
      <AppModal
        visible={isOpen}
        onClose={() => setIsOpen(false)}
        title="Conoce el modelo"
        showCloseButton
        scrollable
        size="large"
      >
        <Text selectable style={styles.descriptionText}>
          {fullDescription}
        </Text>
      </AppModal>
    </View>
  );
}
