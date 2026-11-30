import {
  LEAD_TRACKING_STATUSES,
  resolveLeadTrackingStatus,
  type LeadTrackingStatus,
} from "../constants/lead-tracking-statuses";
import type { MetricData } from "../types/leads.model";
import type { MetricDataResponse } from "../types/leads.response";

export function mapMetrics(response: readonly MetricDataResponse[]): MetricData {
  const countsByStatus = Object.fromEntries(
    LEAD_TRACKING_STATUSES.map((status) => [status, 0]),
  ) as Record<LeadTrackingStatus, number>;
  let unclassifiedCount = 0;
  let totalCount = 0;

  for (const metric of response) {
    if (!Number.isSafeInteger(metric.count) || metric.count < 0) {
      throw new Error("El servidor devolvió un conteo de leads no válido.");
    }
    const status = resolveLeadTrackingStatus(metric._id);
    if (status) countsByStatus[status] += metric.count;
    else unclassifiedCount += metric.count;
    totalCount += metric.count;
  }

  return { countsByStatus, unclassifiedCount, totalCount };
}
