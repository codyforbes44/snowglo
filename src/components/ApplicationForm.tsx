import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { z } from "zod";

import { submitJobApplication } from "@/lib/contact.functions";

const schema = z.object({
  name: z.string().trim().min(1, "Please tell us your name").max(100, "Name is too long"),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address")
    .max(255, "Email is too long"),
  handle: z
    .string()
    .trim()
    .min(1, "Please share the handle you'd be DMing from")
    .max(120, "Handle is too long"),
  link: z
    .string()
    .trim()
    .url("Please enter a full link, starting with https://")
    .max(500, "Link is too long")
    .optional()
    .or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(1, "Please tell us a little about you")
    .max(2000, "Message must be under 2000 characters"),
});

const inputClass =
  "min-h-12 w-full border border-bone/15 bg-transparent px-4 py-3 text-sm text-bone placeholder:text-silver/50 focus:border-accent-gold focus:outline-none";

export function ApplicationForm() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    handle: "",
    link: "",
    message: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const send = useServerFn(submitJobApplication);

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
    setForm({ name: "", email: "", handle: "", link: "", message: "" });
  }

  if (status === "sent") {
    return (
      <div className="border border-accent-gold/30 p-10 text-center">
        <p className="font-display text-3xl italic">Application received</p>
        <p className="mt-3 text-sm text-silver/70">
          Thanks for applying — the team reads every application and replies within a few
          business days.
        </p>
        <button
          onClick={() => setStatus("idle")}
          className="mt-6 min-h-11 font-mono text-[12px] uppercase tracking-[0.25em] text-accent-gold"
        >
          Apply again
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="applicant-name" className="sr-only">
            Full name
          </label>
          <input
            id="applicant-name"
            className={inputClass}
            placeholder="Your full name"
            maxLength={100}
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="applicant-email" className="sr-only">
            Email address
          </label>
          <input
            id="applicant-email"
            type="email"
            className={inputClass}
            placeholder="Email address"
            maxLength={255}
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label htmlFor="applicant-handle" className="sr-only">
            Your main social handle
          </label>
          <input
            id="applicant-handle"
            className={inputClass}
            placeholder="Instagram / TikTok / X handle"
            maxLength={120}
            value={form.handle}
            onChange={(e) => set("handle", e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="applicant-link" className="sr-only">
            Profile or portfolio link (optional)
          </label>
          <input
            id="applicant-link"
            type="url"
            className={inputClass}
            placeholder="Profile or portfolio link (optional)"
            maxLength={500}
            value={form.link}
            onChange={(e) => set("link", e.target.value)}
          />
        </div>
      </div>

      <div>
        <label htmlFor="applicant-message" className="sr-only">
          About you
        </label>
        <textarea
          id="applicant-message"
          rows={6}
          className={inputClass}
          placeholder="Tell us about you — your experience, how you build rapport online, and why this role fits."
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
        {status === "sending" ? "Sending…" : "Submit application"}
      </button>
    </form>
  );
}
