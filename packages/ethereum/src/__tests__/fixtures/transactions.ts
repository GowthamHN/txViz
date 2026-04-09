import type { EthereumTransaction, EIP712TypedData } from '@txviz/core';

/**
 * Test fixtures using real Ethereum transaction structures.
 * Hashes are computed from the actual serialization.
 */

/** Simple ETH transfer (EIP-1559) */
export const simpleTransfer: EthereumTransaction = {
  type: 'eip1559',
  chainId: 1n,
  nonce: 0n,
  to: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
  value: 1000000000000000000n, // 1 ETH
  data: '0x',
  gasLimit: 21000n,
  maxFeePerGas: 20000000000n, // 20 gwei
  maxPriorityFeePerGas: 1000000000n, // 1 gwei
  accessList: [],
};

/** ERC-20 transfer */
export const erc20Transfer: EthereumTransaction = {
  type: 'eip1559',
  chainId: 1n,
  nonce: 42n,
  to: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', // USDC
  value: 0n,
  // transfer(0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045, 1000000)
  data: '0xa9059cbb000000000000000000000000d8da6bf26964af9d7eed9e03e53415d37aa960450000000000000000000000000000000000000000000000000000000000989680',
  gasLimit: 65000n,
  maxFeePerGas: 30000000000n,
  maxPriorityFeePerGas: 2000000000n,
  accessList: [],
};

/** Legacy transaction */
export const legacyTransfer: EthereumTransaction = {
  type: 'legacy',
  chainId: 1n,
  nonce: 10n,
  to: '0x0000000000000000000000000000000000000001',
  value: 500000000000000000n, // 0.5 ETH
  data: '0x',
  gasLimit: 21000n,
  gasPrice: 50000000000n, // 50 gwei
};

/** Contract deployment (to = null) */
export const contractDeployment: EthereumTransaction = {
  type: 'eip1559',
  chainId: 1n,
  nonce: 100n,
  to: null,
  value: 0n,
  data: '0x6080604052348015600f57600080fd5b50', // Minimal contract bytecode
  gasLimit: 500000n,
  maxFeePerGas: 25000000000n,
  maxPriorityFeePerGas: 1500000000n,
  accessList: [],
};

/** EIP-712 typed data — Permit2 style */
export const eip712Permit: EIP712TypedData = {
  domain: {
    name: 'Uniswap Permit2',
    chainId: 1n,
    verifyingContract: '0x000000000022D473030F116dDEE9F6B43aC78BA3',
  },
  types: {
    PermitSingle: [
      { name: 'details', type: 'PermitDetails' },
      { name: 'spender', type: 'address' },
      { name: 'sigDeadline', type: 'uint256' },
    ],
    PermitDetails: [
      { name: 'token', type: 'address' },
      { name: 'amount', type: 'uint160' },
      { name: 'expiration', type: 'uint48' },
      { name: 'nonce', type: 'uint48' },
    ],
  },
  primaryType: 'PermitSingle',
  message: {
    details: {
      token: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48',
      amount: 1000000n,
      expiration: 1700000000n,
      nonce: 0n,
    },
    spender: '0x3fC91A3afd70395Cd496C647d5a6CC9D4B2b7FAD',
    sigDeadline: 1700000000n,
  },
};
