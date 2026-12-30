import "./enhancements.css";
import SiteShell from "./components/enhance/SiteShell";

export default function Template({ children }: { children: React.ReactNode }) {
  return <SiteShell>{children}</SiteShell>;
}
