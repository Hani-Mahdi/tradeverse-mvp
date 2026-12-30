export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { installMarketFallbacks } = await import("./lib/market-fallbacks");
    installMarketFallbacks();
  }
}
