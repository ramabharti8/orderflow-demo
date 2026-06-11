/**
 * Zerodha OAuth callback handler.
 * Zerodha redirects to /kite/callback?request_token=XXX after user approves.
 * We forward this token to Central OMS to complete the login flow.
 */
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { post } from "../../utils/helpers/apiHelpers";
import { API } from "../../config/ApiConfig";

export default function KiteCallback() {
  const [params]    = useSearchParams();
  const navigate    = useNavigate();
  const [status, setStatus] = useState("Processing Zerodha login…");

  useEffect(() => {
    const requestToken = params.get("request_token");
    if (!requestToken) {
      setStatus("Invalid callback — no request token.");
      return;
    }

    post(API.oms.verifyOtp(), {
      broker: "zerodha",
      request_token: requestToken,
    })
      .then(() => {
        setStatus("Zerodha connected! Redirecting…");
        setTimeout(() => navigate("/"), 1500);
      })
      .catch(() => {
        setStatus("Connection failed. Please try again.");
      });
  }, []);

  return (
    <div className="callback-page">
      <p>{status}</p>
    </div>
  );
}
