import { describe, it, expect } from 'vitest';
import { hexToBytes, bytesToHex, normalizeHex, hexEqual } from '../utils/hex.js';

describe('hexToBytes', () => {
  it('should convert 0x-prefixed hex to bytes', () => {
    const bytes = hexToBytes('0xdeadbeef');
    expect(bytes).toEqual(new Uint8Array([0xde, 0xad, 0xbe, 0xef]));
  });

  it('should convert non-prefixed hex to bytes', () => {
    const bytes = hexToBytes('deadbeef');
    expect(bytes).toEqual(new Uint8Array([0xde, 0xad, 0xbe, 0xef]));
  });

  it('should handle empty hex', () => {
    expect(hexToBytes('0x')).toEqual(new Uint8Array([]));
    expect(hexToBytes('')).toEqual(new Uint8Array([]));
  });

  it('should handle single byte', () => {
    expect(hexToBytes('0xff')).toEqual(new Uint8Array([0xff]));
  });

  it('should handle 32-byte hash', () => {
    const hash = '0x' + 'ab'.repeat(32);
    const bytes = hexToBytes(hash);
    expect(bytes.length).toBe(32);
    expect(bytes[0]).toBe(0xab);
    expect(bytes[31]).toBe(0xab);
  });

  it('should throw on odd-length hex', () => {
    expect(() => hexToBytes('0xabc')).toThrow('odd length');
  });

  it('should throw on invalid characters', () => {
    expect(() => hexToBytes('0xgghh')).toThrow('non-hex characters');
  });
});

describe('bytesToHex', () => {
  it('should convert bytes to 0x-prefixed hex', () => {
    const hex = bytesToHex(new Uint8Array([0xde, 0xad, 0xbe, 0xef]));
    expect(hex).toBe('0xdeadbeef');
  });

  it('should handle empty array', () => {
    expect(bytesToHex(new Uint8Array([]))).toBe('0x');
  });

  it('should pad single-digit bytes', () => {
    const hex = bytesToHex(new Uint8Array([0x01, 0x0a, 0x00]));
    expect(hex).toBe('0x010a00');
  });
});

describe('normalizeHex', () => {
  it('should lowercase and add 0x prefix', () => {
    expect(normalizeHex('DEADBEEF')).toBe('0xdeadbeef');
    expect(normalizeHex('0xDEADBEEF')).toBe('0xdeadbeef');
    expect(normalizeHex('0xdeadbeef')).toBe('0xdeadbeef');
  });
});

describe('hexEqual', () => {
  it('should compare hex strings case-insensitively', () => {
    expect(hexEqual('0xDeAdBeEf', '0xdeadbeef')).toBe(true);
    expect(hexEqual('DeAdBeEf', '0xdeadbeef')).toBe(true);
    expect(hexEqual('0xdead', '0xbeef')).toBe(false);
  });
});
