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

// Import from Codama-generated client
import { getInitializePollInstructionAsync, getVoteInstructionAsync } from "../clients/js/src/generated/instructions"
import { fetchPoll } from "../clients/js/src/generated/accounts"
import { VOTING_APP_PROGRAM_ADDRESS } from "../clients/js/src/generated/programs"

describe("dc_vs_marvel_voting_app", () => {


    const rpc = createSolanaRpc("http://127.0.0.1:8899");
    const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900/")
    let wallet: KeyPairSigner

    let airdrop = airdropFactory({ rpc, rpcSubscriptions })
    let sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions })

    // wallet
    const pollId = "dc_vs_marvel_2"
    const pollDescription = "Its a voting on the bigest fan base"

    before(async () => {
        wallet = await generateKeyPairSigner()
        await airdrop({
            commitment: "confirmed",
            lamports: lamports(1_000_000_000n),
            recipientAddress: wallet.address,
        })
    })

    it("will log wallet address and balance", async () => {
        console.log("wallet address is ", wallet.address)
        const { value: balance } = await rpc.getBalance(wallet.address).send()
        console.log("wallet balance sol", balance / lamports(1_000_000_000n))
    })


    it("should initialize poll", async () => {
        // 1. Build the instruction using Codama (it auto-derives the PDA!)
        const initializePollIx = await getInitializePollInstructionAsync({
            signer: wallet,
            pollId: pollId,
            pollDescription: pollDescription,
        })

        // 2. Get recent blockhash (transactions expire)
        const { value: latestBlockhash } = await rpc.getLatestBlockhash().send()

        // 3. Build the transaction
        const transactionMessage = pipe(
            createTransactionMessage({ version: 0 }),
            (tx) => setTransactionMessageFeePayer(wallet.address, tx),
            (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
            (tx) => appendTransactionMessageInstructions([initializePollIx], tx)
        )

        // 4. Sign the transaction
        const signedTransaction = await signTransactionMessageWithSigners(transactionMessage)

        // 5. Send and confirm
        await sendAndConfirm(signedTransaction, { commitment: "confirmed" })

        console.log("Poll initialized successfully!")
    })

    it("Verify the poll has dc_votes=0 and marvel_votes = 0", async () => {
        // Derive the poll PDA address
        const [pollPda] = await getProgramDerivedAddress({
            programAddress: VOTING_APP_PROGRAM_ADDRESS,
            seeds: [
                getBytesEncoder().encode(new TextEncoder().encode("poll")),
                getUtf8Encoder().encode(pollId),
            ],
        })

        // Fetch the poll account using Codama-generated helper
        const pollAccount = await fetchPoll(rpc, pollPda)

        console.log("Poll ID:", pollAccount.data.pollId)
        console.log("DC Votes:", pollAccount.data.dcVotes)
        console.log("Marvel Votes:", pollAccount.data.marvelVotes)

        // Assert both votes are 0
        assert.strictEqual(pollAccount.data.dcVotes, 0n, "DC votes should be 0")
        assert.strictEqual(pollAccount.data.marvelVotes, 0n, "Marvel votes should be 0")
    })

    it("Test voting for DC", async () => {
        // Create a new voter wallet
        const voter = await generateKeyPairSigner()

        // Airdrop SOL to the voter
        await airdrop({
            commitment: "confirmed",
            lamports: lamports(1_000_000_000n),
            recipientAddress: voter.address,
        })

        console.log("Voter address:", voter.address)

        // 1. Build the vote instruction (choice: 0 = DC, 1 = Marvel)
        const voteIx = await getVoteInstructionAsync({
            signer: voter,
            pollId: pollId,
            choice: 0, // 0 = DC
        })

        // 2. Get recent blockhash
        const { value: latestBlockhash } = await rpc.getLatestBlockhash().send()

        // 3. Build the transaction
        const transactionMessage = pipe(
            createTransactionMessage({ version: 0 }),
            (tx) => setTransactionMessageFeePayer(voter.address, tx),
            (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
            (tx) => appendTransactionMessageInstructions([voteIx], tx)
        )

        // 4. Sign the transaction
        const signedTransaction = await signTransactionMessageWithSigners(transactionMessage)

        // 5. Send and confirm
        await sendAndConfirm(signedTransaction, { commitment: "confirmed" })

        console.log("Vote cast for DC!")

        // 6. Verify the vote count increased
        const [pollPda] = await getProgramDerivedAddress({
            programAddress: VOTING_APP_PROGRAM_ADDRESS,
            seeds: [
                getBytesEncoder().encode(new TextEncoder().encode("poll")),
                getUtf8Encoder().encode(pollId),
            ],
        })

        const pollAccount = await fetchPoll(rpc, pollPda)

        console.log("DC Votes after voting:", pollAccount.data.dcVotes)
        assert.strictEqual(pollAccount.data.dcVotes, 1n, "DC votes should be 1 after voting")
    })

    it("Test voting for Marvel", async () => {
        // Create another voter wallet
        const voter = await generateKeyPairSigner()

        // Airdrop SOL to the voter
        await airdrop({
            commitment: "confirmed",
            lamports: lamports(1_000_000_000n),
            recipientAddress: voter.address,
        })

        console.log("Voter address:", voter.address)

        // 1. Build the vote instruction (choice: 1 = Marvel)
        const voteIx = await getVoteInstructionAsync({
            signer: voter,
            pollId: pollId,
            choice: 1, // 1 = Marvel
        })

        // 2. Get recent blockhash
        const { value: latestBlockhash } = await rpc.getLatestBlockhash().send()

        // 3. Build the transaction
        const transactionMessage = pipe(
            createTransactionMessage({ version: 0 }),
            (tx) => setTransactionMessageFeePayer(voter.address, tx),
            (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
            (tx) => appendTransactionMessageInstructions([voteIx], tx)
        )

        // 4. Sign the transaction
        const signedTransaction = await signTransactionMessageWithSigners(transactionMessage)

        // 5. Send and confirm
        await sendAndConfirm(signedTransaction, { commitment: "confirmed" })

        console.log("Vote cast for Marvel!")

        // 6. Verify the vote count increased
        const [pollPda] = await getProgramDerivedAddress({
            programAddress: VOTING_APP_PROGRAM_ADDRESS,
            seeds: [
                getBytesEncoder().encode(new TextEncoder().encode("poll")),
                getUtf8Encoder().encode(pollId),
            ],
        })

        const pollAccount = await fetchPoll(rpc, pollPda)

        console.log("Marvel Votes after voting:", pollAccount.data.marvelVotes)
        assert.strictEqual(pollAccount.data.marvelVotes, 1n, "Marvel votes should be 1 after voting")
    })


})