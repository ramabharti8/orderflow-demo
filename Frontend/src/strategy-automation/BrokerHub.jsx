/**
 * BrokerHub — broker connection management UI for Strategy Automation.
 * Shows all supported brokers, connection status, and credential forms.
 * Communicates with StrategyAutomation /api/broker-hub/* endpoints.
 */
import { useEffect, useState } from "react";
import { get, post, del } from "../utils/helpers/apiHelpers";
import { API } from "../config/ApiConfig";

export default function BrokerHub() {
  const [brokers, setBrokers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchBrokers();
  }, []);

  const fetchBrokers = async () => {
    const data = await get(API.strategy.brokers());
    setBrokers(data);
    setLoading(false);
  };

  const connect = async (key) => {
    const res = await post(API.strategy.connect(key));
    // Zerodha → redirect to OAuth; others → show OTP form
    if (res.redirect_url) {
      window.location.href = res.redirect_url;
    } else {
      fetchBrokers();
    }
  };

  const disconnect = async (key) => {
    await post(API.strategy.disconnect(key));
    fetchBrokers();
  };

  if (loading) return <p>Loading brokers…</p>;

  return (
    <div className="broker-hub">
      <h2>Broker Hub</h2>
      <div className="broker-grid">
        {brokers.map((b) => (
          <div key={b.key} className={`broker-card ${b.status}`}>
            <div className="broker-info">
              <h4>{b.name}</h4>
              <span className={`status-dot ${b.status}`}>
                {b.status === "connected" ? "● Connected" : "○ Disconnected"}
              </span>
            </div>

            <div className="broker-actions">
              {b.status === "connected" ? (
                <button className="btn-disconnect" onClick={() => disconnect(b.key)}>
                  Disconnect
                </button>
              ) : (
                <button className="btn-connect" onClick={() => connect(b.key)}>
                  Connect
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
