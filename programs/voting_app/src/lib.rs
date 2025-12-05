use anchor_lang::prelude::*;

declare_id!("FNNJy6o4S6UJEzEvqrkEK8zEm5n6Fb9Ufp2PcGkq9CMj");

#[program]
pub mod voting_app {
    use super::*;

    pub fn initialize(ctx: Context<Initialize>) -> Result<()> {
        msg!("Greetings from: {:?}", ctx.program_id);
        Ok(())
    }
}

#[derive(Accounts)]
pub struct Initialize {}
