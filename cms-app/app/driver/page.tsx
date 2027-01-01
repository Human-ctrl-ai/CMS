// Finite State Machine (FSM) Order Workflow
// [ pending ] ──(Dispatcher Assigns)──► [ assigned ] ──(Driver En Route)──► [ in_transit ] ──(Driver Completes POD)──► [ delivered ]

'use client';

import { useState, useEffect } from 'react';
import { Order } from '@/types/database';

const DRIVER_ID = '44444444-4444-4444-4444-444444444444';

export default function DriverMobileView() {
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [podNotes, setPodNotes] = useState<{ [key: string]: string }>({});

  // Fetch active assigned/in_transit orders
  const fetchAssignedDeliveries = async () => {
    try {
      const res = await fetch('/api/orders');
      if (!res.ok) throw new Error('Failed to fetch orders');
      const data: Order[] = await res.json();
      
      // Filter orders that are assigned or in transit
      const active = data.filter(
        (o) => o.status === 'assigned' || o.status === 'in_transit'
      );
      setAssignedOrders(active);
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignedDeliveries();
  }, []);

  return (
    <div className="p-4 max-w-md mx-auto font-sans bg-gray-100 min-h-screen">
      {/* Driver Header */}
      <div className="bg-blue-600 text-white p-4 rounded-lg shadow mb-6">
        <h1 className="text-xl font-bold">📱 Driver Mobile Portal</h1>
        <p className="text-xs text-blue-100 mt-1">
          Driver ID: <span className="font-mono">{DRIVER_ID}</span>
        </p>
      </div>

      <h2 className="text-lg font-semibold mb-3 text-gray-800">
        📦 Assigned Deliveries ({assignedOrders.length})
      </h2>

      {loading && <p className="text-gray-600 text-sm">Loading active route...</p>}

      {assignedOrders.length === 0 && !loading ? (
        <div className="bg-white p-6 rounded-lg text-center shadow-sm">
          <p className="text-gray-500 text-sm">🎉 No pending deliveries assigned!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignedOrders.map((order) => (
            <div key={order.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
              {/* Status Badge */}
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-mono text-gray-500">ID: {order.id.slice(0, 8)}...</span>
                <span
                  className={`px-2 py-1 text-xs font-bold rounded-full uppercase ${
                    order.status === 'in_transit'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {order.status}
                </span>
              </div>

              {/* Route Info */}
              <div className="space-y-1 mb-4 text-sm">
                <p className="text-gray-700">
                  <strong className="text-gray-900">📍 Pickup:</strong> {order.pickup_address}
                </p>
                <p className="text-gray-700">
                  <strong className="text-gray-900">🏁 Dropoff:</strong> {order.dropoff_address}
                </p>
                {order.package_details && (
                  <p className="text-xs text-gray-500 mt-1">
                    Notes: {order.package_details}
                  </p>
                )}
              </div>

              {/* Action Buttons based on FSM state */}
              {order.status === 'assigned' && (
                <button
                  onClick={() => alert(`Updating ${order.id} to in_transit`)}
                  className="w-full py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold text-sm rounded shadow-sm transition-colors"
                >
                  🚚 Start Delivery (In Transit)
                </button>
              )}

              {order.status === 'in_transit' && (
                <div className="space-y-2">
                  <textarea
                    placeholder="Enter Proof of Delivery notes / recipient name..."
                    value={podNotes[order.id] || ''}
                    onChange={(e) =>
                      setPodNotes({ ...podNotes, [order.id]: e.target.value })
                    }
                    className="w-full text-xs p-2 border rounded"
                    rows={2}
                  />
                  <button
                    onClick={() => alert(`Completing delivery with notes: ${podNotes[order.id]}`)}
                    className="w-full py-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm rounded shadow-sm transition-colors"
                  >
                    📸 Submit Proof of Delivery & Complete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}