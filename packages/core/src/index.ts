// ── Main API ───────────────────────────────────────────────────────
export { verify } from './verify.js';

// ── Types ──────────────────────────────────────────────────────────
export type {
  // Core
  Chain,
  ChainPlugin,
  VerifyInput,
  VerifyOptions,
  VerifyResult,
  // Decoded output
  DecodedTransaction,
  DecodedField,
  FieldType,
  // Warnings & validation
  Warning,
  WarningSeverity,
  ValidationError,
  ValidationResult,
  // Ethereum types
  EthereumTransaction,
  EthereumTransactionType,
  EthereumLegacyTransaction,
  EthereumEIP1559Transaction,
  EthereumEIP2930Transaction,
  EthereumEIP4844Transaction,
  EthereumAccessListEntry,
  EthereumVerifyInput,
  // EIP-712
  EIP712Domain,
  EIP712Types,
  EIP712TypedData,
  // Bitcoin types
  BitcoinTransactionInput,
  BitcoinInput,
  BitcoinOutput,
  BitcoinVerifyInput,
  // Solana types
  SolanaTransactionInput,
  SolanaInstruction,
  SolanaAccountMeta,
  SolanaVerifyInput,
} from './types.js';

// ── Errors ─────────────────────────────────────────────────────────
export {
  TxVizError,
  UnsupportedChainError,
  ValidationFailedError,
  SerializationError,
} from './errors.js';

// ── Security utilities ─────────────────────────────────────────────
export { constantTimeEqual } from './security/constant-time.js';

// ── Utils ──────────────────────────────────────────────────────────
export { hexToBytes, bytesToHex, normalizeHex } from './utils/hex.js';
export {
  formatValue,
  formatDecimal,
  truncateAddress,
  formatGas,
  formatGasPrice,
} from './utils/display.js';
export {
  isValidHex,
  validateEthereumAddress,
  validateHash32,
  validateNonNegativeBigInt,
  validateUint256,
  sanitizeDisplayString,
  hasCalldata,
  generateCommonWarnings,
} from './security/input-validation.js';
