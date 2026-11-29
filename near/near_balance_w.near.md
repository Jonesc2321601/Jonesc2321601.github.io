# NEAR balance — account `w.near`

**Short answer: `w.near` holds 47.84881713573509840530095 NEAR.** At the time of this check that was
about **144.03 USD**, using a NEAR price of 3.01 USD from CoinGecko's public price endpoint.

## The numbers, as reported by the chain

| Field | Value |
|---|---|
| Account | `w.near` |
| Balance (yoctoNEAR, raw `amount`) | `47848817135735098405300950` |
| Balance (NEAR) | `47.84881713573509840530095` |
| Locked (staked / locked) | `0` yoctoNEAR |
| Storage used | `182` bytes |
| Storage paid at block | `0` |
| Block height read | `226587180` |
| Block hash | `4m4jfbuxBrdF7y8UJtb4qroAa9rGyXDbPH1jUg7YHRM8` |
| Contract code hash | `11111111111111111111111111111111` (all-ones = **no contract deployed**) |

## What that means in plain English

The account exists, it is not a smart-contract account — the code hash is the all-ones placeholder
NEAR uses for a plain account, so nothing is executing on it — and none of the balance is locked, so
the whole 47.8488 NEAR is liquid.

Two details worth knowing when reading the raw number:

- NEAR has **24 decimal places**, so the integer `47848817135735098405300950` is not "47 million".
  Move the decimal point 24 places to the left and you get 47.8488 NEAR. Reporting the integer as a
  human amount is the classic way these balance jobs go wrong.
- `storage_usage` of 182 bytes is the account record itself; storage cost on NEAR is charged as a
  refundable reserve against the balance, and at this size it is negligible.

## How this was checked

One JSON-RPC call to NEAR mainnet, no third-party indexer in the middle:

```
POST https://rpc.mainnet.near.org
{"jsonrpc":"2.0","id":"1","method":"query","params":
 {"request_type":"view_account","finality":"final","account_id":"w.near"}}
```

The USD figure is the only number that did not come from the chain; it is a spot rate fetched at the
same time from `api.coingecko.com/api/v3/simple/price?ids=near&vs_currencies=usd`, and it moves. The
NEAR amount will not move until the account transacts.