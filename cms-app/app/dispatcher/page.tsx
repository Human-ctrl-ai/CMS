'use client';

import { useState, useEffect } from 'react';
import { Order } from '@/types/database';

export default function DispatcherDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch pending orders from PostgreSQL via our API route
  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch('/api/orders');
        if (!res.ok) throw new Error('Failed to fetch orders');
        const data = await res.json();
        setOrders(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  // Filter for unassigned orders
  const pendingOrders = orders.filter((o) => o.status === 'pending');

  return (
    <div className="p-8 max-w-6xl mx-auto font-sans">
      <h1 className="text-3xl font-bold mb-6">🚚 Dispatcher Control Center</h1>

      {loading && <p className="text-gray-600">Loading active orders...</p>}
      {error && <p className="text-red-500 font-medium">Error: {error}</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Column 1: Pending Orders Queue */}
        <div className="border p-4 rounded-lg shadow-sm bg-white">
          <h2 className="text-xl font-semibold mb-4 text-black">
            📋 Unassigned Orders ({pendingOrders.length})
          </h2>
          {pendingOrders.length === 0 ? (
            <p className="text-gray-500">No pending orders found.</p>
          ) : (
            <ul className="space-y-4">
              {pendingOrders.map((order) => (
                <li key={order.id} className="p-3 border rounded bg-gray-50">
                  <p className="font-bold text-sm text-blue-800">Order ID: {order.id}</p>
                  <p className="text-sm text-black">📍 Pickup: {order.pickup_address}</p>
                  <p className="text-sm text-black">🏁 Dropoff: {order.dropoff_address}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Details: {order.package_details || 'N/A'}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Column 2: Driver Finder Panel (Coming Next) */}
        <div className="border p-4 rounded-lg shadow-sm bg-white">
          <h2 className="text-xl font-semibold mb-4 text-black">📍 Driver Finder & Assignment</h2>
          <p className="text-gray-500 text-sm">
            Select an order on the left to locate nearby drivers in Redis.
          </p>
        </div>
      </div>
    </div>
  );
}