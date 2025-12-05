import { NextRequest, NextResponse } from 'next/server';

// Note: This route is deprecated. Poll fetching now happens:
// 1. From MongoDB cache via /api/polls/all (for fast aggregation)
// 2. Directly from Solana blockchain using Anchor client in frontend components
// 
// For Solana, you would fetch polls by:
// - Iterating through all poll PDAs for a creator
// - Or using MongoDB cache (current approach for performance)

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { 
      error: 'This endpoint is deprecated. Use /api/polls/all for cached data or fetch directly from Solana blockchain.',
      message: 'Poll fetching now happens via MongoDB cache or direct Solana queries.'
    },
    { status: 410 } // 410 Gone
  );
}
