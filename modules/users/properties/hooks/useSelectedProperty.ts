import {
  getCachedSelectedProperty,
  getSelectedProperty,
} from "../services/properties.service";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { mapSelectedProperty } from "../mappers/catalog.map";
import type { SelectedPropertyMapped } from "../types/Property/property.model";

export function useSelectedProperty(propertyId?: string) {
  const { authToken } = useAuth();

  const [property, setProperty] = useState<SelectedPropertyMapped | null>(null);
  const [isLoading, setIsloading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    if (!propertyId || !authToken) {
      setProperty(null);
      setIsloading(false);
      setErrorCode(!propertyId ? "PROPERTY_ID_MISSING" : "AUTH_REQUIRED");
      setError(
        !propertyId
          ? "No se indicó una propiedad"
          : "Inicia sesión para consultar la propiedad",
      );
      return;
    }

    let active = true;

    async function loadProperty(id: string, token: string) {
      setError(null);
      setErrorCode(null);

      try {
        const cached = getCachedSelectedProperty(id, token);
        setIsloading(!cached);
        setProperty(cached ? mapSelectedProperty(cached) : null);
        const data = await getSelectedProperty(id, token, refreshVersion > 0);

        if (active) setProperty(mapSelectedProperty(data));
      } catch (error) {
        if (active) {
          const failure = error && typeof error === "object" ? error : null;
          const status = failure && "status" in failure ? failure.status : null;
          const message = failure && "message" in failure ? failure.message : null;
          const isNetworkError =
            typeof message === "string" && /network|fetch|internet/i.test(message);
          setErrorCode(
            typeof status === "number"
              ? `HTTP_${status}`
              : isNetworkError ? "NETWORK_ERROR" : "PROPERTY_LOAD_FAILED",
          );
          setError(
            isNetworkError
              ? "No se pudo conectar con el servidor. Revisa tu conexión a internet."
              : typeof message === "string" && message.trim()
                ? message.trim().slice(0, 240)
                : "Ocurrió un error al obtener o procesar los datos de la propiedad.",
          );
        }
      } finally {
        if (active) setIsloading(false);
        if (active) setIsRefreshing(false);
      }
    }

    void loadProperty(propertyId, authToken);

    return () => {
      active = false;
    };
  }, [propertyId, authToken, refreshVersion]);

  return {
    property,
    isLoading,
    error,
    errorCode,
    isRefreshing,
    refresh: () => {
      setIsRefreshing(true);
      setRefreshVersion((value) => value + 1);
    },
  };
}
