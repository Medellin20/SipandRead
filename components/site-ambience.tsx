'use client';

import { useEffect, useRef } from 'react';

export function SiteAmbience() {
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;

    player.volume = 0.25;

    function removeFallback() {
      document.removeEventListener('click', play, true);
      document.removeEventListener('keydown', play, true);
    }

    function play() {
      if (player?.paused) void player.play().catch(() => {});
    }

    if (!player.paused) return;
    document.addEventListener('click', play, true);
    document.addEventListener('keydown', play, true);
    player.addEventListener('playing', removeFallback, { once: true });
    play();

    return () => {
      removeFallback();
      player.removeEventListener('playing', removeFallback);
    };
  }, []);

  return <audio ref={audio} src="/audio/ambiance.mp3" autoPlay loop preload="auto" />;
}
