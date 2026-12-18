import {
  View,
  Text,
  Pressable,
  ScrollView,
  RefreshControl,
  TextInput,
  Animated,
  Keyboard,
} from "react-native";
import { styles } from "./styles/LeadsTrackingSelecting.Style";
import { SafeAreaView } from "react-native-safe-area-context";
import { logos, icons } from "@/assets";
import { LeadCard } from "../components/leadsTracking/leadcard";
import { LeadActionsModal } from "../components/leadsTracking/LeadActionsModal";
import type { PropertyLead } from "@/modules/users/leads/types/lead";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { LeadListLoadingFooter } from "../components/LeadListLoadingFooter";

import { useEffect, useRef, useState } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { getLeadPropertyLabel } from "../utils/leads-principal-utils";
import { useLeadTracking } from "../hooks/useLeadTracking";
import { useLeadTrackingRoutes } from "../hooks/useLeadTrackingRoutes";
import {
  filterTrackingLeadsByCategory,
  searchTrackingLeadsByName,
} from "../utils/lead-tracking";
import { LEAD_ORIGINS } from "../constants/lead-origins";
import { leadTrackingStatusCards } from "../constants/lead-tracking-layout";
import {
  isLeadStatus,
  resolveLeadTrackingStatus,
} from "../constants/lead-tracking-statuses";

export const LeadsTrackingSelectingScreen = () => {
  const routes = useLeadTrackingRoutes();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [actionLead, setActionLead] = useState<PropertyLead | null>(null);
  const listRef = useRef<FlashListRef<PropertyLead>>(null);
  const searchExpansion = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const animation = Animated.timing(searchExpansion, {
      toValue: isSearchOpen ? 1 : 0,
      duration: 180,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [isSearchOpen, searchExpansion]);
  const params = useLocalSearchParams<{
    status?: string | string[];
    origin?: string | string[];
    operation?: string | string[];
  }>();
  const status =
    (Array.isArray(params.status) ? params.status[0] : params.status) ||
    "LEAD NUEVO🥳";
  const originParam = Array.isArray(params.origin)
    ? params.origin[0]
    : params.origin;
  const [origin, setOrigin] = useState<string | undefined>(originParam);
  useEffect(() => setOrigin(originParam), [status, originParam]);
  const operationParam = Array.isArray(params.operation)
    ? params.operation[0]
    : params.operation;
  const operation = operationParam === "rent" || operationParam === "sale"
    ? operationParam
    : "all";
  const {
    leads,
    originCounts,
    isLoading,
    error,
    reload,
    loadMore,
    haveOtherPage,
    isLoadingMore,
    loadMoreError,
    metrics,
    isMetricsLoading,
    metricsError,
  } = useLeadTracking({
    status,
    origin,
    userId: routes.userId,
    type: operation === "all" ? undefined : operation,
  });

  const categoryRecords = filterTrackingLeadsByCategory(leads, status);
  const visibleLeads = searchTrackingLeadsByName(categoryRecords, searchQuery);
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
    setActionLead(null);
  }, [status, origin, searchQuery, operation, routes.userId]);
  useEffect(() => {
    // Local filters can hide a whole page; continue until a match or the final page.
    if (
      !visibleLeads.length &&
      haveOtherPage &&
      !isLoading &&
      !isLoadingMore &&
      !error &&
      !loadMoreError
    ) {
      void loadMore();
    }
  }, [
    visibleLeads.length,
    leads.length,
    haveOtherPage,
    isLoading,
    isLoadingMore,
    error,
    loadMoreError,
    loadMore,
  ]);
  const card = leadTrackingStatusCards.find((card) =>
    isLeadStatus(card.title, status),
  );
  const title =
    status === "unclassified" ? "Sin clasificar" : card?.title || status;
  const resolvedStatus = resolveLeadTrackingStatus(status);
  const categoryCount =
    status === "unclassified"
      ? metrics?.unclassifiedCount
      : resolvedStatus
        ? metrics?.countsByStatus[resolvedStatus]
        : undefined;
  const countsByOrigin = new Map(
    (originCounts ?? []).filter((item) => item._id && item.total > 0)
      .map((item) => [item._id as string, item.total]),
  );
  const availableOrigins = [...new Set([...LEAD_ORIGINS, ...countsByOrigin.keys()])]
    .filter((value) => countsByOrigin.has(value));
  const filters: Array<string | undefined> = [undefined, ...availableOrigins];
  const totalByOrigin = originCounts?.reduce((total, item) => total + item.total, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View
        style={[
          styles.container,
          {
            paddingBottom: 15,
          },
        ]}
      >
        <View style={styles.logoSectionContainer}>
          <Pressable
            style={[styles.headerButton, styles.backButton]}
            onPress={() =>
              router.canGoBack()
                ? router.back()
                : router.replace({ pathname: routes.index, params: routes.userParams })
            }
          >
            <icons.BackButton />
          </Pressable>
          <logos.irsPrincipal />
          <View style={styles.rightLogoSectionContainer}>
            <Pressable
              style={[styles.headerButton]}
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
              <icons.Searcher height={17} width={17} />
            </Pressable>
          </View>
        </View>
        <Animated.View
          style={{
            height: searchExpansion.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 52],
            }),
            opacity: searchExpansion,
            overflow: "hidden",
          }}
        >
          {isSearchOpen && (
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar entre los leads cargados…"
              placeholderTextColor="#767676"
              accessibilityLabel="Nombre del lead"
              autoFocus
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={() => Keyboard.dismiss()}
            />
          )}
        </Animated.View>
        <View style={styles.headerContainer}>
          <View style={styles.headerTitlesContainer}>
            <Text numberOfLines={2} style={styles.titleHeader}>
              {title} (
              {isMetricsLoading || metricsError
                ? "\u2014"
                : (categoryCount ?? "\u2014")}
              )
            </Text>
            <Text style={styles.subtitleHeader} numberOfLines={2}>
              {card?.subtitle || "Leads pendientes de clasificar por estado"}
            </Text>
          </View>
        </View>
        <ScrollView
          contentContainerStyle={styles.filtersCarrouselContainer}
          showsHorizontalScrollIndicator={false}
          horizontal
        >
          {filters.map((value) => (
            <Pressable
              key={value || "Todos"}
              onPress={() => setOrigin(value)}
              accessibilityRole="button"
              accessibilityState={{ selected: origin === value }}
              style={[
                styles.filterButton,
                origin === value && { backgroundColor: "#DDF0E2" },
              ]}
            >
              <Text style={styles.filterText}>
                {value || "Todos"} ({value ? countsByOrigin.get(value) : (totalByOrigin ?? "\u2014")})
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>
      <FlashList
        ref={listRef}
        data={isLoading || error ? [] : visibleLeads}
        keyExtractor={(lead) => lead.id}
        onEndReached={() => {
          if (!error && !loadMoreError) void loadMore();
        }}
        onEndReachedThreshold={0.4}
        drawDistance={500}
        showsVerticalScrollIndicator={false}
        style={styles.leadsList}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.cardsContainer}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={reload} />
        }
        ListEmptyComponent={
          !isLoading && !error && !haveOtherPage ? (
            <Text>
              {searchQuery.trim()
                ? "No hay coincidencias entre los leads cargados."
                : "No hay leads para este filtro."}
            </Text>
          ) : null
        }
        renderItem={({ item: lead }) => (
          <LeadCard
            lead={lead}
            onOptions={() => setActionLead(lead)}
            propertyName={getLeadPropertyLabel(lead)}
            onOpen={() =>
              router.push({
                pathname: routes.detail,
                params: {
                  ...routes.userParams,
                  selectedLeadId: lead.id,
                  status,
                  ...(origin ? { origin } : {}),
                  operation,
                  trackingOpenedAt: String(Date.now()),
                },
              })
            }
          />
        )}
        ListFooterComponent={
          <LeadListLoadingFooter
            loading={isLoading || isLoadingMore}
            hasLeads={leads.length > 0}
            error={error || loadMoreError}
            onRetry={() => {
              void (error ? reload() : loadMore());
            }}
          />
        }
      />
      {actionLead ? (
        <LeadActionsModal
          key={actionLead.id}
          lead={actionLead}
          onClose={() => setActionLead(null)}
          onChanged={reload}
        />
      ) : null}
    </SafeAreaView>
  );
};
