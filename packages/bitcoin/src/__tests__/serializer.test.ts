import { describe, it, expect } from 'vitest';
import { serializeBitcoinTransaction, serializeWithWitness } from '../serializer.js';
import { bytesToHex } from '@txviz/core';
import { legacyP2PKH, segwitP2WPKH } from './fixtures/transactions.js';

describe('serializeBitcoinTransaction', () => {
  it('should serialize a legacy transaction', () => {
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const hex = bytesToHex(serialized);

    // Should start with version 1 in little-endian (01000000)
    expect(hex.startsWith('0x01000000')).toBe(true);
    // Should end with locktime 0 (00000000)
    expect(hex.endsWith('00000000')).toBe(true);
    expect(serialized.length).toBeGreaterThan(50);
  });

  it('should serialize SegWit tx without witness for TXID', () => {
    const serialized = serializeBitcoinTransaction(segwitP2WPKH);
    const hex = bytesToHex(serialized);

    // Should start with version 2 (02000000)
    expect(hex.startsWith('0x02000000')).toBe(true);
    // Should NOT contain marker (00) and flag (01) — this is legacy serialization for TXID
    // The 5th byte should be the input count, not 0x00 marker
    const fifthByte = serialized[4];
    expect(fifthByte).toBe(1); // 1 input
  });

  it('should use rawHex when provided', () => {
    const rawHex = '01000000' + '01' + 'aa'.repeat(32) + '00000000' + '00' + 'ffffffff' + '01' + '00e1f50500000000' + '00' + '00000000';
    const tx = {
      ...legacyP2PKH,
      rawHex: rawHex,
    };

    const serialized = serializeBitcoinTransaction(tx);
    expect(bytesToHex(serialized)).toBe('0x' + rawHex);
  });

  it('should produce deterministic output', () => {
    const a = serializeBitcoinTransaction(legacyP2PKH);
    const b = serializeBitcoinTransaction(legacyP2PKH);
    expect(bytesToHex(a)).toBe(bytesToHex(b));
  });
});

describe('serializeWithWitness', () => {
  it('should include marker and flag for SegWit tx', () => {
    const serialized = serializeWithWitness(segwitP2WPKH);

    // SegWit: version + marker(00) + flag(01) + ...
    expect(serialized[4]).toBe(0x00); // marker
    expect(serialized[5]).toBe(0x01); // flag
  });

  it('should fall back to legacy for non-SegWit tx', () => {
    const serialized = serializeWithWitness(legacyP2PKH);
    const hex = bytesToHex(serialized);

    // No marker/flag — should be same as legacy serialization
    expect(serialized[4]).not.toBe(0x00);
  });
});
