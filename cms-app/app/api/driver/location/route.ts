import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

/**
 * Validates whether numeric latitude and longitude coordinates fall within real-world geographical boundaries and are valid numbers.
 */
function isValidCoordinate(lat: number, lng: number): boolean {
  return (
    !isNaN(lat) &&
    !isNaN(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

// -----------------------------------------------------------------------------
// POST /api/driver/location — High-frequency GPS ping ingestion
// -----------------------------------------------------------------------------

// curl -i -X POST http://localhost:3000/api/driver/location -H \"Content-Type: application/json\" -d @location_payload.json
export async function POST(request: NextRequest) { // PASSED
  try {
    const body = await request.json();
    const { driver_id, latitude, longitude } = body;

    // 1. Validate driver_id parameter
    if (!driver_id || typeof driver_id !== 'string' || driver_id.trim() === '') {
      return NextResponse.json(
        { error: 'Invalid or missing driver_id.' },
        { status: 400 }
      );
    }

    // 2. Type conversion and coordinate validation
    const latNum = Number(latitude);
    const lngNum = Number(longitude);

    if (
      latitude === undefined ||
      longitude === undefined ||
      !isValidCoordinate(latNum, lngNum)
    ) {
      return NextResponse.json(
        { error: 'Invalid or out-of-bounds coordinate data.' },
        { status: 400 }
      );
    }

    // 3. Native Redis Core spatial update
    await redis.geoAdd('driver_locations', {
      longitude: lngNum,
      latitude: latNum,
      member: driver_id,
    });

    // 4. Spec-compliant success response
    return NextResponse.json(
      { success: true, timestamp: new Date().toISOString() },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

// -----------------------------------------------------------------------------
// GET /api/driver/location — Spatial radius query for nearby drivers
// -----------------------------------------------------------------------------

// curl -i "http://localhost:3000/api/driver/location?lat=12.9716&lng=77.5946&radius=10"
export async function GET(request: NextRequest) { // PASSED 
  try {
    const { searchParams } = new URL(request.url);
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radiusStr = searchParams.get('radius') || '10';

    // 1. Parameter presence validation
    if (!lat || !lng) {
      return NextResponse.json(
        { error: 'Latitude (lat) and longitude (lng) are required.' },
        { status: 400 }
      );
    }

    const latNum = Number(lat);
    const lngNum = Number(lng);
    const radiusNum = Number(radiusStr);

    // 2. Geographic boundary validation
    if (!isValidCoordinate(latNum, lngNum)) {
      return NextResponse.json(
        { error: 'Invalid or out-of-bounds lat/lng coordinates.' },
        { status: 400 }
      );
    }

    // 3. Radius boundary validation
    if (isNaN(radiusNum) || radiusNum <= 0) {
      return NextResponse.json(
        { error: 'Radius must be a positive number.' },
        { status: 400 }
      );
    }

    // 4. Execute Redis spatial radius query
    const nearbyDrivers = await redis.geoSearch(
      'driver_locations',
      { latitude: latNum, longitude: lngNum },
      { radius: radiusNum, unit: 'km' }
    );

    // 5. Spec-compliant payload response
    return NextResponse.json(
      {
        drivers: nearbyDrivers,
        count: nearbyDrivers.length,
      },
      { status: 200 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}