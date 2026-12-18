import type {
  LeadFollowUp,
  LeadSearchIntent,
  LeadV2StatusSource,
  PropertyLead,
} from "@/modules/users/leads/types/lead";
import { File } from "expo-file-system";
import { Platform } from "react-native";
import {
  isLeadTrackingStatus,
  normalizeLeadStatusFilter,
  resolveLeadTrackingStatus,
  UNCLASSIFIED_LEAD_STATUS,
  type LeadTrackingStatus,
} from "@/modules/users/leads/constants/lead-tracking-statuses";
import { API_URLS, coreApi, fetchWithAuthRetry } from "../client";
import type { MetricData } from "@/modules/users/leads/types/leads.model";
import type {
  MetricDataResponse,
  SelectedLeadResponse,
  UsersInformationResponse,
} from "@/modules/users/leads/types/leads.response";
import { mapMetrics } from "@/modules/users/leads/mappers/metrics.mapper";
import { cacheLeadRecords } from "@/modules/users/leads/services/lead-record-cache";
import { leadTrackingCache } from "@/modules/users/leads/services/lead-tracking-cache";

type BackendLead = {
  _id?: string;
  id?: string | null;
  sourceId?: string | null;
  leadNotionId?: string | null;
  clientName?: string | null;
  fullName?: string | null;
  client?: string | null;
  name?: string | null;
  status?: string | null;
  systemStatus?: string | null;
  statusSource?: LeadV2StatusSource | null;
  statusReason?: string | null;
  statusUntil?: string | Date | null;
  nextAction?: string | null;
  nextActionAt?: string | Date | null;
  nextFollowUpAt?: string | Date | null;
  phone?: string | null;
  dateFirstContact?: string | Date | null;
  firstContactDate?: string | null;
  lastFollowUpAt?: string | null;
  InterestDevelopment?: string | null;
  prototipe?: string | null;
  appointmentScheduled?: string | null;
  lastContactDate?: string | Date | null;
  campaign?: string | null;
  adsCampain?: string | null;
  typeOfOperation?: "FOR RENT" | "FOR SALE" | string | null;
  operation?: LeadSearchIntent;
  leadOrigin?: string | null;
  origin?: string | null;
  propertyOfInterestId?: string | null;
  estimatedBudget?: number | string | null;
  acquiredPropertyId?: string | null;
  email?: string | null;
  advisor?:
    | string
    | {
        _id?: string | null;
        id?: string | null;
        name?: string | null;
        fullName?: string | null;
      }
    | null;
  advisorId?: string | null;
  assignedAgentName?: string | null;
  agent?: string | null;
  agentId?: string | null;
  agentName?: string | null;
  source?: string | null;
  maximumBudget?: string | number | null;
  maximunBudget?: string | number | null;
  maxinumBudget?: string | number | null;
  minimumBudget?: string | number | null;
  followUps?: BackendFollowUp[] | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

type BackendFollowUp = {
  _id?: string;
  id?: string | null;
  leadId?: string | null;
  clientId?: string | null;
  client?: string | null;
  numberOfollow?: string | null;
  followUp?: string | null;
  contactDate?: string | Date | null;
  contactType?: string | null;
  contactResult?: string | null;
  rawContactResult?: string | null;
  contactSummary?: string | null;
  summary?: string | null;
  summaryContact?: string | null;
  commintContact?: string | null;
  nextContact?: string | Date | null;
  nextAction?: string | null;
};

type BackendLeadV2FollowingAttachment = {
  _id?: string;
  filename?: string | null;
  mime?: string | null;
  size?: number | null;
  storageKey?: string | null;
  url?: string | null;
};

type BackendLeadV2Following = {
  _id?: string;
  id?: string | null;
  leadId?: string | null;
  notionCommentId?: string | null;
  authorType?: "app" | "notion" | string | null;
  authorId?: string | null;
  entryType?: "message" | "note" | null;
  Agent?: string | null;
  text?: string | null;
  contactDate?: string | Date | null;
  contactType?: string | null;
  contactResult?: string | null;
  nextContact?: string | Date | null;
  followNumber?: string | null;
  attachments?: BackendLeadV2FollowingAttachment[] | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
};

//// este sera el nuevo type a usar 
export type CreateBackendLeadPayload = {
  fullName: string;
  status: LeadTrackingStatus;
  origin: string;
  phone?: string;
  email?: string;
  maxinumBudget?: string
  dateContract?: Date;
  Operation: string;
}

export type CreateBackendLeadV2Payload = {
  confirmDuplicate?: boolean;
  fullName?: string;
  phone?: string;
  email?: string;
  status?: LeadTrackingStatus;
  propertyOfInterestId?: string;
  lastContactDate?: string;
  estimatedBudget?: number;
  origin?: string;
  operation?: string;
  statusSource?: "advisor" | "coordinator" | "system" | "notion" | "manychat";
  nationality?: string;
};

export type UpdateBackendLeadV2Payload = Partial<{
  estimatedBudget: number | null;
  lastContactDate: string | null;
  fullName: string;
  phone: string;
  email: string;
  propertyOfInterestId: string;
  origin: string;
  operation: string;
  status: LeadTrackingStatus;
  statusReason: string;
  statusUntil: string;
  nextAction: string;
  nextActionAt: string;
  nextFollowUpAt: string;
}>;

export type SetBackendLeadV2StatusPayload = {
  newStatus: LeadTrackingStatus;
};

export type SetBackendLeadV2StatusResponse = {
  lead: PropertyLead;
};

export type SetBackendLeadV2NextActionPayload = {
  nextAction: string;
  nextActionAt: string;
};

export type DeleteLeadInput = {
  name: string;
  leadId: string;
  notionId?: string;
};

export type DeleteLeadsResult = {
  deleted: true;
  deletedLeadIds: string[];
  appointmentsUnlinked: number;
  followingsDeleted: number;
};
export type BackendLeadV2FollowingRecord = {
  id: string;
  leadId: string;
  notionCommentId?: string;
  authorType: string;
  authorId?: string;
  entryType?: "message" | "note";
  Agent?: string;
  text: string;
  contactDate?: string;
  contactType?: string;
  contactResult?: string;
  nextContact?: string;
  followNumber?: string;
  attachments: BackendLeadV2FollowingAttachment[];
  createdAt?: string;
  updatedAt?: string;
};

export type CreateBackendLeadV2FollowingPayload = {
  entryType?: "message" | "note";
  text?: string;
  contactDate?: string;
  contactType?:
    | "call"
    | "whatsapp"
    | "app"
    | "page"
    | "email"
    | "visit"
    | "meeting";
  image?: {
    uri: string;
    name: string;
    type: string;
  } | null;
};

const EMPTY_LEAD_NAME = "Lead sin nombre";

function normalizeDate(value?: string | Date | null) {
  if (!value) return new Date().toISOString();
  return value instanceof Date ? value.toISOString() : value;
}

function normalizeTextValue(value?: string | number | null) {
  if (value === null || value === undefined) return "";
  return String(value).trim();
}

function isMeaningfulLeadName(value?: string | number | null) {
  const normalizedValue = normalizeTextValue(value);
  return Boolean(
    normalizedValue &&
    normalizedValue.toLowerCase() !== EMPTY_LEAD_NAME.toLowerCase(),
  );
}

function getFirstMeaningfulValue(
  ...values: Array<string | number | null | undefined>
) {
  return values.map(normalizeTextValue).find((value) => value.length > 0) || "";
}

function getBackendLeadName(lead: BackendLead) {
  const explicitName = [
    lead.fullName,
    lead.clientName,
    lead.name,
    lead.client,
  ].find(isMeaningfulLeadName);

  if (explicitName) return normalizeTextValue(explicitName);

  const email = normalizeTextValue(lead.email);
  if (email) return email.split("@")[0] || email;

  const phone = normalizeTextValue(lead.phone);
  if (phone) return `Lead ${phone}`;

  return EMPTY_LEAD_NAME;
}

function normalizeOptionalDate(value?: string | Date | null) {
  if (!value) return undefined;
  return value instanceof Date ? value.toISOString() : value;
}

function getBackendLeadSearchIntent(
  lead: BackendLead,
): PropertyLead["searchIntent"] {
  const operation = getFirstMeaningfulValue(
    lead.typeOfOperation,
    lead.operation,
  ).toLowerCase();
  if (operation.includes("rent") || operation.includes("renta")) return "rent";
  return "sale";
}

function mapBackendContactType(value?: string | null): LeadFollowUp["type"] {
  if (value === "call" || value === "whatsapp" || value === "email")
    return value;
  if (value === "app") return "meeting";
  if (value === "page") return "visit";
  return "whatsapp";
}

function getBackendAdvisorId(lead: BackendLead) {
  if (typeof lead.advisor === "string") return lead.advisor;
  return (
    lead.advisor?.id ||
    lead.advisor?._id ||
    lead.advisorId ||
    lead.agentId ||
    ""
  );
}

function getBackendAdvisorName(lead: BackendLead) {
  if (typeof lead.advisor === "object" && lead.advisor) {
    return lead.advisor.name || lead.advisor.fullName || undefined;
  }

  return (
    lead.assignedAgentName ||
    lead.agentName ||
    lead.agent ||
    (typeof lead.advisor === "string" ? lead.advisor : undefined) ||
    undefined
  );
}

export function mapBackendLeadToPropertyLead(lead: BackendLead): PropertyLead {
  const propertyId = lead.propertyOfInterestId || lead.acquiredPropertyId || "";
  const firstContactDate = normalizeDate(
    lead.firstContactDate || lead.dateFirstContact || lead.createdAt,
  );
  const advisorId = getBackendAdvisorId(lead);
  const campaign = getFirstMeaningfulValue(lead.campaign, lead.adsCampain);
  const budget = getFirstMeaningfulValue(
    lead.estimatedBudget,
    lead.maximumBudget,
    lead.maximunBudget,
    lead.maxinumBudget,
    lead.minimumBudget,
  );
  const notes =
    [
      campaign ? `Campana: ${campaign}` : null,
      budget ? `Presupuesto: ${budget}` : null,
    ]
      .filter(Boolean)
      .join("\n") || undefined;

  return {
    id:
      lead.id ||
      lead.sourceId ||
      lead.leadNotionId ||
      lead._id ||
      `lead-${Date.now()}`,
    leadNotionId: lead.leadNotionId || undefined,
    propertyId,
    interestDevelopment: normalizeTextValue(lead.InterestDevelopment) || undefined,
    prototype: normalizeTextValue(lead.prototipe) || undefined,
    appointmentScheduled: normalizeTextValue(lead.appointmentScheduled) || undefined,
    lastFollowUpAt: normalizeOptionalDate(lead.lastFollowUpAt),
    agentId: advisorId,
    advisorId,
    assignedAgentName: getBackendAdvisorName(lead),
    name: getBackendLeadName(lead),
    phone: lead.phone || "",
    estimatedBudget:
      lead.estimatedBudget == null || lead.estimatedBudget === ""
        ? undefined
        : Number(lead.estimatedBudget),
    operation: lead.operation,
    email: lead.email || undefined,
    status: resolveLeadTrackingStatus(lead.status) ?? UNCLASSIFIED_LEAD_STATUS,
    statusSource: lead.statusSource || undefined,
    statusReason: lead.statusReason || undefined,
    statusUntil: normalizeOptionalDate(lead.statusUntil),
    nextAction: normalizeTextValue(lead.nextAction) || undefined,
    nextActionAt: normalizeOptionalDate(lead.nextActionAt),
    nextFollowUpAt: normalizeOptionalDate(lead.nextFollowUpAt),
    source:
      getFirstMeaningfulValue(
        lead.origin,
        lead.leadOrigin,
        lead.source,
        campaign,
      ) || "Backend",
    contactType: "whatsapp",
    searchIntent: getBackendLeadSearchIntent(lead),
    notes,
    createdDate: normalizeDate(lead.createdAt || firstContactDate),
    firstContactDate,
    lastContactDate: lead.lastContactDate
      ? normalizeDate(lead.lastContactDate)
      : lead.updatedAt
        ? normalizeDate(lead.updatedAt)
        : undefined,
    followUps: (lead.followUps ?? []).map(mapBackendFollowUpToLeadFollowUp),
  };
}

export function mapBackendFollowUpToLeadFollowUp(
  followUp: BackendFollowUp,
): LeadFollowUp {
  const leadId =
    followUp.leadId || followUp.clientId || followUp.client || undefined;
  const notes =
    followUp.contactSummary ||
    followUp.summary ||
    followUp.followUp ||
    "Seguimiento sin notas";

  return {
    id: followUp.id || followUp._id || `follow-${Date.now()}`,
    leadId,
    clientId: followUp.clientId || followUp.client || leadId,
    followNumber: followUp.numberOfollow || followUp.followUp || undefined,
    date: normalizeDate(followUp.contactDate),
    type: mapBackendContactType(followUp.contactType),
    result: followUp.contactResult || followUp.rawContactResult || undefined,
    notes,
    nextAction: followUp.nextAction || undefined,
    nextActionDate: followUp.nextContact
      ? normalizeDate(followUp.nextContact)
      : undefined,
  };
}
export type LeadPageFilters = {
  isRecharge?: boolean;
  type?: "rent" | "sale";
  userId?: string;
  status?: string;
  origin?: string;
  cursor?: string;
};

export type LeadPage = {
  count?: LeadOriginCount[];
  leads: PropertyLead[];
  nextCursor: string | null;
  haveOtherPage: boolean;
  limit: number;
};

export type LeadOriginCount = { _id: string | null; total: number };

export async function getLeadPage(
  filters: LeadPageFilters,
  token: string,
  signal?: AbortSignal,
): Promise<LeadPage> {
  const params = new URLSearchParams();
  const { cursor } = filters;
  params.set("isRecharge", String(filters.isRecharge ?? false));
  const status = normalizeLeadStatusFilter(filters.status);
  const origin = filters.origin?.trim();
  const userId = filters.userId?.trim();
  Object.entries({ status, origin, cursor, agentId: userId, type: filters.type }).forEach(([key, value]) => {
    // The cursor is opaque: preserve the exact string supplied by the server.
    if (value !== undefined && value !== "")
      params.set(key, value);
  });
  const query = params.toString();
  const response = await coreApi<{
    count?: LeadOriginCount[];
    leads: BackendLead[];
    nextCursor: string | null;
    haveOtherPage: boolean;
    limit: number;
  }>(`/leads-v2/leads${query ? `?${query}` : ""}`, {
    method: "GET",
    token,
    signal,
  });
  if (!Array.isArray(response.leads))
    throw new Error("El servicio no devolvió una lista de leads válida.");
  if (response.haveOtherPage && !response.nextCursor) {
    throw new Error(
      "El servicio indicó otra página de leads sin devolver un cursor.",
    );
  }
  const leads = response.leads.map(mapBackendLeadToPropertyLead);
  cacheLeadRecords(leads, token);
  return {
    ...response,
    nextCursor: response.nextCursor || null,
    leads,
  };
}

export async function createBackendLeadV2Record(
  payload: CreateBackendLeadV2Payload,
  token?: string | null,
): Promise<PropertyLead> {
  if (payload.status !== undefined) getLeadTrackingStatus(payload.status);

  const propertyOfInterestId =
    payload.propertyOfInterestId?.trim() || undefined;
  const lead = await coreApi<BackendLead>("/leads-v2", {
    method: "POST",
    token: token ?? undefined,
    body: {
      ...payload,
      propertyOfInterestId,
      fullName: payload.fullName?.trim() || null,
      phone: payload.phone?.trim() || undefined,
      email: payload.email?.trim() || undefined,
      origin: payload.origin?.trim() || "app",
      statusSource: payload.statusSource || "advisor",
      nationality: payload.nationality,
    },
  });

  console.log(payload);

  leadTrackingCache.clear();
  return mapBackendLeadToPropertyLead(lead);
}

export async function updateBackendLeadV2Record(
  leadId: string,
  payload: UpdateBackendLeadV2Payload,
  token?: string | null,
): Promise<PropertyLead> {
  if (payload.status !== undefined) getLeadTrackingStatus(payload.status);

  const lead = await coreApi<BackendLead>(`/leads-v2/${leadId}`, {
    method: "PATCH",
    token: token ?? undefined,
    body: payload,
  });

  leadTrackingCache.clear();
  return mapBackendLeadToPropertyLead(lead);
}

export async function deleteLeads(
  leads: DeleteLeadInput[],
  token?: string | null,
): Promise<DeleteLeadsResult> {
  if (leads.length === 0) {
    throw new Error("Selecciona al menos un lead para eliminar.");
  }
  const leadIds = leads.map((lead) => {
    const name = lead.name.trim();
    const leadId = lead.leadId.trim();
    const notionId = lead.notionId?.trim();
    if (!name || !leadId) {
      throw new Error("El nombre y el ID del lead son obligatorios para eliminarlo.");
    }
    return { name, leadId, ...(notionId ? { notionId } : {}) };
  });
  const result = await coreApi<DeleteLeadsResult>("/leads-v2", {
    method: "DELETE",
    token: token ?? undefined,
    body: { leadIds },
  });
  leadTrackingCache.clear();
  return result;
}

export async function setBackendLeadV2Status(
  leadId: string,
  payload: SetBackendLeadV2StatusPayload,
  token?: string | null,
): Promise<SetBackendLeadV2StatusResponse> {
  if (!isLeadTrackingStatus(payload.newStatus)) {
    throw new Error("Selecciona uno de los estatus disponibles.");
  }

  const lead = await coreApi<BackendLead>(
    `/leads-v2/update/status/${encodeURIComponent(leadId)}`,
    {
      method: "POST",
      token: token ?? undefined,
      body: payload,
    },
  );

  leadTrackingCache.clear();
  return {
    lead: mapBackendLeadToPropertyLead(lead),
  };
}

export async function setBackendLeadV2NextAction(
  leadId: string,
  payload: SetBackendLeadV2NextActionPayload,
  token?: string | null,
): Promise<PropertyLead> {
  const lead = await coreApi<BackendLead>(`/leads-v2/${leadId}/next-action`, {
    method: "POST",
    token: token ?? undefined,
    body: payload,
  });

  leadTrackingCache.clear();
  return mapBackendLeadToPropertyLead(lead);
}
export async function getBackendLeadV2Followings(
  leadId: string,
  token?: string | null,
  signal?: AbortSignal,
  pagination?: { limit: number; skip: number },
): Promise<BackendLeadV2FollowingRecord[]> {
  const followings = await coreApi<BackendLeadV2Following[]>(
    `/leads-v2/${encodeURIComponent(leadId)}/followings${pagination ? `?limit=${pagination.limit}&skip=${pagination.skip}` : ""}`,
    {
      token: token ?? undefined,
      signal,
    },
  );

  return followings.map(mapBackendLeadV2Following);
}

export async function createBackendLeadV2Following(
  leadId: string,
  payload: CreateBackendLeadV2FollowingPayload,
  token?: string | null,
  signal?: AbortSignal,
): Promise<BackendLeadV2FollowingRecord> {
  const formData = new FormData();

  formData.append("text", payload.text?.trim() || "");
  formData.append("entryType", payload.entryType ?? "message");
  formData.append(
    "contactDate",
    payload.contactDate || new Date().toISOString(),
  );
  formData.append("contactType", payload.contactType || "app");

  if (payload.image) {
    let imageFile: Blob;
    if (Platform.OS === "web") {
      const imageResponse = await fetch(payload.image.uri);
      if (!imageResponse.ok) {
        throw new Error("No se pudo leer la imagen seleccionada.");
      }
      imageFile = await imageResponse.blob();
    } else {
      imageFile = new File(payload.image.uri);
    }
    formData.append("files", imageFile, payload.image.name);
  }

  const headers: Record<string, string> = {};
  if (API_URLS.CORE.includes("ngrok-free")) {
    headers["ngrok-skip-browser-warning"] = "true";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetchWithAuthRetry(
    API_URLS.CORE,
    `/leads-v2/${encodeURIComponent(leadId)}/followings`,
    {
      method: "POST",
      headers,
      token,
      body: formData,
      signal,
    },
  );

  if (!response.ok) {
    let message = `Error ${response.status}`;
    try {
      const data = (await response.json()) as {
        error?: string;
        message?: string;
        details?: string;
      };
      message = data.message || data.error || data.details || message;
    } catch {
      message = `${message}: ${response.statusText}`;
    }
    throw new Error(message);
  }

  leadTrackingCache.clear();
  return mapBackendLeadV2Following(
    (await response.json()) as BackendLeadV2Following,
  );
}

export async function getLeadsMetrics(
  token: string,
  signal?: AbortSignal,
  userId?: string,
  type?: "rent" | "sale",
): Promise<MetricData> {
  const selectedUserId = userId?.trim();
  const params = new URLSearchParams();
  if (selectedUserId) params.set("agentId", selectedUserId);
  if (type) params.set("typeOperation", type);
  const query = params.toString();
  const response = await coreApi<MetricDataResponse[]>(
    `/leads-v2/metrics${query ? `?${query}` : ""}`,
    {
      token,
      signal,
    },
  );
  return mapMetrics(response);
}

export async function getLeadUsers(token: string, signal?: AbortSignal): Promise<UsersInformationResponse[]> {
  const users = await coreApi<UsersInformationResponse[]>("/leads-v2/users", {
    method: "GET",
    token,
    signal,
  });
  if (!Array.isArray(users)) throw new Error("La respuesta de usuarios no es válida.");
  return users;
}

export async function getSelectedLeadInformation(
  token: string,
  leadId: string,
  signal?: AbortSignal,
): Promise<SelectedLeadResponse> {
  return coreApi<SelectedLeadResponse>(`/leads-v2/${encodeURIComponent(leadId)}`, {
    method: "GET",
    token,
    signal,
  });
}

function mapBackendLeadV2Following(
  following: BackendLeadV2Following,
): BackendLeadV2FollowingRecord {
  return {
    id: following.id || following._id || following.notionCommentId || `following-${Date.now()}`,
    leadId: following.leadId || "",
    notionCommentId: following.notionCommentId || undefined,
    authorType: following.authorType || "unknown",
    authorId: following.authorId || undefined,
    entryType: following.entryType === "note" || following.entryType === "message" ? following.entryType : undefined,
    Agent: following.Agent || undefined,
    text: following.text || "",
    contactDate: normalizeOptionalDate(following.contactDate),
    contactType: following.contactType || undefined,
    contactResult: following.contactResult || undefined,
    nextContact: normalizeOptionalDate(following.nextContact),
    followNumber: following.followNumber || undefined,
    attachments: following.attachments ?? [],
    createdAt: following.createdAt
      ? normalizeDate(following.createdAt)
      : undefined,
    updatedAt: following.updatedAt
      ? normalizeDate(following.updatedAt)
      : undefined,
  };
}

function getLeadTrackingStatus(status: unknown): LeadTrackingStatus {
  if (!isLeadTrackingStatus(status)) {
    throw new Error(`Estado de lead no reconocido: ${String(status)}`);
  }
  return status;
}
