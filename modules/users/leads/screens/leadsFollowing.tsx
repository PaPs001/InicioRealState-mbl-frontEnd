import { useState, type ReactNode } from "react";
import { View, Pressable, ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import {
  FileText,
  ListFilter,
  MessageCircle,
  Phone,
  Sparkles,
} from "lucide-react-native";
import { icons, logos } from "@/assets";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { useHideBottomNav } from "@/lib/navigation/bottom-nav-visibility";
import { LeadMessagingPanel } from "@/modules/messaging";
import { useLeadTrackingRoutes } from "../hooks/useLeadTrackingRoutes";
import { getParamValue } from "../utils/leads-principal-utils";
import { styles } from "./styles/LeadsFollowingsScreen.styles";

type FilterId = "all" | "messages" | "files";
const filters: {
  id: FilterId | "calls" | "ai";
  label: string;
  icon: ReactNode;
}[] = [
  {
    id: "all",
    label: "Todas",
    icon: <MessageCircle size={14} color="#12382f"/>
  },
  {
    id: "messages",
    label: "Mensajes",
    icon: <MessageCircle size={14} color="#12382f" />,
  },
  {
    id: "files",
    label: "Archivos",
    icon: <FileText size={14} color="#12382f" />,
  },
  { id: "calls", label: "Llamadas", icon: <Phone size={16} color="#12382f" /> },
  { id: "ai", label: "IA", icon: <Sparkles size={14} color="#c98412" /> },
];

export default function LeadFollowUpScreen() {
  const trackingRoutes = useLeadTrackingRoutes();
  useHideBottomNav();
  const params = useLocalSearchParams<{
    leadId?: string | string[];
    leadName?: string | string[];
  }>();
  const { authToken } = useSessionDomain();
  const leadId = getParamValue(params.leadId);
  const leadName = getParamValue(params.leadName) || "Lead seleccionado";
  const [selectedFilter, setSelectedFilter] = useState<FilterId>("all");
  const goBack = () => {
    if (router.canGoBack()) router.back();
    else
      router.replace({
        pathname: trackingRoutes.detail,
        params: { ...trackingRoutes.userParams, selectedLeadId: leadId },
      });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <Pressable
            style={styles.backButton}
            onPress={goBack}
            accessibilityRole="button"
            accessibilityLabel="Volver al detalle del lead"
          >
            <icons.BackButton />
          </Pressable>
          <logos.irsPrincipal />
        </View>
        <View style={styles.headerContainer}>
          <Text style={styles.title}>Historial de seguimiento</Text>
          <Text style={styles.subtitle}>
            Conversación y acciones de {leadName}
          </Text>
        </View>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filtersContainer}
        style={styles.filterScroll}
      >
        {filters.map((filter) => {
          const disabled = filter.id === "calls" || filter.id === "ai";
          return (
            <Pressable
              key={filter.id}
              style={[
                styles.filterButton,
                selectedFilter === filter.id && { backgroundColor: "#e2ede5" },
                disabled && { opacity: 0.4 },
              ]}
              onPress={() => {
                if (filter.id !== "calls" && filter.id !== "ai")
                  setSelectedFilter(filter.id);
              }}
              disabled={disabled}
              accessibilityRole="tab"
              accessibilityState={{
                selected: selectedFilter === filter.id,
                disabled,
              }}
            >
              {filter.icon}
              <Text style={styles.filterText}>{filter.label}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
      {leadId && authToken ? (
        <LeadMessagingPanel
          leadId={leadId}
          leadName={leadName}
          filter={selectedFilter}
          onMessageSent={() => {
            if (selectedFilter === "files") setSelectedFilter("messages");
          }}
        />
      ) : (
        <Text style={styles.errorText}>
          Selecciona un lead e inicia sesión para abrir el seguimiento.
        </Text>
      )}
    </SafeAreaView>
  );
}
