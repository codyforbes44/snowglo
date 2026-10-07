import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import type { Database } from "@/integrations/supabase/types";

const contactSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  subject: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(2000),
});

const emailSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(255),
});

/** Never let a slow email provider hold up the visitor's response. */
function withTimeout<T>(promise: Promise<T>, ms = 8000) {
  return Promise.race([
    promise,
    new Promise<undefined>((resolve) => setTimeout(() => resolve(undefined), ms)),
  ]).catch(() => undefined);
}

/** Publishable (anon) client for server-side inserts — RLS still applies. */
function serverClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const submitContactMessage = createServerFn({ method: "POST" })
  .validator((input: unknown) => contactSchema.parse(input))
  .handler(async ({ data }) => {
    const supabase = serverClient();
    const { error } = await supabase.from("contact_messages").insert(data);

    if (error) throw new Error("Could not save your message");

    const id = crypto.randomUUID();
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");

    // Notify Jessica and acknowledge the sender. The message is already saved,
    // so a slow or failing send must never block the visitor's confirmation.
    await withTimeout(
      Promise.allSettled([
        sendTemplateEmail("contact-notification", "jessica@snowglo.me", {
          templateData: data,
          idempotencyKey: `contact-notification-${id}`,
          replyTo: data.email,
        }),
        sendTemplateEmail("contact-confirmation", data.email, {
          templateData: { name: data.name, subject: data.subject, message: data.message },
          idempotencyKey: `contact-confirmation-${id}`,
        }),
      ]),
    );

    return { ok: true as const };
  });

const applicationSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  handle: z.string().trim().min(1).max(120),
  link: z.string().trim().url().max(500).optional().or(z.literal("")),
  message: z.string().trim().min(1).max(2000),
});

export const submitJobApplication = createServerFn({ method: "POST" })
  .validator((input: unknown) => applicationSchema.parse(input))
  .handler(async ({ data }) => {
    const supabase = serverClient();

    const body = [
      `Handle: ${data.handle}`,
      data.link ? `Profile link: ${data.link}` : null,
      "",
      data.message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const { error } = await supabase.from("contact_messages").insert({
      name: data.name,
      email: data.email,
      subject: "DM Setter application",
      message: body,
    });

    if (error) throw new Error("Could not save your application");

    const id = crypto.randomUUID();
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");

    // Notify Jessica and acknowledge the applicant. The application is already
    // saved, so a slow or failing send must never block the confirmation.
    await withTimeout(
      Promise.allSettled([
        sendTemplateEmail("contact-notification", "jessica@snowglo.me", {
          templateData: {
            name: data.name,
            subject: "DM Setter application",
            message: body,
          },
          idempotencyKey: `dm-setter-notification-${id}`,
          replyTo: data.email,
        }),
        sendTemplateEmail("contact-confirmation", data.email, {
          templateData: {
            name: data.name,
            subject: "Your DM Setter application",
            message:
              "Thanks for applying for the DM Setter role at SnowGlo. The team reads every application and will reply within a few business days.",
          },
          idempotencyKey: `dm-setter-confirmation-${id}`,
        }),
      ]),
    );

    return { ok: true as const };
  });

export const subscribeToNewsletter = createServerFn({ method: "POST" })
  .validator((input: unknown) => emailSchema.parse(input))
  .handler(async ({ data }) => {
    const supabase = serverClient();
    const { error } = await supabase
      .from("newsletter_subscribers")
      .insert({ email: data.email, source: "footer" });

    // 23505 = already subscribed; treat as success, but don't re-welcome them.
    if (error && error.code !== "23505") throw new Error("Could not subscribe");

    if (!error) {
      const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
      await withTimeout(
        sendTemplateEmail("newsletter-welcome", data.email, {
          idempotencyKey: `newsletter-welcome-${data.email}`,
        }).catch(() => undefined),
      );
    }

    return { ok: true as const };
  });
