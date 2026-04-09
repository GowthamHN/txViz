import { describe, it, expect } from 'vitest';
import { serializeEthereumTransaction } from '../serializer.js';
import { bytesToHex } from '@txviz/core';
import { simpleTransfer, legacyTransfer, erc20Transfer, contractDeployment } from './fixtures/transactions.js';

describe('serializeEthereumTransaction', () => {
  it('should serialize an EIP-1559 transaction', () => {
    const serialized = serializeEthereumTransaction(simpleTransfer);
    const hex = bytesToHex(serialized);

    // Must start with 0x02 (EIP-1559 type byte)
    expect(hex.startsWith('0x02')).toBe(true);
    // Should be non-empty
    expect(serialized.length).toBeGreaterThan(10);
  });

  it('should serialize a legacy transaction', () => {
    const serialized = serializeEthereumTransaction(legacyTransfer);
    const hex = bytesToHex(serialized);

    // Legacy transactions start with RLP list prefix (>= 0xc0)
    const firstByte = serialized[0]!;
    expect(firstByte).toBeGreaterThanOrEqual(0xc0);
  });

  it('should serialize an ERC-20 transfer', () => {
    const serialized = serializeEthereumTransaction(erc20Transfer);
    expect(serialized.length).toBeGreaterThan(50); // Should include calldata
  });

  it('should serialize a contract deployment (to=null)', () => {
    const serialized = serializeEthereumTransaction(contractDeployment);
    expect(serialized.length).toBeGreaterThan(10);
  });

  it('should produce deterministic output', () => {
    const a = serializeEthereumTransaction(simpleTransfer);
    const b = serializeEthereumTransaction(simpleTransfer);
    expect(bytesToHex(a)).toBe(bytesToHex(b));
  });
});
