import { useCallback, useEffect, useState } from "react";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";
import { getDevelopmentCount } from "@/lib/api/endpoints/developments";
import {
  getPropertiesCount,
  type TypesOfProperties,
} from "@/lib/api/endpoints/catalog";

type CountsState = {
  token: string;
  counts: TypesOfProperties | null;
  error: string | null;
};

type DevelopmentCountState = {
  token: string;
  count: number | null;
  error: string | null;
};

export function usePropertyCounts() {
  const { authToken } = useSessionDomain();
  const [state, setState] = useState<CountsState | null>(null);
  const [developmentState, setDevelopmentState] =
    useState<DevelopmentCountState | null>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  useEffect(() => {
    if (!authToken) {
      setState(null);
      setDevelopmentState(null);
      return;
    }
    const token = authToken;
    let active = true;
    setState({ token, counts: null, error: null });
    setDevelopmentState({ token, count: null, error: null });
    void getDevelopmentCount(token).then(
      (count) => {
        if (active) setDevelopmentState({ token, count, error: null });
      },
      () => {
        if (active) {
          setDevelopmentState({
            token,
            count: null,
            error: "No se pudo cargar el total de desarrollos.",
          });
        }
      },
    );
    void getPropertiesCount(token).then(
      (counts) => {
        if (active) setState({ token, counts, error: null });
      },
      () => {
        if (active) {
          setState({
            token,
            counts: null,
            error: "No se pudieron cargar los totales de propiedades.",
          });
        }
      },
    );
    return () => {
      active = false;
    };
  }, [authToken, attempt]);

  const current = state?.token === authToken ? state : null;
  const currentDevelopment =
    developmentState?.token === authToken ? developmentState : null;
  return {
    counts: current?.counts ?? null,
    developmentCount: currentDevelopment?.count ?? null,
    developmentError: currentDevelopment?.error ?? null,
    error: current?.error ?? null,
    retry,
  };
}
