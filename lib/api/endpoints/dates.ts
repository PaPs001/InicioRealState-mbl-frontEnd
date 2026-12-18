import { coreApi } from "../client";
import type { LeadSearchIntent } from "@/modules/users/leads/types/lead";
import type { AppointmentType } from "@/lib/config/appointment-Types";
import type { AppointmentSubdivision } from "@/lib/config/appointment-Types";
import type { LeadTrackingStatus } from "@/modules/users/leads/constants/lead-tracking-statuses";
export type { AppointmentType } from "@/lib/config/appointment-Types";

export interface GoogleCalendarDateTime {
  date?: string;
  dateTime?: string;
  timeZone?: string;
}
export interface GoogleCalendarDateLead {
  leadId?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  deleted?: boolean;
}

export interface GoogleCalendarDateLeadSnapshot {
  fullName?: string | null;
  phone?: string | null;
  email?: string | null;
  deletedAt?: string | Date | null;
}

export interface GoogleCalendarDateProperty {
  propertyId: string;
  name?: string | null;
  location?: string | null;
  price?: string | null;
}

export interface GoogleCalendarDateUser {
  userId: string;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface GoogleCalendarDate {
  _id?: string;
  title?: string | null;
  description?: string | null;
  location?: string | null;
  helpedBy?: string | null;
  externalAdvisorName?: string | null;
  appointmentType?: string | null;
  leadId?: string | null;
  propertyId?: string | null;
  advisorId?: string | null;
  property?: GoogleCalendarDateProperty | null;
  advisor?: GoogleCalendarDateUser | null;
  startDateTime?: string | null;
  endDateTime?: string | null;
  timeZone?: string | null;
  status?: string | null;
  source?: string | null;
  syncStatus?: string | null;
  googleCalendarId?: string | null;
  googleEventId?: string | null;
  googleHtmlLink?: string | null;
  lead?: GoogleCalendarDateLead | null;
  leadSnapshot?: GoogleCalendarDateLeadSnapshot | null;
  createdBy?: string | null;
  updatedBy?: string | null;
  createdByUser?: GoogleCalendarDateUser | null;
  updatedByUser?: GoogleCalendarDateUser | null;
  subtypeCalendar?: string | null;
}

export interface GoogleCalendarDateFilters {
  startDateTime?: string;
  endDateTime?: string;
  appointmentType?: string;
  advisorId?: string;
  leadId?: string;
  propertyId?: string;
  status?: string;
  sync?: boolean;
}

export interface CreateGoogleCalendarDatePayload {
  externalAdvisorName?: string | null;
  title: string;
  startDateTime: string;
  endDateTime: string;
  description?: string | null;
  location?: string | null;
  timeZone?: string | null;
  calendarId?: string | null;
  helpedBy?: string | null;
  leadId?: string | null;
  propertyId?: string | null;
  advisorId?: string | null;
  appointmentType?: string | null;
  colorId?: string | null;
  createLead?: boolean;
  confirmDuplicate?: boolean;
  lead?: {
    fullName: string;
    phone?: string | null;
    email?: string | null;
    status: LeadTrackingStatus;
    operation: LeadSearchIntent;
  } | null;
  subtypeCalendar?: AppointmentSubdivision | null;
}

export interface DuplicateLeadCandidate {
  id?: string | null;
  fullName?: string | null;
  client?: string | null;
  phone?: string | null;
  email?: string | null;
  systemStatus?: string | null;
  status?: string | null;
  createdAt?: string | Date | null;
  followUpCount: number;
  lastFollowUpAt: string | Date | null;
  nameMatch: "exact" | "partial";
  phoneMatch: boolean;
  emailMatch: boolean;
  strength: "strong" | "possible";
}

export interface DuplicateCheckResult {
  window: {
    from: string | Date;
    to: string | Date;
  };
  requiresConfirmation: boolean;
  candidates: DuplicateLeadCandidate[];
}

export type UpdateGoogleCalendarDatePayload = {
  subtypeCalendar?: string | null;
  title?: string;
  description?: string;
  location?: string | null;
  startDateTime?: string;
  endDateTime?: string;
  timeZone?: string;
  appointmentType?: AppointmentType;
  calendarId?: string;
  colorId?: string | null;
  leadId?: string | null;
  propertyId?: string | null;
  advisorId?: string | null;
  externalAdvisorName?: string | null;
  helpedBy?: string | null;
};

export interface GoogleCalendarDateLeadSummary {
  _id?: string;
  id?: string | null;
  fullName?: string | null;
  client?: string | null;
  name?: string | null;
  phone?: string | null;
  email?: string | null;
  agentId?: string | null;
  propertyOfInterestId?: string | null;
  systemStatus?: string | null;
  status?: string | null;
  createdAt?: string | Date | null;
  updatedAt?: string | Date | null;
}

export interface CreateGoogleCalendarDateResponse {
  date: GoogleCalendarDate;
  lead: GoogleCalendarDateLeadSummary | null;
  leadResolution: {
    mode: "existing" | "created" | "none";
    provisional: boolean;
  };
}

export interface GoogleCalendarOption {
  calendarId?: string;
  summary?: string;
  accessRole?: string;
  backgroundColor?: string;
  primary?: boolean;
}

export interface SelectedGoogleCalendar {
  calendarId: string;
  summary?: string;
  enabled?: boolean;
  appointmentType?: AppointmentType;
  colorId?: string | null;
  primaryForCreate?: boolean;
}

export interface GoogleTask {
  id?: string;
  title?: string;
  notes?: string;
  status?: string;
  due?: string;
  completed?: string;
  updated?: string;
}

export interface GoogleTaskList {
  id?: string;
  title?: string;
  tasks?: GoogleTask[];
}

export interface GoogleCalendarAuthUrlResponse {
  url: string;
}

export interface GoogleCalendarDisconnectResponse {
  disconnected: boolean;
}

export interface GoogleCalendarSyncResponse {
  calendarsProcessed: number;
  created: number;
  updated: number;
  conflicts: number;
  skipped: number;
}

export interface GoogleCalendarSessionCalendar extends SelectedGoogleCalendar {
  syncStatus?: string | null;
  disconnectedAt?: string | null;
}

export interface GoogleCalendarConnectionStatus {
  status: "connected" | "disconnected" | "requires_reconnect";
  connected: boolean;
  accountEmail?: string | null;
  calendars: GoogleCalendarSessionCalendar[];
  lastSyncAt?: string | null;
  selectedCalendarsCount: number;
  enabledCalendarsCount: number;
}

function buildQuery(params: object) {
  const query = Object.entries(
    params as Record<string, string | boolean | undefined>,
  )
    .filter(([, value]) => value !== undefined)
    .map(
      ([key, value]) =>
        `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`,
    )
    .join("&");

  return query ? `?${query}` : "";
}

export function getGoogleCalendarDates(
  token?: string | null,
  filters: GoogleCalendarDateFilters = {},
) {
  const query = buildQuery(filters);
  return coreApi<GoogleCalendarDate[]>(`/dates/dates${query}`, {
    token: token ?? undefined,
  });
}

export async function createGoogleCalendarDate(
  token: string | null | undefined,
  payload: CreateGoogleCalendarDatePayload,
) {
  const startedAt = Date.now();
  const attemptId = `appointment-${startedAt}-${Math.random().toString(36).slice(2, 8)}`;
  const context = {
    attemptId,
    method: "POST",
    path: "/dates/dates",
    appointmentType: payload.appointmentType,
    subtypeCalendar: payload.subtypeCalendar,
    calendarId: payload.calendarId,
  };
  console.info("[AppointmentCreate][request]", {
    ...context,
    timestamp: new Date(startedAt).toISOString(),
    payload: {
      appointmentType: payload.appointmentType,
      subtypeCalendar: payload.subtypeCalendar,
      calendarId: payload.calendarId,
      colorId: payload.colorId,
      startDateTime: payload.startDateTime,
      endDateTime: payload.endDateTime,
      timeZone: payload.timeZone,
      leadId: payload.leadId,
      propertyId: payload.propertyId,
      advisorId: payload.advisorId,
      createLead: payload.createLead,
      confirmDuplicate: payload.confirmDuplicate,
      hasTitle: Boolean(payload.title?.trim()),
      hasExternalAdvisor: Boolean(payload.externalAdvisorName?.trim()),
      lead: payload.lead ? {
        hasFullName: Boolean(payload.lead.fullName?.trim()),
        hasPhone: Boolean(payload.lead.phone?.trim()),
        hasEmail: Boolean(payload.lead.email?.trim()),
        status: payload.lead.status,
        operation: payload.lead.operation,
      } : null,
    },
  });
  try {
    const response = await coreApi<CreateGoogleCalendarDateResponse>("/dates/dates", {
      method: "POST",
      token: token ?? undefined,
      body: payload,
    });
    console.info("[AppointmentCreate][response]", {
      ...context,
      durationMs: Date.now() - startedAt,
      dateId: response.date?._id,
      savedAppointmentType: response.date?.appointmentType,
      savedSubtypeCalendar: response.date?.subtypeCalendar,
      googleCalendarId: response.date?.googleCalendarId,
      googleEventId: response.date?.googleEventId,
      syncStatus: response.date?.syncStatus,
      status: response.date?.status,
      leadResolution: response.leadResolution,
    });
    return response;
  } catch (error) {
    const apiError = error as { status?: number; message?: string; path?: string } | null;
    console.warn("[AppointmentCreate][error]", {
      ...context,
      durationMs: Date.now() - startedAt,
      status: apiError?.status,
      message: apiError?.message ?? String(error),
      path: apiError?.path ?? context.path,
    });
    throw error;
  }
}

export function deleteGoogleCalendarDate(
  token: string | null | undefined,
  dateId: string,
) {
  return coreApi<GoogleCalendarDate>(
    `/dates/dates/${encodeURIComponent(dateId)}`,
    {
      method: "DELETE",
      token: token ?? undefined,
    },
  );
}

export function updateGoogleCalendarDate(
  token: string | null | undefined,
  dateId: string,
  payload: UpdateGoogleCalendarDatePayload,
) {
  return coreApi<GoogleCalendarDate>(
    `/dates/dates/${encodeURIComponent(dateId)}`,
    {
      method: "PATCH",
      token: token ?? undefined,
      body: payload,
    },
  );
}

export function getGoogleCalendars(token?: string | null) {
  return coreApi<GoogleCalendarOption[]>("/dates/google/calendars", {
    token: token ?? undefined,
  });
}

export function getSelectedGoogleCalendars(token?: string | null) {
  return coreApi<SelectedGoogleCalendar[]>("/dates/google/selected-calendars", {
    token: token ?? undefined,
  });
}

export function saveSelectedGoogleCalendars(
  token: string | null | undefined,
  calendars: SelectedGoogleCalendar[],
) {
  return coreApi<SelectedGoogleCalendar[]>("/dates/google/selected-calendars", {
    method: "PUT",
    token: token ?? undefined,
    body: { calendars },
  });
}

export function syncGoogleCalendars(token?: string | null) {
  return coreApi<GoogleCalendarSyncResponse>("/dates/google/sync", {
    method: "POST",
    token: token ?? undefined,
  });
}

export function getGoogleCalendarConnectionStatus(token?: string | null) {
  return coreApi<GoogleCalendarConnectionStatus>("/dates/auth/google/status", {
    token: token ?? undefined,
  });
}

export function getGoogleCalendarTasks(token?: string | null) {
  return coreApi<GoogleTaskList[]>("/dates/tasks", {
    token: token ?? undefined,
  });
}

export function disconnectGoogleCalendar(token?: string | null) {
  return coreApi<GoogleCalendarDisconnectResponse>("/dates/auth/google", {
    method: "DELETE",
    token: token ?? undefined,
  });
}

export function getGoogleCalendarAuthUrl(
  token?: string | null,
  returnTo?: string,
) {
  const query = returnTo ? `?returnTo=${encodeURIComponent(returnTo)}` : "";

  return coreApi<GoogleCalendarAuthUrlResponse>(`/dates/auth/google${query}`, {
    token: token ?? undefined,
  });
}
