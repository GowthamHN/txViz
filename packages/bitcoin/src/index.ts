export { bitcoinPlugin } from './plugin.js';
export { serializeBitcoinTransaction, serializeWithWitness } from './serializer.js';
export { hashBitcoinTransaction, doubleSha256, reverseBytes, computeLegacySighash, computeSegWitSighash } from './hasher.js';
export { decodeBitcoinTransaction } from './decoder.js';
export { parseRawBitcoinHex } from './deserializer.js';
// Note: parseRawBitcoinHex auto-detects PSBT vs raw transaction
export { detectScriptType, hasWitness, deriveAddress } from './types.js';
export type { ScriptType } from './types.js';
