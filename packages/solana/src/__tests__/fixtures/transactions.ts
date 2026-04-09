import type { SolanaTransactionInput } from '@txviz/core';

/**
 * Solana test fixtures.
 */

/** Simple SOL transfer */
export const solTransfer: SolanaTransactionInput = {
  feePayer: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  recentBlockhash: '4nWYf6GhfFkHao4wqaHLkChzXBr8e8EZBySxjR4vGrkG',
  instructions: [
    {
      programId: '11111111111111111111111111111111',
      accounts: [
        {
          pubkey: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          isSigner: true,
          isWritable: true,
        },
        {
          pubkey: 'FPPUpqUMFHvkHSNrgJjKDbNq7am69CwBjpGQCnGPrJtQ',
          isSigner: false,
          isWritable: true,
        },
      ],
      // System Program Transfer: type (4 bytes LE) + lamports (8 bytes LE)
      // Type 2 = Transfer, amount = 1000000000 lamports (1 SOL)
      // 1000000000 = 0x3B9ACA00, little-endian 8 bytes: 00 CA 9A 3B 00 00 00 00
      data: '0x0200000000ca9a3b00000000',
    },
  ],
};

/** SPL Token transfer */
export const splTokenTransfer: SolanaTransactionInput = {
  feePayer: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  recentBlockhash: '6Ds9DxmLpXQGJx3mSUaXYRWKAPaPRNpKJqPfC5wqEHyZ',
  instructions: [
    {
      programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA',
      accounts: [
        {
          pubkey: 'HN7cABqLq46Es1jh92dQQisAq662SmxELLLsHHe4YWrH',
          isSigner: false,
          isWritable: true,
        },
        {
          pubkey: '2wmVCSfPxGPjrnMMn7rchp4uaeoTqN39mXFC2kPdBJkn',
          isSigner: false,
          isWritable: true,
        },
        {
          pubkey: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          isSigner: true,
          isWritable: false,
        },
      ],
      // Token Transfer: type (1 byte) + amount (8 bytes LE)
      // Type 3 = Transfer, amount = 1000000 (1 USDC with 6 decimals)
      data: '0x0340420f0000000000',
    },
  ],
};

/** Multi-instruction transaction */
export const multiInstruction: SolanaTransactionInput = {
  feePayer: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
  recentBlockhash: '8jQxWrCyKUuMnSBLFD5rVm5i9jkNQSKwRPM7fKDYQHcA',
  instructions: [
    {
      // Compute budget - set compute unit limit
      programId: 'ComputeBudget111111111111111111111111111111',
      accounts: [],
      data: '0x02c0d40100',
    },
    {
      // SOL transfer
      programId: '11111111111111111111111111111111',
      accounts: [
        {
          pubkey: '9WzDXwBbmkg8ZTbNMqUxvQRAyrZzDsGYdLVL9zYtAWWM',
          isSigner: true,
          isWritable: true,
        },
        {
          pubkey: 'FPPUpqUMFHvkHSNrgJjKDbNq7am69CwBjpGQCnGPrJtQ',
          isSigner: false,
          isWritable: true,
        },
      ],
      data: '0x0200000000ca9a3b00000000',
    },
  ],
};
