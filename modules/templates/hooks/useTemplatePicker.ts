import { useCallback, useEffect, useRef, useState } from "react";
import { listAvailable } from "../templates.service";
import type { templateList } from "../templates.types";

export function useTemplatePicker(propertyId?: string, token?: string | null) {
  const [visible, setVisible] = useState(false);
  const [templates, setTemplates] = useState<templateList[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const request = useRef<AbortController | null>(null);

  useEffect(() => {
    setVisible(false);
    setTemplates([]);
    setError(null);
    setIsLoading(false);
    return () => {
      request.current?.abort();
      request.current = null;
    };
  }, [propertyId, token]);

  const close = useCallback(() => {
    request.current?.abort();
    request.current = null;
    setVisible(false);
    setIsLoading(false);
  }, []);

  const load = useCallback(async () => {
    if (!propertyId || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setTemplates([]);
    setError(null);
    setIsLoading(true);
    try {
      if (!token) throw new Error("Inicia sesión para consultar los templates.");
      const available = await listAvailable(propertyId, token, controller.signal);
      if (!controller.signal.aborted) setTemplates(available);
    } catch (error) {
      if (!controller.signal.aborted) {
        setError(error instanceof Error ? error.message : "No se pudieron cargar los templates.");
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setIsLoading(false);
      }
    }
  }, [propertyId, token]);

  const open = useCallback(() => {
    if (!propertyId || visible) return;
    setVisible(true);
    void load();
  }, [propertyId, visible, load]);

  return { visible, templates, isLoading, error, open, close, retry: load };
}
