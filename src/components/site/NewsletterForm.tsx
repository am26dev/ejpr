'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Loader2, Send } from 'lucide-react';

import { subscribeNewsletter } from '@/lib/actions/public';
import { initialFormState } from '@/lib/forms';

function SubmitIcon() {
  const { pending } = useFormStatus();
  return pending ? (
    <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
  ) : (
    <Send className="h-4 w-4" aria-hidden />
  );
}

export function NewsletterForm() {
  const [state, formAction] = useActionState(subscribeNewsletter, initialFormState);

  return (
    <div>
      <form action={formAction} className="flex flex-col gap-3 sm:flex-row">
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden />
        </div>
        <label htmlFor="newsletter-email" className="sr-only">
          O seu e-mail
        </label>
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          placeholder="o.seu.email@empresa.ao"
          className="flex-1 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm text-white placeholder:text-neutral-500 focus:border-lime-accent focus:ring-2 focus:ring-lime-accent/30 focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-lime-accent px-6 py-3 text-sm font-semibold text-brand-950 transition hover:bg-lime-accent-dark"
        >
          <SubmitIcon />
          Subscrever
        </button>
      </form>
      {state.message && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-3 text-xs ${state.ok ? 'text-lime-accent' : 'text-rose-300'}`}
        >
          {state.message}
        </p>
      )}
    </div>
  );
}
