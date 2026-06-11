/**
 * Layout wrapper for the Strategy Automation section.
 * Provides sidebar navigation between BrokerHub and StrategyBuilder.
 */
import { Outlet, NavLink } from "react-router-dom";

export default function StrategyLayout() {
  return (
    <div className="strategy-layout">
      <aside className="strategy-sidebar">
        <h3>Strategy Automation</h3>
        <nav>
          <NavLink to="broker-hub">Broker Hub</NavLink>
          <NavLink to="builder">Strategy Builder</NavLink>
        </nav>
      </aside>
      <main className="strategy-content">
        <Outlet />
      </main>
    </div>
  );
}
