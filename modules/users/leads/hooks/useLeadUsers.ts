import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { getLeadUsers } from "@/lib/api";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import type { UsersInformationResponse } from "../types/leads.response";

export function useLeadUsers() {
  const { authToken, isCoordinator } = useSessionDomain();
  const [users, setUsers] = useState<UsersInformationResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  const reload = useCallback(async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setError(null);
    if (!authToken || !isCoordinator) {
      setUsers([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const records = await getLeadUsers(authToken, controller.signal);
      if (!controller.signal.aborted) setUsers(records);
    } catch (error) {
      if (!controller.signal.aborted) {
        const status = (error as { status?: number })?.status;
        setError(status === 403 ? "No tienes permiso para consultar estos usuarios."
          : "No se pudieron cargar los usuarios. Intenta nuevamente.");
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [authToken, isCoordinator]);

  useFocusEffect(useCallback(() => {
    setUsers([]);
    void reload();
    return () => request.current?.abort();
  }, [reload]));

  return { users: authToken && isCoordinator ? users : [], loading, error, reload, canView: Boolean(authToken && isCoordinator) };
}
