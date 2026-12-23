import { View, Text, Image, Pressable } from "react-native";
import { icons } from "@/assets";
import type { DevelopmentCardMapped } from "../../types/Development/development.model";
import { styles } from "./styles/DevelopmentCard.styles";
type DevelopmentCardProps = {
  onPress?: () => void;
  development: DevelopmentCardMapped;
};

export const DevelopmentCard = ({
  onPress,
  development,
}: DevelopmentCardProps) => {
  return (
    <Pressable onPress={onPress} style={styles.cardContainer}>
      <View style={styles.imageContainer}>
        {development.image ? (
          <Image
            source={{ uri: development.image }}
            style={styles.imageCard}
            resizeMode="cover"
          />
        ) : null}
      </View>
      <View style={styles.informationContainer}>
        {development.zone ? (
          <View style={styles.zoneContainer}>
            <icons.Place />
            <Text style={styles.zoneText}>{development.zone}</Text>
          </View>
        ) : null}
        <Text style={styles.nameText}>{development.name}</Text>
        <Text style={styles.locationText}>
          {development.neighborhoodName}, {development.locationState}
        </Text>
        <View>
          <Text style={styles.fromText}>Desde</Text>
          <Text style={styles.priceFrom}>{development.minPrice}</Text>
        </View>
        {development.maxPrice !== development.minPrice &&
          !!development.maxPrice && (
            <Text style={styles.toText}>Hasta {development.maxPrice}</Text>
          )}
        <View style={styles.extraInformationContainer}>
          {development.view ? (
            <View style={styles.footerInformationContainer}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={styles.extraInformationText}
              >
                {development.view}
              </Text>
            </View>
          ) : null}
          {development.status ? (
            <View style={styles.footerInformationContainer}>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={styles.extraInformationText}
              >
                {development.status}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
};
