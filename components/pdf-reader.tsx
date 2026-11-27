'use client';

import { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask } from 'pdfjs-dist';

export function PdfReader({ url }: { url: string }) {
  const viewport = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy>();
  const [page, setPage] = useState(1);
  const [shownPage, setShownPage] = useState(0);
  const [width, setWidth] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let loading: PDFDocumentLoadingTask | undefined;

    async function open() {
      const { getDocument, GlobalWorkerOptions, version } = await import('pdfjs-dist/legacy/build/pdf.mjs');
      if (!active) return;

      const assets = `/pdfjs/${version}/`;
      GlobalWorkerOptions.workerSrc = `${assets}pdf.worker.min.mjs`;
      loading = getDocument({
        url,
        cMapUrl: `${assets}cmaps/`,
        cMapPacked: true,
        iccUrl: `${assets}iccs/`,
        standardFontDataUrl: `${assets}standard_fonts/`,
        wasmUrl: `${assets}wasm/`,
      });
      const document = await loading.promise;
      if (active) setPdf(document);
    }

    void open().catch(() => {
      if (active) setError('Le PDF n’a pas pu être chargé dans le lecteur.');
    });

    return () => {
      active = false;
      void loading?.destroy().catch(() => {});
    };
  }, [url]);

  useEffect(() => {
    const container = sheet.current;
    if (!container) return;
    const measure = () => setWidth(container.clientWidth);
    const observer = new ResizeObserver(measure);
    measure();
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const container = sheet.current;
    if (!pdf || !width || !container) return;
    let active = true;
    let rendering: RenderTask | undefined;
    let canvas: HTMLCanvasElement | undefined;

    async function draw(document: PDFDocumentProxy, target: HTMLDivElement) {
      const pdfPage = await document.getPage(page);
      if (!active) return;

      const natural = pdfPage.getViewport({ scale: 1 });
      const fit = pdfPage.getViewport({ scale: width / natural.width });
      const ratio = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4_000_000 / (fit.width * fit.height)));
      canvas = window.document.createElement('canvas');
      canvas.className = 'block w-full bg-white';
      canvas.width = Math.max(1, Math.round(fit.width * ratio));
      canvas.height = Math.max(1, Math.round(fit.height * ratio));
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', `Page ${page}`);
      rendering = pdfPage.render({ canvas, viewport: fit, transform: [ratio, 0, 0, ratio, 0, 0] });
      await rendering.promise;

      if (active) {
        target.replaceChildren(canvas);
        if (viewport.current) viewport.current.scrollTop = 0;
        setShownPage(page);
      }
    }

    void draw(pdf, container).catch(() => {
      if (active) setError('Cette page n’a pas pu être affichée.');
    });

    return () => {
      active = false;
      rendering?.cancel();
      canvas?.remove();
    };
  }, [pdf, page, width]);

  const controls = 'min-h-11 min-w-11 rounded border border-ivory/25 px-3 text-sm text-white disabled:opacity-40';

  function turnPage(next: number) {
    setError('');
    setPage(next);
  }

  return (
    <>
      <div className="flex shrink-0 justify-end border-b border-ivory/15 bg-night-soft px-3 py-3 sm:px-7">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="royal-button inline-flex min-h-12 w-full items-center justify-center gap-3 px-6 py-2 text-base font-bold text-white sm:w-auto"
        >
          Ouvrir le PDF
          <ExternalLink aria-hidden="true" className="h-5 w-5 shrink-0" />
        </a>
      </div>
      <div ref={viewport} className="min-h-0 flex-1 overflow-auto overscroll-contain bg-night p-2 sm:p-4">
        {error ? <p role="alert" className="p-3 text-creativity">{error}</p> : shownPage !== page && (
          <p role="status" className="p-3 text-soft-text">{pdf ? `Chargement de la page ${page}…` : 'Chargement du PDF…'}</p>
        )}
        <div ref={sheet} />
      </div>
      {pdf && (
        <nav aria-label="Pages du PDF" className="flex shrink-0 items-center gap-2 border-t border-ivory/15 bg-night-soft px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2">
          <button type="button" className={controls} disabled={page <= 1} aria-label="Page précédente" onClick={() => turnPage(page - 1)}>‹</button>
          <span aria-live="polite" className="text-sm tabular-nums text-ivory">{page} / {pdf.numPages}</span>
          <button type="button" className={controls} disabled={page >= pdf.numPages} aria-label="Page suivante" onClick={() => turnPage(page + 1)}>›</button>
        </nav>
      )}
    </>
  );
}
