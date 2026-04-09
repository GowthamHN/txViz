import { describe, it, expect } from 'vitest';
import { parseRawSolanaMessage } from '../deserializer.js';
import { serializeSolanaTransaction } from '../serializer.js';
import { bytesToHex } from '@txviz/core';
import { base58Encode } from '../types.js';
import { solTransfer, splTokenTransfer, multiInstruction } from './fixtures/transactions.js';

describe('parseRawSolanaMessage', () => {
  it('should round-trip a simple SOL transfer', () => {
    const serialized = serializeSolanaTransaction(solTransfer);
    const hex = bytesToHex(serialized);
    const parsed = parseRawSolanaMessage(hex);

    expect(parsed.feePayer).toBe(solTransfer.feePayer);
    expect(parsed.recentBlockhash).toBe(solTransfer.recentBlockhash);
    expect(parsed.instructions.length).toBe(1);
    expect(parsed.instructions[0]!.programId).toBe('11111111111111111111111111111111');
    expect(parsed.instructions[0]!.accounts.length).toBe(2);
  });

  it('should reconstruct isSigner correctly', () => {
    const serialized = serializeSolanaTransaction(solTransfer);
    const parsed = parseRawSolanaMessage(bytesToHex(serialized));

    const ix = parsed.instructions[0]!;

    // Fee payer should be signer + writable
    const feePayerAcct = ix.accounts.find((a) => a.pubkey === solTransfer.feePayer);
    expect(feePayerAcct?.isSigner).toBe(true);
    expect(feePayerAcct?.isWritable).toBe(true);

    // Recipient should NOT be signer, but IS writable
    const recipient = ix.accounts.find(
      (a) => a.pubkey === 'FPPUpqUMFHvkHSNrgJjKDbNq7am69CwBjpGQCnGPrJtQ',
    );
    expect(recipient?.isSigner).toBe(false);
    expect(recipient?.isWritable).toBe(true);
  });

  it('should round-trip an SPL token transfer', () => {
    const serialized = serializeSolanaTransaction(splTokenTransfer);
    const parsed = parseRawSolanaMessage(bytesToHex(serialized));

    expect(parsed.instructions.length).toBe(1);
    expect(parsed.instructions[0]!.programId).toBe(
      'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
    );
    expect(parsed.instructions[0]!.accounts.length).toBe(3);
  });

  it('should round-trip a multi-instruction transaction', () => {
    const serialized = serializeSolanaTransaction(multiInstruction);
    const parsed = parseRawSolanaMessage(bytesToHex(serialized));

    expect(parsed.instructions.length).toBe(2);
  });

  it('should produce identical bytes after round-trip via serializedMessage', () => {
    const serialized1 = serializeSolanaTransaction(solTransfer);
    const hex = bytesToHex(serialized1);
    const parsed = parseRawSolanaMessage(hex);

    // The parsed result has serializedMessage set, so re-serializing
    // uses it directly and should produce identical bytes
    expect(parsed.serializedMessage).toBe(hex);
    const serialized2 = serializeSolanaTransaction(parsed);
    expect(bytesToHex(serialized2)).toBe(bytesToHex(serialized1));
  });

  it('should handle base58 encoded input', () => {
    const serialized = serializeSolanaTransaction(solTransfer);
    const b58 = base58Encode(serialized);
    const parsed = parseRawSolanaMessage(b58);

    expect(parsed.feePayer).toBe(solTransfer.feePayer);
    expect(parsed.recentBlockhash).toBe(solTransfer.recentBlockhash);
  });

  it('should preserve instruction data', () => {
    const serialized = serializeSolanaTransaction(solTransfer);
    const parsed = parseRawSolanaMessage(bytesToHex(serialized));

    // Instruction data should be preserved as hex
    const ixData = parsed.instructions[0]!.data;
    expect(ixData.startsWith('0x')).toBe(true);
    expect(ixData.length).toBeGreaterThan(2);
  });
});
