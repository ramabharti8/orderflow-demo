/**
 * Live positions panel — shows open positions with real-time P&L.
 * Data arrives via WebSocket stream from broker OMS.
 */
export default function CurrentPositions({ positions }) {
  if (!positions?.length) return <div className="panel">No open positions</div>;

  const totalPnl = positions.reduce((sum, p) => sum + p.pnl, 0);

  return (
    <div className="panel positions">
      <h3>
        Positions
        <span className={`pnl ${totalPnl >= 0 ? "profit" : "loss"}`}>
          {totalPnl >= 0 ? "▲" : "▼"} ₹{Math.abs(totalPnl).toFixed(2)}
        </span>
      </h3>
      <table>
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Buy Qty</th>
            <th>Sell Qty</th>
            <th>Avg Price</th>
            <th>P&L</th>
          </tr>
        </thead>
        <tbody>
          {positions.map((p, i) => (
            <tr key={i}>
              <td>{p.trading_symbol}</td>
              <td>{p.buy_quantity}</td>
              <td>{p.sell_quantity}</td>
              <td>{p.average_price}</td>
              <td className={p.pnl >= 0 ? "profit" : "loss"}>
                ₹{p.pnl?.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
