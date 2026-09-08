import { useState } from "react";

import { supabase } from "@/integrations/supabase/client";

type Status = "idle" | "loading" | "done" | "error";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)) {
      setStatus("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    setStatus("loading");
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: value, source: "footer" });

    if (error && error.code !== "23505") {
      setStatus("error");
      setMessage("Something went wrong. Please try again.");
      return;
    }

    setStatus("done");
    setMessage("You're on the list. Welcome to the after-hours.");
    setEmail("");
  }

  if (status === "done") {
    return (
      <p role="status" className="border-b border-accent-gold/40 pb-4 font-mono text-[11px] uppercase tracking-widest text-accent-gold">
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="flex border-b border-bone/20 pb-4">
        <label htmlFor="newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="newsletter-email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder="Email address"
          autoComplete="email"
          className="min-h-11 w-full bg-transparent font-mono text-[12px] uppercase tracking-widest outline-none placeholder:text-silver/50"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="min-h-11 px-3 font-mono text-[12px] uppercase tracking-[0.2em] text-accent-gold disabled:opacity-40"
        >
          {status === "loading" ? "..." : "JOIN"}
        </button>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-3 font-mono text-[11px] uppercase tracking-widest text-silver/70">
          {message}
        </p>
      )}
    </form>
  );
}
