import { describe, it, expect } from 'vitest';
import { parseRawEthereumHex } from '../deserializer.js';
import { serializeEthereumTransaction } from '../serializer.js';
import { bytesToHex, hexToBytes } from '@txviz/core';
import { simpleTransfer, legacyTransfer, erc20Transfer, contractDeployment } from './fixtures/transactions.js';

describe('parseRawEthereumHex', () => {
  it('should round-trip an EIP-1559 transaction', () => {
    const serialized = serializeEthereumTransaction(simpleTransfer);
    const hex = bytesToHex(serialized);
    const parsed = parseRawEthereumHex(hex);

    expect(parsed.type).toBe('eip1559');
    expect(parsed.chainId).toBe(1n);
    expect(parsed.nonce).toBe(0n);
    expect(parsed.to?.toLowerCase()).toBe(simpleTransfer.to!.toLowerCase());
    expect(parsed.value).toBe(1000000000000000000n);
    expect(parsed.gasLimit).toBe(21000n);
    if (parsed.type === 'eip1559') {
      expect(parsed.maxFeePerGas).toBe(20000000000n);
      expect(parsed.maxPriorityFeePerGas).toBe(1000000000n);
    }
  });

  it('should round-trip a legacy transaction', () => {
    const serialized = serializeEthereumTransaction(legacyTransfer);
    const hex = bytesToHex(serialized);
    const parsed = parseRawEthereumHex(hex);

    expect(parsed.type).toBe('legacy');
    expect(parsed.chainId).toBe(1n);
    expect(parsed.nonce).toBe(10n);
    expect(parsed.value).toBe(500000000000000000n);
    if (parsed.type === 'legacy') {
      expect(parsed.gasPrice).toBe(50000000000n);
    }
  });

  it('should round-trip an ERC-20 transfer calldata', () => {
    const serialized = serializeEthereumTransaction(erc20Transfer);
    const hex = bytesToHex(serialized);
    const parsed = parseRawEthereumHex(hex);

    expect(parsed.data.toLowerCase()).toBe(erc20Transfer.data.toLowerCase());
    expect(parsed.value).toBe(0n);
  });

  it('should handle contract deployment (to=null)', () => {
    const serialized = serializeEthereumTransaction(contractDeployment);
    const hex = bytesToHex(serialized);
    const parsed = parseRawEthereumHex(hex);

    expect(parsed.to).toBeNull();
  });

  it('should handle hex without 0x prefix', () => {
    const serialized = serializeEthereumTransaction(simpleTransfer);
    const hex = bytesToHex(serialized).slice(2); // strip 0x
    const parsed = parseRawEthereumHex(hex);

    expect(parsed.type).toBe('eip1559');
    expect(parsed.chainId).toBe(1n);
  });

  it('should produce identical serialization after round-trip', () => {
    const serialized1 = serializeEthereumTransaction(simpleTransfer);
    const hex = bytesToHex(serialized1);
    const parsed = parseRawEthereumHex(hex);
    const serialized2 = serializeEthereumTransaction(parsed);

    expect(bytesToHex(serialized2)).toBe(bytesToHex(serialized1));
  });

  it('should handle double-hex-encoded (hex-encoded "0x..." string)', () => {
    // Serialize to hex, then hex-encode the hex string itself
    const serialized = serializeEthereumTransaction(simpleTransfer);
    const hex = bytesToHex(serialized); // e.g., "0x02f870..."

    // Double encode: convert "0x02f870..." ASCII to hex
    const doubleEncoded = Array.from(hex)
      .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('');

    // Should start with "3078" (hex for "0x")
    expect(doubleEncoded.startsWith('3078')).toBe(true);

    const parsed = parseRawEthereumHex(doubleEncoded);
    expect(parsed.type).toBe('eip1559');
    expect(parsed.chainId).toBe(1n);
    expect(parsed.value).toBe(1000000000000000000n);
  });

  it('should handle base64-encoded RLP bytes', () => {
    const serialized = serializeEthereumTransaction(simpleTransfer);
    // Encode raw bytes as base64
    const binaryStr = Array.from(serialized)
      .map((b) => String.fromCharCode(b))
      .join('');
    const base64 = btoa(binaryStr);

    const parsed = parseRawEthereumHex(base64);
    expect(parsed.type).toBe('eip1559');
    expect(parsed.chainId).toBe(1n);
    expect(parsed.value).toBe(1000000000000000000n);
  });

  it('should give helpful error for a tx hash (32 bytes)', () => {
    const hash = '0x' + 'ab'.repeat(32);
    expect(() => parseRawEthereumHex(hash)).toThrow('transaction hash');
  });

  it('should give helpful error for a signature (65 bytes)', () => {
    const sig = '0x' + 'ab'.repeat(65);
    expect(() => parseRawEthereumHex(sig)).toThrow('signature');
  });

  it('should give helpful error for RLP string that does not wrap a typed tx', () => {
    // 0x83 = RLP string of 3 bytes, inner data 0xaabbcc (not a typed tx prefix)
    const badHex = '0x83aabbcc';
    expect(() => parseRawEthereumHex(badHex)).toThrow('RLP byte string');
  });

  it('should give helpful error for unknown tx type (0x05-0x7f)', () => {
    const badHex = '0x42' + 'ab'.repeat(32);
    expect(() => parseRawEthereumHex(badHex)).toThrow('Unknown transaction type');
  });

  it('should unwrap Go EncodeRLP output (RLP string wrapping typed tx)', () => {
    // Real output from Go: tx.EncodeRLP() + hex.EncodeToString()
    // This is an EIP-1559 tx wrapped in an RLP string envelope
    const goOutput = 'b602f4010685012a05f200850ba43b740083015f90948542fade26b484c74ec3cc196c1e424eab1938158778e8d388a0a32e80c0808080';

    const parsed = parseRawEthereumHex(goOutput);
    expect(parsed.type).toBe('eip1559');
    expect(parsed.chainId).toBe(1n);
    expect(parsed.nonce).toBe(6n);
    expect(parsed.to?.toLowerCase()).toBe('0x8542fade26b484c74ec3cc196c1e424eab193815');
    expect(parsed.gasLimit).toBe(90000n);
    if (parsed.type === 'eip1559') {
      expect(parsed.maxFeePerGas).toBe(50000000000n);
      expect(parsed.maxPriorityFeePerGas).toBe(5000000000n);
    }
  });

  it('should unwrap 0x-prefixed Go EncodeRLP output', () => {
    const goOutput = '0xb602f4010685012a05f200850ba43b740083015f90948542fade26b484c74ec3cc196c1e424eab1938158778e8d388a0a32e80c0808080';

    const parsed = parseRawEthereumHex(goOutput);
    expect(parsed.type).toBe('eip1559');
    expect(parsed.chainId).toBe(1n);
  });
});
