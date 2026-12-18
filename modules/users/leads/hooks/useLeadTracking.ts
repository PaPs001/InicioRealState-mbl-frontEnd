import { useCallback, useState, useSyncExternalStore } from "react";
import { useFocusEffect } from "expo-router";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import {
  getLeadPage,
  getLeadsMetrics,
  type LeadPageFilters,
} from "@/lib/api/endpoints/leads";
import { normalizeLeadStatusFilter } from "../constants/lead-tracking-statuses";
import { LeadTrackingStore } from "../services/lead-tracking-store";

type Options = Omit<LeadPageFilters, "cursor" | "isRecharge"> & { loadLeads?: boolean };

export function useLeadTracking(options: Options = {}) {
  const { authToken, currentUser } = useSessionDomain();
  const [store] = useState(
    () => new LeadTrackingStore({ getLeadPage, getLeadsMetrics }),
  );
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
  const metricsAgentName = currentUser?.agentLeadNotion?.name?.trim() || "";
  const status = normalizeLeadStatusFilter(options.status);
  const origin = options.origin?.trim() || undefined;
  const userId = options.userId?.trim() || undefined;
  const type = options.type;
  const loadLeads = options.loadLeads ?? true;

  useFocusEffect(
    useCallback(() => {
      store.start({ token: authToken, metricsAgentName, status, origin, userId, type, loadLeads });
      return store.stop;
    }, [store, authToken, metricsAgentName, status, origin, userId, type, loadLeads]),
  );

  return { ...snapshot, reload: store.reload, loadMore: store.loadMore };
}
