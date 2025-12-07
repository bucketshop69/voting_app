// src/solanaClient.ts
import { createSolanaRpc } from "@solana/kit";

const ENDPOINT = "http://127.0.0.1:8899";

// RPC for Codama-generated fetchers (fetchPoll, etc.)
// The client comes from SolanaProvider via hooks, not here
export const rpc = createSolanaRpc(ENDPOINT);