import {
  createBackendLeadV2Following,
  getBackendLeadV2Followings,
} from "@/lib/api";
import {
  normalizeHistoryMessage,
  type Message,
  type MessageHistory,
} from "../types";

export class MessagingError extends Error {}

function requireToken(token: string) {
  if (!token)
    throw new MessagingError(
      "Inicia sesión para consultar o enviar seguimientos.",
    );
}

export async function getMessageHistory(
  token: string,
  leadId: string,
  page = 0,
  signal?: AbortSignal,
): Promise<MessageHistory> {
  requireToken(token);
  const records = await getBackendLeadV2Followings(leadId, token, signal, {
    limit: 100,
    skip: page * 100,
  });
  if (!Array.isArray(records))
    throw new MessagingError(
      "El historial recibido tiene un formato inválido.",
    );
  const messages = records.map(normalizeHistoryMessage);
  if (messages.some((message) => !message))
    throw new MessagingError(
      "El historial recibido tiene un formato inválido.",
    );
  return {
    messages: messages as Message[],
    page,
    size: 100,
    hasNext: records.length === 100,
  };
}

export async function publishMessage(
  token: string,
  leadId: string,
  text: string,
  signal?: AbortSignal,
): Promise<Message> {
  requireToken(token);
  // Core derives the author from its signed session and preserves the Notion flow.
  const record = await createBackendLeadV2Following(
    leadId,
    { text: text.trim(), contactType: "app", entryType: "message" },
    token,
    signal,
  );
  const saved = normalizeHistoryMessage(record);
  if (!saved || saved.leadId !== leadId)
    throw new MessagingError(
      "El servicio no confirmó el guardado del mensaje.",
    );
  return saved;
}
