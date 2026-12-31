'use client';

import { useState, useEffect } from 'react';
import { Order } from '@/types/database';

export default function DispatcherDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nearbyDrivers, setNearbyDrivers] = useState<string[]>([]);
  const [radius, setRadius] = useState<number>(10);
  const [loading, setLoading] = useState<boolean>(true);
  const [assigning, setAssigning] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // 1. Fetch pending orders from PostgreSQL
  const fetchOrders = async () => {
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
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // 2. Fetch nearby active drivers from Redis Core when an order or radius changes
  useEffect(() => {
    if (!selectedOrder) return;

    async function fetchDrivers() {
      // For demo, search around fixed coordinates (12.9716, 77.5946)
      const res = await fetch(
        `/api/driver/location?lat=12.9716&lng=77.5946&radius=${radius}`
      );
      if (res.ok) {
        const data = await res.json();
        setNearbyDrivers(data.drivers || []);
      }
    }

    fetchDrivers();
  }, [selectedOrder, radius]);

  // 3. Handle Driver Assignment Action
  const handleAssignDriver = async (driverId: string) => {
    if (!selectedOrder) return;
    setAssigning(true);

    try {
      const res = await fetch('/api/deliveries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_id: selectedOrder.id,
          driver_id: driverId,
        }),
      });

      if (!res.ok) throw new Error('Failed to assign driver.');

      // Refresh order list and clear selection
      await fetchOrders();
      setSelectedOrder(null);
      setNearbyDrivers([]);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setAssigning(false);
    }
  };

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
                <li
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`p-3 border rounded cursor-pointer transition-colors ${
                    selectedOrder?.id === order.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <p className="font-bold text-sm text-blue-600">Order ID: {order.id}</p>
                  <p className="text-sm text-black">📍 Pickup: {order.pickup_address}</p>
                  <p className="text-sm text-black">🏁 Dropoff: {order.dropoff_address}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Column 2: Driver Finder & Assignment Panel */}
        <div className="border p-4 rounded-lg shadow-sm bg-white">
          <h2 className="text-xl font-semibold mb-4 text-black">📍 Nearby Drivers</h2>
          
          {!selectedOrder ? (
            <p className="text-gray-500 text-sm">
              👈 Select an order from the left column to search nearby active drivers.
            </p>
          ) : (
            <div>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 text-black">
                  Search Radius: <span className="font-bold">{radius} km</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              <h3 className="font-semibold text-sm mb-2 text-gray-700">
                Available Drivers ({nearbyDrivers.length}):
              </h3>

              {nearbyDrivers.length === 0 ? (
                <p className="text-xs text-red-500">No drivers found within {radius} km.</p>
              ) : (
                <ul className="space-y-2">
                  {nearbyDrivers.map((driverId) => (
                    <li
                      key={driverId}
                      className="p-3 border rounded flex justify-between items-center bg-gray-50"
                    >
                      <span className="text-xs font-mono text-gray-700">{driverId}</span>
                      <button
                        onClick={() => handleAssignDriver(driverId)}
                        disabled={assigning}
                        className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 disabled:opacity-50"
                      >
                        {assigning ? 'Assigning...' : 'Assign Order'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


// 'use client';

// import { useState, useEffect } from 'react';
// import { Order } from '@/types/database';

// export default function DispatcherDashboard() {
//   const [orders, setOrders] = useState<Order[]>([]);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   // Fetch pending orders from PostgreSQL via our API route
//   useEffect(() => {
//     async function fetchOrders() {
//       try {
//         const res = await fetch('/api/orders');
//         if (!res.ok) throw new Error('Failed to fetch orders');
//         const data = await res.json();
//         setOrders(data);
//       } catch (err: any) {
//         setError(err.message);
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchOrders();
//   }, []);

//   // Filter for unassigned orders
//   const pendingOrders = orders.filter((o) => o.status === 'pending');

//   return (
//     <div className="p-8 max-w-6xl mx-auto font-sans">
//       <h1 className="text-3xl font-bold mb-6">🚚 Dispatcher Control Center</h1>

//       {loading && <p className="text-gray-600">Loading active orders...</p>}
//       {error && <p className="text-red-500 font-medium">Error: {error}</p>}

//       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
//         {/* Column 1: Pending Orders Queue */}
//         <div className="border p-4 rounded-lg shadow-sm bg-white">
//           <h2 className="text-xl font-semibold mb-4 text-black">
//             📋 Unassigned Orders ({pendingOrders.length})
//           </h2>
//           {pendingOrders.length === 0 ? (
//             <p className="text-gray-500">No pending orders found.</p>
//           ) : (
//             <ul className="space-y-4">
//               {pendingOrders.map((order) => (
//                 <li key={order.id} className="p-3 border rounded bg-gray-50">
//                   <p className="font-bold text-sm text-blue-800">Order ID: {order.id}</p>
//                   <p className="text-sm text-black">📍 Pickup: {order.pickup_address}</p>
//                   <p className="text-sm text-black">🏁 Dropoff: {order.dropoff_address}</p>
//                   <p className="text-xs text-gray-500 mt-1">
//                     Details: {order.package_details || 'N/A'}
//                   </p>
//                 </li>
//               ))}
//             </ul>
//           )}
//         </div>

//         {/* Column 2: Driver Finder Panel (Coming Next) */}
//         <div className="border p-4 rounded-lg shadow-sm bg-white">
//           <h2 className="text-xl font-semibold mb-4 text-black">📍 Driver Finder & Assignment</h2>
//           <p className="text-gray-500 text-sm">
//             Select an order on the left to locate nearby drivers in Redis.
//           </p>
//         </div>
//       </div>
//     </div>
//   );
// }