'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

export function RoyalAtmosphere() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let stop: (() => void) | undefined;
    let disposed = false;

    async function start() {
      const THREE = await import('three');
      if (!element || disposed || preference.matches || stop) return;

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas: element, alpha: true });
      } catch {
        return;
      }

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 50);
      camera.position.z = 9;
      const crest = new THREE.Group();
      scene.add(crest);

      const theme = getComputedStyle(element);
      const energy = `rgb(${theme.getPropertyValue('--energy').trim().replaceAll(' ', ', ')})`;
      const creativity = `rgb(${theme.getPropertyValue('--creativity').trim().replaceAll(' ', ', ')})`;
      const ivory = `rgb(${theme.getPropertyValue('--ivory').trim().replaceAll(' ', ', ')})`;
      const ringMaterial = new THREE.MeshStandardMaterial({ color: energy, metalness: 0.58, roughness: 0.32 });
      const jewelMaterial = new THREE.MeshStandardMaterial({
        color: creativity, emissive: energy, emissiveIntensity: 0.42, roughness: 0.28, metalness: 0.28,
      });
      const outer = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.026, 8, 72), ringMaterial);
      const inner = new THREE.Mesh(new THREE.TorusGeometry(1.52, 0.014, 6, 64), ringMaterial);
      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(1.04), jewelMaterial);
      jewel.scale.set(0.76, 1.35, 0.73);
      jewel.rotation.y = 0.48;
      inner.rotation.y = 0.35;
      crest.add(outer, inner, jewel);

      const positions = new Float32Array(72 * 3);
      for (let i = 0; i < positions.length; i++) positions[i] = (Math.random() - 0.5) * (i % 3 === 2 ? 5 : 9);
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const particleMaterial = new THREE.PointsMaterial({
        color: ivory, size: 0.042, transparent: true, opacity: 0.65, depthWrite: false,
      });
      const particles = new THREE.Points(particleGeometry, particleMaterial);
      scene.add(particles, new THREE.AmbientLight(ivory, 0.65));
      const light = new THREE.DirectionalLight(ivory, 3.1);
      light.position.set(-3, 4, 5);
      scene.add(light);
      const rim = new THREE.DirectionalLight(creativity, 2.5);
      rim.position.set(4, -1, 3);
      scene.add(rim);

      const resize = () => {
        const { clientWidth: width, clientHeight: height } = element;
        if (!width || !height) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      };

      let pointerX = 0;
      let pointerY = 0;
      const parallax = (event: PointerEvent) => {
        if (event.pointerType !== 'mouse') return;
        pointerX = event.clientX / window.innerWidth - 0.5;
        pointerY = event.clientY / window.innerHeight - 0.5;
      };

      let visible = false;
      let frame = 0;
      let previousFrame = 0;
      function draw(now: number) {
        frame = requestAnimationFrame(draw);
        if (now - previousFrame < 31) return;
        previousFrame = now;
        const time = now / 1000;
        crest.position.y = Math.sin(time * 0.7) * 0.17;
        crest.rotation.y += (pointerX * 0.45 + Math.sin(time * 0.5) * 0.15 - crest.rotation.y) * 0.08;
        crest.rotation.x += (pointerY * 0.3 - crest.rotation.x) * 0.08;
        jewel.rotation.y = time * 0.28;
        particles.rotation.z = time * 0.025;
        renderer.render(scene, camera);
      }

      const sync = () => {
        cancelAnimationFrame(frame);
        if (visible && !document.hidden) frame = requestAnimationFrame(draw);
      };
      const intersection = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      const size = new ResizeObserver(resize);
      resize();
      size.observe(element);
      intersection.observe(element);
      window.addEventListener('pointermove', parallax, { passive: true });
      document.addEventListener('visibilitychange', sync);
      element.dataset.ready = 'true';

      stop = () => {
        cancelAnimationFrame(frame);
        intersection.disconnect();
        size.disconnect();
        window.removeEventListener('pointermove', parallax);
        document.removeEventListener('visibilitychange', sync);
        delete element.dataset.ready;
        [outer.geometry, inner.geometry, jewel.geometry, particleGeometry, ringMaterial, jewelMaterial, particleMaterial]
          .forEach((resource) => resource.dispose());
        renderer.dispose();
      };
    }

    function update() {
      if (preference.matches) {
        stop?.();
        stop = undefined;
      } else {
        void start().catch(() => {});
      }
    }

    update();
    preference.addEventListener('change', update);
    return () => {
      disposed = true;
      stop?.();
      preference.removeEventListener('change', update);
    };
  }, []);

  return (
    <motion.div className="royal-atmosphere" aria-hidden="true" initial={false} animate={{ opacity: 1 }}>
      <motion.div className="royal-aura" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }} />
      <canvas ref={canvas} />
    </motion.div>
  );
}
