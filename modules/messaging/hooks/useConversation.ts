import { useCallback, useRef, useState } from "react";
import { AppState } from "react-native";
import { useFocusEffect } from "expo-router";
import { getMessageHistory, publishMessage } from "../services/message-api";
import { connectMessageSocket } from "../services/message-socket";
import {
  belongsToLead,
  mergeMessages,
  type Message,
  type ConnectionStatus,
} from "../types";

export function useConversation(
  userId: string,
  leadId: string,
  canSend = false,
  token: string | null = null,
) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [connection, setConnection] = useState<ConnectionStatus>("offline");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const runtime = useRef<{
    controller: AbortController;
    sync: () => Promise<void>;
    sending: boolean;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      setMessages([]);
      setHistoryError(null);
      setSendError(null);
      setSending(false);
      setLoading(false);
      if (!userId || !leadId || !token) {
        setConnection("offline");
        return;
      }
      let stopSocket: (() => void) | undefined;
      let syncing = false;
      let refreshPending = false;
      let disposed = false;
      const controller = new AbortController();
      const active = () => !disposed && !controller.signal.aborted;
      const sync = async () => {
        if (!active()) return;
        if (syncing) {
          refreshPending = true;
          return;
        }
        refreshPending = false;
        syncing = true;
        setLoading(true);
        try {
          // Core pages are newest-first; merge sorts the complete history by date.
          let page = 0;
          let hasNext = true;
          while (hasNext && active()) {
            const history = await getMessageHistory(
              token,
              leadId,
              page++,
              controller.signal,
            );
            if (!active()) return;
            setMessages((current) =>
              mergeMessages(
                current,
                history.messages.filter((message) =>
                  belongsToLead(message, leadId),
                ),
              ),
            );
            hasNext = history.hasNext;
          }
          if (active()) setHistoryError(null);
        } catch (error) {
          if (active())
            setHistoryError(
              error instanceof Error
                ? error.message
                : "No se pudo cargar la conversación.",
            );
        } finally {
          syncing = false;
          if (active()) setLoading(false);
          if (refreshPending && active()) void sync();
        }
      };
      runtime.current = { controller, sync, sending: false };
      const start = () => {
        if (!active()) return;
        stopSocket?.();
        // Register the receive stream before requesting history; merge any overlap by ID.
        stopSocket = connectMessageSocket({
          token,
          onStatus: (status) => {
            if (active()) setConnection(status);
          },
          onConnected: () => {
            void sync();
          },
          onMessage: (message) => {
            if (
              active() &&
              belongsToLead(message, leadId) &&
              message.recipientIds?.includes(userId)
            ) {
              setMessages((current) => mergeMessages(current, [message]));
            }
          },
        });
        // HTTP history must remain available even when the WebSocket service is down.
        void sync();
      };
      if (
        AppState.currentState !== "background" &&
        AppState.currentState !== "inactive"
      )
        start();
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") start();
        else {
          stopSocket?.();
          stopSocket = undefined;
          setConnection("offline");
        }
      });
      return () => {
        disposed = true;
        controller.abort();
        stopSocket?.();
        subscription.remove();
        runtime.current = null;
      };
    }, [userId, leadId, token]),
  );

  const send = useCallback(
    async (content: string) => {
      const current = runtime.current;
      if (!canSend || !token || !current || current.sending || !content.trim())
        return false;
      current.sending = true;
      setSending(true);
      setSendError(null);
      try {
        const saved = await publishMessage(
          token,
          leadId,
          content,
          current.controller.signal,
        );
        if (runtime.current !== current || current.controller.signal.aborted)
          return false;
        setMessages((messages) => mergeMessages(messages, [saved]));
        return true;
      } catch (error) {
        if (runtime.current === current && !current.controller.signal.aborted) {
          setSendError(
            `${error instanceof Error ? error.message : "No se confirmó el envío."} Revisa el historial antes de volver a enviar.`,
          );
        }
        // A timed-out POST may already be saved. Never retry it automatically.
        return false;
      } finally {
        current.sending = false;
        if (runtime.current === current) setSending(false);
      }
    },
    [leadId, canSend, token],
  );

  return {
    messages,
    connection,
    loading,
    sending,
    historyError,
    sendError,
    send,
    reload: () => runtime.current?.sync(),
  };
}
