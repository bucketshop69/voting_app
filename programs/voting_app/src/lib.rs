use anchor_lang::prelude::*;

declare_id!("your_program_id_here");

#[program]
pub mod voting_app {
    use super::*;

    // ============================================
    // INSTRUCTION 1: Initialize Poll
    // ============================================
    //
    // What are we doing here?
    // - Creating a new poll that people can vote on
    // - Setting up the poll with an ID, description, and starting vote counts
    //
    // Think about it: What does a poll need?
    // - A way to identify it (poll_id)
    // - What we're voting on (description)
    // - Counters for each option (dc_votes, marvel_votes)
    //
    pub fn initialize_poll(
        ctx: Context<InitializePoll>,
        poll_id: String,
        description: String,
    ) -> Result<()> {
        // TODO: Get a reference to the poll account
        // Hint: It's in ctx.accounts and we need it mutable (&mut)

        // TODO: Set the poll_id
        // Hint: poll.poll_id = ???

        // TODO: Set the description

        // TODO: Initialize dc_votes to 0

        // TODO: Initialize marvel_votes to 0

        // TODO: Log something so we know it worked (optional but helpful)
        // Hint: msg!("Poll created: {}", poll_id);

        Ok(())
    }

    // ============================================
    // INSTRUCTION 2: Vote
    // ============================================
    //
    // This is where the magic happens!
    //
    // But wait... how do we stop someone from voting twice?
    // That's where the voter PDA comes in. If they've already voted,
    // they'll already have a voter account, and Anchor will throw an error
    // when we try to create another one.
    //
    // Parameters:
    // - vote_choice: String ("dc" or "marvel")
    //
    pub fn vote(ctx: Context<Vote>, vote_choice: String) -> Result<()> {
        // TODO: Get mutable reference to the poll account

        // TODO: Get mutable reference to the voter account

        // TODO: Check what they voted for and increment the right counter
        // Hint: Use an if/else or match statement
        // if vote_choice == "dc" { ... } else if vote_choice == "marvel" { ... }

        // TODO: Record their choice in the voter account
        // Why? So we can show them what they voted for later

        // TODO: Set has_voted to true
        // Wait... do we even need this? Think about it...
        // The voter account EXISTING means they voted.
        // But storing it explicitly doesn't hurt.

        // TODO: Log the vote
        // msg!("Vote recorded: {} for {}", ctx.accounts.voter.key(), vote_choice);

        Ok(())
    }
}

// ============================================
// ACCOUNT STRUCTURES
// ============================================
//
// These define WHAT data we're storing on-chain
// Think of these as your database tables
//

// TODO: Define the Poll account
//
// What fields does a poll need?
// - poll_id: String (to identify the poll)
// - description: String (what are we voting on?)
// - dc_votes: u64 (counter for DC votes)
// - marvel_votes: u64 (counter for Marvel votes)
//
// Don't forget the #[account] attribute!
//
#[account]
pub struct Poll {
    // TODO: Add your fields here
}

// TODO: Define the Voter account (this is our double-vote prevention!)
//
// What do we need to track?
// - has_voted: bool (did they vote?)
// - vote_choice: String (what did they vote for?)
//
// Here's the clever part: This account's ADDRESS is derived from
// the poll + the voter's wallet. So each wallet can only have ONE
// voter account per poll. If they try to vote again, Anchor says
// "nope, that account already exists!"
//
#[account]
pub struct Voter {
    // TODO: Add your fields here
}

// ============================================
// CONTEXT STRUCTURES
// ============================================
//
// These define WHICH accounts each instruction needs access to
// Think of these as "what do I need to do this operation?"
//

// TODO: Define the InitializePoll context
//
// What accounts do we need to create a poll?
// - poll: The poll account we're creating (init)
// - user: The person creating the poll (and paying for it)
// - system_program: Needed whenever we create accounts
//
// For the poll account, we need to specify:
// - init (we're creating it)
// - payer (who pays for the rent)
// - space (how much space to allocate)
// - seeds (for the PDA - so we can find it later)
//
#[derive(Accounts)]
#[instruction(poll_id: String)]
pub struct InitializePoll<'info> {
    // TODO: Add the poll account
    // Hint: #[account(init, payer = ???, space = ???, seeds = [???], bump)]

    // TODO: Add the user account (signer + mutable because they're paying)
    // Hint: #[account(mut)]

    // TODO: Add the system_program
    // Hint: This one is easy - pub system_program: Program<'info, System>
}

// TODO: Define the Vote context
//
// What accounts do we need to cast a vote?
// - poll: The poll we're voting on (mutable - we're updating vote counts)
// - voter: The voter record (init - we're creating it as proof they voted)
// - user: The person voting (signer)
// - system_program: Needed to create the voter account
//
// The voter account is the tricky part:
// - Seeds should include BOTH the poll AND the user's public key
// - This way, each user gets a unique voter account per poll
//
#[derive(Accounts)]
#[instruction(vote_choice: String)]
pub struct Vote<'info> {
    // TODO: Add the poll account (mutable, with seeds to find it)
    // Hint: #[account(mut, seeds = [???], bump)]

    // TODO: Add the voter account (init, with seeds including poll AND user)
    // This is the magic! Seeds: [b"voter", poll.key(), user.key()]
    // Hint: #[account(init, payer = ???, space = ???, seeds = [???], bump)]

    // TODO: Add the user account

    // TODO: Add system_program
}

// ============================================
// HELPER: Calculate space for accounts
// ============================================
//
// Solana needs to know how much space to allocate for each account
//
// Formula for strings: 4 + max_length (4 bytes for length prefix)
// Formula for structs: 8 + sum of all fields (8 bytes for discriminator)
//
// Example:
// - u64 = 8 bytes
// - bool = 1 byte
// - String (max 32 chars) = 4 + 32 = 36 bytes
//
// Poll space: 8 (discriminator) + 36 (poll_id) + 200 (description) + 8 (dc_votes) + 8 (marvel_votes)
// Voter space: 8 (discriminator) + 1 (has_voted) + 36 (vote_choice)
//
// You'll use these in your #[account(init, space = ???)] attributes
