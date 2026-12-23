import { useEffect, useState } from "react";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import { getSelectedModel } from "@/lib/api/endpoints/developments";
import { mapSelectedModel } from "../mappers/development.map";
import type { SelectedDevelopmentModel } from "../types/Development/development.model";

export function useSelectedModel(modelId?: string) {
  const { authToken } = useSessionDomain();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    id: string;
    token: string;
    data: SelectedDevelopmentModel | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    setResult(null);
    if (!modelId || !authToken) return;
    const controller = new AbortController();
    getSelectedModel(modelId, authToken, controller.signal)
      .then((response) => {
        if (controller.signal.aborted) return;
        setResult({
          id: modelId,
          token: authToken,
          data: response ? mapSelectedModel(response) : null,
          error: response ? null : "No se encontró el modelo",
        });
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          id: modelId,
          token: authToken,
          data: null,
          error:
            failure &&
            typeof failure === "object" &&
            "message" in failure &&
            typeof failure.message === "string"
              ? failure.message
              : "No se pudo cargar el modelo",
        });
      });
    return () => controller.abort();
  }, [modelId, authToken, attempt]);

  const current =
    result?.id === modelId && result?.token === authToken ? result : null;
  return {
    data: current?.data ?? null,
    isLoading: Boolean(modelId && authToken && !current),
    error: !modelId
      ? "No se indicó un modelo"
      : !authToken
        ? "Inicia sesión para consultar el modelo"
        : (current?.error ?? null),
    retry: () => {
      setResult(null);
      setAttempt((value) => value + 1);
    },
  };
}
