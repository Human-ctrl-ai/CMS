import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

// POST function for geoAdd
export async function POST(request: NextRequest) {
  const body = await request.json();
  const { driver_id, latitude, longitude } = body;

  if (!driver_id || latitude === undefined || longitude === undefined) {
    return NextResponse.json(
      { error: 'Missing driver_id or coordinate data.' },
      { status: 400 }
    );
  }

  // Native Redis Core geoAdd syntax
  await redis.geoAdd('driver_locations', {
    longitude: Number(longitude),
    latitude: Number(latitude),
    member: driver_id,
  });

  return NextResponse.json({ success: true }, { status: 200 });
}

// GET funtion for geoSearch
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat');
  const lng = searchParams.get('lng');
  const radius = searchParams.get('radius') || '10'; // Default to 10 km

  // 1. Validation check for query parameters
  if (!lat || !lng) {
    return NextResponse.json(
      { error: 'Latitude (lat) and longitude (lng) are required.' },
      { status: 400 }
    );
  }

  // 2. Perform Redis Core GEOSEARCH
  const nearbyDrivers = await redis.geoSearch(
    'driver_locations',
    { latitude: Number(lat), longitude: Number(lng) },
    { radius: Number(radius), unit: 'km' }
  );

  return NextResponse.json({ drivers: nearbyDrivers }, { status: 200 });
}