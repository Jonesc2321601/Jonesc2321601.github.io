# 7952 - multichain balance/transaction reporter

The full script, the ZIP and the demo report are released to the buyer when the offer is accepted.
This page is the proof that they exist: a representative excerpt plus file hashes you can check
against what you receive.

files (delivered on acceptance)
  multichain.py        10,246 bytes   sha256 1230b1da079ffc644bd819e2c4f8ebc6a043b7e8fca1acf3526a9f7a7eb419a7
  multichain.zip       28,138 bytes   sha256 2870fe9068afcdf19e35c18b8fcaf1a02b41bf2c0a99b04b43e71d6effae7317
  demo_report.json     68,586 bytes   (BTC/ETH/TRX, 5 addresses, 225 transactions)
  demo_report.csv      32,555 bytes

what it does
  one standard-library Python file, no API keys, three chains:
    BTC  blockstream.info  (funded/sent TXO sums + per-transaction in/out)
    ETH  JSON-RPC with fallback list (publicnode, drpc) + blockscout for transactions
    TRX  TronGrid accounts/<addr> and transactions?limit=50, plus TRC20 balances
  amounts are written twice: integer minor units (sats/wei/sun) and an exact decimal string
  computed with Decimal(scaleb), never float. one failing address lands in report["errors"]
  and the run continues.

excerpt (first 28 lines)
---
#!/usr/bin/env python3
"""Balances + transaction amounts for a list of wallets across BTC, ETH and TRX.

Built for the "need a coder" task on microlancer (trace a dozen high-volume
wallets across three chains). Design decisions that matter for money numbers:

* amounts are emitted twice: exact minimal units (sats / wei / sun) and a decimal
  string. Never a float 鈥?a JSON float would silently drop the last digits of a
  balance, which is exactly the bug that makes these reports useless.
* one failing address does not kill the run: the error is recorded per row and
  the rest continues.
* no API keys. Public endpoints only, so you can run it tomorrow without signing
  up for anything: Blockstream for BTC, Blockscout for ETH, TronGrid for TRX.

    python multichain.py --wallets wallets.txt --out report.json --csv report.csv
    python multichain.py --demo            # a few well-known addresses

wallets.txt: one address per line, optional "chain:address", "# comment" ok.
"""
import argparse
import csv
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from decimal import Decimal
---
