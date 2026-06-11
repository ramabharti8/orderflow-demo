/**
 * Open orders panel with cancel/modify actions.
 */
import { post } from "../../utils/helpers/apiHelpers";
import { API } from "../../config/ApiConfig";

export default function OpenOrders({ orders }) {
  if (!orders?.length) return <div className="panel">No open orders</div>;

  const cancelOrder = async (order_id, exchange_segment, broker) => {
    await post(API.oms.cancelOrder(), { order_id, exchange_segment, broker });
  };

  return (
    <div className="panel open-orders">
      <h3>Open Orders</h3>
      <table>
        <thead>
          <tr>
            <th>Symbol</th>
            <th>Type</th>
            <th>Qty</th>
            <th>Price</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.order_id}>
              <td>{o.trading_symbol}</td>
              <td className={o.transaction_type === "BUY" ? "buy" : "sell"}>
                {o.transaction_type}
              </td>
              <td>{o.quantity}</td>
              <td>{o.price || "MKT"}</td>
              <td>{o.order_status}</td>
              <td>
                <button
                  className="btn-cancel"
                  onClick={() => cancelOrder(o.order_id, o.exchange_segment, o.broker)}
                >
                  Cancel
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
