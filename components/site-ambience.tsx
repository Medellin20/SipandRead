'use client';

import { useEffect, useRef } from 'react';

export function SiteAmbience() {
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;

    player.volume = 0.25;

    let pageActive = true;

    function play() {
      if (pageActive && document.visibilityState === 'visible' && player?.paused) {
        void player.play().catch(() => {});
      }
    }

    function syncPlayback() {
      if (document.visibilityState === 'visible') {
        play();
      } else {
        player?.pause();
      }
    }

    function leavePage() {
      pageActive = false;
      player?.pause();
    }

    function returnToPage() {
      pageActive = true;
      syncPlayback();
    }

    document.addEventListener('click', play, true);
    document.addEventListener('keydown', play, true);
    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('pagehide', leavePage);
    window.addEventListener('pageshow', returnToPage);
    syncPlayback();

    return () => {
      leavePage();
      document.removeEventListener('click', play, true);
      document.removeEventListener('keydown', play, true);
      document.removeEventListener('visibilitychange', syncPlayback);
      window.removeEventListener('pagehide', leavePage);
      window.removeEventListener('pageshow', returnToPage);
    };
  }, []);

  return <audio ref={audio} src="/audio/ambiance.mp3" loop preload="auto" />;
}
