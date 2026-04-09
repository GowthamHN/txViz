# @txviz/bitcoin

Bitcoin transaction verification plugin for txViz. Decodes raw transactions (legacy and SegWit), PSBTs (BIP-174), and computes sighashes (legacy and BIP-143 SegWit).

Derives addresses from scriptPubKey (bech32, bech32m, base58check). Zero chain-specific dependencies — all binary parsing is built from scratch.

See the [main txViz README](https://github.com/GowthamHN/txViz#readme) for full documentation and usage examples.
