# Scout Solana Backend

This is the Solana backend implementation of Scout, a location-based prediction market platform.

## Overview

The Solana program implements the core functionality of Scout:
- **Poll Creation**: Create predictions with location data (latitude/longitude)
- **Voting**: Stake SOL tokens on YES or NO outcomes
- **Poll Finalization**: Mark polls as complete and determine winners
- **Reward Distribution**: Distribute rewards proportionally to winners

## Program Structure

The program is built using the Anchor framework and consists of:

- **Poll Account**: Stores poll data including title, options, location, stakes, and finalization status
- **Vote Account**: Tracks individual votes with voter, poll reference, option, and stake amount
- **PollStore Account**: Maintains poll count per creator

## Key Instructions

1. `create_poll`: Create a new poll with title, options, and location data
2. `vote_on_poll`: Vote on a poll by staking SOL tokens
3. `finalize_poll_and_distribute`: Finalize a poll and mark the winning option
4. `distribute_reward`: Distribute rewards to individual winners

## Events

The program emits events for:
- Poll creation
- Vote casting
- Poll finalization
- Reward distribution

## Error Codes

- `InvalidOption`: Option must be 1 or 2
- `PollExpired`: Poll has passed its expiry time
- `InsufficientStake`: Stake amount must be greater than 0
- `AlreadyVoted`: User has already voted on this poll
- `NotPollCreator`: Only the poll creator can finalize
- `PollAlreadyFinalized`: Poll has already been finalized
- `PollNotFinalized`: Poll must be finalized before distributing rewards

