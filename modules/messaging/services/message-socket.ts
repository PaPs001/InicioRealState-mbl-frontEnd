import { getMessagingConfig } from "../config";
import { refreshAuthTokenOnce } from "@/lib/api/client";
import {
  parseMessageEvent,
  type Message,
  type ConnectionStatus,
} from "../types";

type SocketOptions = {
  token: string;
  onMessage: (message: Message) => void;
  onStatus: (status: ConnectionStatus) => void;
  onConnected: () => void;
};

function tokenExpired(token: string) {
  // Timing hint only. Signature and claims are validated by the server.
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(globalThis.atob(part.padEnd(Math.ceil(part.length / 4) * 4, "=")));
    return typeof claims.exp === "number" && claims.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

// Receive-only native WebSocket. Sending frames makes this backend close the connection.
export function connectMessageSocket(options: SocketOptions) {
  let stopped = false;
  let socket: WebSocket | null = null;
  let retry: ReturnType<typeof setTimeout> | undefined;
  let handshake: ReturnType<typeof setTimeout> | undefined;
  let attempts = 0;
  let token = options.token;
  let authenticationRetried = false;

  const recoverAuthentication = async () => {
    if (stopped) return;
    // One refresh per expired credential; share HTTP's in-flight refresh to avoid
    // rotating the same refresh token twice. The context change restarts the hook.
    if (authenticationRetried) {
      options.onStatus("offline");
      return;
    }
    authenticationRetried = true;
    options.onStatus("reconnecting");
    try {
      const renewed = await refreshAuthTokenOnce(token);
      if (stopped) return;
      if (!renewed || renewed === token) {
        options.onStatus("offline");
        return;
      }
      token = renewed;
      scheduleReconnect();
    } catch {
      if (!stopped) options.onStatus("offline");
    }
  };

  const scheduleReconnect = () => {
    if (stopped || retry) return;
    options.onStatus("reconnecting");
    const delay = Math.min(1000 * 2 ** Math.min(attempts++, 5), 30_000);
    retry = setTimeout(() => {
      retry = undefined;
      connect();
    }, delay);
  };
  const connect = () => {
    if (stopped) return;
    if (!token.trim()) {
      options.onStatus("offline");
      return;
    }
    if (tokenExpired(token)) {
      void recoverAuthentication();
      return;
    }
    options.onStatus(attempts ? "reconnecting" : "connecting");
    try {
      const url = new URL(getMessagingConfig().socketUrl);
      if (url.search || url.hash) throw new Error("Invalid WebSocket URL");
      const current = new WebSocket(url.toString(), [
        "lead-messaging.v1",
        `access_token.${token}`,
      ]);
      socket = current;
      handshake = setTimeout(() => {
        if (socket !== current || stopped) return;
        current.close();
        scheduleReconnect();
      }, 10_000);
      current.onopen = () => {
        if (socket !== current || stopped) return;
        clearTimeout(handshake);
        authenticationRetried = false;
        attempts = 0;
        options.onStatus("connected");
        options.onConnected();
      };
      current.onmessage = (event) => {
        if (socket !== current || stopped) return;
        const message = parseMessageEvent(event.data);
        if (message) options.onMessage(message);
      };
      current.onclose = (event) => {
        if (socket !== current || stopped) return;
        clearTimeout(handshake);
        if (event.code === 4001 || tokenExpired(token)) {
          void recoverAuthentication();
        } else {
          scheduleReconnect();
        }
      };
      current.onerror = () => {
        if (socket !== current || stopped) return;
        clearTimeout(handshake);
        // Transport errors keep normal backoff; they do not invalidate a session.
        current.close();
        scheduleReconnect();
      };
    } catch {
      scheduleReconnect();
    }
  };
  connect();
  return () => {
    stopped = true;
    clearTimeout(retry);
    clearTimeout(handshake);
    if (socket) {
      socket.onopen = socket.onmessage = socket.onclose = socket.onerror = null;
      socket.close();
    }
  };
}
