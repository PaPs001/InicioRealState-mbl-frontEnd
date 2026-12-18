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
import { useEffect, useRef, useState } from "react";
import type { PropertyLead } from "@/modules/users/leads/types/lead";
import { getLeadPropertyLabel } from "../utils/leads-principal-utils";
import { LeadCard } from "../components/leadsTracking/leadcard";
import { LeadActionsModal } from "../components/leadsTracking/LeadActionsModal";
import { useLeadTracking } from "../hooks/useLeadTracking";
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
import { isLeadStatus } from "../constants/lead-tracking-statuses";
import { LeadListLoadingFooter } from "../components/LeadListLoadingFooter";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";

export const LeadTrackingScreen = () => {
  const routes = useLeadTrackingRoutes();
  const { currentUser } = useSessionDomain();
  const isViewingOwnLeads =
    !routes.userId || routes.userId === currentUser?.id;
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLead, setActionLead] = useState<PropertyLead | null>(null);
  const isSearching = Boolean(searchQuery.trim());
  const [operationFilter, setOperationFilter] = useState<"all" | "rent" | "sale">("all");
  const {
    leads: records, isLoading, error, reload, metrics, isMetricsLoading, metricsError,
    haveOtherPage, isLoadingMore, loadMore, loadMoreError,
  } = useLeadTracking({
    loadLeads: isSearching,
    userId: routes.userId,
    type: operationFilter === "all" ? undefined : operationFilter,
  });
  const {
    createLeadError,
    duplicateCheck,
    editCreateLead,
    confirmCreateLead,
    createLeadForm,
    isCreatingLead,
    isCreateLeadModalOpen,
    openCreateLeadModal,
    closeCreateLeadModal,
    updateCreateLeadField,
    submitCreateLead,
  } = useCreateLead({ mode: routes.mode, onCreated: reload });
  
  useEffect(() => {
    setSearchQuery("");
    setIsSearchOpen(false);
    setActionLead(null);
    setOperationFilter("all");
  }, [routes.userId]);
  
  const searchResults = searchTrackingLeadsByName(records, searchQuery);
  const scrollMetrics = useRef({ height: 0, contentHeight: 0, offset: 0 });
  const loadNextPageIfNeeded = () => {
    const { height, contentHeight, offset } = scrollMetrics.current;
    if (isSearching && height > 0 && contentHeight - offset - height <= height * 0.4
      && !isLoading && !isLoadingMore && !error && !loadMoreError && haveOtherPage) {
      void loadMore();
    }
  };
  useEffect(() => {
    if (isSearching && !searchResults.length && haveOtherPage && !isLoading && !isLoadingMore && !error && !loadMoreError) {
      void loadMore();
    }
  }, [isSearching, searchResults.length, records.length, haveOtherPage, isLoading, isLoadingMore, error, loadMoreError, loadMore]);

  const groups = buildLeadTrackingGroups(metrics);
  const countsUnavailable = isMetricsLoading || !!metricsError || !metrics;
  const priorityCount = metrics?.countsByStatus["EN PERFILAMIENTO"] ?? 0;
  const newCount =
    groups.find((group) => isLeadStatus(group.title, "LEAD NUEVO"))?.numberLeads ?? 0;
    
  const unclassifiedCount = metrics?.unclassifiedCount ?? 0;
  const openStatus = (status: string) =>
    router.push({
      pathname: routes.selecting,
      params: { ...routes.userParams, status, operation: operationFilter },
    });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        onLayout={({ nativeEvent }) => {
          scrollMetrics.current.height = nativeEvent.layout.height;
          loadNextPageIfNeeded();
        }}
        onContentSizeChange={(_width, height) => {
          scrollMetrics.current.contentHeight = height;
          loadNextPageIfNeeded();
        }}
        onScroll={({ nativeEvent }) => {
          scrollMetrics.current = {
            height: nativeEvent.layoutMeasurement.height,
            contentHeight: nativeEvent.contentSize.height,
            offset: nativeEvent.contentOffset.y,
          };
          loadNextPageIfNeeded();
        }}
        scrollEventThrottle={100}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={isLoading || isMetricsLoading} onRefresh={reload} />
        }
      >
        <View style={{ minHeight: 52, justifyContent: "center" }}>
          <logos.irsPrincipal style={styles.logoContainer} />
          {routes.userId ? (
            <Pressable accessibilityRole="button" accessibilityLabel="Volver a usuarios"
              style={{ position: "absolute", left: 0, width: 48, height: 48, alignItems: "center", justifyContent: "center" }}
              onPress={() => router.canGoBack() ? router.back() : router.replace(routes.entry)}>
              <icons.BackButton />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.headerContainer}>
          <View style={styles.titleContainer}>
            <Text style={styles.titleText}>Seguimiento de Leads</Text>
            <Text style={styles.subtitleText}>
              {routes.userId ? `Seguimiento de ${routes.userName || "usuario seleccionado"}` : "Gestiona y da seguimiento de tus prospectos"}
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
            placeholder="Buscar entre los leads cargados..."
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
              <LeadListLoadingFooter loading hasLeads={records.length > 0} onRetry={() => void reload()} />
            ) : error ? (
              <Pressable onPress={reload}>
                <Text>{error} Reintentar</Text>
              </Pressable>
            ) : (
              <>
                <Text accessibilityLiveRegion="polite">
                  {searchResults.length} coincidencias entre {records.length} leads cargados
                </Text>
                {searchResults.length === 0 && (
                  <Text>No hay coincidencias entre los leads cargados.</Text>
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
                          ...routes.userParams,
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
                <LeadListLoadingFooter
                  loading={isLoadingMore}
                  hasLeads={records.length > 0}
                  error={loadMoreError}
                  onRetry={() => void loadMore()}
                />
              </>
            )}
          </View>
        ) : (
          <>
            <View style={styles.cardsTrackingContainer}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver leads en perfilamiento"
                onPress={() => openStatus("EN PERFILAMIENTO")}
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
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Ver leads nuevos"
                onPress={() => openStatus("LEAD NUEVO")}
                style={[styles.cardContainer]}
              >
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
              </Pressable>
            </View>
            {metricsError && (
              <Pressable onPress={reload}>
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
      {isViewingOwnLeads ? <Pressable
        style={styles.createLeadButton}
        accessibilityRole="button"
        accessibilityLabel="Crear nuevo lead"
        onPress={openCreateLeadModal}
      >
        <Plus stroke={"#fff"}/>
      </Pressable> : null}

      <LeadCreateModal
        duplicateCheck={duplicateCheck}
        onEdit={editCreateLead}
        onConfirmDuplicate={confirmCreateLead}
        onUseDuplicateLead={(candidate) => {
          if (isCreatingLead || !candidate.id) return;
          closeCreateLeadModal();
          router.push({
            pathname: routes.detail,
            params: {
              ...routes.userParams,
              selectedLeadId: candidate.id,
              status: candidate.status || "unclassified",
              operation: operationFilter,
              trackingOpenedAt: String(Date.now()),
            },
          });
        }}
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
