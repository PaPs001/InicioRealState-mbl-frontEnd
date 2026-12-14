/**
 * API centralizada - Punto de entrada unico
 *
 * Uso:
 * import { api } from '@/lib/api'
 *
 * // Auth
 * const result = await api.auth.loginUser({ email, password })
 * const result = await api.auth.registerUser({ ... })
 *
 * // Catalog
 * const { properties } = await api.catalog.getFiltersProperties({ list: 'rent' }, token)
 *
 * // User Properties
 * await api.properties.createUserProperty(payload, token)
 */

export { apiClient, coreApi, notificationsApi, API_URLS } from "./client";

import * as auth from "./endpoints/auth";
import * as agentNotion from "./endpoints/agentNotion";
import * as activity from "./endpoints/activity";
import * as catalog from "./endpoints/catalog";
import * as dates from "./endpoints/dates";
import * as developments from "./endpoints/developments";
import * as leads from "./endpoints/leads";
import * as mail from "./endpoints/mail";
import * as pdfReports from "./endpoints/pdfReports";
import * as properties from "./endpoints/properties";

export const api = {
  agentNotion,
  activity,
  auth,
  catalog,
  dates,
  developments,
  leads,
  mail,
  pdfReports,
  properties,
} as const;

export {
  getDevelopments,
  getSelectedDevelopment,
  type fullDevelopmentDTO,
  type fullModelDTO,
  type imagesDTO,
  type modelInDevelopmentDTO,
  type shortDevelopmentDTO,
} from "./endpoints/developments";

export {
  activateAgentNotion,
  type ActivateAgentNotionPayload,
} from "./endpoints/agentNotion";

export {
  getAppointmentActivityRecords,
  getFilteredAppointmentActivityRecords,
  getFilteredLeadActivityRecords,
  getLeadActivityRecords,
  getNotificationActivityRecords,
} from "./endpoints/activity";

export {
  getCurrentUser,
  registerUser,
  loginUser,
  requestPasswordResetCode,
  verifyPasswordResetCode,
  confirmPasswordReset,
  checkEmailExists,
  updateUserProfile,
  deleteUploadedProfileImage,
  deleteUploadedAgentPresentationImage,
  getUploadedProfileImage,
  getUploadedAgentPresentation,
  uploadProfileImage,
  validateRegistrationData,
  type BackendProfileImagePayload,
  type UploadImageDocumentType,
  type UploadProfileImageResponse,
  type UploadedFilesResponse,
  type PasswordResetRequestInput,
  type PasswordResetRequestResponse,
  type PasswordResetVerifyInput,
  type PasswordResetVerifyResponse,
  type PasswordResetConfirmInput,
  type PasswordResetConfirmResponse,
} from "./endpoints/auth";

export {
  createGoogleCalendarDate,
  deleteGoogleCalendarDate,
  disconnectGoogleCalendar,
  getGoogleCalendarConnectionStatus,
  getGoogleCalendars,
  getGoogleCalendarAuthUrl,
  getGoogleCalendarDates,
  getGoogleCalendarTasks,
  getSelectedGoogleCalendars,
  saveSelectedGoogleCalendars,
  syncGoogleCalendars,
  updateGoogleCalendarDate,
  type UpdateGoogleCalendarDatePayload,
  type GoogleCalendarDate,
  type GoogleCalendarDateFilters,
  type CreateGoogleCalendarDatePayload,
  type CreateGoogleCalendarDateResponse,
  type GoogleCalendarDateLeadSummary,
  type DuplicateCheckResult,
  type DuplicateLeadCandidate,
  type GoogleCalendarConnectionStatus,
  type GoogleCalendarOption,
  type GoogleCalendarSyncResponse,
  type SelectedGoogleCalendar,
  type GoogleTask,
  type GoogleTaskList,
  type AppointmentType,
} from "./endpoints/dates";

export {
  createBackendLeadV2Following,
  createBackendLeadV2Record,
  deleteBackendLeadV2Records,
  getLeadPage,
  getLeadsMetrics,
  getLeadUsers,
  type LeadPage,
  type LeadPageFilters,
  getBackendLeadV2Followings,
  mapBackendLeadToPropertyLead,
  mapBackendFollowUpToLeadFollowUp,
  setBackendLeadV2NextAction,
  setBackendLeadV2Status,
  updateBackendLeadV2Record,
  type CreateBackendLeadV2FollowingPayload,
  type CreateBackendLeadV2Payload,
  type SetBackendLeadV2NextActionPayload,
  type SetBackendLeadV2StatusPayload,
  type SetBackendLeadV2StatusResponse,
  type UpdateBackendLeadV2Payload,
  type DeleteBackendLeadV2RecordsResult,
  type BackendLeadV2FollowingRecord,
} from "./endpoints/leads";

export {
  sendRegistrationVerificationEmail,
  verifyRegistrationEmailCode,
  type SendRegistrationVerificationEmailInput,
  type SendRegistrationVerificationEmailResponse,
  type VerifyRegistrationEmailCodeInput,
  type VerifyRegistrationEmailCodeResponse,
} from "./endpoints/mail";

export {
  createAndOpenTemporaryPropertyListPdf,
  createTemporaryPropertyListPdfUrl,
  createAndOpenSinglePropertyPdf,
  createSinglePropertyPdfUrl,
  type GeneratePropertyListPdfPayload,
  type GenerateSinglePropertyPdfPayload,
  type TemporaryPdfReport,
  type PdfReportAction,
  type PdfReportAgentName,
  type PdfReportDesign,
  type PdfReportList,
} from "./endpoints/pdfReports";

export {
  createUserProperty,
  getPropertyRecordById,
  getUserProperties,
  updateUserProperty,
  deleteUserProperty,
  type CreateUserPropertyPayload,
} from "./endpoints/properties";
