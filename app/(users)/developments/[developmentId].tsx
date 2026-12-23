import { Pressable, Text, View } from "react-native";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { router, useLocalSearchParams } from "expo-router";

import { useSelectedDevelopment } from "@/modules/users/properties/hooks/useSelectedDevelopment";
import { SelectedDevelopments } from "@/modules/users/properties/screens/DevelopmentsScreens/SelectedDevelopment";

export default function DevelopmentDetailRoute() {
  const { developmentId } = useLocalSearchParams<{
    developmentId: string | string[];
  }>();

  const id = Array.isArray(developmentId) ? developmentId[0] : developmentId;
  const { data, isLoading, error } = useSelectedDevelopment(id);

  if (isLoading || error || !data) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#ffffff",
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
        }}
      >
        {isLoading ? <LoadingIndicator message="Cargando desarrollo..." /> : (
          <Text>{error ?? "No se encontró el desarrollo"}</Text>
        )}
        <Pressable onPress={() => router.back()}>
          <Text>Regresar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SelectedDevelopments
      key={id}
      developmentData={data.development}
      onPress={() => router.back()}
      developmentModel={data.models}
    />
  );
}
