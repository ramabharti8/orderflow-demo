/**
 * Live option chain table.
 * Data streamed via WebSocket from Central OMS → Broker OMS → NSE/BSE server.
 * Shows CE/PE strikes with real-time LTP updates.
 */
export default function OptionChainPanel({ data }) {
  if (!data) return <div className="panel">Connecting to option chain…</div>;

  return (
    <div className="panel option-chain">
      <h3>Option Chain — {data.index}</h3>
      <table>
        <thead>
          <tr>
            <th>CE LTP</th>
            <th>CE OI</th>
            <th>Strike</th>
            <th>PE OI</th>
            <th>PE LTP</th>
          </tr>
        </thead>
        <tbody>
          {data.strikes?.map((row) => (
            <tr key={row.strike} className={row.atm ? "atm-row" : ""}>
              <td className="ce">{row.ce_ltp}</td>
              <td className="ce">{row.ce_oi}</td>
              <td className="strike">{row.strike}</td>
              <td className="pe">{row.pe_oi}</td>
              <td className="pe">{row.pe_ltp}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
