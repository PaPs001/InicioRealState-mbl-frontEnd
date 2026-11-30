import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Text, View, type ImageProps } from "react-native";
import { getCachedPropertyImage } from "../../services/image-cache";
import { useSessionDomain } from "@/contexts/auth/use-session-domain";

type Props = Omit<ImageProps, "source"> & { uri?: string; enabled?: boolean };

export function PropertyImage({ uri, enabled = true, ...props }: Props) {
  const { authToken } = useSessionDomain();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const [resolved, setResolved] = useState<{
    original: string;
    local: string;
  } | null>(null);
  useEffect(() => {
    if (!uri || !enabled) return;
    let active = true;
    setFailedUri(null);
    getCachedPropertyImage(uri, authToken)
      .then((local) => {
        if (active) setResolved({ original: uri, local });
      })
      .catch(() => {
        if (active) setFailedUri(uri);
      });
    return () => {
      active = false;
    };
  }, [uri, enabled, authToken]);
  if (!uri || !enabled || resolved?.original !== uri) {
    return (
      <View style={[props.style, { backgroundColor: '#edece8', alignItems: 'center', justifyContent: 'center' }]}>
        {enabled && uri && (failedUri === uri
          ? <Text accessibilityRole="alert">No se pudo cargar la imagen</Text>
          : <ActivityIndicator size="small" color="#356b2d" accessibilityLabel="Cargando imagen" />)}
      </View>
    );
  }
  return <Image {...props} source={{ uri: resolved.local }} />;
}
