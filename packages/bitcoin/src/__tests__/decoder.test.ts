import { describe, it, expect } from 'vitest';
import { decodeBitcoinTransaction } from '../decoder.js';
import { legacyP2PKH, segwitP2WPKH } from './fixtures/transactions.js';

describe('decodeBitcoinTransaction', () => {
  it('should decode a legacy transaction', () => {
    const decoded = decodeBitcoinTransaction(legacyP2PKH);

    expect(decoded.chain).toBe('bitcoin');
    expect(decoded.type).toContain('Legacy');

    const formatField = decoded.fields.find((f) => f.label === 'Format');
    expect(formatField?.value).toBe('Legacy');

    const inputsField = decoded.fields.find((f) => f.label === 'Inputs');
    expect(inputsField?.value).toBe('1 input(s)');

    const outputsField = decoded.fields.find((f) => f.label === 'Outputs');
    expect(outputsField?.value).toBe('2 output(s)');
  });

  it('should decode a SegWit transaction', () => {
    const decoded = decodeBitcoinTransaction(segwitP2WPKH);

    expect(decoded.type).toContain('SegWit');

    const formatField = decoded.fields.find((f) => f.label === 'Format');
    expect(formatField?.value).toBe('SegWit');
  });

  it('should calculate fee when input values are known', () => {
    const decoded = decodeBitcoinTransaction(legacyP2PKH);

    const feeField = decoded.fields.find((f) => f.label === 'Fee');
    expect(feeField).toBeDefined();
    // Fee = 50000 - 40000 - 9000 = 1000 satoshis
    expect(feeField?.rawValue).toBe('1000');
  });

  it('should show locktime when non-zero', () => {
    const decoded = decodeBitcoinTransaction(segwitP2WPKH);

    const locktimeField = decoded.fields.find((f) => f.label === 'Locktime');
    expect(locktimeField).toBeDefined();
    expect(locktimeField?.value).toContain('Block 800000');
  });

  it('should include address when available', () => {
    const decoded = decodeBitcoinTransaction(legacyP2PKH);

    const addrField = decoded.fields.find((f) => f.label === 'Output 0 Address');
    expect(addrField?.value).toBe('1DxyzABCDEF1234567890ABCDEF12345678');
  });

  it('should include raw hex', () => {
    const decoded = decodeBitcoinTransaction(legacyP2PKH);
    expect(decoded.rawHex).toMatch(/^0x/);
  });

  it('should detect script types', () => {
    const decoded = decodeBitcoinTransaction(legacyP2PKH);

    const output0Type = decoded.fields.find((f) => f.label === 'Output 0 Type');
    expect(output0Type?.value).toBe('P2PKH');
  });

  it('should detect P2WPKH script type for SegWit outputs', () => {
    const decoded = decodeBitcoinTransaction(segwitP2WPKH);

    const output0Type = decoded.fields.find((f) => f.label === 'Output 0 Type');
    expect(output0Type?.value).toBe('P2WPKH');
  });
});
