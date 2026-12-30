export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="gradient-bg tv-login-wrap">
      <div className="tv-login-card">
        <p className="text-sm tracking-wide uppercase text-gray-500 mb-2">TradeVerse</p>
        {children}
        <p className="text-sm text-gray-500 mt-4">
          Sign in with GitHub to continue into TradeVerse.
        </p>
      </div>
    </div>
  );
}
