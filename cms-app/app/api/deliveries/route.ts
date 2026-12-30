import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { DeliveryStatus, OrderStatus } from '@/types/database';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { order_id, driver_id } = body;

  // 1. Validation check
  if (!order_id || !driver_id) {
    return NextResponse.json(
      { error: 'Both order_id and driver_id are required.' },
      { status: 400 }
    );
  }

  // 2. Insert record into deliveries table
  const { data: delivery, error: deliveryError } = await supabase
    .from('deliveries')
    .insert([
      {
        order_id,
        driver_id,
        status: 'assigned' as DeliveryStatus,
      },
    ])
    .select()
    .single();

  if (deliveryError) {
    return NextResponse.json(
      { error: deliveryError.message },
      { status: 500 }
    );
  }

  // 3. Update the corresponding order status in orders table
  const { error: orderError } = await supabase
    .from('orders')
    .update({ status: 'assigned' as OrderStatus })
    .eq('id', order_id);

  if (orderError) {
    return NextResponse.json(
      { error: orderError.message },
      { status: 500 }
    );
  }

  return NextResponse.json({ delivery }, { status: 201 });
}