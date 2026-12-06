"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageSquare, Send } from "lucide-react";
import Link from "next/link";
import { IconChip } from "@/components/ui/icon-chip";
import { Tile } from "@/components/ui/tile";
import {
  FALLBACK,
  INTENTS,
  matchIntent,
  type Answer,
  type AssistantContext,
} from "@/lib/assistant";

interface Message extends Answer {
  id: number;
  role: "user" | "assistant";
}

const GREETING: Answer = {
  text: "Hi! I can answer questions about your sales. Pick a suggestion below or type your own question.",
};

export function Chat({ ctx }: { ctx: AssistantContext }) {
  const reduceMotion = useReducedMotion();
  const nextId = useRef(1);
  const endRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { id: 0, role: "assistant", ...GREETING },
  ]);

  useEffect(() => {
    // Skip the first render so the page does not jump down
    if (messages.length > 1) {
      endRef.current?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "end",
      });
    }
  }, [messages, reduceMotion]);

  function ask(text: string, intentId?: string) {
    const question = text.trim();
    if (!question) return;

    const intent = intentId
      ? INTENTS.find((i) => i.id === intentId) ?? null
      : matchIntent(question);
    const answer = intent ? intent.answer(ctx) : FALLBACK;

    setMessages((current) => [
      ...current,
      { id: nextId.current++, role: "user", text: question },
      { id: nextId.current++, role: "assistant", ...answer },
    ]);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(input);
    setInput("");
  }

  return (
    <Tile accent="peri" className="flex flex-col gap-5 p-5 sm:p-6">
      <div
        className="flex max-h-[32rem] min-h-[20rem] flex-col gap-4 overflow-y-auto pr-1"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {messages.map((message) => {
            const user = message.role === "user";
            return (
              <motion.div
                key={message.id}
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`flex gap-3 ${user ? "justify-end" : ""}`}
              >
                {!user && <IconChip icon={MessageSquare} tone="peri" size="sm" />}
                <div
                  className={`max-w-[85%] space-y-3 rounded-2xl px-4 py-3 text-sm ${
                    user
                      ? "bg-deep text-white"
                      : "border border-line bg-ice text-ink"
                  }`}
                >
                  <p>{message.text}</p>

                  {message.items && (
                    <ul className="space-y-1.5">
                      {message.items.map((item) => (
                        <li
                          key={item.label}
                          className="flex items-baseline justify-between gap-4 rounded-lg bg-white px-3 py-2"
                        >
                          {item.href ? (
                            <Link
                              href={item.href}
                              className="font-mono text-sm font-medium text-deep underline-offset-2 hover:underline"
                            >
                              {item.label}
                            </Link>
                          ) : (
                            <span className="font-medium text-deep">
                              {item.label}
                            </span>
                          )}
                          <span className="text-right text-ink-muted">
                            {item.value}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {message.link && (
                    <Link
                      href={message.link.href}
                      className="group inline-flex items-center gap-2 font-medium text-deep"
                    >
                      {message.link.label}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-1"
                        aria-hidden
                      />
                    </Link>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      <div className="space-y-3 border-t border-line pt-4">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Suggestions
        </p>
        <div className="flex flex-wrap gap-2">
          {INTENTS.map((intent) => (
            <button
              key={intent.id}
              type="button"
              onClick={() => ask(intent.label, intent.id)}
              className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-deep transition hover:border-deep hover:bg-peri-soft"
            >
              {intent.label}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your sales, in English"
            aria-label="Ask about your sales"
            className="min-w-0 flex-1 rounded-xl border border-line bg-white px-4 py-2.5 text-sm placeholder:text-ink-muted"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-deep text-white transition hover:bg-deep/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </Tile>
  );
}