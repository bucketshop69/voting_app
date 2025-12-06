import * as anchor from "@coral-xyz/anchor";
import { Program } from "@coral-xyz/anchor";
import { VotingApp } from "../target/types/voting_app";

describe("voting_app", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());
  const pollId = "dc_vs_marvel";

  const program = anchor.workspace.votingApp as Program<VotingApp>;

  it("Is initialized!", async () => {


    const tx = await program.methods.initializePoll().rpc();
    console.log("Your transaction signature", tx);
  });
});
