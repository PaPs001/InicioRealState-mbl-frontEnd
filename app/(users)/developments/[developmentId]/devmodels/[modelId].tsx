import { router, useLocalSearchParams } from "expo-router";
import { SelectedModelScreen } from "@/modules/users/properties/screens/DevelopmentsScreens/SelectedModelScreen";

export default function ModelDetailRoute() {
  const { modelId } = useLocalSearchParams<{ modelId?: string | string[] }>();
  const id = Array.isArray(modelId) ? modelId[0] : modelId;
  return <SelectedModelScreen key={id} modelId={id} onBack={() => router.back()} />;
}
