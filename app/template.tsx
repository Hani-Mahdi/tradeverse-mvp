import "./enhancements.css";
import SiteShell from "./components/enhance/SiteShell";
import { installMarketFallbacks } from "@/lib/market-fallbacks";

installMarketFallbacks();

export default function Template({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
