import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { DeliveryStatus, OrderStatus } from '@/types/database';

// 1. Define allowed state transitions (Finite State Machine Map)
const ALLOWED_TRANSITIONS: Record<DeliveryStatus, DeliveryStatus[]> = {
  assigned: ['accepted', 'failed'],
  accepted: ['en_route_pickup', 'failed'],
  en_route_pickup: ['picked_up', 'failed'],
  picked_up: ['en_route_dropoff', 'failed'],
  en_route_dropoff: ['completed', 'failed'],
  completed: [], // Terminal state
  failed: [],    // Terminal state
};

export async function PATCH(request: NextRequest) {
  const body = await request.json();
  const { delivery_id, new_status, signature_url, photo_url } = body;

  // 2. Validate input parameters
  if (!delivery_id || !new_status) {
    return NextResponse.json(
      { error: 'Both delivery_id and new_status are required.' },
      { status: 400 }
    );
  }

  // 3. Fetch current status from database
  const { data: currentDelivery, error: fetchError } = await supabase
    .from('deliveries')
    .select('status, order_id')
    .eq('id', delivery_id)
    .single();

  if (fetchError || !currentDelivery) {
    return NextResponse.json(
      { error: 'Delivery record not found.' },
      { status: 444 }
    );
  }

  const currentStatus = currentDelivery.status as DeliveryStatus;

  // 4. Validate transition against State Machine rules
  const validNextStates = ALLOWED_TRANSITIONS[currentStatus] || [];
  if (!validNextStates.includes(new_status as DeliveryStatus)) {
    return NextResponse.json(
      { error: `Invalid transition from ${currentStatus} to ${new_status}.` },
      { status: 422 }
    );
  }

  // 5. Enforce Proof-of-Delivery business rule when marking as delivered
  if (new_status === 'completed' && !signature_url && !photo_url) {
    return NextResponse.json(
      { error: 'Delivered status requires signature_url or photo_url.' },
      { status: 400 }
    );
  }

  // 6. Update delivery status in PostgreSQL
  // Update delivery status in PostgreSQL
  const { data: updatedDelivery, error: updateError } = await supabase
    .from('deliveries')
    .update({ 
      status: new_status as DeliveryStatus,
      completed_at: new_status === 'completed' ? new Date().toISOString() : null
    })
    .eq('id', delivery_id)
    .select()
    .single();

  if (updateError) {
    return NextResponse.json(
      { error: updateError.message },
      { status: 500 }
    );
  }

  // If completed, update parent order status to 'delivered'
  if (new_status === 'completed') {
    await supabase
      .from('orders')
      .update({ status: 'delivered' as OrderStatus })
      .eq('id', currentDelivery.order_id);
  }

  // 7. Store Proof of Delivery reference if provided
  if (new_status === 'completed' && (photo_url || signature_url)) {
    await supabase.from('proof_of_deliveries').insert([
      {
        delivery_id,
        photo_url: photo_url || null,
        signature_url: signature_url || null,
      },
    ]);
  }

  return NextResponse.json({ delivery: updatedDelivery }, { status: 200 });
}