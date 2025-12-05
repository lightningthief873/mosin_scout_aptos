import { Program, AnchorProvider, Idl } from '@coral-xyz/anchor';
import { Connection, PublicKey, Commitment } from '@solana/web3.js';
import { useWallet } from '@solana/wallet-adapter-react';
import { useMemo } from 'react';

// This will be generated from the Anchor IDL after building the program
// For now, we'll define a basic structure
export interface ScoutIdl extends Idl {
  address: string;
  metadata: {
    name: string;
    version: string;
    spec: string;
  };
  instructions: Array<{
    name: string;
    accounts: Array<any>;
    args: Array<any>;
  }>;
  accounts: Array<{
    name: string;
    type: any;
  }>;
  events: Array<{
    name: string;
    fields: Array<any>;
  }>;
  errors: Array<{
    code: number;
    name: string;
    msg: string;
  }>;
}

// Placeholder IDL - this should be generated from the Anchor program
// Run: anchor build && anchor idl parse -f ../backend/programs/scout/src/lib.rs -o target/idl/scout.json
// Then import it here
export const SCOUT_IDL: ScoutIdl = {
  version: '0.1.0',
  name: 'scout',
  instructions: [
    {
      name: 'createPoll',
      accounts: [
        { name: 'creator', isMut: true, isSigner: true },
        { name: 'poll', isMut: true, isSigner: false },
        { name: 'pollStore', isMut: true, isSigner: false },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [
        { name: 'title', type: 'string' },
        { name: 'option1', type: 'string' },
        { name: 'option2', type: 'string' },
        { name: 'latitude', type: 'u64' },
        { name: 'longitude', type: 'u64' },
        { name: 'pollTime', type: 'i64' },
        { name: 'expiryTime', type: 'i64' },
      ],
    },
    {
      name: 'voteOnPoll',
      accounts: [
        { name: 'voter', isMut: true, isSigner: true },
        { name: 'poll', isMut: true, isSigner: false },
        { name: 'pollCreatorAccount', isMut: true, isSigner: false },
        { name: 'vote', isMut: true, isSigner: false },
        { name: 'systemProgram', isMut: false, isSigner: false },
      ],
      args: [
        { name: 'pollCreator', type: 'publicKey' },
        { name: 'pollIndex', type: 'u64' },
        { name: 'option', type: 'u8' },
        { name: 'stakeAmount', type: 'u64' },
      ],
    },
    {
      name: 'finalizePollAndDistribute',
      accounts: [
        { name: 'host', isMut: true, isSigner: true },
        { name: 'poll', isMut: true, isSigner: false },
      ],
      args: [
        { name: 'pollIndex', type: 'u64' },
        { name: 'winningOption', type: 'u8' },
      ],
    },
    {
      name: 'distributeReward',
      accounts: [
        { name: 'host', isMut: true, isSigner: true },
        { name: 'poll', isMut: false, isSigner: false },
        { name: 'winner', isMut: true, isSigner: false },
      ],
      args: [
        { name: 'pollIndex', type: 'u64' },
        { name: 'winner', type: 'publicKey' },
        { name: 'rewardAmount', type: 'u64' },
      ],
    },
  ],
  accounts: [
    {
      name: 'Poll',
      type: {
        kind: 'struct',
        fields: [
          { name: 'creator', type: 'publicKey' },
          { name: 'title', type: 'string' },
          { name: 'option1', type: 'string' },
          { name: 'option2', type: 'string' },
          { name: 'latitude', type: 'u64' },
          { name: 'longitude', type: 'u64' },
          { name: 'pollTime', type: 'i64' },
          { name: 'expiryTime', type: 'i64' },
          { name: 'totalOption1Stake', type: 'u64' },
          { name: 'totalOption2Stake', type: 'u64' },
          { name: 'isFinalized', type: 'bool' },
          { name: 'winningOption', type: 'u8' },
          { name: 'index', type: 'u64' },
          { name: 'bump', type: 'u8' },
        ],
      },
    },
    {
      name: 'Vote',
      type: {
        kind: 'struct',
        fields: [
          { name: 'voter', type: 'publicKey' },
          { name: 'pollCreator', type: 'publicKey' },
          { name: 'pollIndex', type: 'u64' },
          { name: 'optionVoted', type: 'u8' },
          { name: 'stakeAmount', type: 'u64' },
          { name: 'voteTime', type: 'i64' },
          { name: 'bump', type: 'u8' },
        ],
      },
    },
    {
      name: 'PollStore',
      type: {
        kind: 'struct',
        fields: [{ name: 'pollCount', type: 'u64' }],
      },
    },
  ],
  events: [
    {
      name: 'PollCreated',
      fields: [
        { name: 'creator', type: 'publicKey', index: false },
        { name: 'title', type: 'string', index: false },
        { name: 'pollTime', type: 'i64', index: false },
        { name: 'expiryTime', type: 'i64', index: false },
      ],
    },
    {
      name: 'VoteCast',
      fields: [
        { name: 'voter', type: 'publicKey', index: false },
        { name: 'pollCreator', type: 'publicKey', index: false },
        { name: 'pollIndex', type: 'u64', index: false },
        { name: 'optionVoted', type: 'u8', index: false },
        { name: 'stakeAmount', type: 'u64', index: false },
        { name: 'voteTime', type: 'i64', index: false },
      ],
    },
    {
      name: 'PollFinalized',
      fields: [
        { name: 'pollCreator', type: 'publicKey', index: false },
        { name: 'pollIndex', type: 'u64', index: false },
        { name: 'winningOption', type: 'u8', index: false },
        { name: 'totalPool', type: 'u64', index: false },
        { name: 'winnersCount', type: 'u64', index: false },
      ],
    },
    {
      name: 'RewardDistributed',
      fields: [
        { name: 'pollCreator', type: 'publicKey', index: false },
        { name: 'pollIndex', type: 'u64', index: false },
        { name: 'winner', type: 'publicKey', index: false },
        { name: 'rewardAmount', type: 'u64', index: false },
      ],
    },
  ],
  errors: [
    { code: 6000, name: 'InvalidOption', msg: 'Invalid option. Must be 1 or 2' },
    { code: 6001, name: 'PollExpired', msg: 'Poll has expired' },
    { code: 6002, name: 'InsufficientStake', msg: 'Insufficient stake amount' },
    { code: 6003, name: 'AlreadyVoted', msg: 'User has already voted on this poll' },
    { code: 6004, name: 'NotPollCreator', msg: 'Not the poll creator' },
    { code: 6005, name: 'PollAlreadyFinalized', msg: 'Poll is already finalized' },
    { code: 6006, name: 'PollNotFinalized', msg: 'Poll is not finalized' },
  ],
  address: process.env.NEXT_PUBLIC_PROGRAM_ID || 'Scout11111111111111111111111111111111111111',
  metadata: {
    name: 'scout',
    version: '0.1.0',
    spec: '0.1.0',
  },
};

export function getProgramId(): PublicKey {
  const programId = process.env.NEXT_PUBLIC_PROGRAM_ID;
  if (!programId) {
    throw new Error('NEXT_PUBLIC_PROGRAM_ID is not set');
  }
  return new PublicKey(programId);
}

export function getConnection(): Connection {
  const network = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
  const rpcUrl =
    network === 'devnet'
      ? 'https://api.devnet.solana.com'
      : network === 'mainnet-beta'
      ? 'https://api.mainnet-beta.solana.com'
      : 'http://localhost:8899';
  return new Connection(rpcUrl, 'confirmed');
}

export function useProgram() {
  const { publicKey, signTransaction, signAllTransactions } = useWallet();
  const connection = useMemo(() => getConnection(), []);

  const provider = useMemo(() => {
    if (!publicKey || !signTransaction) return null;

    const wallet = {
      publicKey,
      signTransaction,
      signAllTransactions,
    };

    return new AnchorProvider(connection, wallet as any, {
      commitment: 'confirmed',
    });
  }, [publicKey, signTransaction, signAllTransactions, connection]);

  const program = useMemo(() => {
    if (!provider) return null;
    return new Program(SCOUT_IDL as any, getProgramId(), provider);
  }, [provider]);

  return { program, provider, connection };
}

