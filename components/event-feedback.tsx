'use client';

import { type FormEvent, useState } from 'react';
import { eventButton, eventInput, eventPanel } from '@/lib/event-forms';

export function EventFeedback() {
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setPending(true);
    setNotice(undefined);
    try {
      const response = await fetch('/api/avis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(fields)),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      form.reset();
      setNotice({ text: 'Merci, votre avis a bien été envoyé.' });
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'L’envoi a échoué.', error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <section className={eventPanel}>
      <h2 className="font-display text-2xl text-ivory">Laisser un avis ou un commentaire</h2>
      <p className="mt-2 text-sm text-soft-text">Votre message est transmis à l’équipe Sip &amp; Read.</p>
      <form className="mt-5 space-y-4" onSubmit={submit}>
        <label className="block space-y-1">Votre nom (facultatif)
          <input className={eventInput} name="name" maxLength={100} autoComplete="name" />
        </label>
        <label className="block space-y-1">Votre message
          <textarea className={eventInput} name="message" maxLength={2000} rows={5} required />
        </label>
        <button className={eventButton} disabled={pending}>{pending ? 'Envoi…' : 'Envoyer mon avis'}</button>
        {notice && <p role={notice.error ? 'alert' : 'status'} className={notice.error ? 'text-creativity' : 'text-ivory'}>{notice.text}</p>}
      </form>
    </section>
  );
}
