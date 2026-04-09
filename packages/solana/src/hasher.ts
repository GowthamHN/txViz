/**
 * Solana transaction "hashing" for verification.
 *
 * Unlike Ethereum and Bitcoin, Solana's Ed25519 signatures sign the
 * raw message bytes directly — there is no separate hashing step.
 *
 * For verification purposes, the "hash" IS the message bytes.
 * We simply return the serialized message as-is, and the verification
 * pipeline compares it against the expected message bytes.
 */

/**
 * "Hash" a Solana transaction message.
 * Returns the message bytes unchanged (Ed25519 signs raw message).
 */
export function hashSolanaTransaction(serialized: Uint8Array): Uint8Array {
  return serialized;
}
