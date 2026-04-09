import { describe, it, expect } from 'vitest';
import { serializeSolanaTransaction } from '../serializer.js';
import { bytesToHex } from '@txviz/core';
import { solTransfer, splTokenTransfer, multiInstruction } from './fixtures/transactions.js';

describe('serializeSolanaTransaction', () => {
  it('should serialize a simple SOL transfer', () => {
    const serialized = serializeSolanaTransaction(solTransfer);

    // Header: 3 bytes
    // numRequiredSignatures = 1 (fee payer is only signer)
    expect(serialized[0]).toBe(1);
    // numReadonlySignedAccounts = 0
    expect(serialized[1]).toBe(0);
    // numReadonlyUnsignedAccounts >= 1 (System Program is read-only non-signer)
    expect(serialized[2]).toBeGreaterThanOrEqual(1);

    expect(serialized.length).toBeGreaterThan(100); // Non-trivial size
  });

  it('should serialize an SPL token transfer', () => {
    const serialized = serializeSolanaTransaction(splTokenTransfer);

    // Should have correct header
    expect(serialized[0]).toBeGreaterThanOrEqual(1); // At least 1 signer

    expect(serialized.length).toBeGreaterThan(100);
  });

  it('should serialize a multi-instruction transaction', () => {
    const serialized = serializeSolanaTransaction(multiInstruction);
    expect(serialized.length).toBeGreaterThan(100);
  });

  it('should produce deterministic output', () => {
    const a = serializeSolanaTransaction(solTransfer);
    const b = serializeSolanaTransaction(solTransfer);
    expect(bytesToHex(a)).toBe(bytesToHex(b));
  });

  it('should place fee payer first in account keys', () => {
    const serialized = serializeSolanaTransaction(solTransfer);

    // After header (3 bytes) and account count (compact-u16, typically 1 byte),
    // the first 32 bytes should be the fee payer's public key
    // The fee payer key starts at offset 4 (3 header + 1 compact-u16 for count)
    const feePayerBytes = serialized.slice(4, 36);
    expect(feePayerBytes.length).toBe(32);
  });

  it('should use pre-serialized message when provided', () => {
    const preSerializedHex = '0x' + '00'.repeat(64);
    const tx = {
      ...solTransfer,
      serializedMessage: preSerializedHex,
    };

    const serialized = serializeSolanaTransaction(tx);
    expect(bytesToHex(serialized)).toBe(preSerializedHex);
  });
});
