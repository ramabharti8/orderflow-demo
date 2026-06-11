/**
 * Main trading dashboard.
 * Connects to Central OMS WebSocket and streams live option chain + positions.
 */
import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthProvider";
import { connectWS, disconnectWS } from "../../utils/helpers/wsControl";
import { get } from "../../utils/helpers/apiHelpers";
import { API } from "../../config/ApiConfig";
import OptionChainPanel from "../orders/OptionChainPanel";
import CurrentPositions from "../orders/CurrentPositions";
import OpenOrders from "../orders/OpenOrders";

export default function Dashboard() {
  const { user, token } = useAuth();
  const [broker, setBroker]       = useState(null);
  const [wsData, setWsData]       = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Fetch active broker
    get(API.oms.userBroker()).then((data) => setBroker(data.broker));
  }, []);

  useEffect(() => {
    if (!broker || !user || !token) return;

    const socket = connectWS({
      uid:       user.uid,
      broker,
      index:     "NIFTY",
      token,
      onOpen:    () => setConnected(true),
      onClose:   () => setConnected(false),
      onMessage: (data) => setWsData(data),
    });

    return () => disconnectWS();
  }, [broker, user, token]);

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>OrderFlow</h1>
        <span className={`ws-status ${connected ? "live" : "offline"}`}>
          {connected ? "● Live" : "○ Disconnected"}
        </span>
      </header>

      <div className="dashboard-grid">
        <OptionChainPanel data={wsData?.option_chain} />
        <CurrentPositions positions={wsData?.positions} />
        <OpenOrders orders={wsData?.open_orders} />
      </div>
    </div>
  );
}
