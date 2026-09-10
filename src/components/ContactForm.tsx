import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";

import { submitContactMessage } from "@/lib/contact.functions";

const schema = z.object({
  name: z.string().trim().min(1, "Please tell us your name").max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(255, "Email is too long"),
  subject: z
    .string()
    .trim()
    .min(1, "Please choose a subject")
    .max(120, "Subject is too long"),
  message: z
    .string()
    .trim()
    .min(1, "Please write your message")
    .max(2000, "Message must be under 2000 characters"),
});

const SUBJECTS = ["Sizing & fit", "Order status", "Returns", "Something else"];

const inputClass =
  "min-h-12 w-full border border-bone/15 bg-transparent px-4 py-3 text-sm text-bone placeholder:text-silver/50 focus:border-accent-gold focus:outline-none";

export function ContactForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: SUBJECTS[0],
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const send = useServerFn(submitContactMessage);

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    setError(null);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Please check the form");
      return;
    }

    setStatus("sending");
    try {
      await send({ data: parsed.data });
    } catch {
      setStatus("idle");
      setError("Something went wrong. Please try again in a moment.");
      return;
    }

    setStatus("sent");
    setForm({ name: "", email: "", subject: SUBJECTS[0], message: "" });
  }

  if (status === "sent") {
    return (
      <div className="border border-accent-gold/30 p-10 text-center">
        <p className="font-display text-3xl italic">Message received</p>
        <p className="mt-3 text-sm text-silver/70">
          Jessica's team replies within one business day.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-6 min-h-11 font-mono text-[12px] uppercase tracking-[0.25em] text-accent-gold"
        >
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="name" className="sr-only">
            Name
          </label>
          <input
            id="name"
            className={inputClass}
            placeholder="Your name"
            maxLength={100}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="email" className="sr-only">
            Email
          </label>
          <input
            id="email"
            type="email"
            className={inputClass}
            placeholder="Email address"
            maxLength={255}
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="subject" className="sr-only">
          Subject
        </label>
        <select
          id="subject"
          className={`${inputClass} appearance-none`}
          value={form.subject}
          onChange={(e) => set("subject", e.target.value)}
        >
          {SUBJECTS.map((s) => (
            <option key={s} value={s} className="bg-ink">
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="sr-only">
          Message
        </label>
        <textarea
          id="message"
          rows={6}
          className={inputClass}
          placeholder="How can we help?"
          maxLength={2000}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
        />
        <p className="mt-1 text-right font-mono text-[11px] text-silver/50">
          {form.message.length}/2000
        </p>
      </div>

      {error && (
        <p role="alert" className="font-mono text-[11px] uppercase tracking-widest text-red-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="pride-glow min-h-12 w-full bg-bone py-4 font-mono text-[12px] uppercase tracking-[0.2em] text-ink transition-transform active:scale-[0.99] disabled:opacity-40"
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
