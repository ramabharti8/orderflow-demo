/**
 * Root app — sets up routing and auth context.
 */
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthProvider";
import ProtectedRoute from "./auth/ProtectedRoute";

import Login            from "./components/pages/Login";
import Register         from "./components/pages/Register";
import Dashboard        from "./components/pages/Dashboard";
import OrdersAndPositions from "./components/pages/OrdersAndPositions";
import HistoryPage      from "./components/pages/HistoryPage";
import BrokerSetup      from "./components/pages/BrokerSetup";
import KiteCallback     from "./components/pages/KiteCallback";
import StrategyLayout   from "./strategy-automation/StrategyLayout";
import BrokerHub        from "./strategy-automation/BrokerHub";
import StrategyBuilder  from "./strategy-automation/StrategyBuilder";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/kite/callback" element={<KiteCallback />} />

          {/* Protected */}
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/orders"   element={<ProtectedRoute><OrdersAndPositions /></ProtectedRoute>} />
          <Route path="/history"  element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
          <Route path="/broker-setup" element={<ProtectedRoute><BrokerSetup /></ProtectedRoute>} />

          {/* Strategy Automation */}
          <Route path="/strategy" element={<ProtectedRoute><StrategyLayout /></ProtectedRoute>}>
            <Route path="broker-hub" element={<BrokerHub />} />
            <Route path="builder"    element={<StrategyBuilder />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
