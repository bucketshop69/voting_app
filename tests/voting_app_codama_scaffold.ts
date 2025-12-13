import { describe, it, before } from "node:test"
import assert from "node:assert"
import {
    airdropFactory,
    createSolanaRpc,
    createSolanaRpcSubscriptions,
    generateKeyPairSigner,
    KeyPairSigner,
    lamports,
    pipe,
    createTransactionMessage,
    setTransactionMessageFeePayer,
    setTransactionMessageLifetimeUsingBlockhash,
    appendTransactionMessageInstructions,
    signTransactionMessageWithSigners,
    sendAndConfirmTransactionFactory,
    getProgramDerivedAddress,
    getUtf8Encoder,
    getBytesEncoder,
} from "@solana/kit"

// ============================================
// IMPORTS FROM CODAMA-GENERATED CLIENT
// ============================================
//
// Codama reads your Anchor IDL and generates a typed client
// This saves us from writing all the boilerplate ourselves!
//
// These imports give us:
// - getInitializePollInstructionAsync: Builds the initialize_poll instruction
// - getVoteInstructionAsync: Builds the vote instruction  
// - fetchPoll: Fetches and deserializes a poll account
// - VOTING_APP_PROGRAM_ADDRESS: Our program's address
//
import { getInitializePollInstructionAsync, getVoteInstructionAsync } from "../clients/js/src/generated/instructions"
import { fetchPoll } from "../clients/js/src/generated/accounts"
import { VOTING_APP_PROGRAM_ADDRESS } from "../clients/js/src/generated/programs"

describe("dc_vs_marvel_voting_app", () => {

    // ============================================
    // SETUP: RPC Connection
    // ============================================
    //
    // We need two connections:
    // - rpc: For sending requests (HTTP)
    // - rpcSubscriptions: For real-time updates like confirmations (WebSocket)
    //
    // We're using localhost because we're running a local validator
    // For devnet, you'd use: "https://api.devnet.solana.com"
    //
    const rpc = createSolanaRpc("http://127.0.0.1:8899");
    const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900/")

    // This will hold our main wallet for creating the poll
    let wallet: KeyPairSigner

    // ============================================
    // SETUP: Helper Factories
    // ============================================
    //
    // These are factory functions that create reusable helpers:
    // - airdrop: Gives SOL to an address (only works on localnet/devnet)
    // - sendAndConfirm: Sends a transaction and waits for confirmation
    //
    let airdrop = airdropFactory({ rpc, rpcSubscriptions })
    let sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })

    // ============================================
    // TEST DATA
    // ============================================
    //
    // Our poll details - feel free to change these!
    //
    const pollId = "dc_vs_marvel"
    const pollDescription = "Vote for your favorite superhero universe!"

    // ============================================
    // BEFORE: Setup that runs once before all tests
    // ============================================
    //
    // What do we need to do before testing?
    // 1. Create a wallet (keypair) for our tests
    // 2. Give it some SOL so it can pay for transactions
    //
    before(async () => {
        // TODO: Generate a new keypair for our wallet
        // Hint: wallet = await generateKeyPairSigner()

        // TODO: Airdrop 1 SOL to the wallet
        // Hint: await airdrop({
        //     commitment: "confirmed",
        //     lamports: lamports(1_000_000_000n),  // 1 SOL = 1 billion lamports
        //     recipientAddress: wallet.address,
        // })

        console.log("Setup complete!")
    })

    // ============================================
    // TEST 1: Log wallet info
    // ============================================
    //
    // A simple test to make sure our setup worked
    //
    it("will log wallet address and balance", async () => {
        // TODO: Log the wallet address
        // console.log("wallet address is ", wallet.address)

        // TODO: Get and log the balance
        // Hint: const { value: balance } = await rpc.getBalance(wallet.address).send()
        // console.log("wallet balance sol", balance / lamports(1_000_000_000n))
    })

    // ============================================
    // TEST 2: Initialize Poll
    // ============================================
    //
    // This is where we create our voting poll!
    //
    // The Codama-generated instruction handles:
    // - Building the instruction data
    // - Deriving the PDA automatically
    // - Setting up all the accounts
    //
    // All we need to provide is:
    // - signer: Who's creating this poll
    // - pollId: The unique identifier
    // - pollDescription: What we're voting on
    //
    it("should initialize poll", async () => {
        // STEP 1: Build the instruction
        //
        // TODO: Use getInitializePollInstructionAsync to build our instruction
        // Hint: const initializePollIx = await getInitializePollInstructionAsync({
        //     signer: wallet,
        //     pollId: pollId,
        //     pollDescription: pollDescription,
        // })

        // STEP 2: Get recent blockhash
        //
        // Why? Transactions have a "lifetime" - they expire!
        // The blockhash tells Solana "this transaction was created recently"
        //
        // TODO: Get the latest blockhash
        // Hint: const { value: latestBlockhash } = await rpc.getLatestBlockhash().send()

        // STEP 3: Build the transaction
        //
        // This is where we assemble everything:
        // - Create an empty transaction (version 0)
        // - Set who pays the fee
        // - Set when it expires
        // - Add our instruction
        //
        // TODO: Build the transaction using pipe()
        // Hint: const transactionMessage = pipe(
        //     createTransactionMessage({ version: 0 }),
        //     (tx) => setTransactionMessageFeePayer(wallet.address, tx),
        //     (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
        //     (tx) => appendTransactionMessageInstructions([initializePollIx], tx)
        // )

        // STEP 4: Sign the transaction
        //
        // The wallet needs to sign to prove they authorize this
        //
        // TODO: Sign the transaction
        // Hint: const signedTransaction = await signTransactionMessageWithSigners(transactionMessage)

        // STEP 5: Send and confirm
        //
        // TODO: Send it to the network and wait for confirmation
        // Hint: await sendAndConfirm(signedTransaction, { commitment: "confirmed" })

        console.log("Poll initialized successfully!")
    })

    // ============================================
    // TEST 3: Verify Poll Was Created
    // ============================================
    //
    // Let's fetch the poll and make sure it has the right values
    //
    // To fetch a PDA, we need to:
    // 1. Derive the address using the same seeds we used to create it
    // 2. Use the Codama-generated fetchPoll helper
    //
    it("Verify the poll has dc_votes=0 and marvel_votes = 0", async () => {
        // STEP 1: Derive the poll PDA
        //
        // Remember: PDAs are derived from seeds
        // Our poll seeds are: ["poll", poll_id]
        //
        // TODO: Derive the PDA address
        // Hint: const [pollPda] = await getProgramDerivedAddress({
        //     programAddress: VOTING_APP_PROGRAM_ADDRESS,
        //     seeds: [
        //         getBytesEncoder().encode(new TextEncoder().encode("poll")),
        //         getUtf8Encoder().encode(pollId),
        //     ],
        // })

        // STEP 2: Fetch the poll account
        //
        // TODO: Use the Codama-generated fetchPoll helper
        // Hint: const pollAccount = await fetchPoll(rpc, pollPda)

        // STEP 3: Log and verify
        //
        // TODO: Log the poll data
        // console.log("Poll ID:", pollAccount.data.pollId)
        // console.log("DC Votes:", pollAccount.data.dcVotes)
        // console.log("Marvel Votes:", pollAccount.data.marvelVotes)

        // TODO: Assert both vote counts are 0
        // Hint: assert.strictEqual(pollAccount.data.dcVotes, 0n, "DC votes should be 0")
        // Hint: assert.strictEqual(pollAccount.data.marvelVotes, 0n, "Marvel votes should be 0")
    })

    // ============================================
    // TEST 4: Vote for DC
    // ============================================
    //
    // Now the fun part - casting a vote!
    //
    // Notice: We create a NEW voter wallet here
    // Why? Each wallet can only vote once (that's our double-vote prevention)
    //
    it("Test voting for DC", async () => {
        // STEP 1: Create a new voter
        //
        // TODO: Generate a new keypair for the voter
        // Hint: const voter = await generateKeyPairSigner()

        // STEP 2: Fund the voter
        //
        // TODO: Airdrop SOL to the voter (they need to pay for the voter account)
        // Hint: await airdrop({
        //     commitment: "confirmed",
        //     lamports: lamports(1_000_000_000n),
        //     recipientAddress: voter.address,
        // })

        // console.log("Voter address:", voter.address)

        // STEP 3: Build the vote instruction
        //
        // choice: 0 = DC, 1 = Marvel
        //
        // TODO: Build the vote instruction
        // Hint: const voteIx = await getVoteInstructionAsync({
        //     signer: voter,
        //     pollId: pollId,
        //     choice: 0,  // 0 = DC
        // })

        // STEP 4: Build, sign, and send the transaction
        //
        // TODO: Get blockhash
        // Hint: const { value: latestBlockhash } = await rpc.getLatestBlockhash().send()

        // TODO: Build the transaction (same pattern as before)
        // Hint: const transactionMessage = pipe(
        //     createTransactionMessage({ version: 0 }),
        //     (tx) => setTransactionMessageFeePayer(voter.address, tx),
        //     (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
        //     (tx) => appendTransactionMessageInstructions([voteIx], tx)
        // )

        // TODO: Sign and send
        // Hint: const signedTransaction = await signTransactionMessageWithSigners(transactionMessage)
        // Hint: await sendAndConfirm(signedTransaction, { commitment: "confirmed" })

        console.log("Vote cast for DC!")

        // STEP 5: Verify the vote was recorded
        //
        // TODO: Derive the poll PDA (same as before)
        // TODO: Fetch the poll account
        // TODO: Assert dcVotes is now 1
        // Hint: assert.strictEqual(pollAccount.data.dcVotes, 1n, "DC votes should be 1 after voting")
    })

    // ============================================
    // TEST 5: Vote for Marvel
    // ============================================
    //
    // Same flow, different choice!
    //
    it("Test voting for Marvel", async () => {
        // TODO: Create another voter (new wallet)
        // const voter = await generateKeyPairSigner()

        // TODO: Airdrop SOL to voter

        // console.log("Voter address:", voter.address)

        // TODO: Build the vote instruction with choice: 1 (Marvel)
        // const voteIx = await getVoteInstructionAsync({
        //     signer: voter,
        //     pollId: pollId,
        //     choice: 1,  // 1 = Marvel
        // })

        // TODO: Get blockhash, build transaction, sign, send
        // (same pattern as DC vote)

        console.log("Vote cast for Marvel!")

        // TODO: Verify Marvel votes increased to 1
    })

    // ============================================
    // BONUS TEST: Double Vote Prevention
    // ============================================
    //
    // What happens if someone tries to vote twice?
    // The voter PDA already exists, so Solana will reject it!
    //
    // TODO (optional): Write a test that:
    // 1. Uses the same voter from a previous test
    // 2. Tries to vote again
    // 3. Expects the transaction to fail
    //
    // Hint: 
    // try {
    //     await sendAndConfirm(signedTransaction, { commitment: "confirmed" })
    //     assert.fail("Should have thrown an error!")
    // } catch (error) {
    //     console.log("Double vote prevented! Error:", error.message)
    // }

})
