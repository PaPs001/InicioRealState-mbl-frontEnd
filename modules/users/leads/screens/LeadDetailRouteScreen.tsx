import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLeadsPrincipalScreen } from "../hooks/useLeadsPrincipalScreen";
import { LeadDetailScreen } from "./leadsDetailsScreen";
import { useLeadTrackingRoutes } from "../hooks/useLeadTrackingRoutes";
import { LoadingOverlay } from "@/components/LoadingOverlay";

export default function LeadDetailRouteScreen() {
  const routes = useLeadTrackingRoutes();
  const flow = useLeadsPrincipalScreen({ mode: routes.mode, trackingFlow: true });
  const goBack = () =>
    router.canGoBack()
      ? router.back()
      : router.replace(routes.index as never);
  const lead = flow.selectedLead;
  if (!lead && flow.isLoadingLeads) {
    return <LoadingOverlay visible message="Cargando información del lead..." />;
  }
  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: "#fff" }}
    >
      {lead ? (
        <LeadDetailScreen
          lead={lead.rawLead}
          mode={routes.mode}
          canManageLead
          onApplyNextAction={flow.applyLeadNextAction}
          onBack={goBack}
          onViewFollowUps={() => flow.openLeadFollowUps(lead)}
          followings={flow.selectedLeadFollowings}
          followingsError={flow.selectedLeadFollowingsError}
          isLoadingFollowings={flow.isLoadingSelectedLeadFollowings}
          onReloadFollowings={flow.loadSelectedLeadFollowings}
        />
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
          }}
        >
              <Text>{flow.errorMessage || "No se encontró el lead."}</Text>
              <Pressable onPress={() => void flow.loadLeads()}>
                <Text>Reintentar</Text>
              </Pressable>
          <Pressable onPress={goBack}>
            <Text>Volver</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
