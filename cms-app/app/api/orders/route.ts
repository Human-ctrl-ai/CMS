import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { OrderStatus } from '@/types/database';

// export: Makes the code accessible to Next.js.
// async: Allows pausing while waiting for the database.
// function: Declares a block of code.
// POST: Matches the HTTP action for creating new data.
// request: Holds the incoming user data.
// : NextRequest: Tells TypeScript how to handle the request variable.
export async function POST(req: Request) {
  try {
    const raw = await req.text();
    console.log("CONTENT-TYPE:", req.headers.get("content-type"));
    console.log("RAW BODY:", raw);

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON", raw },
        { status: 400 }
      );
    }

    // Your existing validation / DB insert logic here
    console.log("PARSED BODY:", body);

    return NextResponse.json({ received: body }, { status: 200 });
  } catch (err) {
    console.error("POST /api/orders ERROR:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
// export async function POST(request: NextRequest) {
//   // 1. Read the incoming JSON data from the request
//   // await request.json(): Converts the incoming raw HTTP text data into a JavaScript object.
//   const body = await request.json(); 
  
//   // 2. Extract the specific order fields from body
//   // const { ... } = body: Uses JavaScript destructuring to pull out the four required fields needed for a courier order.
//   const { customer_id, pickup_address, dropoff_address, package_details } = body;

//   // 3. Validate required fields
//   if (!customer_id || !pickup_address || !dropoff_address) {
//     return NextResponse.json(
//       { error: 'Missing required fields.' },
//       { status: 400 } // client-side validation error.
//     );
//   }

//   // 4. Insert order record into Supabase
//   const { data, error } = await supabase
//     .from('orders')
//     .insert([
//       {
//         customer_id,
//         pickup_address,
//         dropoff_address,
//         package_details: package_details || null,
//         status: 'pending' as OrderStatus,
//       },
//     ])
//     .select()
//     .single();

//     // 5. Database error handling
//     if (error) {
//       return NextResponse.json(
//         { error: error.message },
//         { status: 500 } // Internal Server Error 
//       );
//     } 

//     // 6. Successful creation response
//     return NextResponse.json(data, { status: 201 });
// }

export async function GET(request: NextRequest) {
  // Query all orders sorted by creation date (newest first)
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false }); // sorted

  if (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json(data, { status: 200 });
}