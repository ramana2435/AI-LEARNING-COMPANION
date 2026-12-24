/**
 * Health Check Endpoint for Extension Sync
 * 
 * GET /api/sync/health
 * Simple endpoint to test backend connectivity from extension
 */

import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'DoubtTree Sync API',
    version: '1.0.0'
  });
}

export async function POST(request: NextRequest) {
  return NextResponse.json({
    success: true,
    status: 'healthy',
    message: 'POST method also supported',
    timestamp: new Date().toISOString()
  });
}
