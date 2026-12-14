import type { BackendLeadV2FollowingRecord } from "@/lib/api";

export type Message = {
  id: string;
  leadId: string;
  authorId: string | null;
  authorType: string | null;
  entryType?: "message" | "note";
  authorName?: string;
  text: string;
  createdAt: string | null;
  attachments: BackendLeadV2FollowingRecord["attachments"];
  recipientIds?: string[];
  source: "history" | "realtime" | "local";
};

export type MessageHistory = {
  messages: Message[];
  page: number;
  size: number;
  hasNext: boolean;
};

export type ConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "offline";

const nonblank = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;
const validDate = (value: unknown): value is string =>
  nonblank(value) && Number.isFinite(Date.parse(value));

// Existing Notion followings can have no author, no text, or images only.
export function normalizeHistoryMessage(value: unknown): Message | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  if (
    !nonblank(record.id) ||
    !nonblank(record.leadId) ||
    (record.text != null && typeof record.text !== "string") ||
    (record.attachments != null && !Array.isArray(record.attachments))
  )
    return null;
  const date = [record.createdAt, record.contactDate, record.updatedAt].find(
    validDate,
  );
  return {
    id: record.id,
    leadId: record.leadId,
    authorId: nonblank(record.authorId) ? record.authorId : null,
    authorType: nonblank(record.authorType) ? record.authorType : null,
    entryType:
      record.entryType === "note" || record.entryType === "message"
        ? record.entryType
        : undefined,
    authorName: nonblank(record.Agent)
      ? record.Agent
      : nonblank(record.authorName)
        ? record.authorName
        : undefined,
    text: typeof record.text === "string" ? record.text : "",
    createdAt: date ?? null,
    attachments:
      (record.attachments as Message["attachments"] | null | undefined)?.filter(
        (attachment) => attachment && typeof attachment === "object",
      ) ?? [],
    source: "history",
  };
}

export function parseMessageEvent(data: unknown): Message | null {
  try {
    if (typeof data !== "string") return null;
    const event = JSON.parse(data);
    if (
      !event ||
      event.eventType !== "lead.following.published.v1" ||
      !nonblank(event.messageId) ||
      !/^[0-9a-f]{24}$/.test(event.messageId) ||
      !nonblank(event.leadId) ||
      !nonblank(event.authorId) ||
      typeof event.text !== "string" ||
      (event.entryType != null &&
        event.entryType !== "message" &&
        event.entryType !== "note") ||
      (event.attachments != null &&
        (!Array.isArray(event.attachments) ||
          !event.attachments.every(
            (item: unknown) =>
              item && typeof item === "object" && !Array.isArray(item),
          ))) ||
      (!event.text.trim() && !event.attachments?.length) ||
      !validDate(event.publishedAt) ||
      !Array.isArray(event.recipientIds) ||
      !event.recipientIds.length ||
      !event.recipientIds.every(nonblank)
    )
      return null;
    return {
      id: event.messageId,
      leadId: event.leadId,
      authorId: event.authorId,
      authorType: "app",
      text: event.text,
      createdAt: event.publishedAt,
      entryType: event.entryType ?? undefined,
      authorName: nonblank(event.authorName) ? event.authorName : undefined,
      attachments: event.attachments ?? [],
      recipientIds: [...new Set<string>(event.recipientIds)],
      source: "realtime",
    };
  } catch {
    return null;
  }
}

export function belongsToLead(message: Message, leadId: string) {
  return message.leadId === leadId;
}

// History uses `id`; WebSocket uses `messageId`. Both normalize to the same key.
export function mergeMessages(
  current: Message[],
  incoming: Message[],
): Message[] {
  const messages = new Map(current.map((message) => [message.id, message]));
  const priority = { local: 0, realtime: 1, history: 2 };
  for (const message of incoming) {
    const previous = messages.get(message.id);
    // Late Kafka deliveries must not erase persisted attachments/Notion fields.
    if (!previous || priority[message.source] >= priority[previous.source])
      messages.set(message.id, message);
  }
  return [...messages.values()].sort(
    (a, b) =>
      (Date.parse(a.createdAt || "") || 0) -
        (Date.parse(b.createdAt || "") || 0) || a.id.localeCompare(b.id),
  );
}
