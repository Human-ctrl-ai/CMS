import { NextRequest, NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

export async function POST(request: NextRequest) {
    const body = await request.json();
    const { driver_id, latitude, longitude } = body;

    // 1. Validation 
    if(!driver_id || latitude === undefined || longitude === undefined) {
        return NextResponse.json(
            { error: 'Missing driver_id or coordinate data.' },
            { status: 400 }
        );
    }

    // 2. Insert into Redis Spatial Index
    await redis.geoadd('driver_locations', {
        longitude: Number(longitude),
        latitude: Number(latitude),
        member: driver_id,
    });

    return NextResponse.json({ success: true }, { status: 200 });
}