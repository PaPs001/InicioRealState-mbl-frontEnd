import { Linking, Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";

import { API_URLS, fetchWithAuthRetry } from "../client";
import {
  arrayBufferToBase64,
  getCoreApiHeaders,
  getErrorMessage,
  getFilenameFromContentDisposition,
} from "../file-response";

const ANDROID_ACTION_VIEW = "android.intent.action.VIEW";
const ANDROID_FLAG_GRANT_READ_URI_PERMISSION = 1;
const DIRECT_REPORT_ENDPOINT = "/reports/property-list";
const SINGLE_REPORT_ENDPOINT = "/generate-pdf-single";

export type PdfReportAgentName =
  | "AlexaDiaz"
  | "JoseAntonio"
  | "CitlalliTapia"
  | "JorgeSanchez"
  | "VictorPerea"
  | "HectorEspinoza"
  | "CarlosTrujeque"
  | "MatteoAguilar"
  | "EdgarZavala"
  | "DiegoLedezma"
  | "DanielaVillanueva";

export type PdfReportDesign =
  | "SALE"
  | "RENT"
  | "BAHIA_PRJECTS"
  | "ORIGINAL"
  | "WHITE_BOARD"
  | "MODERN"
  | "CONTRACT"
  | "sale"
  | "rent"
  | "BahiaProjects"
  | "original"
  | "whiteBoard"
  | "modern"
  | "contract";

export type PdfReportAction = "sale" | "rent" | "SelectProperties" | "delete";
export type PdfReportList = "sale" | "rent" | "BahiaProjects";

export type GeneratePropertyListPdfPayload = {
  agentName?: PdfReportAgentName | "a";
  agentPresentation?: string;
  sales: boolean;
  items: string[];
  action: PdfReportAction;
  location: string;
  list: PdfReportList;
  design: PdfReportDesign;
};

export type GenerateSinglePropertyPdfPayload = {
  design: "modern";
  propertyId: string;
  list: "sale" | "rent";
  sales: boolean;
};

export type DirectReportFile = {};

export type TemporaryPdfReport = {
  url?: string;
  filename: string;
  expiresAt?: string;
  byteLength: number;
  contentType: string;
  localUri?: string;
  savedUri?: string;
  openUri?: string;
};

function getSafFilename(filename: string) {
  return filename.replace(/\.(pdf|png)$/i, "");
}

export async function createTemporaryPropertyListPdfUrl(
  token: string | null | undefined,
  payload: GeneratePropertyListPdfPayload,
): Promise<TemporaryPdfReport> {
  const endpoint = DIRECT_REPORT_ENDPOINT;
  const headers = getCoreApiHeaders(token);

  const response = await fetchWithAuthRetry(API_URLS.CORE, endpoint, {
    method: "POST",
    headers,
    token,
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const contentType = response.headers.get("content-type") || "application/pdf";
  const arrayBuffer = await response.arrayBuffer();
  const byteLength = arrayBuffer.byteLength;
  const filename = getFilenameFromContentDisposition(
    response.headers.get("content-disposition"),
    payload.list === "rent" ? "Catalogo_rentas.pdf" : "Catalogo_ventas.pdf",
  );
  const localUri = `${FileSystem.documentDirectory}${filename}`;

  await FileSystem.writeAsStringAsync(
    localUri,
    arrayBufferToBase64(arrayBuffer),
    {
      encoding: FileSystem.EncodingType.Base64,
    },
  );

  return {
    filename,
    byteLength,
    contentType,
    localUri,
  };
}

export async function createSinglePropertyPdfUrl(
  token: string | null | undefined,
  payload: GenerateSinglePropertyPdfPayload,
): Promise<TemporaryPdfReport> {
  const response = await fetchWithAuthRetry(
    API_URLS.CORE,
    SINGLE_REPORT_ENDPOINT,
    {
      method: "POST",
      headers: getCoreApiHeaders(token, "image/png"),
      token,
      body: JSON.stringify(payload),
    },
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const arrayBuffer = await response.arrayBuffer();
  const contentType = response.headers.get("content-type") || "image/png";
  const extension =
    contentType.split(";", 1)[0].trim().toLowerCase() === "image/png"
      ? "png"
      : "pdf";
  const filename = getFilenameFromContentDisposition(
    response.headers.get("content-disposition"),
    `Propiedad_${payload.propertyId}.${extension}`,
  );
  const localUri = `${FileSystem.documentDirectory}${filename}`;

  await FileSystem.writeAsStringAsync(
    localUri,
    arrayBufferToBase64(arrayBuffer),
    {
      encoding: FileSystem.EncodingType.Base64,
    },
  );

  return {
    filename,
    byteLength: arrayBuffer.byteLength,
    contentType,
    localUri,
  };
}

export async function createAndOpenSinglePropertyPdf(
  token: string | null | undefined,
  payload: GenerateSinglePropertyPdfPayload,
) {
  const androidDirectoryPermissions =
    Platform.OS === "android"
      ? await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync()
      : null;

  if (Platform.OS === "android" && !androidDirectoryPermissions?.granted) {
    throw new Error("No se selecciono una carpeta para guardar el PDF.");
  }

  const report = await createSinglePropertyPdfUrl(token, payload);

  if (Platform.OS === "android" && androidDirectoryPermissions?.granted) {
    const savedUri = await FileSystem.StorageAccessFramework.createFileAsync(
      androidDirectoryPermissions.directoryUri,
      getSafFilename(report.filename),
      report.contentType,
    );

    try {
      await FileSystem.StorageAccessFramework.copyAsync({
        from: report.localUri!,
        to: savedUri,
      });
    } catch {
      const base64 = await FileSystem.readAsStringAsync(report.localUri!, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await FileSystem.StorageAccessFramework.writeAsStringAsync(
        savedUri,
        base64,
        {
          encoding: FileSystem.EncodingType.Base64,
        },
      );
    }

    report.savedUri = savedUri;
    report.openUri = savedUri;
    await openFileWithIntent(savedUri, report.contentType);
    return report;
  }

  report.openUri = report.localUri;
  await Linking.openURL(report.localUri!);
  return report;
}

export async function createAndOpenTemporaryPropertyListPdf(
  token: string | null | undefined,
  payload: GeneratePropertyListPdfPayload,
) {
  const androidDirectoryPermissions =
    Platform.OS === "android"
      ? await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync()
      : null;

  if (Platform.OS === "android" && !androidDirectoryPermissions?.granted) {
    throw new Error("No se selecciono una carpeta para guardar el PDF.");
  }

  const report = await createTemporaryPropertyListPdfUrl(token, payload);

  if (Platform.OS === "android" && androidDirectoryPermissions?.granted) {
    const savedUri = await FileSystem.StorageAccessFramework.createFileAsync(
      androidDirectoryPermissions.directoryUri,
      getSafFilename(report.filename),
      "application/pdf",
    );

    try {
      await FileSystem.StorageAccessFramework.copyAsync({
        from: report.localUri!,
        to: savedUri,
      });
    } catch {
      const base64 = await FileSystem.readAsStringAsync(report.localUri!, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await FileSystem.StorageAccessFramework.writeAsStringAsync(
        savedUri,
        base64,
        {
          encoding: FileSystem.EncodingType.Base64,
        },
      );
    }

    report.savedUri = savedUri;
    report.openUri = savedUri;
    await openFileWithIntent(savedUri, report.contentType);
    return report;
  }

  report.openUri = report.localUri;
  await Linking.openURL(report.localUri!);

  return report;
}

export async function openFileWithIntent(uri: string, contentType: string) {
  try {
    await IntentLauncher.startActivityAsync(ANDROID_ACTION_VIEW, {
      data: uri,
      type: contentType,
      flags: ANDROID_FLAG_GRANT_READ_URI_PERMISSION,
    });
  } catch (error) {
    await Linking.openURL(uri).catch(() => {
      throw error;
    });
  }
}
