import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLeadDetail } from "../hooks/useLeadDetail";
import { getParamValue } from "../utils/leads-principal-utils";
import { LeadDetailScreen } from "./leadsDetailsScreen";
import { useLeadTrackingRoutes } from "../hooks/useLeadTrackingRoutes";

export default function LeadDetailRouteScreen() {
  const routes = useLeadTrackingRoutes();
  const params = useLocalSearchParams<{ selectedLeadId?: string | string[]; status?: string | string[]; origin?: string | string[]; operation?: string | string[] }>();
  const leadId = getParamValue(params.selectedLeadId);
  const status = getParamValue(params.status) || undefined;
  const flow = useLeadDetail(leadId);
  const goBack = () =>
    router.canGoBack()
      ? router.back()
      : router.replace(routes.index as never);
  const lead = flow.lead;
  return (
    <SafeAreaView
      edges={["left", "right", "bottom"]}
      style={{ flex: 1, backgroundColor: "#fff" }}
    >
      {lead ? (
        <LeadDetailScreen
          lead={lead}
          mode={routes.mode}
          canManageLead
          onApplyNextAction={flow.applyNextAction}
          onBack={goBack}
          onViewFollowUps={() => router.push({
            pathname: routes.followups,
            params: {
              leadId: lead.id,
              selectedLeadId: lead.id,
              leadName: lead.name,
              status,
              origin: getParamValue(params.origin),
              operation: getParamValue(params.operation),
            },
          })}
          onViewFullFollowUps={() => router.push({
            pathname: routes.fullFollowups,
            params: {
              leadId: lead.id,
              selectedLeadId: lead.id,
              leadName: lead.name,
              status,
              origin: getParamValue(params.origin),
              operation: getParamValue(params.operation),
            },
          })}
          followings={flow.followings}
          followingsError={flow.followingsError}
          isLoadingFollowings={flow.isLoadingFollowings}
          onReloadFollowings={flow.reloadFollowings}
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
              <Text>{flow.isLoading ? "Cargando lead..." : flow.error || "No se encontró el lead."}</Text>
              {!flow.isLoading && (
              <Pressable onPress={() => void flow.reloadLead()}>
                <Text>Reintentar</Text>
              </Pressable>
              )}
          <Pressable onPress={goBack}>
            <Text>Volver</Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
