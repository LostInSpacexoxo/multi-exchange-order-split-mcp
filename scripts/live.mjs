if (process.env.RUN_LIVE_TESTS !== "1") {
  console.error("Public exchange tests require RUN_LIVE_TESTS=1");
  process.exit(1);
}
const { session } = await import("./session.mjs");
const { venues } = await import("../dist/index.js");
for (const mode of ["stdio", "http"]) {
  const results = new Map();
  try {
    await session(mode, async (client, tools) => {
      if (
        tools.length !== 5 ||
        !tools.some((t) => t.name === "fetch_multi_venue_books")
      )
        throw new Error("Invalid tools/list");
      await Promise.all(
        venues.map(async (venue) => {
          const symbol =
            venue === "hyperliquid"
              ? "PURR/USDC"
              : ["coinbase", "kraken"].includes(venue)
                ? "BTC/USD"
                : "BTC/USDT";
          const r = await client.callTool({
            name: "fetch_multi_venue_books",
            arguments: { symbol, venues: [venue] },
          });
          const book = r.structuredContent?.books?.[0];
          results.set(
            venue,
            !r.isError &&
              book?.venue === venue &&
              book.symbol === symbol &&
              book.asks.length &&
              book.bids.length &&
              Number(book.lot) > 0 &&
              Number(book.tick) > 0,
          );
        }),
      );
    });
  } catch {
    console.error(mode + " MCP session failed");
    process.exitCode = 1;
  }
  for (const v of venues) {
    const pass = results.get(v);
    console.log(mode + " " + v + " " + (pass ? "PASS" : "FAIL"));
    if (!pass) process.exitCode = 1;
  }
}
