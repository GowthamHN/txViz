import { describe, it, expect } from 'vitest';
import { hashEIP712TypedData, decodeEIP712TypedData } from '../eip712.js';
import { bytesToHex } from '@txviz/core';
import { eip712Permit } from './fixtures/transactions.js';

describe('hashEIP712TypedData', () => {
  it('should produce a 32-byte hash', () => {
    const hash = hashEIP712TypedData(eip712Permit);
    expect(hash.length).toBe(32);
  });

  it('should produce deterministic output', () => {
    const a = hashEIP712TypedData(eip712Permit);
    const b = hashEIP712TypedData(eip712Permit);
    expect(bytesToHex(a)).toBe(bytesToHex(b));
  });
});

describe('decodeEIP712TypedData', () => {
  it('should decode domain fields', () => {
    const decoded = decodeEIP712TypedData(eip712Permit);

    expect(decoded.chain).toBe('ethereum');
    expect(decoded.type).toContain('EIP-712');
    expect(decoded.type).toContain('PermitSingle');

    const domainName = decoded.fields.find((f) => f.label === 'Domain Name');
    expect(domainName?.value).toBe('Uniswap Permit2');

    const chainId = decoded.fields.find((f) => f.label === 'Chain ID');
    expect(chainId?.value).toBe('1');

    const contract = decoded.fields.find((f) => f.label === 'Verifying Contract');
    expect(contract?.value).toBe('0x000000000022D473030F116dDEE9F6B43aC78BA3');
  });

  it('should decode message fields', () => {
    const decoded = decodeEIP712TypedData(eip712Permit);

    const primaryType = decoded.fields.find((f) => f.label === 'Primary Type');
    expect(primaryType?.value).toBe('PermitSingle');

    // Should have message fields from the primary type
    const spender = decoded.fields.find((f) => f.label === 'spender');
    expect(spender?.value).toBe('0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD');
  });

  it('should include summary with domain name', () => {
    const decoded = decodeEIP712TypedData(eip712Permit);
    expect(decoded.summary).toContain('PermitSingle');
    expect(decoded.summary).toContain('Uniswap Permit2');
  });
});
