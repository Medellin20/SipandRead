'use client';

import { useRouter } from 'next/navigation';
import { type FormEvent, type ReactNode, useRef, useState } from 'react';
import { eventButton, eventInput } from '@/lib/event-forms';

async function adminRequest(action: string, body?: FormData | Record<string, unknown>) {
  const multipart = body instanceof FormData;
  const response = await fetch(`/api/admin?action=${action}`, {
    method: 'POST',
    headers: multipart ? undefined : { 'Content-Type': 'application/json' },
    body: multipart ? body : JSON.stringify(body ?? {}),
  });
  if (response.status === 413) throw new Error('Le fichier dépasse la taille autorisée.');
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || 'La requête a échoué.');
  return data;
}

export function AdminField({ label, children }: { label: string; children: ReactNode }) {
  return <label className="block space-y-1 text-sm text-ivory">{label}{children}</label>;
}

type FormAction = 'login' | 'logout' | 'sponsor' | 'sponsor-edit' | 'sponsor-activity' | 'sponsor-order' | 'contacts' | 'book';

export function AdminForm({
  action, button, success, children,
}: {
  action: FormAction;
  button: string;
  success?: string;
  children?: ReactNode;
}) {
  const router = useRouter();
  const [progress, setProgress] = useState('');
  const [notice, setNotice] = useState<{ text: string; error?: boolean }>();
  const uploaded = useRef<{ id: string; file: File }>();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setNotice(undefined);
    setProgress('Enregistrement…');

    try {
      if (action === 'book') {
        const picker = form.elements.namedItem('pdf');
        const file = picker instanceof HTMLInputElement ? picker.files?.[0] : undefined;
        if (!(file instanceof File) || !file.size || file.size > 50 * 1024 * 1024 ||
          await file.slice(0, 5).text() !== '%PDF-') {
          throw new Error('Choisissez un fichier PDF de 50 Mo maximum.');
        }

        if (uploaded.current?.file !== file) {
          setProgress('Envoi du PDF…');
          const { id, uploadUrl } = await adminRequest('book-upload');
          const upload = new FormData();
          upload.append('cacheControl', '3600');
          upload.append('', new File([file], file.name, { type: 'application/pdf' }));
          const response = await fetch(uploadUrl, { method: 'PUT', body: upload });
          if (!response.ok) throw new Error('Le PDF n’a pas été envoyé. Réessayez dans un instant.');
          uploaded.current = { id, file };
        }

        setProgress('Publication…');
        fields.delete('pdf');
        await adminRequest('book-publish', { ...Object.fromEntries(fields), id: uploaded.current.id });
        uploaded.current = undefined;
      } else {
        await adminRequest(action, action === 'sponsor' || action === 'sponsor-edit' ? fields : Object.fromEntries(fields));
      }
      if (action === 'sponsor-edit') {
        const logo = form.elements.namedItem('logo');
        if (logo instanceof HTMLInputElement) logo.value = '';
      } else if (action !== 'contacts' && action !== 'sponsor-activity' && action !== 'sponsor-order') form.reset();
      if (success) setNotice({ text: success });
      router.refresh();
    } catch (error) {
      setNotice({ text: error instanceof Error ? error.message : 'L’enregistrement a échoué.', error: true });
    } finally {
      setProgress('');
    }
  }

  return (
    <form onSubmit={submit} className={children ? 'space-y-4' : ''}>
      <fieldset disabled={!!progress} className="min-w-0 space-y-4">
        {children}
        <button className={eventButton}>{progress || button}</button>
      </fieldset>
      {notice && <p role={notice.error ? 'alert' : 'status'} className={notice.error ? 'mt-3 text-creativity' : 'mt-3 text-ivory'}>{notice.text}</p>}
    </form>
  );
}

export function AdminLogin() {
  return (
    <AdminForm action="login" button="Se connecter">
      <AdminField label="Mot de passe administrateur">
        <input name="password" className={eventInput} type="password" autoComplete="current-password" required />
      </AdminField>
    </AdminForm>
  );
}
