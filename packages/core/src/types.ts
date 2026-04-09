// ── Chain identifiers ──────────────────────────────────────────────

export type Chain = 'ethereum' | 'bitcoin' | 'solana';

// ── Field types for decoded output ─────────────────────────────────

export type FieldType = 'address' | 'value' | 'data' | 'number' | 'text';

// ── Warning severity ───────────────────────────────────────────────

export type WarningSeverity = 'info' | 'warning' | 'critical';

export interface Warning {
  readonly message: string;
  readonly severity: WarningSeverity;
}

// ── Decoded transaction output ─────────────────────────────────────

export interface DecodedField {
  readonly label: string;
  readonly value: string;
  readonly rawValue: string;
  readonly type: FieldType;
  readonly warning?: string | undefined;
}

export interface DecodedTransaction {
  readonly chain: Chain;
  readonly type: string;
  readonly summary: string;
  readonly fields: readonly DecodedField[];
  readonly rawHex: string;
}

// ── Validation ─────────────────────────────────────────────────────

export interface ValidationError {
  readonly field: string;
  readonly message: string;
}

export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: readonly ValidationError[];
  readonly warnings: readonly Warning[];
}

// ── Chain plugin interface ─────────────────────────────────────────

/**
 * Each chain implements this interface to provide serialization,
 * hashing, decoding, and validation for its transaction format.
 *
 * The generic parameter `TInput` represents the chain-specific
 * transaction input type.
 */
export interface ChainPlugin<TInput = unknown> {
  readonly chain: Chain;

  /**
   * Validate the transaction input structure and field values.
   * Must be called before serialize/hash/decode.
   */
  validateInput(input: TInput): ValidationResult;

  /**
   * Serialize the transaction into its canonical wire format.
   * This produces the exact bytes that would be hashed for signing.
   */
  serialize(input: TInput): Uint8Array;

  /**
   * Hash the serialized bytes using the chain's hashing algorithm.
   * Ethereum: keccak256, Bitcoin: double SHA-256, Solana: identity (Ed25519 signs message directly)
   *
   * May return a Promise for chains that require async hashing (e.g., Bitcoin
   * uses Web Crypto API's SHA-256 which is async in browsers).
   */
  hash(serialized: Uint8Array): Uint8Array | Promise<Uint8Array>;

  /**
   * Decode the transaction into human-readable form.
   * Only called after verification succeeds.
   */
  decode(input: TInput): Promise<DecodedTransaction>;
}

// ── Ethereum-specific input types ──────────────────────────────────

export type EthereumTransactionType =
  | 'legacy'
  | 'eip2930'
  | 'eip1559'
  | 'eip4844';

export interface EthereumAccessListEntry {
  readonly address: string;
  readonly storageKeys: readonly string[];
}

interface EthereumTransactionBase {
  readonly chainId: bigint;
  readonly nonce: bigint;
  readonly to: string | null;
  readonly value: bigint;
  readonly data: string;
  readonly gasLimit: bigint;
}

export interface EthereumLegacyTransaction extends EthereumTransactionBase {
  readonly type: 'legacy';
  readonly gasPrice: bigint;
}

export interface EthereumEIP2930Transaction extends EthereumTransactionBase {
  readonly type: 'eip2930';
  readonly gasPrice: bigint;
  readonly accessList: readonly EthereumAccessListEntry[];
}

export interface EthereumEIP1559Transaction extends EthereumTransactionBase {
  readonly type: 'eip1559';
  readonly maxFeePerGas: bigint;
  readonly maxPriorityFeePerGas: bigint;
  readonly accessList: readonly EthereumAccessListEntry[];
}

export interface EthereumEIP4844Transaction extends EthereumTransactionBase {
  readonly type: 'eip4844';
  readonly maxFeePerGas: bigint;
  readonly maxPriorityFeePerGas: bigint;
  readonly accessList: readonly EthereumAccessListEntry[];
  readonly maxFeePerBlobGas: bigint;
  readonly blobVersionedHashes: readonly string[];
}

export type EthereumTransaction =
  | EthereumLegacyTransaction
  | EthereumEIP2930Transaction
  | EthereumEIP1559Transaction
  | EthereumEIP4844Transaction;

// ── EIP-712 Typed Data ─────────────────────────────────────────────

export interface EIP712Domain {
  readonly name?: string | undefined;
  readonly version?: string | undefined;
  readonly chainId?: bigint | undefined;
  readonly verifyingContract?: string | undefined;
  readonly salt?: string | undefined;
}

export interface EIP712Types {
  readonly [typeName: string]: readonly {
    readonly name: string;
    readonly type: string;
  }[];
}

export interface EIP712TypedData {
  readonly domain: EIP712Domain;
  readonly types: EIP712Types;
  readonly primaryType: string;
  readonly message: Readonly<Record<string, unknown>>;
}

// ── Ethereum verify input (discriminated by presence of transaction vs typedData) ──

export type EthereumVerifyInput =
  | {
      readonly chain: 'ethereum';
      readonly transaction: EthereumTransaction;
      readonly expectedHash: string;
      readonly abi?: readonly unknown[] | undefined;
    }
  | {
      readonly chain: 'ethereum';
      readonly typedData: EIP712TypedData;
      readonly expectedHash: string;
    };

// ── Bitcoin-specific input types ───────────────────────────────────

export interface BitcoinInput {
  readonly txid: string;
  readonly vout: number;
  readonly scriptSig: string;
  readonly sequence: number;
  readonly witness?: readonly string[] | undefined;
  /** Value of this input in satoshis (needed for fee calculation) */
  readonly value?: bigint | undefined;
  /**
   * The scriptPubKey of the previous output being spent.
   * Required for sighash computation (the hash that actually gets signed).
   * Without this, only TXID verification is possible.
   */
  readonly prevScriptPubKey?: string | undefined;
}

export interface BitcoinOutput {
  readonly value: bigint;
  readonly scriptPubKey: string;
  readonly address?: string | undefined;
}

export interface BitcoinTransactionInput {
  readonly version: number;
  readonly inputs: readonly BitcoinInput[];
  readonly outputs: readonly BitcoinOutput[];
  readonly locktime: number;
  /**
   * If provided, the library will use this raw hex directly for
   * serialization instead of reconstructing from fields.
   * The fields above are still used for decoding/display.
   */
  readonly rawHex?: string | undefined;
}

export interface BitcoinVerifyInput {
  readonly chain: 'bitcoin';
  readonly transaction: BitcoinTransactionInput;
  readonly expectedHash: string;
}

// ── Solana-specific input types ────────────────────────────────────

export interface SolanaAccountMeta {
  readonly pubkey: string;
  readonly isSigner: boolean;
  readonly isWritable: boolean;
}

export interface SolanaInstruction {
  readonly programId: string;
  readonly accounts: readonly SolanaAccountMeta[];
  readonly data: string; // base58 or hex encoded
}

export interface SolanaTransactionInput {
  readonly feePayer: string;
  readonly recentBlockhash: string;
  readonly instructions: readonly SolanaInstruction[];
  /**
   * If provided, the library will use this raw serialized message
   * directly instead of reconstructing from fields.
   */
  readonly serializedMessage?: string | undefined;
}

export interface SolanaVerifyInput {
  readonly chain: 'solana';
  readonly transaction: SolanaTransactionInput;
  readonly expectedHash: string;
}

// ── Unified verify input ───────────────────────────────────────────

export type VerifyInput =
  | EthereumVerifyInput
  | BitcoinVerifyInput
  | SolanaVerifyInput;

// ── Verify result ──────────────────────────────────────────────────

export interface VerifyResult {
  readonly verified: boolean;
  readonly computedHash: string;
  readonly expectedHash: string;
  readonly decoded: DecodedTransaction | null;
  readonly chain: Chain;
  readonly warnings: readonly Warning[];
}

// ── Plugin options ─────────────────────────────────────────────────

export interface VerifyOptions {
  readonly plugins: readonly ChainPlugin[];
}
