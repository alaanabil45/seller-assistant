"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Copy, RotateCcw, Send } from "lucide-react";
import Link from "next/link";
import { Tile } from "@/components/ui/tile";
import { FALLBACK, INTENTS, matchIntent, signedPercent, type Answer, type AssistantContext } from "@/lib/assistant";
import { formatMoney } from "@/lib/format";

interface Turn {
  id: number;
  question: string;
  answer: Answer;
}

const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-deep";

function CopyButton({ answer }: { answer: Answer }) {
  const [state, setState] = useState<"Copy" | "Copied" | "Copy failed">("Copy");
  async function copy() {
    const lines = (answer.items ?? []).map((i) => `${i.label}: ${i.value}`);
    try {
      await navigator.clipboard.writeText([answer.text, ...lines].join("\n"));
      setState("Copied");
    } catch {
      setState("Copy failed");
    }
  }
  const Icon = state === "Copied" ? Check : Copy;
  return (
    <button type="button" onClick={copy} className={`inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-deep ${FOCUS}`}>
      <Icon className="size-3.5" aria-hidden />
      <span aria-live="polite">{state}</span>
    </button>
  );
}

export function Chat({ ctx }: { ctx: AssistantContext }) {
  const reduceMotion = useReducedMotion();
  const nextId = useRef(1);
  const logRef = useRef<HTMLDivElement>(null);
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);

  // Show each new question at the top of the log. The page itself never jumps,
  // and nothing scrolls unless the person has just asked something.
  useEffect(() => {
    const log = logRef.current;
    const last = log?.querySelector<HTMLElement>("article:last-of-type");
    if (log && last) {
      log.scrollTo({ top: last.offsetTop - log.offsetTop, behavior: reduceMotion ? "auto" : "smooth" });
    }
  }, [turns.length, reduceMotion]);

  function ask(text: string, intentId?: string) {
    const question = text.trim();
    if (!question) return;
    const intent = intentId ? INTENTS.find((i) => i.id === intentId) : matchIntent(question);
    const turn = { id: nextId.current++, question, answer: intent ? intent.answer(ctx) : FALLBACK };
    setTurns((current) => [...current, turn]);
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    ask(input);
    setInput("");
  }

  const recent = ctx.last30;
  const best = ctx.top[0];
  const facts = [
    recent && {
      id: "recent",
      label: `Revenue, last ${recent.days} days`,
      value: formatMoney(recent.revenue),
      note: recent.hasPrevious && recent.revenueDelta !== null ? `${signedPercent(recent.revenueDelta)} on the period before` : "No earlier period to compare",
    },
    best && { id: "best-seller", label: "Best seller by units", value: best.stock_code, note: `${formatMoney(best.total_revenue)} in revenue, all time` },
  ].filter((fact) => !!fact);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <Tile accent="deep" className="flex flex-col lg:col-span-8">
        <div className="flex items-center justify-between gap-3 border-b border-line px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-medium text-deep">Sales data assistant</h2>
            <p className="text-sm text-ink-muted">Rule-based answers calculated from your data, not an AI model</p>
          </div>
          {turns.length > 0 && (
            <button type="button" onClick={() => setTurns([])} className={`inline-flex items-center gap-2 text-sm text-ink-muted hover:text-deep ${FOCUS}`}>
              <RotateCcw className="size-4" aria-hidden />
              Clear
            </button>
          )}
        </div>

        <div ref={logRef} role="log" aria-label="Conversation" tabIndex={0} className={`h-120 space-y-8 overflow-y-auto px-6 py-6 ${FOCUS}`}>
          {turns.length === 0 && (
            <div className="space-y-4">
              <p className="max-w-md font-display text-3xl font-medium leading-tight text-deep">What would you like to know about your sales?</p>
              <p className="text-sm text-ink-muted">Start with one of these, or type a question in English.</p>
              <div className="grid gap-x-6 sm:grid-cols-2">
                {INTENTS.map((intent) => (
                  <button key={intent.id} type="button" onClick={() => ask(intent.label, intent.id)} className={`group flex items-center justify-between gap-3 border-b border-line py-3 text-left text-sm text-deep hover:border-deep ${FOCUS}`}>
                    {intent.label}
                    <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          )}

          {turns.map(({ id, question, answer }) => (
            <motion.article key={id} initial={reduceMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
              <h3 className="border-l-4 border-coral pl-3 font-display text-xl font-medium text-deep">{question}</h3>
              <div className={`space-y-3 pl-4 ${answer === FALLBACK ? "rounded-xl bg-coral-soft py-3 pr-4" : ""}`}>
                <p className="max-w-prose text-ink">{answer.text}</p>
                {answer.items && (
                  <dl className="divide-y divide-line rounded-xl bg-ice px-4">
                    {answer.items.map((item) => (
                      <div key={item.label} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5">
                        <dt className="font-medium text-deep">
                          {item.href ? <Link href={item.href} className="underline underline-offset-4">{item.label}</Link> : item.label}
                        </dt>
                        <dd className="tabular-nums text-ink-muted">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="flex flex-wrap items-center gap-4">
                  {answer.link && (
                    <Link href={answer.link.href} className="inline-flex items-center gap-2 text-sm font-medium text-deep underline-offset-4 hover:underline">
                      {answer.link.label}
                      <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  )}
                  <CopyButton answer={answer} />
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="space-y-3 border-t border-line p-4">
          {turns.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {INTENTS.map((intent) => (
                <button key={intent.id} type="button" onClick={() => ask(intent.label, intent.id)} className={`shrink-0 rounded-full bg-ice px-3 py-1.5 text-xs text-deep hover:bg-peri-soft ${FOCUS}`}>
                  {intent.label}
                </button>
              ))}
            </div>
          )}
          <form onSubmit={onSubmit} className="flex gap-2 rounded-2xl border border-line bg-white p-2 transition focus-within:border-deep focus-within:ring-4 focus-within:ring-peri/30">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about your sales" aria-label="Ask about your sales" className="min-w-0 flex-1 bg-transparent px-3 text-sm outline-none placeholder:text-ink-muted" />
            <button type="submit" disabled={!input.trim()} aria-label="Send" className={`grid size-10 shrink-0 place-items-center rounded-xl bg-deep text-white transition active:scale-90 disabled:opacity-40 ${FOCUS}`}>
              <Send className="size-4" aria-hidden />
            </button>
          </form>
        </div>
      </Tile>

      <aside className="space-y-4 lg:col-span-4">
        {facts.map((fact) => (
          <button key={fact.id} type="button" onClick={() => ask(INTENTS.find((i) => i.id === fact.id)!.label, fact.id)} className={`block w-full rounded-2xl bg-gold-soft p-5 text-left text-deep transition hover:-translate-y-0.5 ${FOCUS}`}>
            <span className="block text-sm">{fact.label}</span>
            <span className="block font-display text-3xl font-medium">{fact.value}</span>
            <span className="block text-sm text-ink-muted">{fact.note}</span>
          </button>
        ))}
        <p className="text-sm text-ink-muted">
          It recognises a fixed set of questions. If it cannot answer one, it says so.
        </p>
      </aside>
    </div>
  );
}
