import { NextRequest, NextResponse } from 'next/server';

// Note: This route is no longer needed as poll creation happens directly from the frontend
// using the Anchor client. Transactions are signed and submitted client-side.
// This route is kept for backwards compatibility but can be removed.

export async function POST(request: NextRequest) {
  return NextResponse.json(
    { 
      error: 'This endpoint is deprecated. Poll creation now happens directly from the frontend.',
      message: 'Please use the Solana wallet adapter to create polls directly.'
    },
    { status: 410 } // 410 Gone
  );
}
