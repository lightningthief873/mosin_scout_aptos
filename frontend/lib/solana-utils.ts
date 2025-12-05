import { PublicKey } from '@solana/web3.js';
import { BN } from '@coral-xyz/anchor';
import { getProgramId } from './anchor';

/**
 * Convert latitude to u64 format for Solana
 * Latitude range: -90 to 90
 * Formula: (latitude + 90) * 1000000
 */
export function latitudeToU64(latitude: number): BN {
  return new BN(Math.floor((latitude + 90) * 1000000));
}

/**
 * Convert longitude to u64 format for Solana
 * Longitude range: -180 to 180
 * Formula: (longitude + 180) * 1000000
 */
export function longitudeToU64(longitude: number): BN {
  return new BN(Math.floor((longitude + 180) * 1000000));
}

/**
 * Convert u64 latitude back to decimal
 */
export function u64ToLatitude(latU64: number): number {
  return latU64 / 1000000 - 90;
}

/**
 * Convert u64 longitude back to decimal
 */
export function u64ToLongitude(lonU64: number): number {
  return lonU64 / 1000000 - 180;
}

/**
 * Convert SOL to lamports (1 SOL = 1,000,000,000 lamports)
 */
export function solToLamports(sol: number): BN {
  return new BN(Math.floor(sol * 1_000_000_000));
}

/**
 * Convert lamports to SOL
 */
export function lamportsToSol(lamports: number): number {
  return lamports / 1_000_000_000;
}

/**
 * Find Program Derived Address (PDA) for a poll
 */
export function getPollPda(creator: PublicKey, pollIndex: number): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('poll'),
      creator.toBuffer(),
      Buffer.from(pollIndex.toString()),
    ],
    getProgramId()
  );
}

/**
 * Find PDA for poll store
 */
export function getPollStorePda(creator: PublicKey): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [Buffer.from('poll_store'), creator.toBuffer()],
    getProgramId()
  );
}

/**
 * Find PDA for a vote
 */
export function getVotePda(
  voter: PublicKey,
  pollCreator: PublicKey,
  pollIndex: number
): [PublicKey, number] {
  return PublicKey.findProgramAddressSync(
    [
      Buffer.from('vote'),
      voter.toBuffer(),
      pollCreator.toBuffer(),
      Buffer.from(pollIndex.toString()),
    ],
    getProgramId()
  );
}

