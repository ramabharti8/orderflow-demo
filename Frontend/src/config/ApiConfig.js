/**
 * Centralized API endpoint configuration.
 * Service URLs are dynamic — stored in localStorage after login
 * so each user connects to their assigned service instance.
 */

const getServiceUrl = (key) => {
  try {
    const services = JSON.parse(localStorage.getItem("services") || "{}");
    return services[key] || "";
  } catch {
    return "";
  }
};

const AUTH_BASE = "/auth";                          // → Auth Gateway :9000
const OMS_BASE  = () => getServiceUrl("central_oms"); // → Central OMS (dynamic IP)
const SA_BASE   = () => getServiceUrl("strategy_automation"); // → Strategy Automation

export const API = {
  // Auth Gateway
  auth: {
    register:        `${AUTH_BASE}/register`,
    login:           `${AUTH_BASE}/login`,
    forgotPassword:  `${AUTH_BASE}/forgot_password`,
    resetPassword:   `${AUTH_BASE}/reset_password`,
    changePassword:  `${AUTH_BASE}/change_password`,
    allBrokers:      `${AUTH_BASE}/all_brokers`,
    myBrokers:       `${AUTH_BASE}/my_brokers`,
  },

  // Central OMS (dynamic base URL per user)
  oms: {
    userBroker:       () => `${OMS_BASE()}/user_broker`,
    userSettings:     () => `${OMS_BASE()}/user_settings`,
    brokerDetails:    () => `${OMS_BASE()}/get_broker_details`,
    brokerLogin:      () => `${OMS_BASE()}/broker_login`,
    verifyOtp:        () => `${OMS_BASE()}/verify_otp`,
    disconnectBroker: () => `${OMS_BASE()}/disconnect_broker`,
    placeOrder:       () => `${OMS_BASE()}/place_order`,
    cancelOrder:      () => `${OMS_BASE()}/cancel_order`,
    modifyOrder:      () => `${OMS_BASE()}/modify_order`,
    history:          () => `${OMS_BASE()}/get_history`,
    updateMultiplier: () => `${OMS_BASE()}/update_multiplier`,
    updateSlippage:   () => `${OMS_BASE()}/update_slippage`,
  },

  // Strategy Automation
  strategy: {
    brokers:     () => `${SA_BASE()}/api/broker-hub/brokers`,
    active:      () => `${SA_BASE()}/api/broker-hub/active`,
    connect:     (key) => `${SA_BASE()}/api/broker-hub/brokers/${key}/connect`,
    disconnect:  (key) => `${SA_BASE()}/api/broker-hub/brokers/${key}/disconnect`,
    credentials: (key) => `${SA_BASE()}/api/broker-hub/brokers/${key}/credentials`,
    strategies:  () => `${SA_BASE()}/api/strategies`,
    strategy:    (id) => `${SA_BASE()}/api/strategies/${id}`,
  },
};
