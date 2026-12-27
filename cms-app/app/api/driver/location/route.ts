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
}