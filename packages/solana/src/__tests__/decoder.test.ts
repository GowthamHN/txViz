import { describe, it, expect } from 'vitest';
import { decodeSolanaTransaction } from '../decoder.js';
import { solTransfer, splTokenTransfer, multiInstruction } from './fixtures/transactions.js';

describe('decodeSolanaTransaction', () => {
  it('should decode a SOL transfer', () => {
    const decoded = decodeSolanaTransaction(solTransfer);

    expect(decoded.chain).toBe('solana');
    expect(decoded.type).toBe('Solana Transaction');

    const feePayer = decoded.fields.find((f) => f.label === 'Fee Payer');
    expect(feePayer?.value).toBe('9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM');

    // Should identify System Program
    const program = decoded.fields.find((f) => f.label === 'Instruction 0 Program');
    expect(program?.value).toBe('System Program');

    // Should identify Transfer action with description
    const action = decoded.fields.find((f) => f.label === 'Instruction 0 Action');
    expect(action?.value).toBe('Transfer');

    const description = decoded.fields.find((f) => f.label === 'Instruction 0 Description');
    expect(description?.value).toContain('Transfers SOL');

    // Should decode amount
    const amount = decoded.fields.find((f) => f.label === 'Instruction 0 Amount');
    expect(amount).toBeDefined();
    expect(amount?.value).toContain('SOL');
  });

  it('should decode an SPL token transfer', () => {
    const decoded = decodeSolanaTransaction(splTokenTransfer);

    const program = decoded.fields.find((f) => f.label === 'Instruction 0 Program');
    expect(program?.value).toBe('Token Program');

    const action = decoded.fields.find((f) => f.label === 'Instruction 0 Action');
    expect(action?.value).toBe('Transfer');

    const amount = decoded.fields.find((f) => f.label === 'Instruction 0 Amount');
    expect(amount).toBeDefined();
    expect(amount?.warning).toContain('token decimals');
  });

  it('should decode a multi-instruction transaction', () => {
    const decoded = decodeSolanaTransaction(multiInstruction);

    const instructions = decoded.fields.find((f) => f.label === 'Instructions');
    expect(instructions?.value).toBe('2 instruction(s)');

    const program0 = decoded.fields.find((f) => f.label === 'Instruction 0 Program');
    expect(program0?.value).toBe('Compute Budget');

    const program1 = decoded.fields.find((f) => f.label === 'Instruction 1 Program');
    expect(program1?.value).toBe('System Program');
  });

  it('should include labeled accounts for known instructions', () => {
    const decoded = decodeSolanaTransaction(solTransfer);

    // Transfer instruction should have "From" and "To" account labels
    const fromAccount = decoded.fields.find((f) => f.label === 'Instruction 0 From');
    expect(fromAccount).toBeDefined();
    expect(fromAccount?.value).toContain('signer');
    expect(fromAccount?.value).toContain('writable');

    const toAccount = decoded.fields.find((f) => f.label === 'Instruction 0 To');
    expect(toAccount).toBeDefined();
    expect(toAccount?.value).toContain('writable');
  });

  it('should include raw hex', () => {
    const decoded = decodeSolanaTransaction(solTransfer);
    expect(decoded.rawHex).toMatch(/^0x/);
  });

  it('should include meaningful summary', () => {
    const decoded = decodeSolanaTransaction(solTransfer);
    expect(decoded.summary).toContain('Transfers SOL');
    expect(decoded.summary).toContain('fee payer');
  });
});
