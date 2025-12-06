use anchor_lang::prelude::*;

declare_id!("FNNJy6o4S6UJEzEvqrkEK8zEm5n6Fb9Ufp2PcGkq9CMj");

#[program]
pub mod voting_app {
    use super::*;

    pub fn initialize_poll(
        ctx: Context<InitializePoll>,
        poll_id: String,          //poll id ex: dc_vs_marvel
        poll_description: String, // dc vs marvel voting app
    ) -> Result<()> {
        // we need this account/record so we will going setup the initial data
        // msg!("Greetings from: {:?}", ctx.program_id);

        // let poll = &mut ctx.accounts.poll;

        // poll.poll_id = poll_id;
        // poll.poll_description = poll_description;

        // poll.dc_votes = 0;
        // poll.marvel_votes = 0;
        Ok(())
    }

    pub fn vote(ctx: Context<VoterRecord>, poll_id: String, choice: u8) -> Result<()> {
        // get the users pda and store the choice

        msg!("Ready to vote");

        let voter = &mut ctx.accounts.voter;
        let poll = &mut ctx.accounts.poll;

        if choice == 0 {
            poll.dc_votes += 1
        }

        if choice == 1 {
            poll.marvel_votes += 1
        }
        voter.choice = choice;

        msg!("You voted in: {:?}", poll_id);
        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(poll_id: String)]
pub struct VoterRecord<'info> {
    #[account(
        init,
        payer = signer,
        space = 8 + 1,
        seeds = [b"choice", poll_id.as_bytes(), signer.key().as_ref()],
        bump
    )]
    pub voter: Account<'info, Voter>,
    #[account(
        mut,
        seeds = [b"poll", poll_id.as_bytes()],
        bump
    )]
    pub poll: Account<'info, Poll>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct Voter {
    choice: u8,
}

#[derive(Accounts)]
#[instruction(poll_id: String)]
pub struct InitializePoll<'info> {
    #[account(
        init,
        payer = signer,
        space = 8 + (4 + 20) + (4 + 40) + 8 + 8,
        seeds = [b"poll", poll_id.as_bytes()],
        bump
    )]
    pub poll: Account<'info, Poll>,
    #[account(mut)]
    pub signer: Signer<'info>,
    pub system_program: Program<'info, System>,
}

#[account]
pub struct Poll {
    poll_id: String,
    poll_description: String,
    dc_votes: u64,
    marvel_votes: u64,
}
