import { describe, it, expect } from 'vitest';
import { constantTimeEqual } from '../security/constant-time.js';

describe('constantTimeEqual', () => {
  it('should return true for identical arrays', () => {
    const a = new Uint8Array([1, 2, 3, 4, 5]);
    const b = new Uint8Array([1, 2, 3, 4, 5]);
    expect(constantTimeEqual(a, b)).toBe(true);
  });

  it('should return false for different arrays', () => {
    const a = new Uint8Array([1, 2, 3, 4, 5]);
    const b = new Uint8Array([1, 2, 3, 4, 6]);
    expect(constantTimeEqual(a, b)).toBe(false);
  });

  it('should return false for different lengths', () => {
    const a = new Uint8Array([1, 2, 3]);
    const b = new Uint8Array([1, 2, 3, 4]);
    expect(constantTimeEqual(a, b)).toBe(false);
  });

  it('should return true for empty arrays', () => {
    const a = new Uint8Array([]);
    const b = new Uint8Array([]);
    expect(constantTimeEqual(a, b)).toBe(true);
  });

  it('should handle 32-byte hashes correctly', () => {
    const a = new Uint8Array(32).fill(0xab);
    const b = new Uint8Array(32).fill(0xab);
    expect(constantTimeEqual(a, b)).toBe(true);

    const c = new Uint8Array(32).fill(0xab);
    c[31] = 0xac; // Differ only in last byte
    expect(constantTimeEqual(a, c)).toBe(false);
  });

  it('should detect difference in first byte', () => {
    const a = new Uint8Array(32).fill(0x00);
    const b = new Uint8Array(32).fill(0x00);
    b[0] = 0x01;
    expect(constantTimeEqual(a, b)).toBe(false);
  });

  it('should detect difference in middle byte', () => {
    const a = new Uint8Array(32).fill(0xff);
    const b = new Uint8Array(32).fill(0xff);
    b[16] = 0xfe;
    expect(constantTimeEqual(a, b)).toBe(false);
  });
});
