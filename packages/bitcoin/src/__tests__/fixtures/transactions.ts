import type { BitcoinTransactionInput } from '@txviz/core';

/**
 * Bitcoin test fixtures.
 *
 * These use simplified transaction structures for testing.
 * In production, users would typically provide rawHex from their wallet.
 */

/** Simple legacy P2PKH transaction */
export const legacyP2PKH: BitcoinTransactionInput = {
  version: 1,
  inputs: [
    {
      // Coinbase-like txid for testing
      txid: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
      vout: 0,
      scriptSig: '483045022100abcdef0123456789abcdef0123456789abcdef0123456789abcdef012345678902206789abcdef0123456789abcdef0123456789abcdef0123456789abcdef01234567012103abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789ab',
      sequence: 0xffffffff,
      value: 50000n, // 0.0005 BTC in satoshis
    },
  ],
  outputs: [
    {
      // P2PKH output
      value: 40000n,
      scriptPubKey: '76a91489abcdefabbaabbaabbaabbaabbaabbaabbaabba88ac',
      address: '1DxyzABCDEF1234567890ABCDEF12345678',
    },
    {
      // Change output
      value: 9000n,
      scriptPubKey: '76a91412345678901234567890123456789012345678ac88ac',
    },
  ],
  locktime: 0,
};

/** SegWit P2WPKH transaction */
export const segwitP2WPKH: BitcoinTransactionInput = {
  version: 2,
  inputs: [
    {
      txid: 'b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2',
      vout: 1,
      scriptSig: '', // Empty for native SegWit
      sequence: 0xfffffffd,
      witness: [
        '3044022034567890abcdef0123456789abcdef0123456789abcdef0123456789abcdef012302205678abcdef0123456789abcdef0123456789abcdef0123456789abcdef012345670100',
        '03abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789ab',
      ],
      value: 100000n,
    },
  ],
  outputs: [
    {
      // P2WPKH output
      value: 80000n,
      scriptPubKey: '0014abcdef0123456789abcdef0123456789abcdef01',
      address: 'bc1q4h5t6u7v8w9x0y1z2a3b4c5d6e7f8g9h0j1k2',
    },
    {
      // Change (P2WPKH)
      value: 19000n,
      scriptPubKey: '00141234567890abcdef1234567890abcdef12345678',
    },
  ],
  locktime: 800000,
};
