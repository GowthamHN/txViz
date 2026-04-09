# txViz

**Know what you're signing before you sign it.**

**[Try it live](https://tx-viz-web.vercel.app/)**

txViz is an open-source TypeScript library and web tool that decodes and verifies raw blockchain transactions. Paste the raw bytes your wallet is asking you to sign, and txViz shows you exactly what the transaction does — in plain English.

## The Problem

When a wallet asks you to sign a transaction, you typically see a hex blob like:

```
02f870018203e88459682f008504a817c80082520894d8da6bf26964af9d7eed9e03e53415d37aa9604588016345785d8a000080c0
```

What does this actually do? Is it sending your tokens to the right address? Is the amount correct? Is it calling a malicious contract? You have no way to know without decoding it.

## The Solution

txViz takes that hex blob and shows you:

```
Type:          EIP-1559 (Fee Market)
Chain ID:      Ethereum Mainnet (1)
To:            0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045
Value:         0.1 ETH
Gas Limit:     21000
Max Fee:       20 gwei
```

For Ethereum and Bitcoin, it also **verifies** that the hash you're asked to sign actually corresponds to this transaction — catching any tampering between what you see and what you'd sign.

## Quick Start

```bash
npm install @txviz/core @txviz/ethereum @txviz/bitcoin @txviz/solana
```

### Verify an Ethereum Transaction

```typescript
import { verify } from '@txviz/core';
import { ethereumPlugin, parseRawEthereumHex } from '@txviz/ethereum';

// Parse the raw hex your wallet shows you
const tx = parseRawEthereumHex('02f870018203e88459682f00...');

const result = await verify({
  chain: 'ethereum',
  transaction: tx,
  expectedHash: '0xabc123...the_hash_you_are_asked_to_sign',
}, { plugins: [ethereumPlugin] });

if (result.verified) {
  console.log('Transaction verified:', result.decoded.summary);
  // "Transfer 0.1 ETH to 0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045"

  for (const field of result.decoded.fields) {
    console.log(`${field.label}: ${field.value}`);
  }
} else {
  console.error('HASH MISMATCH — DO NOT SIGN');
}
```

### Decode a Solana Transaction

Solana signs raw message bytes — no separate hash. Just decode:

```typescript
import { parseRawSolanaMessage } from '@txviz/solana';
import { solanaPlugin } from '@txviz/solana';

const tx = parseRawSolanaMessage('base58_or_hex_message_bytes...');
const decoded = await solanaPlugin.decode(tx);

console.log(decoded.summary);
// "Transfers SOL from one account to another, fee payer: 9WzDXw..."

for (const field of decoded.fields) {
  console.log(`${field.label}: ${field.value}`);
}
```

### Verify a Bitcoin Transaction

```typescript
import { verify } from '@txviz/core';
import { bitcoinPlugin, parseRawBitcoinHex } from '@txviz/bitcoin';

const tx = parseRawBitcoinHex('0100000001ab286d4a...');

const result = await verify({
  chain: 'bitcoin',
  transaction: tx,
  expectedHash: '0x935f516a...the_sighash',
}, { plugins: [bitcoinPlugin] });
```

For Bitcoin SegWit transactions, the sighash requires UTXO data (the value and scriptPubKey of the output being spent). You can provide this via the `prevScriptPubKey` and `value` fields on each input:

```typescript
const tx = parseRawBitcoinHex('0100000001...');

// Enrich with UTXO data (from your own node or a block explorer)
const enriched = {
  ...tx,
  inputs: tx.inputs.map(input => ({
    ...input,
    value: 50000n,                                    // satoshis
    prevScriptPubKey: '0014389c52e650ea88ae...',      // previous output script
  })),
};

const result = await verify({
  chain: 'bitcoin',
  transaction: enriched,
  expectedHash: '0x935f516a...',
}, { plugins: [bitcoinPlugin] });
```

## Web UI

**[https://tx-viz-web.vercel.app](https://tx-viz-web.vercel.app/)**

Or run locally:

```bash
cd packages/web
npx vite
```

Open `http://localhost:5173` and:

1. **Select a chain** (Ethereum, Bitcoin, or Solana)
2. **Paste the raw transaction** — hex, RLP, PSBT, base58, JSON — the UI auto-detects the format
3. **Enter the expected hash** (Ethereum/Bitcoin) or just click **Decode** (Solana)
4. See the full decoded transaction with all fields

**Bitcoin-specific:** A "Fetch UTXO from mempool.space" button optionally retrieves the previous output data needed for SegWit sighash verification. The fetched data is shown transparently so you can verify it.

**Solana-specific:** Only one input needed — paste the message bytes and click "Decode Transaction". No hash field required since Solana signs the raw message bytes directly.

## Supported Input Formats

| Chain | Format | Example |
|-------|--------|---------|
| **Ethereum** | 0x-prefixed RLP hex | `0x02f870018203e8...` |
| | Bare hex (no 0x) | `02f870018203e8...` |
| | Go `EncodeRLP` output (RLP-string-wrapped) | `b602f4010685...` |
| | Double-hex-encoded | `3078303266...` |
| | Base64-encoded RLP | `AvhwAYID6I...` |
| | JSON structured object | `{"type":"eip1559",...}` |
| | EIP-712 typed data (JSON) | `{"primaryType":"Permit",...}` |
| **Bitcoin** | Raw transaction hex | `0100000001ab28...` |
| | PSBT hex (BIP-174) | `70736274ff01...` |
| | PSBT base64 | `cHNidP8BAF...` |
| | JSON structured object | `{"version":1,...}` |
| **Solana** | 0x-prefixed hex | `0x010001037e8c...` |
| | Base58-encoded message | `3Dq7xMAxYb...` |
| | JSON structured object | `{"feePayer":"9WzD...",...}` |

## What Gets Decoded

### Ethereum

- **Transaction types:** Legacy, EIP-2930 (access list), EIP-1559 (fee market), EIP-4844 (blob)
- **Fields:** chain ID (named), nonce, to, value, gas limit, gas price / max fees, access list, calldata
- **Calldata decoding:** ERC-20 (transfer, approve, transferFrom), ERC-721 (safeTransferFrom, setApprovalForAll), ERC-1155 (safeTransferFrom, safeBatchTransferFrom), plus 4byte.directory lookup for unknown selectors
- **EIP-712:** Domain, primary type, all typed message fields
- **Contract deployment** detection

### Bitcoin

- **Transaction types:** Legacy, SegWit (BIP-141)
- **Fields:** version, inputs (txid:vout, scriptSig, sequence, witness), outputs (value, scriptPubKey, derived address), locktime, fee
- **Script types:** P2PKH, P2SH, P2WPKH, P2WSH, P2TR, OP_RETURN
- **Address derivation:** bech32 (bc1q), bech32m (bc1p), base58check (1..., 3...)
- **PSBT parsing** (BIP-174) with UTXO extraction
- **Sighash computation:** Legacy sighash, BIP-143 SegWit sighash

### Solana

- **System Program:** CreateAccount, Assign, Transfer, AdvanceNonceAccount, WithdrawNonceAccount, InitializeNonceAccount, Allocate, and more — with plain-English descriptions and labeled account roles
- **Token Program:** Transfer, TransferChecked, Approve, Revoke, MintTo, Burn, CloseAccount
- **Known programs:** System, Token, Token-2022, Associated Token Account, Metadata, Compute Budget, Vote, Stake, Memo, Jupiter v6
- **Account metadata:** signer/writable flags with named roles (e.g., "From", "To", "Nonce Authority")

## Architecture

```
@txviz/core          Zero dependencies. Types, verify pipeline, security utils.
@txviz/ethereum      Uses viem. Serialization, keccak256, ABI decoding, EIP-712.
@txviz/bitcoin       Zero chain deps. Custom binary parsers, double SHA-256, BIP-143.
@txviz/solana        Zero chain deps. Custom binary parsers, base58, compact-u16.
@txviz/web           Vite + vanilla TypeScript. The web UI.
```

The verification pipeline:

```
Input (raw hex / JSON)
  -> Chain plugin: serialize to canonical wire format
  -> Chain plugin: hash (keccak256 / double-SHA256 / identity)
  -> Core: constant-time compare against expected hash
  -> Chain plugin: decode to human-readable fields
  -> Result: verified/unverified + decoded fields + warnings
```

Each chain is a plugin implementing the `ChainPlugin` interface. The core has zero runtime dependencies. Chain plugins are tree-shakeable — only bundle what you use.

## Security

This is a security-critical library. Key measures:

- **Constant-time hash comparison** — Uses `crypto.timingSafeEqual` (Node.js) or XOR accumulation (browser). Never short-circuits.
- **No private keys** — The library never handles, stores, or transmits private keys. It only verifies and decodes.
- **Display string sanitization** — Strips control characters, bidirectional overrides, zero-width characters. Prevents display attacks.
- **Input validation** — Strict hex format, address length, BigInt range checks at every boundary.
- **Client-side only** — All verification happens locally. No transaction data is sent to any server (except the optional Bitcoin UTXO fetch from mempool.space, which the user explicitly triggers).
- **Unverified data labeling** — When a hash doesn't match, decoded fields are still shown but clearly marked as "unverified" with visual distinction.
- **Helpful error messages** — Invalid inputs get specific guidance (e.g., "This looks like a transaction hash, not a serialized transaction").

## Packages

| Package | Size | Dependencies |
|---------|------|-------------|
| `@txviz/core` | 13 KB types, 9 KB runtime | None |
| `@txviz/ethereum` | 20 KB | `viem` |
| `@txviz/bitcoin` | 16 KB | None |
| `@txviz/solana` | 15 KB | None |
| `@txviz/web` | 38 KB gzipped | All of the above |

## Development

```bash
git clone <repo>
cd txViz
npm install --prefer-offline

# Run all 94 tests
npx vitest run

# Build all packages
npm run build --workspaces

# Start the web UI dev server
npm run dev --workspace=packages/web
```

### Project Structure

```
txViz/
  packages/
    core/           Types, verify pipeline, security utils, display formatters
    ethereum/       EVM plugin: RLP, keccak256, ABI, EIP-712, deserializer
    bitcoin/        BTC plugin: wire format, SHA-256d, sighash, PSBT, bech32
    solana/         SOL plugin: compact-u16, base58, message format, instruction decoding
    web/            Vite web UI
```

## License

MIT
