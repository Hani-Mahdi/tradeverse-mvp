"use client";

import { usePathname } from "next/navigation";
import EnhanceHeader from "./EnhanceHeader";
import FeatureDock from "./FeatureDock";
import HomeExtras from "./HomeExtras";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isLogin = pathname === "/login";

  return (
    <div className="tv-shell">
      {!isHome && !isLogin ? <EnhanceHeader /> : null}
      {children}
      {isHome ? <HomeExtras /> : null}
      <FeatureDock />
    </div>
  );
}
