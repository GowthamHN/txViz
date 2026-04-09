import { describe, it, expect } from 'vitest';
import { parseRawBitcoinHex } from '../deserializer.js';
import { serializeBitcoinTransaction, serializeWithWitness } from '../serializer.js';
import { bytesToHex } from '@txviz/core';
import { legacyP2PKH, segwitP2WPKH } from './fixtures/transactions.js';

describe('parseRawBitcoinHex', () => {
  it('should round-trip a legacy transaction', () => {
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const hex = bytesToHex(serialized);
    const parsed = parseRawBitcoinHex(hex);

    expect(parsed.version).toBe(1);
    expect(parsed.inputs.length).toBe(1);
    expect(parsed.outputs.length).toBe(2);
    expect(parsed.locktime).toBe(0);
    expect(parsed.inputs[0]!.txid).toBe(legacyP2PKH.inputs[0]!.txid);
    expect(parsed.inputs[0]!.vout).toBe(0);
    expect(parsed.inputs[0]!.sequence).toBe(0xffffffff);
    expect(parsed.outputs[0]!.value).toBe(40000n);
    expect(parsed.outputs[1]!.value).toBe(9000n);
  });

  it('should round-trip a SegWit transaction', () => {
    const serialized = serializeWithWitness(segwitP2WPKH);
    const hex = bytesToHex(serialized);
    const parsed = parseRawBitcoinHex(hex);

    expect(parsed.version).toBe(2);
    expect(parsed.inputs.length).toBe(1);
    expect(parsed.inputs[0]!.witness).toBeDefined();
    expect(parsed.inputs[0]!.witness!.length).toBe(2);
    expect(parsed.outputs.length).toBe(2);
    expect(parsed.outputs[0]!.value).toBe(80000n);
    expect(parsed.locktime).toBe(800000);
  });

  it('should preserve scriptPubKey for outputs', () => {
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const parsed = parseRawBitcoinHex(bytesToHex(serialized));

    expect(parsed.outputs[0]!.scriptPubKey).toBe(
      legacyP2PKH.outputs[0]!.scriptPubKey,
    );
  });

  it('should set rawHex for correct TXID computation', () => {
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const parsed = parseRawBitcoinHex(bytesToHex(serialized));

    expect(parsed.rawHex).toBeDefined();
    // Re-serializing should use rawHex and produce the same bytes
    const reSerialized = serializeBitcoinTransaction(parsed);
    expect(bytesToHex(reSerialized)).toBe(bytesToHex(serialized));
  });

  it('should set rawHex as legacy format for SegWit tx', () => {
    const witnessSerialized = serializeWithWitness(segwitP2WPKH);
    const parsed = parseRawBitcoinHex(bytesToHex(witnessSerialized));

    expect(parsed.rawHex).toBeDefined();
    // The rawHex should be the legacy (non-witness) serialization
    const legacySerialized = serializeBitcoinTransaction(segwitP2WPKH);
    const legacyHex = bytesToHex(legacySerialized).slice(2);
    expect(parsed.rawHex).toBe(legacyHex);
  });

  it('should handle hex without 0x prefix', () => {
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const hex = bytesToHex(serialized).slice(2);
    const parsed = parseRawBitcoinHex(hex);

    expect(parsed.version).toBe(1);
    expect(parsed.inputs.length).toBe(1);
  });

  it('should detect and parse PSBT from hex', () => {
    // Construct a minimal PSBT wrapping the legacy transaction
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const psbtBytes = buildMinimalPSBT(serialized);
    const hex = bytesToHex(psbtBytes);

    const parsed = parseRawBitcoinHex(hex);
    expect(parsed.version).toBe(1);
    expect(parsed.inputs.length).toBe(1);
    expect(parsed.outputs.length).toBe(2);
    expect(parsed.outputs[0]!.value).toBe(40000n);
  });

  it('should detect and parse PSBT from base64', () => {
    const serialized = serializeBitcoinTransaction(legacyP2PKH);
    const psbtBytes = buildMinimalPSBT(serialized);
    // Convert to base64
    const binaryStr = Array.from(psbtBytes).map((b) => String.fromCharCode(b)).join('');
    const base64 = btoa(binaryStr);

    const parsed = parseRawBitcoinHex(base64);
    expect(parsed.version).toBe(1);
    expect(parsed.inputs.length).toBe(1);
  });
});

/**
 * Build a minimal PSBT containing just the unsigned transaction.
 * Format: magic + global map (unsigned tx key-value) + terminators
 */
function buildMinimalPSBT(unsignedTx: Uint8Array): Uint8Array {
  const parts: Uint8Array[] = [];

  // Magic: "psbt" + 0xff
  parts.push(new Uint8Array([0x70, 0x73, 0x62, 0x74, 0xff]));

  // Global map: key 0x00 (UNSIGNED_TX)
  // Key: length=1, type=0x00
  parts.push(new Uint8Array([0x01])); // keyLen = 1
  parts.push(new Uint8Array([0x00])); // keyType = UNSIGNED_TX

  // Value: the raw unsigned transaction
  // Value length as varint
  if (unsignedTx.length < 0xfd) {
    parts.push(new Uint8Array([unsignedTx.length]));
  } else {
    parts.push(new Uint8Array([0xfd, unsignedTx.length & 0xff, (unsignedTx.length >> 8) & 0xff]));
  }
  parts.push(unsignedTx);

  // Global map terminator
  parts.push(new Uint8Array([0x00]));

  // Input map terminators (one per input — parse the tx to count)
  // Simple approach: count inputs from the tx
  let offset = 4; // skip version
  const inputCount = unsignedTx[offset]!;
  for (let i = 0; i < inputCount; i++) {
    parts.push(new Uint8Array([0x00])); // empty input map
  }

  // Output map terminators
  // Skip past inputs to find output count — for simplicity, just add 2 terminators
  // (matching our test fixture which has 2 outputs)
  parts.push(new Uint8Array([0x00]));
  parts.push(new Uint8Array([0x00]));

  let totalLen = 0;
  for (const p of parts) totalLen += p.length;
  const result = new Uint8Array(totalLen);
  let pos = 0;
  for (const p of parts) {
    result.set(p, pos);
    pos += p.length;
  }
  return result;
}
