import { Alert, View, Text, Pressable, TextInput } from "react-native";
import { icons } from "@/assets";
import { SafeAreaView } from "react-native-safe-area-context";
import { FlashList } from "@shopify/flash-list";
import { DevelopmentCard } from "../../components/developmentList/DevelopmentCard";
import {
  getDevelopments,
} from "@/lib/api/endpoints/developments";
import type { DevelopmentCardMapped } from "../../types/Development/development.model";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { styles } from "../styles/DevelopmentsListScreen";
import { generalColors } from "@/theme";
import { BlurView } from "expo-blur";
import { LoadingIndicator } from "@/components/LoadingIndicator";

export const DevelopmentListScreen = ({
  embedded = false,
  searchQuery,
}: {
  embedded?: boolean;
  searchQuery?: string;
} = {}) => {
  const { authToken } = useSessionDomain();
  const [developments, setDevelopments] = useState<DevelopmentCardMapped[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [localSearch, setSearch] = useState<string>("");
  const search = searchQuery ?? localSearch;

  useEffect(() => {
    setDevelopments([]);
    if (!authToken) { setIsLoading(false); return; }
    setIsLoading(true);

    const controller = new AbortController();
    getDevelopments(authToken, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setDevelopments(data);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        Alert.alert(
          "No se pudieron cargar los desarrollos",
          error &&
          typeof error === "object" &&
          "message" in error &&
          typeof error.message === "string"
            ? error.message
            : "Intenta de nuevo más tarde.",
        );
      })
      .finally(() => { if (!controller.signal.aborted) setIsLoading(false); });

    return () => controller.abort();
  }, [authToken]);

  const filteredDevelopments = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return developments;
    }

    return developments.filter((development) =>
      [
        development.name,
        development.location,
        development.zone,
        development.neighborhoodName,
        development.locationState,
      ].some(
        (value) => value?.toLowerCase().includes(query),
      ),
    );
  }, [developments, search]);
  const router = useRouter();

  const content = (
      <View style={styles.container}>
        <View style={styles.developmentsContainer}>
          <FlashList
            ListEmptyComponent={isLoading ? <LoadingIndicator message="Cargando desarrollos..." /> : null}
            ListHeaderComponent={
              <View style={styles.headerList}>
                <Text style={styles.developmentsTitle}>
                  Desarrollos destacados
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <DevelopmentCard
                development={item}
                onPress={() => router.push({
                  pathname: "/developments/[developmentId]",
                  params: { developmentId: item._id },
                })}
              />
            )}
            data={filteredDevelopments}
            keyExtractor={(item) => item._id}
            ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
            contentContainerStyle={[
              styles.listContent,
              embedded && { paddingTop: 12 },
            ]}
          />
          {!embedded && <BlurView
            intensity={45}
            tint="light"
            experimentalBlurMethod="dimezisBlurView"
            style={styles.floatingHeader}
            pointerEvents="box-none"
          >
            <Pressable style={styles.backButton} onPress={() => router.back()}>
              <icons.BackButton width={26} height={26}/>
            </Pressable>
            <View style={styles.filterContainer}>
              <View style={styles.searchInput}>
                <icons.Searcher />
                <TextInput
                  placeholder="Buscar por ubicacion, proyecto o amenidad"
                  value={search}
                  onChangeText={setSearch}
                  placeholderTextColor={generalColors.black}
                  style={styles.searchTextInput}
                />
              </View>
              <Pressable style={styles.filterButton}>
                <icons.FilterDev stroke={"red"} />
              </Pressable>
            </View>
          </BlurView>}
        </View>
      </View>
  );
  return embedded ? content : (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
      {content}
    </SafeAreaView>
  );
};
