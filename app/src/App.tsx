
import './App.css'
import WalletConnectors from './components/WalletConnectors'

import { useEffect, useState } from "react"
import { VOTING_APP_PROGRAM_ADDRESS } from "./generated/programs"

import {
  getAddressEncoder,
  getBytesEncoder,
  getProgramDerivedAddress,
  getUtf8Encoder,
  pipe,
  createTransactionMessage,
  setTransactionMessageFeePayer,
  setTransactionMessageLifetimeUsingBlockhash,
  appendTransactionMessageInstructions,
  compileTransaction,
  type Account,
  type Address,
  type TransactionSigner
} from "@solana/kit";
import { fetchPoll, getVoteInstruction, type Poll } from './generated';
import { rpc } from './solanaClient';
import { useWalletConnection } from '@solana/react-hooks';


function App() {
  const [pollAccount, setPollAccount] = useState<Account<Poll, string> | null>(null)
  const [pollPda, setPollPda] = useState<Address | null>(null)

  // Get wallet from the provider
  const { connected, wallet } = useWalletConnection();
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    async function fetchPollData() {
      // 1. Derive the PDA
      const [pda] = await getProgramDerivedAddress({
        programAddress: VOTING_APP_PROGRAM_ADDRESS,
        seeds: [
          getBytesEncoder().encode(new TextEncoder().encode("poll")),
          getUtf8Encoder().encode("dc_vs_marvel_2"),
        ],
      })
      setPollPda(pda)

      // 2. Fetch the poll account
      const account = await fetchPoll(rpc, pda)
      console.log("Poll data:", account.data)
      setPollAccount(account)
    }

    fetchPollData()
  }, [])


  const placeVote = async (choice: number) => {
    // 1. Check wallet is connected
    if (!connected || !wallet) {
      alert("Please connect your wallet first!")
      return
    }

    setIsSending(true);
    const pollId = "dc_vs_marvel_2";
    console.log("Voting with wallet:", wallet.account.address.toString());

    try {
      // 2. Derive the PDAs manually (matching the Codama-generated logic)
      const [voterPda] = await getProgramDerivedAddress({
        programAddress: VOTING_APP_PROGRAM_ADDRESS,
        seeds: [
          getBytesEncoder().encode(new Uint8Array([99, 104, 111, 105, 99, 101])), // "choice"
          getUtf8Encoder().encode(pollId),
          getAddressEncoder().encode(wallet.account.address),
        ],
      });

      const [pollPdaAddress] = await getProgramDerivedAddress({
        programAddress: VOTING_APP_PROGRAM_ADDRESS,
        seeds: [
          getBytesEncoder().encode(new Uint8Array([112, 111, 108, 108])), // "poll"
          getUtf8Encoder().encode(pollId),
        ],
      });

      // 3. Create a minimal "signer" for Codama - just needs address for instruction metadata
      // Actual signing happens via wallet.signTransaction below
      const signerForInstruction = {
        address: wallet.account.address,
        signTransactions: async () => { throw new Error("Not used"); }
      } as TransactionSigner;

      // 4. Build the vote instruction
      const voteIx = getVoteInstruction({
        voter: voterPda,
        poll: pollPdaAddress,
        signer: signerForInstruction,
        pollId,
        choice
      });

      // 5. Get recent blockhash
      const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

      // 6. Build transaction message
      const transactionMessage = pipe(
        createTransactionMessage({ version: 0 }),
        (tx) => setTransactionMessageFeePayer(wallet.account.address, tx),
        (tx) => setTransactionMessageLifetimeUsingBlockhash(latestBlockhash, tx),
        (tx) => appendTransactionMessageInstructions([voteIx], tx)
      );

      // 7. Compile to a transaction (without signatures yet)
      const compiledTransaction = compileTransaction(transactionMessage);

      // 8. Send using wallet.sendTransaction (it signs internally)
      const signature = await wallet.sendTransaction!(compiledTransaction as any);
      console.log("Vote submitted! Signature:", signature.toString());

      // 9. Refetch poll data to update the UI
      if (pollPda) {
        // Wait a bit for confirmation
        await new Promise(resolve => setTimeout(resolve, 1000));
        const account = await fetchPoll(rpc, pollPda);
        setPollAccount(account);
      }
    } catch (err) {
      console.error("Vote failed:", err);
      alert("Vote failed! Check console for details.");
    } finally {
      setIsSending(false);
    }
  }


  return (
    <>
      <div>
        <WalletConnectors />
        <h1>{pollAccount?.data.pollId}</h1>
        <p>
          {pollAccount?.data.pollDescription}
        </p>
        <div style={{ display: "flex" }}>
          <div style={{
            minWidth: "250px",
            border: "1px solid black",
            padding: "12px"
          }}>
            <h4>Vote for DC</h4>

            <button onClick={() => placeVote(0)} disabled={isSending}>
              {isSending ? "Voting..." : "DC"}
            </button>
            <p>
              Total DC votes: {pollAccount?.data.dcVotes?.toString()}
            </p>
          </div>
          <div style={{
            minWidth: "250px",
            border: "1px solid black",
            padding: "12px"
          }}>
            <h4>Vote for Marvel</h4>
            <button onClick={() => placeVote(1)} disabled={isSending}>
              {isSending ? "Voting..." : "Marvel"}
            </button>
            <p>
              Total Marvel votes: {pollAccount?.data.marvelVotes?.toString()}
            </p>
          </div>
        </div>
      </div>
    </>
  )
}

export default App
