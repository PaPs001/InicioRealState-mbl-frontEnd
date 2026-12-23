import { Pressable, Text, View } from "react-native";
import { LoadingIndicator } from "@/components/LoadingIndicator";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSelectedModel } from "../../hooks/useSelectedModel";
import { ModelSelected } from "./ModelSelected";

export function SelectedModelScreen({
  modelId,
  onBack,
}: {
  modelId?: string;
  onBack: () => void;
}) {
  const { data, isLoading, error, retry } = useSelectedModel(modelId);
  if (!isLoading && !error && data)
    return <ModelSelected modelData={data} onBack={onBack} />;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#ffffff" }}>
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          gap: 16,
        }}
      >
        {isLoading ? (
          <LoadingIndicator message="Cargando modelo..." />
        ) : (
          <>
            <Text accessibilityRole="alert">{error}</Text>
            <Pressable accessibilityRole="button" onPress={retry}>
              <Text>Reintentar</Text>
            </Pressable>
          </>
        )}
        <Pressable accessibilityRole="button" onPress={onBack}>
          <Text>Regresar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
