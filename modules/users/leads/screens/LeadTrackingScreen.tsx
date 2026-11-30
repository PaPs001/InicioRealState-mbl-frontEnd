import { styles } from "./styles/LeadTrackingScreen.styles";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  RefreshControl,
  TextInput,
  Keyboard,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { logos, icons } from "@/assets";
import { userColors } from "@/theme";
import {
  ClasificationLeads,
  clasificationLeads,
} from "../constants/lead-tracking-layout";
import { router } from "expo-router";
import { useCallback, useState } from "react";
import type { PropertyLead } from "@/lib/types";
import { getLeadPropertyLabel } from "../utils/leads-principal-utils";
import { LeadCard } from "../components/leadsTracking/leadcard";
import { LeadActionsModal } from "../components/leadsTracking/LeadActionsModal";
import { useLeadTrackingRecords } from "../hooks/useLeadTrackingRecords";
import { useLeadTrackingRoutes } from "../hooks/useLeadTrackingRoutes";
import {
  buildLeadTrackingGroups,
  isUnclassifiedTrackingLead,
  searchTrackingLeadsByName,
} from "../utils/lead-tracking";
import { FilterChip } from "@/components/FilterChip";
import { Plus } from "lucide-react-native";
import { LeadCreateModal } from "../components/LeadPrincipalScreen/LeadCreateModal";
import { useCreateLead } from "../hooks/useCreateLead";
import { useMetrics } from "../hooks/useMetrics";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { isLeadStatus } from "../constants/lead-tracking-statuses";

export const LeadTrackingScreen = () => {
  const { currentUser } = useSessionDomain();
  const {
    metrics,
    isLoading: isMetricsLoading,
    error: metricsError,
    reload: reloadMetrics,
  } = useMetrics(currentUser?.agentLeadNotion?.name?.trim() || currentUser?.name || "");
  const routes = useLeadTrackingRoutes();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLead, setActionLead] = useState<PropertyLead | null>(null);
  const { leads: records, isLoading, error, reload: reloadRecords } = useLeadTrackingRecords();
  const reload = useCallback(async () => {
    await Promise.all([reloadRecords(), reloadMetrics()]);
  }, [reloadRecords, reloadMetrics]);
  const {
    createLeadError,
    createLeadForm,
    isCreatingLead,
    isCreateLeadModalOpen,
    openCreateLeadModal,
    closeCreateLeadModal,
    updateCreateLeadField,
    submitCreateLead,
  } = useCreateLead({ mode: routes.mode, onCreated: reload });
  const isSearching = Boolean(searchQuery.trim());
  
  const [operationFilter, setOperationFilter] = useState<"all" | "rent" | "sale">("all")
  
  const filteredRecords = records.filter((lead) => {
    return operationFilter === "all" || lead.operation === operationFilter
  })
  const searchResults = searchTrackingLeadsByName(filteredRecords, searchQuery);

  const groups = buildLeadTrackingGroups(metrics);
  const countsUnavailable = isMetricsLoading || !!metricsError || !metrics;
  const priorityCount = metrics?.countsByStatus["EN PERFILAMIENTO"] ?? 0;
  const newCount =
    groups.find((group) => isLeadStatus(group.title, "LEAD NUEVO"))?.numberLeads ?? 0;
    
  const unclassifiedCount = metrics?.unclassifiedCount ?? 0;
  const openStatus = (status: string) =>
    router.push({
      pathname: routes.selecting,
      params: { status, operation: operationFilter },
    });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={isLoading || isMetricsLoading} onRefresh={reload} />
        }
      >
        <logos.irsPrincipal style={styles.logoContainer} />
        <View style={styles.headerContainer}>
          <View style={styles.titleContainer}>
            <Text style={styles.titleText}>Seguimiento de Leads</Text>
            <Text style={styles.subtitleText}>
              Gestiona y da seguimiento de tus prospectos
            </Text>
          </View>
          <View
            style={{
              marginRight: 25,
            }}
          >
            <Pressable
              style={styles.searchButton}
              accessibilityRole="button"
              accessibilityLabel="Buscar leads por nombre"
              accessibilityState={{ expanded: isSearchOpen }}
              onPress={() => {
                if (isSearchOpen) {
                  setSearchQuery("");
                  Keyboard.dismiss();
                }
                setIsSearchOpen((previous) => !previous);
              }}
            >
              <icons.Searcher
                width={15}
                height={15}
                style={{ transform: [{ scale: 1.5 }] }}
              />
            </Pressable>
          </View>
        </View>
        {isSearchOpen && (
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Buscar leads por nombre..."
            placeholderTextColor="#767676"
            accessibilityLabel="Nombre del lead"
            autoFocus
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={() => Keyboard.dismiss()}
          />
        )}
        {isSearching ? (
          <View style={styles.searchResults}>
            {isLoading ? (
              <Text>Cargando leads...</Text>
            ) : error ? (
              <Pressable onPress={reload}>
                <Text>{error} Reintentar</Text>
              </Pressable>
            ) : (
              <>
                <Text accessibilityLiveRegion="polite">
                  {searchResults.length} leads encontrados
                </Text>
                {searchResults.length === 0 && (
                  <Text>No hay leads que coincidan con este nombre.</Text>
                )}
                {searchResults.map((lead) => (
                  <LeadCard
                    key={lead.id}
                    lead={lead}
                    propertyName={
                      getLeadPropertyLabel(lead)
                    }
                    onOptions={() => setActionLead(lead)}
                    onOpen={() =>
                      router.push({
                        pathname: routes.detail,
                        params: {
                          selectedLeadId: lead.id,
                          status: isUnclassifiedTrackingLead(lead)
                            ? "unclassified"
                            : lead.status,
                          operation: operationFilter,
                          trackingOpenedAt: String(Date.now()),
                        },
                      })
                    }
                  />
                ))}
              </>
            )}
          </View>
        ) : (
          <>
            <View style={styles.cardsTrackingContainer}>
              <View
                style={[
                  styles.cardContainer,
                  {
                    backgroundColor: userColors.adviser.primarySoft,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconCard,
                    {
                      backgroundColor: "#638363",
                    },
                  ]}
                >
                  <icons.People
                    width={24}
                    height={24}
                    style={{ transform: [{ scale: 1.5 }] }}
                  />
                </View>
                <View>
                  <Text style={styles.titleCardText}>Prioritarios</Text>
                  <Text
                    style={[
                      styles.numberCardText,
                      {
                        color: "#fff",
                      },
                    ]}
                  >
                    {countsUnavailable ? "—" : priorityCount}
                  </Text>
                  <Text
                    style={[
                      styles.subtitleCardText,
                      {
                        color: "#C4D6C1",
                      },
                    ]}
                  >
                    En perfilamiento
                  </Text>
                </View>
              </View>
              <View style={[styles.cardContainer]}>
                <View
                  style={[
                    styles.iconCard,
                    {
                      backgroundColor: "#d7b76687",
                    },
                  ]}
                >
                  <icons.Lighting
                    width={24}
                    height={24}
                    style={{ transform: [{ scale: 1.5 }] }}
                    color={"#D7B766"}
                  />
                </View>
                <View>
                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    style={[
                      styles.titleCardText,
                      {
                        color: "#080808",
                      },
                    ]}
                  >
                    Leads Nuevos
                  </Text>
                  <Text style={styles.numberCardText}>
                    {countsUnavailable ? "—" : newCount}
                  </Text>
                  <Text style={styles.subtitleCardText}>Por Contactar hoy</Text>
                </View>
              </View>
            </View>
            {metricsError && (
              <Pressable onPress={reloadMetrics}>
                <Text>{metricsError} Reintentar</Text>
              </Pressable>
            )}
            {isMetricsLoading && <Text>Cargando conteos...</Text>}
            {!countsUnavailable && metrics?.totalCount === 0 && (
              <Text>No hay leads registrados.</Text>
            )}
            {}
            <View style={{
              flexDirection: "row",
              gap: 4, 
            }}>
              <FilterChip
                label="Todos"
                active={operationFilter === "all"}
                onPress={() => setOperationFilter("all")}
              />
              <FilterChip
                label="Renta"
                active={operationFilter === "rent"}
                onPress={() => setOperationFilter("rent")}
              />
              <FilterChip
                label="Venta"
                active={operationFilter === "sale"}
                onPress={() => setOperationFilter("sale")}
              />
            </View>

            {!countsUnavailable && unclassifiedCount > 0 && (
              <View style={styles.clasificationContainer}>
                <Pressable
                  style={[
                    styles.clasificationCard,
                    {
                      backgroundColor: "#fa7878",
                    },
                  ]}
                  onPress={() => openStatus("unclassified")}
                >
                  <View style={styles.leftContainer}>
                    <View style={styles.textCardContainer}>
                      <Text
                        style={[
                          styles.titleCardLead,
                          {
                            color: "#fff",
                          },
                        ]}
                        numberOfLines={3}
                      >
                        Sin clasificar
                      </Text>
                      <Text
                        style={[
                          styles.subtitleCardLead,
                          {
                            color: "#fff",
                          },
                        ]}
                        numberOfLines={3}
                      >
                        Estos leads no tienes un estado de clasificacion
                        correcto
                      </Text>
                    </View>
                  </View>
                  <View style={[styles.rightContainer]}>
                    <View
                      style={[
                        styles.numberLeadContainer,
                        {
                          backgroundColor: "#b12d2d",
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.numberLeads,
                          {
                            color: "#fff",
                          },
                        ]}
                        adjustsFontSizeToFit
                      >
                        {unclassifiedCount} leads
                      </Text>
                    </View>
                    <icons.ArrowLeft width={18} strokeWidth={3} height={18} />
                  </View>
                </Pressable>
              </View>
            )}
            <View style={styles.allClasificationsContainer}>
              {clasificationLeads.map((classification: ClasificationLeads) => {
                const Icon = classification.icon;

                const leads = groups.filter(
                  (lead) => lead.type === classification.name,
                );

                return (
                  <View
                    style={styles.clasificationContainer}
                    key={classification.name}
                  >
                    <View style={styles.clasificationHeader}>
                      <Icon
                        width={15}
                        height={15}
                        style={{ transform: [{ scale: 1.5 }] }}
                        color={classification.iconColor}
                        {...(classification.iconFill
                          ? { fill: classification.iconFill }
                          : {})}
                      />
                      <Text
                        adjustsFontSizeToFit
                        style={styles.clasificationTitleText}
                        numberOfLines={2}
                      >
                        {classification.name}
                      </Text>

                      {classification.extra && (
                        <View style={styles.timeContainer}>
                          <Text style={styles.timeText}>
                            {classification.extra}
                          </Text>
                        </View>
                      )}
                    </View>
                    {leads.map((lead) => {
                      const StatusIcon = lead.icon;
                      return (
                        <View key={lead.title}>
                          <Pressable
                            onPress={() => openStatus(lead.title)}
                            disabled={countsUnavailable}
                            style={[
                              styles.clasificationCard,
                              {
                                backgroundColor: lead.color,
                              },
                            ]}
                          >
                            <View style={styles.leftContainer}>
                              <StatusIcon
                                width={15}
                                height={15}
                                style={{ transform: [{ scale: 1.5 }] }}
                                color={lead.iconColor}
                                {...(lead.iconFill
                                  ? { fill: lead.iconFill }
                                  : {})}
                              />
                              <View style={styles.textCardContainer}>
                                <Text
                                  style={styles.titleCardLead}
                                  numberOfLines={3}
                                >
                                  {lead.title}
                                </Text>
                                <Text
                                  style={styles.subtitleCardLead}
                                  numberOfLines={3}
                                >
                                  {lead.subtitle}
                                </Text>
                              </View>
                            </View>
                            <View style={[styles.rightContainer]}>
                              <View
                                style={[
                                  styles.numberLeadContainer,
                                  {
                                    backgroundColor: lead.countColor,
                                  },
                                ]}
                              >
                                <Text
                                  style={styles.numberLeads}
                                  adjustsFontSizeToFit
                                >
                                  {countsUnavailable ? "—" : lead.numberLeads}{" "}
                                  leads
                                </Text>
                              </View>
                              <icons.ArrowLeft
                                width={8}
                                height={8}
                                color={"#d41e1e"}
                                style={{ transform: [{ scale: 1.5 }] }}
                              />
                            </View>
                          </Pressable>
                        </View>
                      );
                    })}
                  </View>
                );
              })}
            </View>
          </>
        )}
      </ScrollView>
      {actionLead ? (
        <LeadActionsModal
          key={actionLead.id}
          lead={actionLead}
          onClose={() => setActionLead(null)}
          onChanged={reload}
        />
      ) : null}
      <Pressable
        style={styles.createLeadButton}
        accessibilityRole="button"
        accessibilityLabel="Crear nuevo lead"
        onPress={openCreateLeadModal}
      >
        <Plus stroke={"#fff"}/>
      </Pressable>

      <LeadCreateModal
        createError={createLeadError}
        form={createLeadForm}
        isCreating={isCreatingLead}
        visible={isCreateLeadModalOpen}
        onClose={closeCreateLeadModal}
        onSubmit={submitCreateLead}
        onUpdateField={updateCreateLeadField}
      />
    </SafeAreaView>
  );
};
