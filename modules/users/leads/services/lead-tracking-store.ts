import type { LeadCard as LeadCardModel } from "@/modules/users/leads/types/leads.model";
import type { LeadPage, LeadPageFilters, LeadOriginCount } from "@/lib/api/endpoints/leads";
import type { MetricData } from "../types/leads.model";
import { leadTrackingCache, type LeadTrackingCache } from "./lead-tracking-cache";

type Query = Omit<LeadPageFilters, "cursor" | "isRecharge"> & {
  token: string | null;
  metricsAgentName: string;
  loadLeads: boolean;
};
type Snapshot = {
  originCounts: LeadOriginCount[] | null;
  leads: LeadCardModel[];
  nextCursor: string | null;
  haveOtherPage: boolean;
  limit: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  error: string | null;
  loadMoreError: string | null;
  metrics: MetricData | null;
  isMetricsLoading: boolean;
  metricsError: string | null;
};
type Services = {
  getLeadPage: (
    filters: LeadPageFilters,
    token: string,
    signal?: AbortSignal,
  ) => Promise<LeadPage>;
  getLeadsMetrics: (
    token: string,
    signal?: AbortSignal,
    userId?: string,
    type?: "rent" | "sale",
  ) => Promise<MetricData>;
};
const emptyList = {
  leads: [] as LeadCardModel[],
  nextCursor: null,
  haveOtherPage: false,
  limit: 0,
  isLoading: false,
  isLoadingMore: false,
  error: null,
  loadMoreError: null,
};

export class LeadTrackingStore {
  private snapshot: Snapshot = {
    originCounts: null,
    ...emptyList,
    metrics: null,
    isMetricsLoading: false,
    metricsError: null,
  };
  private listeners = new Set<() => void>();
  private query: Query | null = null;
  private listController?: AbortController;
  private metricsController?: AbortController;

  constructor(
    private readonly services: Services,
    private readonly cache: LeadTrackingCache = leadTrackingCache,
  ) {}

  private listKey(query: Query) {
    return JSON.stringify(["leads", query.userId ?? "", query.status ?? "", query.origin ?? "", query.type ?? ""]);
  }

  getSnapshot = () => this.snapshot;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private update(patch: Partial<Snapshot>) {
    this.snapshot = { ...this.snapshot, ...patch };
    this.listeners.forEach((listener) => listener());
  }

  start(query: Query) {
    this.stop();
    this.cache.useSession(query.token);
    this.query = query;
    void this.load();
  }

  stop = () => {
    this.query = null;
    this.listController?.abort();
    this.metricsController?.abort();
  };

  reload = async () => {
    this.cache.clear();
    await this.load();
  };

  private load = async () => {
    await Promise.all([this.reloadLeads(), this.reloadMetrics()]);
  };

  private reloadLeads = async () => {
    this.listController?.abort();
    const controller = new AbortController();
    this.listController = controller;
    const query = this.query;
    const countsKey = JSON.stringify(["origins", query?.userId ?? "", query?.status ?? "", query?.type ?? ""]);
    const originCounts = this.cache.peek<LeadOriginCount[]>(countsKey);
    this.update({
      ...emptyList,
      originCounts: originCounts ?? null,
      isLoading: !!query?.loadLeads && !!query.token,
    });
    if (!query?.loadLeads || !query.token) return;
    try {
      const { status, origin, userId, type, token } = query;
      const page = await this.cache.get(this.listKey(query), async () => {
        const isRecharge = status !== undefined && originCounts === undefined;
        const result = await this.services.getLeadPage({ status, origin, userId, type, isRecharge }, token);
        if (isRecharge) {
          if (!Array.isArray(result.count)) {
            throw new Error("El servicio no devolvió los conteos por origen.");
          }
        }
        return result;
      });
      // Only publish counts from a response still valid for this cache/session.
      this.cache.update<LeadPage>(this.listKey(query), (current) => {
        if (current === page && page.count && this.cache.peek(countsKey) === undefined) {
          this.cache.set(countsKey, page.count, Infinity);
        }
        return current;
      });
      if (controller.signal.aborted) return;
      this.update({
        ...page,
        originCounts: this.cache.peek<LeadOriginCount[]>(countsKey) ?? null,
        leads: this.mergeLeads([], page.leads),
        isLoading: false,
      });
    } catch {
      if (!controller.signal.aborted)
        this.update({
          isLoading: false,
          error: "No se pudieron cargar los leads. Intenta nuevamente.",
        });
    }
  };

  loadMore = async () => {
    const query = this.query;
    const { nextCursor, haveOtherPage, isLoading, isLoadingMore } =
      this.snapshot;
    if (
      !query?.loadLeads ||
      !query.token ||
      !haveOtherPage ||
      !nextCursor ||
      isLoading ||
      isLoadingMore
    )
      return;
    const controller = new AbortController();
    this.listController = controller;
    this.update({ isLoadingMore: true, loadMoreError: null });
    try {
      const { status, origin, userId, type, token } = query;
      const page = await this.cache.get(
        JSON.stringify(["page", query.userId ?? "", query.status ?? "", query.origin ?? "", query.type ?? "", nextCursor]),
        () => this.services.getLeadPage({ status, origin, userId, type, cursor: nextCursor, isRecharge: false }, token),
      );
      if (controller.signal.aborted) return;
      if (page.haveOtherPage && page.nextCursor === nextCursor) {
        throw new Error("El cursor no avanzó.");
      }
      this.cache.update<LeadPage>(this.listKey(query), (current) => ({
        ...page,
        leads: this.mergeLeads(current.leads, page.leads),
      }));
      this.update({
        ...page,
        leads: this.mergeLeads(this.snapshot.leads, page.leads),
        isLoadingMore: false,
      });
    } catch {
      if (!controller.signal.aborted)
        this.update({
          isLoadingMore: false,
          loadMoreError:
            "No se pudo cargar la siguiente página. Intenta nuevamente.",
        });
    }
  };

  private mergeLeads(current: LeadCardModel[], incoming: LeadCardModel[]) {
    const records = new Map(current.map((lead) => [lead.id, lead]));
    incoming.forEach((lead) => records.set(lead.id, lead));
    return [...records.values()];
  }

  private reloadMetrics = async () => {
    this.metricsController?.abort();
    const controller = new AbortController();
    this.metricsController = controller;
    const query = this.query;
    this.update({
      metrics: null,
      metricsError: null,
      isMetricsLoading: !!query?.token,
    });
    if (!query?.token) return;
    if (!query.metricsAgentName && !query.userId) {
      this.update({
        isMetricsLoading: false,
        metricsError: "No se identificó al agente para consultar sus métricas.",
      });
      return;
    }
    try {
      const { token } = query;
      const metrics = await this.cache.get(
        JSON.stringify(["metrics", query.userId ?? "", query.type ?? ""]),
        () => this.services.getLeadsMetrics(token, undefined, query.userId, query.type),
      );
      if (!controller.signal.aborted)
        this.update({ metrics, isMetricsLoading: false });
    } catch {
      if (!controller.signal.aborted)
        this.update({
          isMetricsLoading: false,
          metricsError: "No se pudieron obtener las métricas.",
        });
    }
  };
}
