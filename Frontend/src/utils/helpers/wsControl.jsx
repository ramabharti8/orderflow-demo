/**
 * WebSocket lifecycle controller for the trading dashboard.
 * Connects to Central OMS /ws/{uid} and streams live option chain + positions.
 * Uses reconnecting-websocket to auto-reconnect on drops.
 */
import ReconnectingWebSocket from "reconnecting-websocket";

let socket = null;

export function connectWS({ uid, broker, index, token, onMessage, onOpen, onClose }) {
  const services = JSON.parse(localStorage.getItem("services") || "{}");
  const wsBase   = services.central_oms_ws || import.meta.env.VITE_WS_BASE;

  const url = `${wsBase}/${uid}?broker=${broker}&index=${index}&auth_token=${token}`;

  socket = new ReconnectingWebSocket(url, [], {
    maxRetries: 10,
    reconnectionDelayGrowFactor: 1.3,
    minReconnectionDelay: 2000,
  });

  socket.onopen    = onOpen;
  socket.onclose   = onClose;
  socket.onmessage = (e) => {
    try {
      onMessage(JSON.parse(e.data));
    } catch {
      // ignore malformed frames
    }
  };

  return socket;
}

export function disconnectWS() {
  if (socket) {
    socket.close();
    socket = null;
  }
}
