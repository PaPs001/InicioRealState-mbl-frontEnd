import { LeadTrackingCache } from "./lead-tracking-cache";

// Detail documents never share cache entries with paginated summary cards.
export const selectedLeadCache = new LeadTrackingCache();
