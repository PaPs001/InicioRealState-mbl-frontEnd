import type { PropertyDownloadImage } from "../types";

export type PropertyPhotoPermission = "photos" | "save";
export const PROPERTY_IMAGES_ALBUM = "inicio real state";
export type FailedImage = { offset: number; filename: string; message: string };
export type DownloadProgress = {
  total: number;
  processed: number;
  saved: number;
  failed: number;
  current: number;
  status:
    | "idle"
    | "queued"
    | "preparing"
    | "downloading"
    | "cancelling"
    | "completed"
    | "cancelled";
  destination: "album" | "gallery";
};
export type DownloadSnapshot = {
  isDownloading: boolean;
  error: string | null;
  failedImages: FailedImage[];
  progress: DownloadProgress;
  permissionExplanation: PropertyPhotoPermission | null;
  queuePosition: number;
};
export const EMPTY_PROGRESS: DownloadProgress = {
  total: 0,
  processed: 0,
  saved: 0,
  failed: 0,
  current: 0,
  status: "idle",
  destination: "gallery",
};
export const EMPTY_DOWNLOAD: DownloadSnapshot = {
  isDownloading: false,
  error: null,
  failedImages: [],
  progress: EMPTY_PROGRESS,
  permissionExplanation: null,
  queuePosition: 0,
};
export type DownloadJob = {
  propertyId: string;
  items: { image: PropertyDownloadImage; offset: number }[];
  selected: boolean;
  controller: AbortController;
};
export type DownloadExecutor = (
  job: DownloadJob,
  token: string,
  report: (patch: Partial<DownloadSnapshot>) => void,
  explainPermission: (permission: PropertyPhotoPermission) => Promise<boolean>,
) => Promise<void>;

/** Owns downloads independently of screens; only one executor runs at a time. */
export class PropertyImageDownloadQueue {
  private snapshots = new Map<string, DownloadSnapshot>();
  private listeners = new Set<() => void>();
  private pending: DownloadJob[] = [];
  private active: DownloadJob | null = null;
  private permissionReply: ((accepted: boolean) => void) | null = null;
  private generation = 0;

  constructor(
    private execute: DownloadExecutor,
    private getToken: () => string | null,
  ) {}

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = (propertyId?: string): DownloadSnapshot =>
    propertyId
      ? (this.snapshots.get(propertyId) ?? EMPTY_DOWNLOAD)
      : EMPTY_DOWNLOAD;

  getActivePropertyId = () => this.active?.propertyId;

  private emit() {
    this.listeners.forEach((listener) => listener());
  }

  private patch(propertyId: string, patch: Partial<DownloadSnapshot>) {
    this.snapshots.set(propertyId, {
      ...this.getSnapshot(propertyId),
      ...patch,
    });
    this.emit();
  }

  private updatePositions() {
    this.pending.forEach((job, index) => {
      const snapshot = this.getSnapshot(job.propertyId);
      this.snapshots.set(job.propertyId, {
        ...snapshot,
        queuePosition: index + 1,
      });
    });
    this.emit();
  }

  enqueue(
    propertyId: string | undefined,
    images: readonly PropertyDownloadImage[],
    selectedKeys?: readonly string[],
  ) {
    if (!propertyId) return;
    if (this.getSnapshot(propertyId).isDownloading) return;
    if (!this.getToken() || !images.length) {
      this.patch(propertyId, {
        error: !this.getToken()
          ? "Inicia sesión para descargar las imágenes."
          : "Esta propiedad no tiene imágenes para descargar.",
      });
      return;
    }
    const keys = selectedKeys ? new Set(selectedKeys) : null;
    const items = images
      .map((image, offset) => ({ image: { ...image }, offset }))
      .filter(({ image }) => !keys || keys.has(image.key));
    if (
      !items.length ||
      (keys &&
        [...keys].some((key) => !images.some((image) => image.key === key)))
    ) {
      this.patch(propertyId, {
        error: "Selecciona imágenes disponibles para descargar.",
      });
      return;
    }
    const job: DownloadJob = {
      propertyId,
      items,
      selected: keys !== null,
      controller: new AbortController(),
    };
    this.pending.push(job);
    this.patch(propertyId, {
      ...EMPTY_DOWNLOAD,
      isDownloading: true,
      progress: { ...EMPTY_PROGRESS, total: items.length, status: "queued" },
      queuePosition: this.pending.length,
    });
    void this.drain();
  }

  cancel = (propertyId?: string) => {
    if (!propertyId) return;
    const index = this.pending.findIndex(
      (job) => job.propertyId === propertyId,
    );
    if (index !== -1) {
      this.pending.splice(index, 1);
      const snapshot = this.getSnapshot(propertyId);
      this.patch(propertyId, {
        isDownloading: false,
        queuePosition: 0,
        progress: { ...snapshot.progress, status: "cancelled" },
      });
      this.updatePositions();
    } else if (this.active?.propertyId === propertyId) {
      this.active.controller.abort();
      this.permissionReply?.(false);
      this.permissionReply = null;
      const snapshot = this.getSnapshot(propertyId);
      this.patch(propertyId, {
        permissionExplanation: null,
        progress: { ...snapshot.progress, status: "cancelling" },
      });
    }
  };

  confirmPermission = (propertyId?: string) => {
    if (!propertyId || this.active?.propertyId !== propertyId) return;
    this.permissionReply?.(true);
    this.permissionReply = null;
    this.patch(propertyId, { permissionExplanation: null });
  };

  /** Cancel on logout/account change, but wait for native cleanup before starting another job. */
  clear = () => {
    this.generation++;
    this.pending = [];
    this.active?.controller.abort();
    this.permissionReply?.(false);
    this.permissionReply = null;
    this.snapshots.clear();
    this.emit();
  };

  private async drain() {
    if (this.active) return;
    const job = this.pending.shift();
    if (!job) return;
    this.active = job;
    const generation = this.generation;
    const { propertyId } = job;
    const report = (patch: Partial<DownloadSnapshot>) => {
      // A cleared session must not receive updates from its previous download.
      if (generation !== this.generation) return;
      this.patch(
        propertyId,
        job.controller.signal.aborted && patch.progress
          ? { ...patch, progress: { ...patch.progress, status: "cancelling" } }
          : patch,
      );
    };
    report({
      queuePosition: 0,
      progress: {
        ...this.getSnapshot(propertyId).progress,
        status: "preparing",
      },
    });
    this.updatePositions();
    try {
      const token = this.getToken();
      if (!token) throw new Error("Inicia sesión para descargar las imágenes.");
      await this.execute(
        job,
        token,
        report,
        (permission) =>
          new Promise<boolean>((resolve) => {
            if (job.controller.signal.aborted) {
              resolve(false);
              return;
            }
            this.permissionReply = resolve;
            report({ permissionExplanation: permission });
          }),
      );
    } catch (cause) {
      report({
        error:
          cause instanceof Error
            ? cause.message
            : "No se pudieron descargar las imágenes.",
      });
    } finally {
      const snapshot = this.getSnapshot(propertyId);
      if (generation === this.generation && snapshot !== EMPTY_DOWNLOAD) {
        this.patch(propertyId, {
          isDownloading: false,
          permissionExplanation: null,
          queuePosition: 0,
          progress: {
            ...snapshot.progress,
            status: job.controller.signal.aborted ? "cancelled" : "completed",
          },
        });
      }
      this.permissionReply = null;
      this.active = null;
      this.emit();
      void this.drain();
    }
  }
}
