# Scout 🎯

**Bet on Moments, Not on News**

Scout is a location-based permissionless prediction market platform built on Solana blockchain. Create predictions about real-world events, let people bet with SOL tokens, and earn rewards when your predictions gain traction.

## 🌟 What is Scout?

Scout transforms your real-world observations into valuable predictions. Unlike traditional prediction markets focused on news and global events, Scout lets you create predictions about everyday moments happening around you:

- "Will the hackathon start on time?"
- "Will my friend get a Hinge match today?"
- "Will someone fall asleep during the demo?"

## 🔓 Permissionless

Scout is truly permissionless - anyone can create predictions, place bets, and earn rewards without gatekeepers or approval processes.

**No Barriers to Entry:**
- **Anyone Can Create**: No verification, no KYC, no approval needed. Just connect your wallet and start creating predictions.
- **Anyone Can Participate**: No minimum reputation or platform requirements. All polls are open to everyone.
- **Decentralized by Design**: All core logic runs on Solana smart contracts. The platform can't censor polls, block users, or prevent payouts.
- **Self-Sovereign**: You control your wallet, your predictions, and your winnings. No centralized authority can freeze your funds.

**How Permissionless Works:**
- Smart contracts handle all voting, staking, and reward distribution automatically
- Poll creators are responsible for finalizing results - no central authority decides outcomes
- The blockchain ensures transparent, immutable records of all predictions and votes
- Anyone can verify the fairness of the reward calculations on-chain

This permissionless architecture means Scout operates as a true peer-to-peer prediction market, powered by code, not gatekeepers.

## 🎮 How It Works

### 1. **Ask a Fun Question**
Think of something people argue about in real life. Type it out, choose YES or NO, and set an expiry time.

### 2. **People Place Their Bets**
Your friends (and randoms) pick a side and stake SOL tokens. It can be small bets — even just a few cents.

### 3. **The Pool Grows**
Every bet adds to the prize pool. We take a small 5% fee:
- Most goes to you (the poll creator)
- The rest helps run the platform

### 4. **Time's Up — What Happened?**
When time runs out, the poll creator finalizes the result. The winning side splits the prize money proportionally.

### 5. **You Get Paid for Hosting**
The more people bet on your question, the more you earn as the host.

## 🏗️ Technical Architecture

### Tech Stack

**Frontend:**
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Solana Wallet Adapter
- Anchor TypeScript Client

**Backend:**
- Next.js API Routes
- Solana Program (Anchor framework)
- MongoDB (for cache orchestration)

### Smart Contracts

The core logic is implemented in Solana programs using Anchor framework located in `/backend/programs/scout/src/lib.rs`:

**Key Features:**
- Poll creation with location data (latitude/longitude)
- Voting with SOL token staking
- Automatic reward distribution using proportional calculation
- Poll finalization by creator

**Reward Formula:**
```
reward = (winner_stake × total_pool) / total_winning_stake
```

This ensures winners always profit since `total_pool > total_winning_stake`.

## 📦 Project Structure

```
scout-aptos/
├── backend/                  # Solana program (Anchor)
│   ├── programs/
│   │   └── scout/
│   │       └── src/
│   │           └── lib.rs   # Main program
│   ├── Anchor.toml          # Anchor config
│   └── Cargo.toml           # Rust workspace config
│
└── frontend/               # Next.js frontend application
    ├── app/                # Next.js 14 app directory
    │   ├── api/           # API routes
    │   ├── polls/         # Polls page
    │   ├── portfolio/     # User portfolio
    │   └── how-it-works/  # How it works page
    ├── components/         # React components
    ├── lib/               # Utilities (MongoDB, etc.)
    └── public/            # Static assets
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Rust (latest stable version)
- Solana CLI (v1.18.0 or later)
- Anchor CLI (v0.30.0 or later)
- MongoDB instance
- Solana Wallet (Phantom, Solflare, etc.)

### Installing Prerequisites

#### 1. Install Rust

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
source $HOME/.cargo/env
```

#### 2. Install Solana CLI

**On macOS and Linux:**
```bash
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
```

**On Windows:**
```powershell
cmd /c "curl https://release.solana.com/stable/solana-install-init-x86_64-pc-windows-msvc.exe --output C:\solana-installer.exe && C:\solana-installer.exe"
```

Add Solana to your PATH:
```bash
export PATH="$HOME/.local/share/solana/install/active_release/bin:$PATH"
```

#### 3. Install Anchor CLI

```bash
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

Verify installation:
```bash
anchor --version
solana --version
```

#### 4. Install Node.js Dependencies

```bash
cd frontend
bun install
# or
npm install
```

### Solana Program Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Build the program:
```bash
anchor build
```

3. Generate the program ID:
```bash
solana address -k target/deploy/scout-keypair.json
```

4. Update the program ID in `lib.rs`:
   - Replace `declare_id!("Scout11111111111111111111111111111111111111");` with your generated program ID
   - Update `Anchor.toml` with your program ID

5. Deploy to Solana devnet:
```bash
# Set to devnet
solana config set --url devnet

# Airdrop SOL for deployment (if needed)
solana airdrop 2

# Deploy the program
anchor deploy
```

6. Note your program ID for frontend configuration.

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies (if not already done):
```bash
bun install
# or
npm install
```

3. Create a `.env.local` file:
```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Solana Program ID
NEXT_PUBLIC_PROGRAM_ID=your_program_id

# Solana Network (devnet, testnet, or mainnet-beta)
NEXT_PUBLIC_SOLANA_NETWORK=devnet

# Faucet (optional)
FAUCET_PRIVATE_KEY=your_private_key_for_faucet
```

4. Run the development server:
```bash
bun dev
# or
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 Key Features

### For Poll Creators
- **Create Predictions**: Set up polls about real-world events with custom expiry times
- **Earn Fees**: Receive a portion of the total pool as the host
- **Finalize Results**: Determine the winning outcome when time expires
- **Track Performance**: View all your created polls and their stats in your portfolio

### For Participants
- **Stake on Predictions**: Bet SOL tokens on YES or NO outcomes
- **Proportional Rewards**: Winners split the entire pool based on their stake contribution
- **Portfolio Tracking**: See all your active and completed bets
- **Win/Loss Stats**: Track your profit/loss across all predictions

### Platform Features
- **Location-Based**: Polls include latitude/longitude data
- **Real-time Updates**: Live poll count on homepage
- **Wallet Integration**: Seamless Solana wallet connectivity
- **Username System**: Create a unique username for your profile
- **Faucet**: Get test SOL tokens for development

## 🛠️ Solana SDK Integration

### Installing Solana Dependencies

```bash
bun add @solana/web3.js @solana/wallet-adapter-base @solana/wallet-adapter-react @solana/wallet-adapter-react-ui @solana/wallet-adapter-wallets @coral-xyz/anchor
```

### Key SDK Usage

**1. Wallet Connection:**
```typescript
import { useWallet } from '@solana/wallet-adapter-react';

const { connect, publicKey, connected } = useWallet();
```

**2. Reading Blockchain Data:**
```typescript
import { Connection, PublicKey } from '@solana/web3.js';
import { Program, AnchorProvider } from '@coral-xyz/anchor';
import { Scout } from './idl/scout';

const connection = new Connection('https://api.devnet.solana.com');
const provider = new AnchorProvider(connection, wallet, {});
const program = new Program(idl, programId, provider);

// Fetch poll account
const [pollPda] = PublicKey.findProgramAddressSync(
  [
    Buffer.from('poll'),
    creatorPublicKey.toBuffer(),
    Buffer.from(pollIndex.toString()),
  ],
  program.programId
);

const poll = await program.account.poll.fetch(pollPda);
```

**3. Submitting Transactions:**
```typescript
// Create poll
const tx = await program.methods
  .createPoll(
    title,
    option1,
    option2,
    new anchor.BN(latitude),
    new anchor.BN(longitude),
    new anchor.BN(pollTime),
    new anchor.BN(expiryTime)
  )
  .accounts({
    creator: wallet.publicKey,
    poll: pollPda,
    pollStore: pollStorePda,
    systemProgram: SystemProgram.programId,
  })
  .rpc();

// Vote on poll
const voteTx = await program.methods
  .voteOnPoll(
    pollCreator,
    new anchor.BN(pollIndex),
    option,
    new anchor.BN(stakeAmount)
  )
  .accounts({
    voter: wallet.publicKey,
    poll: pollPda,
    pollCreatorAccount: pollCreatorPublicKey,
    vote: votePda,
    systemProgram: SystemProgram.programId,
  })
  .rpc();
```

**4. SOL Transfers:**
```typescript
import { SystemProgram, Transaction } from '@solana/web3.js';

const transaction = new Transaction().add(
  SystemProgram.transfer({
    fromPubkey: senderPublicKey,
    toPubkey: recipientPublicKey,
    lamports: amount, // Amount in lamports (1 SOL = 1,000,000,000 lamports)
  })
);

const signature = await sendTransaction(transaction, connection);
await connection.confirmTransaction(signature);
```

## 📊 Database Schema

### MongoDB Collections

**polls:**
```typescript
{
  creator: string,           // Wallet address (base58)
  index: number,             // Sequential index per creator
  title: string,
  option1: string,
  option2: string,
  latitude: number,
  longitude: number,
  pollTime: number,          // Unix timestamp
  expiryTime: number,        // Unix timestamp
  is_finalized: boolean,
  transactionHash: string    // Solana transaction signature
}
```

**votes:**
```typescript
{
  voter: string,             // Wallet address (base58)
  pollCreator: string,       // Poll creator address
  pollIndex: number,         // Poll index
  option: number,            // 1 or 2
  stakeAmount: number,       // In lamports
  votedAt: Date,
  transactionHash: string    // Solana transaction signature
}
```

**users:**
```typescript
{
  walletAddress: string,     // Solana wallet address (base58)
  username: string,
  createdAt: Date
}
```

## 🔐 Security Considerations

- All sensitive operations are validated on-chain
- MongoDB is only used for caching and quick lookups
- Vote validation happens through smart contract checks
- Private keys are never exposed to the frontend
- Rate limiting on faucet to prevent abuse
- Program uses PDA (Program Derived Addresses) for secure account management

## 🎨 Design Philosophy

Scout follows a minimal, clean design:
- Black background with green/emerald accents
- Floating background orbs for depth
- Smooth animations and transitions
- Mobile-first responsive design
- Consistent typography with Space Grotesk font

## 📝 API Routes

### Polls
- `POST /api/polls/save` - Save new poll to database
- `POST /api/polls/all` - Get all polls with vote counts
- `GET /api/polls/count` - Get count of live polls

### Votes
- `POST /api/votes/save` - Save vote to database
- `POST /api/votes/check` - Check if user already voted

### User
- `POST /api/user/create` - Create new user
- `POST /api/user/check` - Check if user exists

### Portfolio
- `POST /api/portfolio` - Get user's portfolio data

### Faucet
- `POST /api/faucet` - Request test SOL tokens

## 🧪 Testing

### Test the Solana Program

```bash
cd backend
anchor test
```

### Run Local Validator

```bash
# Start local validator
solana-test-validator

# In another terminal, deploy to localnet
anchor deploy
```

## 🔗 Useful Commands

```bash
# Build the program
anchor build

# Deploy to devnet
anchor deploy --provider.cluster devnet

# Generate TypeScript types
anchor build && anchor idl parse -f programs/scout/src/lib.rs -o target/idl/scout.json

# Check program account
solana account <PROGRAM_ID>

# View program logs
solana logs
```

## 🔗 Links

- [Solana Documentation](https://docs.solana.com/)
- [Anchor Framework](https://www.anchor-lang.com/)
- [Solana Web3.js](https://solana-labs.github.io/solana-web3.js/)
- [Solana Cookbook](https://solanacookbook.com/)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the MIT License.

## 👥 Team

- Soham Ghugare (The caffeine addicted techie)
- Mosin Shaikh (High on sleep lol)

Built with ❤️ for the Solana ecosystem.

---

**Scout** - Transform your real-world presence into valuable predictions. Scout the ground truth.

