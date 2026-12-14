"use client";

import { useState, useTransition, type FormEvent } from "react";
import { CheckCircle2, Mail } from "lucide-react";
import { subscribeNewsletterAction } from "@/actions/newsletter";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/Button";

interface NewsletterSectionProps {
  dict: Dictionary["home"];
}

export function NewsletterSection({ dict }: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);

    startTransition(async () => {
      const result = await subscribeNewsletterAction(email);
      if (result.success) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
        setErrorMessage(result.error ?? null);
      }
    });
  }

  return (
    <section className="bg-surface border-t border-border">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-charcoal text-lime">
            <Mail className="h-6 w-6" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-charcoal sm:text-3xl">
            {dict.newsletterTitle}
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">
            {dict.newsletterSub}
          </p>

          {status === "success" ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-700">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              <span>{dict.newsletterSuccess}</span>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-center"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={dict.newsletterPlaceholder}
                className="h-12 w-full rounded-xl border border-border bg-white px-4 text-sm text-charcoal placeholder:text-muted focus:border-charcoal focus:outline-none sm:max-w-sm"
              />
              <Button
                type="submit"
                variant="accent"
                size="lg"
                isLoading={isPending}
              >
                {dict.newsletterCta}
              </Button>
            </form>
          )}

          {status === "error" && errorMessage && (
            <p className="mt-3 text-xs font-medium text-red-600">
              {errorMessage}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}