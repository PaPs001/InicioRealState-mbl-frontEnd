import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import {
  getBackendLeadV2Followings,
  type BackendLeadV2FollowingRecord,
} from "@/lib/api";
import type { SelectedLead } from "@/modules/users/leads/types/leads.model";
import { getSelectedLeadInformation } from "@/lib/api/endpoints/leads";

export function useLeadDetail(leadId: string) {
  const { authToken } = useSessionDomain();
  const [lead, setLead] = useState<SelectedLead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [followings, setFollowings] = useState<BackendLeadV2FollowingRecord[]>(
    [],
  );
  const [isLoadingFollowings, setIsLoadingFollowings] = useState(false);
  const [followingsError, setFollowingsError] = useState<string | null>(null);
  const leadRequest = useRef<AbortController | null>(null);
  const followingsRequest = useRef<AbortController | null>(null);

  const reloadLead = useCallback(async () => {
    leadRequest.current?.abort();
    const controller = new AbortController();
    leadRequest.current = controller;
    setLead(null);
    setError(null);
    setIsLoading(!!authToken && !!leadId);
    if (!authToken || !leadId) return;
    try {
      const response = await getSelectedLeadInformation(
        authToken,
        leadId,
        controller.signal,
        true,
      );
      const record = response;
      if (!controller.signal.aborted) setLead(record);
    } catch {
      if (!controller.signal.aborted)
        setError("No se pudo cargar el lead. Intenta nuevamente.");
    } finally {
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, [authToken, leadId]);

  const reloadFollowings = useCallback(async () => {
    followingsRequest.current?.abort();
    const controller = new AbortController();
    followingsRequest.current = controller;
    setFollowings([]);
    setFollowingsError(null);
    setIsLoadingFollowings(!!authToken && !!leadId);
    if (!authToken || !leadId) return;
    try {
      const records = await getBackendLeadV2Followings(
        leadId,
        authToken,
        controller.signal,
      );
      if (!controller.signal.aborted) setFollowings(records);
    } catch {
      if (!controller.signal.aborted)
        setFollowingsError("No se pudieron cargar los seguimientos.");
    } finally {
      if (!controller.signal.aborted) setIsLoadingFollowings(false);
    }
  }, [authToken, leadId]);

  useFocusEffect(
    useCallback(() => {
      void reloadLead();
      void reloadFollowings();
      return () => {
        leadRequest.current?.abort();
        followingsRequest.current?.abort();
      };
    }, [reloadLead, reloadFollowings]),
  );

  return {
    lead: authToken && lead?.id === leadId ? lead : null,
    isLoading,
    error,
    reloadLead,
    followings,
    isLoadingFollowings,
    followingsError,
    reloadFollowings,
  };
}
