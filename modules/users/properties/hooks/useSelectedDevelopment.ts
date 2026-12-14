import { useEffect, useState } from "react";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import { getSelectedDevelopment } from "@/lib/api/endpoints/developments";
import { mapSelectedDevelopment } from "../mappers/development.map";
import type { SelectedDevelopmentMapped } from "../types/Development/development.model";

export function useSelectedDevelopment(developmentId?: string) {
  const { authToken } = useSessionDomain();
  const [data, setData] = useState<SelectedDevelopmentMapped | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    if (!developmentId || !authToken) {
      setIsLoading(false);
      setError(!developmentId
        ? "No se indicó un desarrollo"
        : "Inicia sesión para consultar el desarrollo");
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    getSelectedDevelopment(developmentId, authToken, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) setData(mapSelectedDevelopment(response));
      })
      .catch((failure: unknown) => {
        if (controller.signal.aborted) return;
        setError(failure && typeof failure === "object" &&
          "message" in failure && typeof failure.message === "string"
          ? failure.message
          : "No se pudo cargar el desarrollo");
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => controller.abort();
  }, [developmentId, authToken]);

  return { data, isLoading, error };
}
