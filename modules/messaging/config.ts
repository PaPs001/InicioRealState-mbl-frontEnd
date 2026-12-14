import Constants from "expo-constants";
import { Platform } from "react-native";

function localHost() {
  // A physical phone must reach the development computer, rather than itself.
  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    try { return new URL(`http://${hostUri}`).hostname; } catch { /* Use emulator fallback. */ }
  }
  return Platform.OS === "android" ? "10.0.2.2" : "localhost";
}

export function getMessagingConfig() {
  const host = localHost();
  const socketUrl = process.env.EXPO_PUBLIC_MESSAGING_WEBSOCKET_URL?.trim()
    || (__DEV__ ? `ws://${host}:9095/ws/messages` : "");
  if (!socketUrl) {
    throw new Error("Falta configurar las URLs del servicio de mensajería.");
  }
  const socket = new URL(socketUrl);
  if (!["ws:", "wss:"].includes(socket.protocol)) {
    throw new Error("La configuración de mensajería requiere WS(S).");
  }
  if (!__DEV__ && socket.protocol !== "wss:") {
    throw new Error("La conexión de mensajería requiere WSS en producción.");
  }
  return { socketUrl };
}
