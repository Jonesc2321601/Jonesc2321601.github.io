# Task 9649 - x402 endpoint probe (AtlasData)

All calls made 2026-11-28 from a normal HTTP client, no wallet attached.
Raw payloads: probe.json.

## 1. `GET https://x402atlas.xyz` -> 200
Returns the service descriptor: name AtlasData, network `base`,
`pay_to = 0x299cb831e8580f559e58064d4F145389dB418eCE`, and one free sample
endpoint `GET /free/price/[symbol]`.

## 2. `GET /api/btc/whales` -> **402**
`payment-required` header decodes to:

    x402Version : 2
    scheme      : exact
    network     : eip155:8453        (Base mainnet)
    asset       : 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913   (USDC on Base)
    payTo       : 0x299cb831e8580f559e58064d4F145389dB418eCE
    maxAmountRequired : 10000        (0.01 USDC, 6 decimals)
    extra       : {"name":"USD Coin","version":"2"}

## 3. `GET /api/token/verdict?address=0xA0b8...eB48&chain=eth` -> **402**
Same network / asset / payTo, `maxAmountRequired = 20000` (0.02 USDC).

## 4. `GET /free/price/BTC` -> 200

    {"symbol":"BTC","price_usd":"59963.625","ts":1795833446,"sample":true}

So the free tier answers, the paid tier quotes correctly, and the quote is machine
readable without a wallet: a client that cannot pay can still report exactly what
it would cost.
