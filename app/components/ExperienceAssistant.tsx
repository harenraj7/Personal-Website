"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  answerPortfolioQuestion,
  SUGGESTED_PROMPTS,
  type AssistantAnswer,
} from "../lib/portfolioAssistant";

type Message =
  | { id: number; role: "user"; text: string }
  | { id: number; role: "assistant"; answer: AssistantAnswer };

export default function ExperienceAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  function submitQuestion(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const userMsg: Message = { id: nextId.current++, role: "user", text: trimmed };
    const reply = answerPortfolioQuestion(trimmed);
    const botMsg: Message = { id: nextId.current++, role: "assistant", answer: reply };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submitQuestion(input);
  }

  if (pathname?.startsWith("/world-map")) {
    return null;
  }

  return (
    <>
      {/* Subtle floating trigger button */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask about Haren's experience"
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-[#0a1d33] bg-[#0f2c4d] px-4 py-2.5 text-xs font-medium tracking-wide text-white shadow-[0_8px_24px_rgba(15,44,77,0.22)] transition-all hover:bg-[#1a3f6b]"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span>Ask about Haren</span>
        </button>
      )}

      {/* Q&A Panel */}
      {open && (
        <section
          aria-label="Ask about Haren"
          className="fixed bottom-5 right-5 z-50 flex max-h-[min(560px,calc(100vh-2.5rem))] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-xl border border-[#d6d0c4] bg-white shadow-[0_16px_48px_rgba(15,44,77,0.2)] sm:w-[390px]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-[#0f2c4d] px-4 py-3.5 text-white">
            <div>
              <h2 className="font-serif text-base font-semibold leading-tight">
                Ask about Haren
              </h2>
              <p className="mt-0.5 text-[11px] text-[#cbd5e1]">
                Experience, skills, coursework &amp; projects
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMessages([])}
                  className="rounded-md border border-white/20 px-2 py-1 text-[11px] text-white/85 transition-colors hover:border-white/40 hover:text-white"
                >
                  Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Q&A panel"
                className="grid h-7 w-7 place-items-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Messages & suggested prompts */}
          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f6f4ef] p-4">
            {messages.length === 0 ? (
              <div className="space-y-3">
                <p className="rounded-lg border border-[#e2ddd3] bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-[#475569]">
                  Ask a question about Haren&apos;s work experience, technical skills, modules, or
                  projects—or pick a prompt below:
                </p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => submitQuestion(prompt)}
                      className="rounded-lg border border-[#e2ddd3] bg-white px-3 py-2 text-left text-xs font-medium text-[#0f2c4d] transition-colors hover:border-[#0f2c4d]/50 hover:bg-[#eef2f6]/60"
                    >
                      {prompt} →
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) =>
                msg.role === "user" ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-lg bg-[#0f2c4d] px-3.5 py-2 text-[13.5px] leading-relaxed text-white">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div
                    key={msg.id}
                    className="rounded-lg border border-[#e2ddd3] bg-white px-3.5 py-3 text-[13.5px] leading-relaxed text-[#141b24] shadow-[0_1px_2px_rgba(15,44,77,0.04)]"
                  >
                    <div className="space-y-2">
                      {msg.answer.paragraphs.map((p, idx) => (
                        <p key={idx} className="text-[#334155]">
                          {p}
                        </p>
                      ))}
                      {msg.answer.bullets && msg.answer.bullets.length > 0 && (
                        <ul className="list-disc space-y-1.5 pl-4 text-[13px] text-[#475569]">
                          {msg.answer.bullets.map((b, idx) => (
                            <li key={idx}>{b}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                    {msg.answer.links && msg.answer.links.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#efece5] pt-2.5">
                        {msg.answer.links.map((link) =>
                          link.external ? (
                            <a
                              key={link.href}
                              href={link.href}
                              target={link.href.startsWith("http") ? "_blank" : undefined}
                              rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                              className="rounded border border-[#d6d0c4] bg-[#f6f4ef] px-2.5 py-1 font-mono text-[11px] font-medium text-[#0f2c4d] transition-colors hover:border-[#0f2c4d]"
                            >
                              {link.label}
                            </a>
                          ) : (
                            <Link
                              key={link.href}
                              href={link.href}
                              className="rounded border border-[#d6d0c4] bg-[#f6f4ef] px-2.5 py-1 font-mono text-[11px] font-medium text-[#1d4e89] transition-colors hover:border-[#0f2c4d] hover:text-[#0f2c4d]"
                            >
                              {link.label}
                            </Link>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )
              )
            )}
          </div>

          {/* Input form */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#e2ddd3] bg-white p-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about roles, skills, modules..."
              aria-label="Ask a question about Haren"
              className="min-w-0 flex-1 rounded-lg border border-[#d6d0c4] bg-[#f6f4ef]/60 px-3 py-2 text-sm text-[#141b24] placeholder:text-[#64748b] focus:border-[#0f2c4d] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="shrink-0 rounded-lg bg-[#0f2c4d] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1a3f6b] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Ask
            </button>
          </form>
        </section>
      )}
    </>
  );
}
