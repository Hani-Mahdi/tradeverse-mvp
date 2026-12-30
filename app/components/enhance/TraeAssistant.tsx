"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "bot";
  text: string;
  links?: { label: string; href: string }[];
};

const SUGGESTIONS = [
  "What is the current gold price?",
  "Compare AAPL and MSFT",
  "Convert 250 USD to EUR",
  "Bitcoin news",
  "Market snapshot",
];

export default function TraeAssistant() {
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "bot",
      text: "I am TRAE, TradeVerse's live market assistant. Ask for a price, a comparison, an FX conversion, or headlines.",
    },
  ]);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [messages, pending]);

  async function ask(text: string) {
    const message = text.trim();
    if (!message || pending) return;
    setPending(true);
    setInput("");
    setMessages((current) => [...current, { role: "user", text: message }]);
    try {
      const res = await fetch("/api/trae", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "TRAE could not answer");
      setMessages((current) => [
        ...current,
        { role: "bot", text: data.reply, links: data.links },
      ]);
    } catch (err) {
      setMessages((current) => [
        ...current,
        { role: "bot", text: err instanceof Error ? err.message : "TRAE could not answer" },
      ]);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void ask(input);
  }

  return (
    <div className="tv-card tv-chat">
      <div className="tv-chat-log mb-3" ref={logRef}>
        {messages.map((message, index) => (
          <div key={index} className={`tv-bubble ${message.role === "user" ? "user" : "bot"}`}>
            <p>{message.text}</p>
            {message.links?.length ? (
              <div className="mt-2 flex flex-col gap-1">
                {message.links.map((link) =>
                  link.href.startsWith("http") ? (
                    <a key={link.href} href={link.href} target="_blank" rel="noreferrer" className="underline text-sm">
                      {link.label}
                    </a>
                  ) : (
                    <Link key={link.href} href={link.href} className="underline text-sm">
                      {link.label}
                    </Link>
                  )
                )}
              </div>
            ) : null}
          </div>
        ))}
        {pending ? <div className="tv-bubble bot">Checking live markets…</div> : null}
      </div>
      <div className="flex flex-wrap gap-2 mb-3">
        {SUGGESTIONS.map((item) => (
          <button key={item} className="tv-chip" onClick={() => void ask(item)}>
            {item}
          </button>
        ))}
      </div>
      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          className="tv-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="What is the current gold price?"
        />
        <button className="tv-btn" type="submit" disabled={pending}>
          Send
        </button>
      </form>
    </div>
  );
}
