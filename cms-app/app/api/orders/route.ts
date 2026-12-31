import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { OrderStatus } from '@/types/database';

// curl -i -X POST http://localhost:3000/api/orders -H \"Content-Type: application/json\" -d @payload.json
export async function POST(request: NextRequest) { // PASSED
  let body;

  // 1. Safe JSON Parsing (Returns 400 if client sends malformed JSON string)
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON payload format.' },
      { status: 400 }
    );
  }

  const { customer_id, pickup_address, dropoff_address, package_details } = body;

  // 2. Required Fields Validation
  if (!customer_id || !pickup_address || !dropoff_address) {
    return NextResponse.json(
      { error: 'Missing required fields.' },
      { status: 400 }
    );
  }

  // 3. PostgreSQL Database Insertion
  const { data, error } = await supabase
    .from('orders')
    .insert([
      {
        customer_id,
        pickup_address,
        dropoff_address,
        package_details: package_details || null,
        status: 'pending' as OrderStatus,
      },
    ])
    .select()
    .single();

  // 4. Database Error Handling
  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  // 5. Success Response
  return NextResponse.json(data, { status: 201 });
}

// curl -i -X GET http://localhost:3000/api/orders -H \"Content-Type: application/json\" -d @payload.json
export async function GET(request: NextRequest) { // PASSED
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 200 });
}