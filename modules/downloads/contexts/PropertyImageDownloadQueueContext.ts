import { createContext } from "react";
import type { PropertyImageDownloadQueue } from "../services/property-image-download-queue";

export const PropertyImageDownloadQueueContext =
  createContext<PropertyImageDownloadQueue | null>(null);
