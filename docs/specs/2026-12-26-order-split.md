# Multi-exchange order split v0.1.0

## Goal
Provide a typed ESM library and MCP server for keyless order-book comparison, fee-aware allocation and explicitly authorized IOC execution across ten Siebly SDKs.

## Decisions
- Use spot markets with an explicit common quote, including Hyperliquid spot where listed. Isolate failed or unsupported venues. Treat USD, USDC and USDT at parity for risk estimates.
- Merge marginal prices greedily, report against the best single book for comparable size and expose shortfalls. Quantize children conservatively against venue rules. Bound gross buy limits by the requested quote budget and reject lossy exchange ID conversions.
- Default to dry runs. Require server and request opt-in, environment credentials, fresh books and durable local reservations. Retain uncertain submissions. Restrict cancellation by credential and receipt and check terminal status.
- Serve stdio or loopback Streamable HTTP, requiring bearer authentication for live HTTP. Keep all signed operations inside SDKs with their defaults.

## Acceptance criteria
Five typed tools and CLI transports work from the installed package. Ten SDK integrations normalize public fixtures and retain signed attribution. Risk limits survive restarts. Documentation covers usage, limits and Hyperliquid fees.

## Test plan
Run typecheck, build, lint, offline math, risk, transport and local SDK wire tests, tarball verification and the negative live-test gate. Supply an opt-in public MCP test for both transports. Do not contact production exchanges during development.
