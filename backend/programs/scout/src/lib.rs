use anchor_lang::prelude::*;

declare_id!("Scout11111111111111111111111111111111111111");

#[program]
pub mod scout {
    use super::*;

    /// Create a new poll
    pub fn create_poll(
        ctx: Context<CreatePoll>,
        title: String,
        option1: String,
        option2: String,
        latitude: u64,
        longitude: u64,
        poll_time: i64,
        expiry_time: i64,
    ) -> Result<()> {
        let poll = &mut ctx.accounts.poll;
        let clock = Clock::get()?;

        poll.creator = ctx.accounts.creator.key();
        poll.title = title;
        poll.option1 = option1;
        poll.option2 = option2;
        poll.latitude = latitude;
        poll.longitude = longitude;
        poll.poll_time = poll_time;
        poll.expiry_time = expiry_time;
        poll.total_option1_stake = 0;
        poll.total_option2_stake = 0;
        poll.is_finalized = false;
        poll.winning_option = 0;
        poll.index = ctx.accounts.poll_store.poll_count;
        poll.bump = ctx.bumps.poll;

        // Increment poll count
        ctx.accounts.poll_store.poll_count += 1;

        emit!(PollCreated {
            creator: poll.creator,
            title: poll.title.clone(),
            poll_time: poll.poll_time,
            expiry_time: poll.expiry_time,
        });

        Ok(())
    }

    /// Vote on a poll by staking SOL
    pub fn vote_on_poll(
        ctx: Context<VoteOnPoll>,
        poll_creator: Pubkey,
        poll_index: u64,
        option: u8,
        stake_amount: u64,
    ) -> Result<()> {
        require!(option == 1 || option == 2, ScoutError::InvalidOption);
        require!(stake_amount > 0, ScoutError::InsufficientStake);

        let poll = &mut ctx.accounts.poll;
        let clock = Clock::get()?;
        let current_time = clock.unix_timestamp;

        // Check if poll is expired
        require!(
            current_time < poll.expiry_time,
            ScoutError::PollExpired
        );

        // Check if user already voted (check if vote account exists)
        // In production, you'd check a vote store or use a different pattern
        // For now, we'll allow the vote account to be created

        let vote = &mut ctx.accounts.vote;
        vote.voter = ctx.accounts.voter.key();
        vote.poll_creator = poll_creator;
        vote.poll_index = poll_index;
        vote.option_voted = option;
        vote.stake_amount = stake_amount;
        vote.vote_time = current_time;
        vote.bump = ctx.bumps.vote;

        // Transfer SOL from voter to poll creator (as escrow)
        **ctx.accounts.voter.to_account_info().try_borrow_mut_lamports()? -= stake_amount;
        **ctx.accounts.poll_creator_account.to_account_info().try_borrow_mut_lamports()? += stake_amount;

        // Update poll stake totals
        if option == 1 {
            poll.total_option1_stake += stake_amount;
        } else {
            poll.total_option2_stake += stake_amount;
        }

        emit!(VoteCast {
            voter: vote.voter,
            poll_creator,
            poll_index,
            option_voted: option,
            stake_amount,
            vote_time: current_time,
        });

        Ok(())
    }

    /// Finalize poll and distribute rewards proportionally
    pub fn finalize_poll_and_distribute(
        ctx: Context<FinalizePoll>,
        poll_index: u64,
        winning_option: u8,
    ) -> Result<()> {
        require!(
            winning_option == 1 || winning_option == 2,
            ScoutError::InvalidOption
        );

        let poll = &mut ctx.accounts.poll;
        let clock = Clock::get()?;

        // Verify host is the creator
        require!(
            poll.creator == ctx.accounts.host.key(),
            ScoutError::NotPollCreator
        );

        // Check poll is not already finalized
        require!(!poll.is_finalized, ScoutError::PollAlreadyFinalized);

        // Mark poll as finalized
        poll.is_finalized = true;
        poll.winning_option = winning_option;

        let total_pool = poll.total_option1_stake + poll.total_option2_stake;
        let total_winning_stake = if winning_option == 1 {
            poll.total_option1_stake
        } else {
            poll.total_option2_stake
        };

        // Get all votes for this poll
        let votes = &ctx.accounts.vote_store;
        let mut winners_count = 0u64;

        // Note: In a real implementation, you'd need to iterate through all votes
        // This is a simplified version. For production, you'd use PDAs to store votes
        // and iterate through them to distribute rewards.

        // For now, we emit the event. The actual distribution would happen
        // by iterating through vote accounts or using a different pattern
        emit!(PollFinalized {
            poll_creator: poll.creator,
            poll_index,
            winning_option,
            total_pool,
            winners_count,
        });

        Ok(())
    }

    /// Distribute reward to a specific winner
    pub fn distribute_reward(
        ctx: Context<DistributeReward>,
        poll_index: u64,
        winner: Pubkey,
        reward_amount: u64,
    ) -> Result<()> {
        let poll = &ctx.accounts.poll;

        require!(poll.is_finalized, ScoutError::PollNotFinalized);
        require!(
            poll.creator == ctx.accounts.host.key(),
            ScoutError::NotPollCreator
        );

        // Transfer reward from poll creator to winner
        **ctx.accounts.host.to_account_info().try_borrow_mut_lamports()? -= reward_amount;
        **ctx.accounts.winner.to_account_info().try_borrow_mut_lamports()? += reward_amount;

        emit!(RewardDistributed {
            poll_creator: poll.creator,
            poll_index,
            winner,
            reward_amount,
        });

        Ok(())
    }
}

#[derive(Accounts)]
pub struct CreatePoll<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,

    #[account(
        init,
        payer = creator,
        space = 8 + Poll::LEN,
        seeds = [
            b"poll",
            creator.key().as_ref(),
            &poll_store.poll_count.to_le_bytes()
        ],
        bump
    )]
    pub poll: Account<'info, Poll>,

    #[account(
        init_if_needed,
        payer = creator,
        space = 8 + PollStore::LEN,
        seeds = [b"poll_store", creator.key().as_ref()],
        bump
    )]
    pub poll_store: Account<'info, PollStore>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(poll_creator: Pubkey, poll_index: u64)]
pub struct VoteOnPoll<'info> {
    #[account(mut)]
    pub voter: Signer<'info>,

    #[account(
        mut,
        seeds = [
            b"poll",
            poll_creator.as_ref(),
            &poll_index.to_le_bytes()
        ],
        bump = poll.bump
    )]
    pub poll: Account<'info, Poll>,

    /// CHECK: Poll creator's account to receive escrow
    #[account(mut)]
    pub poll_creator_account: AccountInfo<'info>,

    #[account(
        init,
        payer = voter,
        space = 8 + Vote::LEN,
        seeds = [
            b"vote",
            voter.key().as_ref(),
            poll_creator.as_ref(),
            &poll_index.to_le_bytes()
        ],
        bump
    )]
    pub vote: Account<'info, Vote>,

    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(poll_index: u64)]
pub struct FinalizePoll<'info> {
    #[account(mut)]
    pub host: Signer<'info>,

    #[account(
        mut,
        seeds = [
            b"poll",
            poll.creator.as_ref(),
            &poll_index.to_le_bytes()
        ],
        bump = poll.bump
    )]
    pub poll: Account<'info, Poll>,
}

#[derive(Accounts)]
#[instruction(poll_index: u64)]
pub struct DistributeReward<'info> {
    #[account(mut)]
    pub host: Signer<'info>,

    #[account(
        seeds = [
            b"poll",
            poll.creator.as_ref(),
            &poll_index.to_le_bytes()
        ],
        bump = poll.bump
    )]
    pub poll: Account<'info, Poll>,

    /// CHECK: Winner's account
    #[account(mut)]
    pub winner: AccountInfo<'info>,
}

#[account]
pub struct Poll {
    pub creator: Pubkey,
    pub title: String,
    pub option1: String,
    pub option2: String,
    pub latitude: u64,
    pub longitude: u64,
    pub poll_time: i64,
    pub expiry_time: i64,
    pub total_option1_stake: u64,
    pub total_option2_stake: u64,
    pub is_finalized: bool,
    pub winning_option: u8,
    pub index: u64,
    pub bump: u8,
}

impl Poll {
    pub const LEN: usize = 32 + // creator
        4 + 200 + // title (max 200 chars)
        4 + 100 + // option1 (max 100 chars)
        4 + 100 + // option2 (max 100 chars)
        8 + // latitude
        8 + // longitude
        8 + // poll_time
        8 + // expiry_time
        8 + // total_option1_stake
        8 + // total_option2_stake
        1 + // is_finalized
        1 + // winning_option
        8 + // index
        1; // bump
}

#[account]
pub struct PollStore {
    pub poll_count: u64,
}

impl PollStore {
    pub const LEN: usize = 8; // discriminator + u64
}

#[account]
pub struct Vote {
    pub voter: Pubkey,
    pub poll_creator: Pubkey,
    pub poll_index: u64,
    pub option_voted: u8,
    pub stake_amount: u64,
    pub vote_time: i64,
    pub bump: u8,
}

impl Vote {
    pub const LEN: usize = 32 + // voter
        32 + // poll_creator
        8 + // poll_index
        1 + // option_voted
        8 + // stake_amount
        8 + // vote_time
        1; // bump
}

#[event]
pub struct PollCreated {
    pub creator: Pubkey,
    pub title: String,
    pub poll_time: i64,
    pub expiry_time: i64,
}

#[event]
pub struct VoteCast {
    pub voter: Pubkey,
    pub poll_creator: Pubkey,
    pub poll_index: u64,
    pub option_voted: u8,
    pub stake_amount: u64,
    pub vote_time: i64,
}

#[event]
pub struct PollFinalized {
    pub poll_creator: Pubkey,
    pub poll_index: u64,
    pub winning_option: u8,
    pub total_pool: u64,
    pub winners_count: u64,
}

#[event]
pub struct RewardDistributed {
    pub poll_creator: Pubkey,
    pub poll_index: u64,
    pub winner: Pubkey,
    pub reward_amount: u64,
}

#[error_code]
pub enum ScoutError {
    #[msg("Invalid option. Must be 1 or 2")]
    InvalidOption,
    #[msg("Poll has expired")]
    PollExpired,
    #[msg("Insufficient stake amount")]
    InsufficientStake,
    #[msg("User has already voted on this poll")]
    AlreadyVoted,
    #[msg("Not the poll creator")]
    NotPollCreator,
    #[msg("Poll is already finalized")]
    PollAlreadyFinalized,
    #[msg("Poll is not finalized")]
    PollNotFinalized,
}

