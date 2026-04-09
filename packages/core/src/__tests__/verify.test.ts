import { describe, it, expect } from 'vitest';
import { verify } from '../verify.js';
import { UnsupportedChainError, ValidationFailedError } from '../errors.js';
import type { ChainPlugin, VerifyInput } from '../types.js';

// Mock plugin for testing the verification pipeline
function createMockPlugin(overrides: Partial<ChainPlugin> = {}): ChainPlugin {
  return {
    chain: 'ethereum',
    validateInput: () => ({ valid: true, errors: [], warnings: [] }),
    serialize: () => new Uint8Array([0x01, 0x02, 0x03]),
    hash: () => new Uint8Array(32).fill(0xab),
    decode: async () => ({
      chain: 'ethereum' as const,
      type: 'Test Transaction',
      summary: 'Test summary',
      fields: [],
      rawHex: '0x010203',
    }),
    ...overrides,
  };
}

describe('verify', () => {
  it('should throw UnsupportedChainError for unknown chain', async () => {
    const input: VerifyInput = {
      chain: 'ethereum',
      transaction: {
        type: 'eip1559',
        chainId: 1n,
        nonce: 0n,
        to: '0x' + '00'.repeat(20),
        value: 0n,
        data: '0x',
        gasLimit: 21000n,
        maxFeePerGas: 1n,
        maxPriorityFeePerGas: 1n,
        accessList: [],
      },
      expectedHash: '0x' + 'ab'.repeat(32),
    };

    await expect(verify(input, { plugins: [] })).rejects.toThrow(UnsupportedChainError);
  });

  it('should throw ValidationFailedError for invalid input', async () => {
    const plugin = createMockPlugin({
      validateInput: () => ({
        valid: false,
        errors: [{ field: 'to', message: 'Invalid address' }],
        warnings: [],
      }),
    });

    const input: VerifyInput = {
      chain: 'ethereum',
      transaction: {
        type: 'eip1559',
        chainId: 1n,
        nonce: 0n,
        to: 'invalid',
        value: 0n,
        data: '0x',
        gasLimit: 21000n,
        maxFeePerGas: 1n,
        maxPriorityFeePerGas: 1n,
        accessList: [],
      },
      expectedHash: '0x' + 'ab'.repeat(32),
    };

    await expect(verify(input, { plugins: [plugin] })).rejects.toThrow(ValidationFailedError);
  });

  it('should return verified=true when hashes match', async () => {
    const expectedHash = '0x' + 'ab'.repeat(32);
    const plugin = createMockPlugin();

    const input: VerifyInput = {
      chain: 'ethereum',
      transaction: {
        type: 'eip1559',
        chainId: 1n,
        nonce: 0n,
        to: '0x' + '00'.repeat(20),
        value: 0n,
        data: '0x',
        gasLimit: 21000n,
        maxFeePerGas: 1n,
        maxPriorityFeePerGas: 1n,
        accessList: [],
      },
      expectedHash,
    };

    const result = await verify(input, { plugins: [plugin] });
    expect(result.verified).toBe(true);
    expect(result.decoded).not.toBeNull();
    expect(result.chain).toBe('ethereum');
  });

  it('should return verified=false when hashes do not match', async () => {
    const plugin = createMockPlugin();

    const input: VerifyInput = {
      chain: 'ethereum',
      transaction: {
        type: 'eip1559',
        chainId: 1n,
        nonce: 0n,
        to: '0x' + '00'.repeat(20),
        value: 0n,
        data: '0x',
        gasLimit: 21000n,
        maxFeePerGas: 1n,
        maxPriorityFeePerGas: 1n,
        accessList: [],
      },
      // Different hash
      expectedHash: '0x' + 'cd'.repeat(32),
    };

    const result = await verify(input, { plugins: [plugin] });
    expect(result.verified).toBe(false);
    expect(result.warnings.some((w) => w.severity === 'critical')).toBe(true);
  });

  it('should still decode when verification fails (for user visibility)', async () => {
    let decodeCalled = false;
    const plugin = createMockPlugin({
      decode: async () => {
        decodeCalled = true;
        return {
          chain: 'ethereum' as const,
          type: 'Test',
          summary: 'Test',
          fields: [],
          rawHex: '0x',
        };
      },
    });

    const input: VerifyInput = {
      chain: 'ethereum',
      transaction: {
        type: 'eip1559',
        chainId: 1n,
        nonce: 0n,
        to: '0x' + '00'.repeat(20),
        value: 0n,
        data: '0x',
        gasLimit: 21000n,
        maxFeePerGas: 1n,
        maxPriorityFeePerGas: 1n,
        accessList: [],
      },
      expectedHash: '0x' + 'ff'.repeat(32),
    };

    const result = await verify(input, { plugins: [plugin] });
    expect(result.verified).toBe(false);
    expect(decodeCalled).toBe(true);
    expect(result.decoded).not.toBeNull();
    expect(result.decoded!.type).toBe('Test');
  });

  it('should include validation warnings in result', async () => {
    const plugin = createMockPlugin({
      validateInput: () => ({
        valid: true,
        errors: [],
        warnings: [{ message: 'Test warning', severity: 'info' as const }],
      }),
    });

    const input: VerifyInput = {
      chain: 'ethereum',
      transaction: {
        type: 'eip1559',
        chainId: 1n,
        nonce: 0n,
        to: '0x' + '00'.repeat(20),
        value: 0n,
        data: '0x',
        gasLimit: 21000n,
        maxFeePerGas: 1n,
        maxPriorityFeePerGas: 1n,
        accessList: [],
      },
      expectedHash: '0x' + 'ab'.repeat(32),
    };

    const result = await verify(input, { plugins: [plugin] });
    expect(result.warnings).toContainEqual({ message: 'Test warning', severity: 'info' });
  });
});
