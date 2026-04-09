import { describe, it, expect } from 'vitest';
import { decodeEthereumTransaction } from '../decoder.js';
import { simpleTransfer, erc20Transfer, contractDeployment } from './fixtures/transactions.js';

describe('decodeEthereumTransaction', () => {
  it('should decode a simple ETH transfer', async () => {
    const decoded = await decodeEthereumTransaction(simpleTransfer);

    expect(decoded.chain).toBe('ethereum');
    expect(decoded.type).toContain('EIP-1559');
    expect(decoded.summary).toContain('Transfer');
    expect(decoded.summary).toContain('ETH');

    // Check fields
    const toField = decoded.fields.find((f) => f.label === 'To');
    expect(toField?.value).toBe('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');

    const valueField = decoded.fields.find((f) => f.label === 'Value');
    expect(valueField?.value).toContain('1');
    expect(valueField?.value).toContain('ETH');

    const chainField = decoded.fields.find((f) => f.label === 'Chain ID');
    expect(chainField?.value).toContain('Mainnet');
  });

  it('should decode an ERC-20 transfer', async () => {
    const decoded = await decodeEthereumTransaction(erc20Transfer);

    // Should detect ERC-20 transfer function
    expect(decoded.summary).toContain('ERC-20');
    expect(decoded.summary).toContain('transfer');

    // Value should be 0 (tokens sent via calldata, not value)
    const valueField = decoded.fields.find((f) => f.label === 'Value');
    expect(valueField?.value).toContain('0');
  });

  it('should decode a contract deployment', async () => {
    const decoded = await decodeEthereumTransaction(contractDeployment);

    const toField = decoded.fields.find((f) => f.label === 'To');
    expect(toField?.value).toBe('Contract Deployment');
    expect(toField?.warning).toBeDefined();

    expect(decoded.summary).toContain('Deploy');
  });

  it('should include raw hex in decoded output', async () => {
    const decoded = await decodeEthereumTransaction(simpleTransfer);
    expect(decoded.rawHex).toMatch(/^0x/);
    expect(decoded.rawHex.length).toBeGreaterThan(10);
  });
});
