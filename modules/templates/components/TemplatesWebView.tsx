import type { SelectedPropertyMapped } from "@/modules/users/properties/types/Property/property.model";
import Mustache from "mustache";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, View, Text } from "react-native";
import { WebView } from "react-native-webview";
import useSessionDomain from "@/contexts/auth/use-session-domain";
import type { TemplateUser } from "../templates.types";
import {
  resolveTemplateImages,
  selectTemplateImages,
} from "../template-images";
import { ChevronRight } from "lucide-react-native";

export type WebViewTypes = {
  html: string;
  css?: string;
  name?: string;
  property?: SelectedPropertyMapped;
  parameters?: string[];
  user?: TemplateUser;
};

export default function TemplatesWebView({
  html,
  css,
  name,
  property,
  parameters,
  user,
}: WebViewTypes) {
  const { authToken } = useSessionDomain();
  const [attempt, setAttempt] = useState(0);
  const [resolved, setResolved] = useState<{
    property: typeof property;
    token: typeof authToken;
    images: Record<string, string>;
    error: string | null;
  } | null>(null);
  useEffect(() => {
    let active = true;
    setResolved(null);
    resolveTemplateImages(property, authToken).then(
      (images) => {
        if (active)
          setResolved({ property, token: authToken, images, error: null });
      },
      () => {
        if (active)
          setResolved({
            property,
            token: authToken,
            images: {},
            error: "No se pudieron cargar las fotos.",
          });
      },
    );
    return () => {
      active = false;
    };
  }, [property, authToken, attempt]);
  const current =
    resolved?.property === property && resolved?.token === authToken
      ? resolved
      : null;
  const renderedHtml = BuildTemplate(
    html,
    property,
    parameters,
    user,
    current?.images,
  );
  const completeHtml = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta name="viewport"
            content="width=device-width, initial-scale=1.0">
    
          <style>
            body {
              margin: 0;
              padding: 0px;
              font-family: sans-serif;
              background-color: #f3f4f6;
            }

            .tarjeta {
              border: 2px solid #7c3aed;
              border-radius: 16px;
              padding: 20px;
              background-color: white;
            }

            h1 {
              color: #7c3aed;
              font-size: 24px;
            }
            ${css ?? ""}
          </style>
        </head>
    
        <body>
          ${renderedHtml}
        </body>
      </html>
    `;
  return (
    <View
      style={{
        backgroundColor: "#FFFFFF",
        borderRadius: 18,

        // Sombra en iOS
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 3,

        // Sombra en Android
        elevation: 2,
      }}
    >
      <View
        style={{
          flex: 1,
          borderWidth: 1,
          borderColor: "#c8c6c6",
          borderRadius: 18,
          overflow: "hidden",
          paddingVertical: 12,
          paddingHorizontal: 12,
          backgroundColor: "#fefbfb",
        }}
      >
        {!current ? (
          <View
            style={{
              height: 440,
              justifyContent: "center",
            }}
          >
            <ActivityIndicator accessibilityLabel="Cargando fotos del template" />
          </View>
        ) : current.error ? (
          <View style={{ height: 440, justifyContent: "center" }}>
            <Text accessibilityRole="alert">{current.error}</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setResolved(null);
                setAttempt((value) => value + 1);
              }}
            >
              <Text>Reintentar</Text>
            </Pressable>
          </View>
        ) : (
          <View
            style={{
              borderRadius: 12,
              borderWidth: 1,
              borderColor: "#dedede0c",
              overflow: "hidden",
            }}
          >
            <WebView
              originWhitelist={["*"]}
              automaticallyAdjustContentInsets={true}
              source={{ html: completeHtml }}
              style={{
                width: "100%",
                height: 400,
              }}
            />
          </View>
        )}
      </View>
    </View>
  );
}

export function BuildTemplate(
  html: string,
  property?: SelectedPropertyMapped,
  parameters?: string[],
  user?: TemplateUser,
  resolvedImages: Record<string, string> = {},
) {
  const selected = selectTemplateImages(property);
  const mainImage = resolvedImages[selected.mainImage] ?? selected.mainImage;
  const galleryImages = selected.galleryImages.map(
    (url) => resolvedImages[url] ?? url,
  );

  const values = {
    urlImage: mainImage,
    name: property?.titleApp || property?.title || "",
    priceData: property?.price ?? "",
    list:
      property?.typeListProperty === "rent"
        ? "RENTA"
        : property?.typeListProperty === "sale"
          ? "VENTA"
          : "",
    bed: property?.bedrooms ?? "",
    wc: property?.bathrooms ?? "",
    propertyAmenities: property?.statusAmenitie ?? "",
    galleryImages: galleryImages.map((url, index) => ({
      url,
      alt: `Foto ${index + 1}`,
    })),
    user: {
      name: user?.name?.trim() ?? "",
      email: user?.email?.trim() ?? "",
      phone: user?.phone?.trim() ?? "",
      country: user?.country?.trim() ?? "",
      profile: user?.profile ?? "",
    },
    id: property?.id ?? "",
    title: property?.title ?? "",
    titleApp: property?.titleApp ?? "",
    titleCode: property?.titleCode ?? "",
    descriptionProperty: property?.descriptionProperty ?? "",
    price: property?.price ?? "",
    address: property?.address ?? "",
    zone: property?.zone ?? "",
    bedrooms: property?.bedrooms ?? "",
    bathrooms: property?.bathrooms ?? "",
    parkings: property?.parkings ?? "",
    propertyImage: mainImage,
    images: property?.images ?? [],
    amenities: property?.amenities.map(({ name }) => name) ?? [],
    propertyType: property?.propertyType ?? "",
    typeListProperty: property?.typeListProperty ?? "",
    developmentName: property?.developmentName ?? "",
    propertyArea: property?.propertyArea ?? "",
    propertyDimension: property?.propertyDimension ?? "",
    locationURL: property?.locationURL ?? "",
    nombre: property?.titleApp || property?.title || "",
    precio: property?.price ?? "",
    descripcion: property?.descriptionProperty ?? "",
    imagen: mainImage,
    recamaras: property?.bedrooms ?? "",
    banos: property?.bathrooms ?? "",
  };

  const data: Record<string, unknown> = Object.create(null);
  const userData: Record<string, string> = Object.create(null);
  for (const parameter of parameters ?? Object.keys(values)) {
    if (parameter === "user") {
      Object.assign(userData, values.user);
      data.user = userData;
    } else if (parameter.startsWith("user.")) {
      const field = parameter.slice("user.".length);
      if (Object.prototype.hasOwnProperty.call(values.user, field)) {
        userData[field] = values.user[field as keyof typeof values.user];
      }
      data.user = userData;
    } else {
      data[parameter] = Object.prototype.hasOwnProperty.call(values, parameter)
        ? values[parameter as keyof typeof values]
        : "";
    }
  }

  const template = html.replace(
    /\{\{\s*galleryImages\s*\}\}/g,
    '{{#galleryImages}}<img src="{{url}}" alt="{{alt}}">{{/galleryImages}}',
  );
  return Mustache.render(template, data);
}
