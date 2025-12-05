import { NextRequest, NextResponse } from 'next/server';
import { Connection, Keypair, PublicKey, SystemProgram, Transaction, LAMPORTS_PER_SOL, sendAndConfirmTransaction } from '@solana/web3.js';
import bs58 from 'bs58';

// Rate limiting: track requests per address
const requestTimestamps = new Map<string, number>();
const RATE_LIMIT_WINDOW = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
const FAUCET_AMOUNT = 0.5 * LAMPORTS_PER_SOL; // 0.5 SOL in lamports

export async function POST(request: NextRequest) {
  try {
    const { recipientAddress } = await request.json();

    if (!recipientAddress) {
      return NextResponse.json(
        { error: 'Recipient address is required' },
        { status: 400 }
      );
    }

    // Rate limiting check
    const now = Date.now();
    const lastRequest = requestTimestamps.get(recipientAddress);

    if (lastRequest && (now - lastRequest) < RATE_LIMIT_WINDOW) {
      const timeRemaining = RATE_LIMIT_WINDOW - (now - lastRequest);
      const hoursRemaining = Math.ceil(timeRemaining / (60 * 60 * 1000));

      return NextResponse.json(
        {
          error: `Rate limit exceeded. Please try again in ${hoursRemaining} hours.`,
          canRequestAgainAt: new Date(lastRequest + RATE_LIMIT_WINDOW).toISOString()
        },
        { status: 429 }
      );
    }

    // Get faucet account private key from environment
    const privateKeyBase58 = process.env.FAUCET_PRIVATE_KEY;

    if (!privateKeyBase58) {
      console.error('FAUCET_PRIVATE_KEY not configured');
      return NextResponse.json(
        { error: 'Faucet not configured' },
        { status: 500 }
      );
    }

    // Initialize Solana connection
    const network = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
    const rpcUrl = network === 'devnet'
      ? 'https://api.devnet.solana.com'
      : network === 'mainnet-beta'
      ? 'https://api.mainnet-beta.solana.com'
      : 'http://localhost:8899';
    
    const connection = new Connection(rpcUrl, 'confirmed');

    // Create keypair from private key
    let faucetKeypair: Keypair;
    try {
      const privateKeyBytes = bs58.decode(privateKeyBase58);
      faucetKeypair = Keypair.fromSecretKey(privateKeyBytes);
    } catch (error) {
      console.error('Error parsing private key:', error);
      return NextResponse.json(
        { error: 'Invalid faucet private key format' },
        { status: 500 }
      );
    }

    // Check faucet balance
    let balance: number;
    try {
      balance = await connection.getBalance(faucetKeypair.publicKey);
    } catch (error) {
      console.error('Error fetching faucet balance:', error);
      return NextResponse.json(
        {
          error: 'Faucet account not found or not initialized. Please fund the faucet account first.',
          faucetAddress: faucetKeypair.publicKey.toBase58(),
        },
        { status: 500 }
      );
    }

    if (balance < FAUCET_AMOUNT) {
      return NextResponse.json(
        {
          error: `Faucet has insufficient balance. Current: ${(balance / LAMPORTS_PER_SOL).toFixed(4)} SOL, Required: ${(FAUCET_AMOUNT / LAMPORTS_PER_SOL).toFixed(2)} SOL`,
          faucetAddress: faucetKeypair.publicKey.toBase58(),
        },
        { status: 503 }
      );
    }

    // Transfer SOL
    const recipientPubkey = new PublicKey(recipientAddress);
    const transaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey: faucetKeypair.publicKey,
        toPubkey: recipientPubkey,
        lamports: FAUCET_AMOUNT,
      })
    );

    const signature = await sendAndConfirmTransaction(
      connection,
      transaction,
      [faucetKeypair],
      { commitment: 'confirmed' }
    );

    // Update rate limiting timestamp
    requestTimestamps.set(recipientAddress, now);

    const explorerUrl = network === 'devnet'
      ? `https://explorer.solana.com/tx/${signature}?cluster=devnet`
      : network === 'mainnet-beta'
      ? `https://explorer.solana.com/tx/${signature}`
      : `http://localhost:8899/tx/${signature}`;

    return NextResponse.json({
      success: true,
      message: `Successfully sent 0.5 SOL to ${recipientAddress}`,
      transactionHash: signature,
      amount: FAUCET_AMOUNT,
      amountInSOL: (FAUCET_AMOUNT / LAMPORTS_PER_SOL).toFixed(2),
      explorerUrl,
    });
  } catch (error) {
    console.error('Faucet error:', error);
    return NextResponse.json(
      {
        error: 'Failed to process faucet request',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
