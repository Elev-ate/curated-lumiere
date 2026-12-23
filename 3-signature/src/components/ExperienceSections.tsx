import { useEffect, useMemo, useRef, useState } from 'react';
import type * as React from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useSpring,
  useMotionValueEvent,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Heart,
  X,
  Sparkles,
  Camera,
} from 'lucide-react';
import { experience, type MemoryPhoto } from '../config/experience';

const photoFallback = 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=80';

export function Reveal({
  children,
  className = '',
  delay = 0,
  once = true,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  once?: boolean;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y: 34, filter: 'blur(7px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, amount: 0.18 }}
      transition={{ duration: reduced ? 0 : 0.85, delay: reduced ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  light = false,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  light?: boolean;
}) {
  return (
    <div className={`section-heading ${light ? 'section-heading--light' : ''}`}>
      <span className="eyebrow"><span className="eyebrow-line" />{eyebrow}</span>
      <h2>{title}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}

export function FloatingAtmosphere() {
  const reduced = useReducedMotion();
  const hearts = useMemo(
    () => Array.from({ length: 17 }, (_, index) => ({
      id: index,
      left: `${(index * 37 + 7) % 100}%`,
      delay: `${(index % 7) * -1.7}s`,
      duration: `${17 + (index % 6) * 3}s`,
      size: `${9 + (index % 4) * 5}px`,
      opacity: 0.09 + (index % 4) * 0.035,
    })),
    [],
  );
  if (reduced) return null;
  return (
    <div className="ambient-hearts" aria-hidden="true">
      {hearts.map((heart) => (
        <Heart
          key={heart.id}
          className="ambient-heart"
          fill="currentColor"
          style={{ left: heart.left, animationDelay: heart.delay, animationDuration: heart.duration, width: heart.size, height: heart.size, opacity: heart.opacity }}
        />
      ))}
    </div>
  );
}

export function HeroSection({ onComplete }: { onComplete: () => void }) {
  const sceneRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, lastTime: 0, moved: false, points: [] as Array<[number, number]> });
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [phase, setPhase] = useState<'cover' | 'writing' | 'settled'>('cover');
  const [threadPath, setThreadPath] = useState('');
  const reduced = useReducedMotion();
  const progressRef = useRef(0);

  useEffect(() => {
    progressRef.current = progress;
    const canvas = canvasRef.current;
    const section = sceneRef.current;
    if (!canvas || !section || phase !== 'cover') return;
    const draw = () => {
      const rect = section.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.65);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = '#c9aaa0';
      ctx.fillRect(0, 0, width, height);
      const rows = 52;
      const rowHeight = height / rows;
      const centre = (rows - 1) / 2;
      const removed = Math.floor(progressRef.current * (rows / 2 + 2));
      for (let row = 0; row < rows; row += 1) {
        if (Math.abs(row - centre) <= removed) {
          ctx.clearRect(0, row * rowHeight - 1, width, rowHeight + 2);
          continue;
        }
        const y = row * rowHeight;
        const shade = row % 4;
        ctx.lineWidth = Math.max(2.4, rowHeight * .48);
        ctx.lineCap = 'round';
        ctx.strokeStyle = ['#e8cfc5', '#b88984', '#d8b8ad', '#f0dcd0'][shade];
        ctx.beginPath();
        for (let x = -24; x < width + 24; x += 19) {
          ctx.moveTo(x, y + rowHeight * .57);
          ctx.bezierCurveTo(x - 5, y - rowHeight * .18, x + 7, y - rowHeight * .18, x + 9, y + rowHeight * .58);
          ctx.bezierCurveTo(x + 12, y + rowHeight * 1.2, x + 18, y + rowHeight * 1.2, x + 20, y + rowHeight * .56);
        }
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = 'rgba(255,246,232,.36)';
        ctx.beginPath();
        ctx.moveTo(0, y + rowHeight * .12);
        ctx.lineTo(width, y + rowHeight * .12);
        ctx.stroke();
      }
      const vignette = ctx.createLinearGradient(0, 0, 0, height);
      vignette.addColorStop(0, 'rgba(63,29,43,.08)');
      vignette.addColorStop(.5, 'rgba(80,42,48,0)');
      vignette.addColorStop(1, 'rgba(75,43,36,.18)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(section);
    return () => observer.disconnect();
  }, [progress, phase]);

  useEffect(() => {
    if (phase !== 'writing') return;
    const timer = window.setTimeout(() => setPhase('settled'), reduced ? 80 : 3600);
    return () => window.clearTimeout(timer);
  }, [phase, reduced]);

  useEffect(() => {
    if (phase === 'settled') { setThreadPath(''); onComplete(); }
  }, [phase]);

  const completeUnravel = () => {
    setProgress(1);
    progressRef.current = 1;
    setDragging(false);
    dragRef.current.active = false;
    setPhase('writing');
  };

  const startPull = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (phase !== 'cover') return;
    event.preventDefault();
    const rect = sceneRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    dragRef.current = { active: true, lastX: event.clientX, lastY: event.clientY, lastTime: performance.now(), moved: false, points: [[x, y]] };
    setThreadPath(`M ${x} ${y}`);
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePull = (event: React.PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    if (!drag.active || phase !== 'cover') return;
    const rect = sceneRef.current?.getBoundingClientRect();
    if (!rect) return;
    const now = performance.now();
    const elapsed = Math.max(8, now - drag.lastTime);
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    const distance = Math.hypot(dx, dy);
    if (distance < 1.5) return;
    const speed = distance / elapsed;
    const speedLift = .72 + Math.min(speed / 7, 1.35) * .48;
    const gain = (distance / Math.max(rect.width * .78, rect.height * .68)) * speedLift * 1.9;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.lastTime = now;
    drag.moved = true;
    const point: [number, number] = [event.clientX - rect.left, event.clientY - rect.top];
    drag.points.push(point);
    if (drag.points.length > 90) drag.points.splice(1, 1);
    setThreadPath(drag.points.map(([px, py], index) => `${index === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`).join(' '));
    const next = Math.min(1, progressRef.current + gain);
    progressRef.current = next;
    setProgress(next);
    if (next >= 1) window.requestAnimationFrame(completeUnravel);
  };

  const endPull = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
  };

  const tapToUnravel = () => {
    const wasDragged = dragRef.current.moved;
    dragRef.current.moved = false;
    if (phase !== 'cover' || wasDragged) return;
    const next = Math.min(1, progressRef.current + .16);
    progressRef.current = next;
    setProgress(next);
    if (next >= 1) window.requestAnimationFrame(completeUnravel);
  };

  return (
    <section
      id="beginning"
      ref={sceneRef}
      className={`hero-scene unravel-hero ${phase === 'cover' ? 'unravel-hero--covered' : ''} ${phase === 'writing' ? 'unravel-hero--writing' : ''} ${dragging ? 'is-pulling' : ''}`}
      onPointerMove={movePull}
      onPointerUp={endPull}
      onPointerCancel={endPull}
    >
      <div className="unravel-ocean" aria-hidden="true">
        <div className="unravel-horizon" /><div className="unravel-wave unravel-wave--one" /><div className="unravel-wave unravel-wave--two" /><div className="unravel-foam" /><div className="unravel-shore" /><div className="unravel-sand-grain" />
      </div>
      <div className="unravel-sun-glow" aria-hidden="true" />
      <div className="unravel-sea-stars" aria-hidden="true">{Array.from({ length: 30 }, (_, i) => <i key={i} style={{ left: `${(i * 31) % 100}%`, top: `${(i * 19 + 4) % 50}%`, animationDelay: `${(i % 7) * -.7}s` }} />)}</div>
      <canvas ref={canvasRef} className="unravel-knit-canvas" aria-hidden="true" />
      <svg className="unravel-thread-svg" aria-hidden="true" viewBox={`0 0 ${sceneRef.current?.clientWidth || 1200} ${sceneRef.current?.clientHeight || 800}`} preserveAspectRatio="none">
        {threadPath && (dragging || phase === 'writing') && <path className={`unravel-live-thread ${phase === 'writing' ? 'is-whipping' : ''}`} d={threadPath} />}
      </svg>
      {phase === 'cover' && (
        <div className="unravel-cover-copy">
          <span className="unravel-cover-eyebrow">A SMALL STORY, WAITING TO BE FOUND</span>
          <div className="unravel-thread-start" aria-hidden="true"><span /><i /><b /></div>
          <button type="button" className="unravel-thread-tag" onPointerDown={startPull} onClick={tapToUnravel} aria-label={`Drag the loose thread to unravel the blanket. ${Math.round(progress * 100)} percent complete.`} >
            <span className="unravel-tag-hole" /><span className="unravel-tag-title">Don't pull.</span><small>just a little…</small><span className="unravel-tag-grip" aria-hidden="true">↗</span>
          </button>
          <p className="unravel-instruction">Take hold of the loose thread and gently pull.</p>
          <div className="unravel-progress-track"><i style={{ transform: `scaleX(${progress})` }} /></div>
        </div>
      )}
      {phase !== 'cover' && (
        <motion.div className="unravel-hero-copy" initial={false} animate={{ opacity: phase === 'settled' ? 1 : .72, y: phase === 'settled' ? 0 : 8 }} transition={{ duration: .9, ease: [0.22, 1, .36, 1] }}>
          <span className="eyebrow eyebrow--center unravel-title">{experience.heroTitle}</span>
          <svg className="unravel-name-svg" viewBox="0 0 900 260" role="img" aria-label={experience.recipient}>
            <text className="unravel-name-outline" x="450" y="174" textAnchor="middle" textLength="690" lengthAdjust="spacingAndGlyphs">{experience.recipient}</text>
            <text className="unravel-name-fill" x="450" y="174" textAnchor="middle" textLength="690" lengthAdjust="spacingAndGlyphs">{experience.recipient}</text>
            <path className="unravel-name-heart" d="M 824 196 C 811 179 788 186 790 202 C 791 215 813 229 824 237 C 837 225 857 209 856 196 C 855 182 834 179 824 196 Z" />
          </svg>
          <p className="unravel-hero-message">{experience.heroMessage}</p><span className="unravel-hero-keepsake">{experience.relationshipDuration.toUpperCase()} <i /> {experience.occasion.toUpperCase()}</span>
          <a href="#story" className="scroll-cue unravel-scroll-cue"><span>{experience.heroScrollLabel}</span><span className="scroll-cue-line"><i /></span><ArrowDown size={14} /></a>
        </motion.div>
      )}
      <div className="unravel-bottom-note"><span>{experience.brand}</span><i />{phase === 'cover' ? 'A THREAD, A SHORE, A STORY' : `${experience.relationshipDuration} · ${experience.occasion}`}</div>
    </section>
  );
}

export function StorySection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const routeRef = useRef<SVGPathElement>(null);
  const cursorRef = useRef<SVGCircleElement>(null);
  const cursorHaloRef = useRef<SVGCircleElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start 76%', 'end 70%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 85, damping: 25, mass: .24 });
  const route = 'M500 0 C 520 55 640 70 690 120 C 800 175 700 260 570 360 S 220 470 320 600 S 850 740 690 840 S 250 1010 450 1080 L500 1200';
  const nodes = [
    { x: 69, side: 'left' },
    { x: 57, side: 'left' },
    { x: 32, side: 'right' },
    { x: 69, side: 'left' },
    { x: 45, side: 'right' },
  ];

  useMotionValueEvent(progress, 'change', (value) => {
    const path = routeRef.current;
    const cursor = cursorRef.current;
    if (!path || !cursor) return;
    const length = path.getTotalLength();
    const point = path.getPointAtLength(length * Math.max(0, Math.min(1, value)));
    cursor.setAttribute('cx', String(point.x));
    cursor.setAttribute('cy', String(point.y));
    cursorHaloRef.current?.setAttribute('cx', String(point.x));
    cursorHaloRef.current?.setAttribute('cy', String(point.y));
  });

  return (
    <section id="story" className="story-section section-light">
      <div className="story-grain" />
      <div className="section-shell">
        <Reveal><SectionHeading eyebrow="CHAPTER ONE · HOW IT ALL BEGAN" title={experience.storyTitle} subtitle={experience.storySubtitle} /></Reveal>
        <div className="timeline" ref={containerRef}>
          <svg className="timeline-route" viewBox="0 0 1000 1200" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="timelineRouteGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c78fa2"/><stop offset=".52" stopColor="#d6ac9c"/><stop offset="1" stopColor="#c7a06e"/></linearGradient>
            </defs>
            <path className="timeline-route-track" d={route} />
            <motion.path ref={routeRef} className="timeline-route-fill" d={route} style={{ pathLength: progress }} />
            <circle ref={cursorHaloRef} className="timeline-route-cursor-halo" cx="500" cy="0" r="18" />
            <circle ref={cursorRef} className="timeline-route-cursor" cx="500" cy="0" r="5" />
          </svg>
          {experience.timeline.map((moment, index) => {
            const node = nodes[index % nodes.length];
            return (
              <Reveal key={moment.title} className={`timeline-item timeline-item--${node.side}`} delay={.035}>
                <div className="timeline-marker" style={{ left: `${node.x}%`, top: '50%' }}><span>{String(index + 1).padStart(2, '0')}</span><i /></div>
                <div className="timeline-copy">
                  <span className="timeline-date">{moment.date}</span>
                  <h3>{moment.title}</h3>
                  <p>{moment.description}</p>
                  <span className="timeline-sparkle"><Sparkles size={16} /></span>
                </div>
              </Reveal>
            );
          })}
        </div>
        <Reveal><p className="story-signoff">And somehow, the best part is that we're still writing it. <Heart size={15} fill="currentColor" /></p></Reveal>
      </div>
    </section>
  );
}

function MemoryCard({ photo, index, onClick }: { photo: MemoryPhoto; index: number; onClick: () => void }) {
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      className={`memory-card memory-card--${photo.size}`}
      style={{ rotate: reduced ? 0 : photo.rotation }}
      whileHover={reduced ? undefined : { rotate: 0, y: -10, scale: 1.035, zIndex: 4 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-label={`Open memory: ${photo.caption}`}
      layout
    >
      <span className="memory-tape" />
      <span className="memory-image"><img src={photo.image} alt={photo.alt} loading="lazy" onError={(event) => { event.currentTarget.src = photoFallback; }} /></span>
      <span className="memory-caption">{photo.caption}</span>
      <span className="memory-note">{photo.note}</span>
      <span className="memory-index">{String(index + 1).padStart(2, '0')} / 10</span>
      <span className="memory-heart"><Heart size={13} fill="currentColor" /></span>
    </motion.button>
  );
}

export function GallerySection() {
  const [active, setActive] = useState<number | null>(null);
  const activePhoto = active === null ? null : experience.gallery[active];
  const go = (direction: number) => {
    if (active === null) return;
    setActive(Math.max(0, Math.min(experience.gallery.length - 1, active + direction)));
  };

  useEffect(() => {
    if (active === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
      if (event.key === 'ArrowRight') go(1);
      if (event.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [active]);

  return (
    <section id="memories" className="gallery-section">
      <div className="gallery-backdrop" />
      <div className="section-shell section-shell--wide">
        <Reveal><SectionHeading eyebrow="CHAPTER TWO · THE MOMENTS THAT STAY" title={experience.galleryTitle} subtitle={experience.gallerySubtitle} light /></Reveal>
        <div className="gallery-wall">
          {experience.gallery.slice(0, 10).map((photo, index) => <MemoryCard key={`${photo.caption}-${index}`} photo={photo} index={index} onClick={() => setActive(index)} />)}
          <div className="gallery-note gallery-note--one"><span>collected with love</span><Heart size={15} fill="currentColor" /></div>
          <div className="gallery-note gallery-note--two">TEN LITTLE WINDOWS<br /><em>into our forever</em></div>
          <span className="gallery-doodle gallery-doodle--one">✳</span><span className="gallery-doodle gallery-doodle--two">♡</span>
        </div>
        <Reveal><div className="gallery-bottom-note"><Camera size={15} /><span>Ten frames. A hundred feelings. A lifetime of little details.</span></div></Reveal>
      </div>
      <AnimatePresence>
        {activePhoto && active !== null && (
          <motion.div className="lightbox" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActive(null)} role="dialog" aria-modal="true" aria-label="Memory photograph">
            <motion.div className="lightbox-panel" initial={{ y: 22, scale: .96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 14, scale: .97 }} transition={{ duration: .35 }} onClick={(event) => event.stopPropagation()}>
              <button className="lightbox-close" onClick={() => setActive(null)} aria-label="Close photograph"><X size={18} /></button>
              <button className="lightbox-arrow lightbox-arrow--left" onClick={() => go(-1)} aria-label="Previous photograph" disabled={active === 0}><ArrowLeft /></button>
              <img src={activePhoto.image} alt={activePhoto.alt} onError={(event) => { event.currentTarget.src = photoFallback; }} />
              <button className="lightbox-arrow lightbox-arrow--right" onClick={() => go(1)} aria-label="Next photograph" disabled={active === experience.gallery.length - 1}><ArrowRight /></button>
              <div className="lightbox-caption"><span>{activePhoto.caption}</span><p>{activePhoto.note}</p><small>{String(active + 1).padStart(2, '0')} — {String(experience.gallery.length).padStart(2, '0')}</small></div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

export function LetterSection() {
  const [full, setFull] = useState(false);
  const letterRef = useRef<HTMLDivElement>(null);
  const inView = useInView(letterRef, { once: true, amount: .22 });
  const reduced = useReducedMotion();
  return (
    <section id="letter" className="letter-section">
      <div className="letter-orb letter-orb--one" /><div className="letter-orb letter-orb--two" />
      <div className="section-shell section-shell--letter">
        <Reveal><SectionHeading eyebrow="CHAPTER THREE · A FEW WORDS FROM THE HEART" title={experience.letterTitle} subtitle="Some things are better written, so they can be kept." light /></Reveal>
        <div className="letter-stage" ref={letterRef}>
          <motion.div
            className="letter-paper"
            initial={reduced ? false : { opacity: 0, y: 60, rotateX: -22, scaleY: .22, clipPath: 'inset(0 0 74% 0)' }}
            animate={inView ? { opacity: 1, y: 0, rotateX: 0, scaleY: 1, clipPath: 'inset(0 0 0% 0)' } : {}}
            transition={{ duration: reduced ? .1 : 1.7, ease: [0.16, .88, .24, 1] }}
            style={{ transformOrigin: 'top center' }}
          >
            <motion.div className="paper-unfold-flap" initial={reduced ? false : { rotateX: 0, opacity: 1 }} animate={inView ? { rotateX: -168, opacity: 0 } : {}} transition={{ duration: reduced ? .1 : 1.05, delay: reduced ? 0 : .62, ease: [0.2, .75, .25, 1] }} />
            <div className="paper-fold-crease" />
            <div className="paper-flower paper-flower--top">✳</div><div className="paper-flower paper-flower--bottom">✳</div>
            <div className="paper-topline"><span>A NOTE FROM THE HEART</span><span>✦</span></div>
            <div className="letter-body">
              {experience.loveLetter.map((line, index) => {
                const show = full || index < 3;
                return (
                  <AnimatePresence key={`${index}-${line}`}>
                    {show && <motion.p className={index === 0 ? 'letter-salutation' : index === experience.loveLetter.length - 1 ? 'letter-signature' : ''} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .45, delay: full ? Math.min(index * .075, .45) : .22 + index * .12 }}>{line}</motion.p>}
                  </AnimatePresence>
                );
              })}
            </div>
            {!full && <div className="letter-fade" />}
            <div className="paper-footer"><span>WITH ALL MY LOVE</span><Heart size={16} fill="currentColor" /></div>
          </motion.div>
          <div className="letter-petal letter-petal--one" /><div className="letter-petal letter-petal--two" />
        </div>
        <div className="letter-action"><button className="button button--gold" onClick={() => setFull((value) => !value)}>{full ? 'Fold the Letter' : experience.letterButton}<ArrowRight size={15} /></button></div>
      </div>
    </section>
  );
}

function TulipIllustration({ color, picked }: { color: string; picked: boolean }) {
  return (
    <svg className={`tulip-illustration ${picked ? 'is-picked' : ''}`} viewBox="0 0 100 176" role="img" aria-label="A tulip">
      <defs><linearGradient id={`tulip-${color.replace('#', '')}`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff0e8"/><stop offset=".38" stopColor={color}/><stop offset="1" stopColor="#8e4564"/></linearGradient></defs>
      <path d="M49 70 C49 100 51 126 48 168" fill="none" stroke="#718b68" strokeWidth="4" strokeLinecap="round"/>
      <path d="M48 135 C24 125 18 109 17 99 C34 103 45 113 48 135Z" fill="#91a17a"/>
      <path d="M50 149 C67 130 80 130 88 132 C79 146 65 154 50 149Z" fill="#7c956e"/>
      <path d="M50 77 C34 65 28 48 34 29 C42 38 47 48 50 63 C54 42 63 27 72 22 C76 45 69 64 52 78Z" fill={`url(#tulip-${color.replace('#', '')})`} stroke="rgba(255,244,234,.55)" strokeWidth="1.2"/>
      <path d="M34 31 C20 20 20 8 30 5 C40 8 46 22 49 44 C52 20 60 6 70 6 C80 11 77 25 70 36 C64 30 57 28 50 44 C46 36 40 32 34 31Z" fill={color} stroke="rgba(255,244,234,.72)" strokeWidth="1.4"/>
      <path d="M32 30 Q40 46 49 58 Q59 44 71 31" fill="none" stroke="rgba(255,245,236,.38)" strokeWidth="2"/>
    </svg>
  );
}

export function TulipSection({ picked, setPicked }: { picked: number[]; setPicked: React.Dispatch<React.SetStateAction<number[]>> }) {
  const flowers = experience.tulipFlowers;
  const complete = picked.length === flowers.length;
  const collect = (index: number) => setPicked((current) => current.includes(index) ? current : [...current, index]);
  const continueToGarden = () => document.getElementById('garden')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  return (
    <section id="tulips" className="tulip-section">
      <div className="tulip-glow tulip-glow--one" /><div className="tulip-glow tulip-glow--two" />
      <div className="section-shell tulip-shell">
        <Reveal><SectionHeading eyebrow="A SMALL PAUSE · JUST FOR THE JOY OF IT" title={experience.tulipTitle} subtitle={experience.tulipSubtitle} /></Reveal>
        <div className="tulip-instructions"><span>01</span><p>{experience.tulipPrompt}</p><span className="tulip-instruction-line" /></div>
        <div className="tulip-picking-garden">
          {flowers.map((flower, index) => {
            const isPicked = picked.includes(index);
            return (
              <motion.button key={flower.name} type="button" className={`tulip-choice ${isPicked ? 'is-picked' : ''}`} onClick={() => collect(index)} aria-pressed={isPicked} disabled={isPicked} whileHover={{ y: -7 }} whileTap={{ scale: .96 }}>
                <span className="tulip-choice-flower"><TulipIllustration color={flower.color} picked={isPicked} /></span>
                <span className="tulip-choice-name">{flower.name}</span>
                <span className="tulip-choice-note">{isPicked ? 'Added to your bouquet' : flower.note}</span>
                <span className="tulip-choice-check">{isPicked ? '♥' : '+'}</span>
              </motion.button>
            );
          })}
        </div>
        <div className={`tulip-bouquet-panel ${complete ? 'is-complete' : ''}`}>
          <div className="tulip-bouquet-copy"><span className="eyebrow">YOUR LITTLE BOUQUET</span><strong>{picked.length} <i>/ {flowers.length}</i></strong><small className="tulip-left-count">{complete ? 'ALL FIVE GATHERED · NONE LEFT' : `${flowers.length - picked.length} FLOWERS LEFT TO FIND`}</small><p>{complete ? experience.tulipComplete : experience.tulipProgress}</p></div>
          <div className="tulip-bouquet-stems" aria-label={`${picked.length} tulips collected`}>
            {picked.map((index) => <motion.span key={index} initial={{ opacity: 0, y: 24, rotate: -16, scale: .6 }} animate={{ opacity: 1, y: 0, rotate: (index - 2) * 7, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 15 }}><TulipIllustration color={flowers[index].color} picked /></motion.span>)}
            {picked.length === 0 && <span className="tulip-bouquet-empty">Your flowers will gather here.</span>}
          </div>
          <button type="button" className="button button--dark tulip-continue" onClick={continueToGarden} disabled={!complete}>{complete ? experience.tulipContinue : `Collect all ${flowers.length} tulips to continue`}<ArrowRight size={15} /></button>
        </div>
      </div>
    </section>
  );
}

function FloatingGardenHeart({ item, onDone }: { item: { id: number; left: number; drift: number; delay: number; size: number; hue: number }; onDone: (id: number) => void }) {
  return (
    <motion.span
      className="garden-heart-particle"
      style={{ left: `${item.left}%`, color: `hsl(${item.hue} 58% 76%)`, fontSize: item.size }}
      initial={{ opacity: 0, y: 5, x: 0, scale: 0.3, rotate: -20 }}
      animate={{ opacity: [0, 1, 0.9, 0], y: -230 - item.delay * 4, x: item.drift, scale: [0.3, 1.15, 0.85], rotate: 28 }}
      transition={{ duration: 3.2 + item.delay * 0.18, ease: 'easeOut', delay: item.delay * 0.025 }}
      onAnimationComplete={() => onDone(item.id)}
    >♥</motion.span>
  );
}

export function HeartGardenSection() {
  const [count, setCount] = useState(0);
  const [particles, setParticles] = useState<Array<{ id: number; left: number; drift: number; delay: number; size: number; hue: number }>>([]);
  const nextId = useRef(1);
  const release = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const left = Math.max(8, Math.min(92, ((event.clientX - rect.left) / rect.width) * 100));
    setCount((value) => value + 1);
    const burst = Array.from({ length: 8 }, (_, index) => ({
      id: nextId.current++, left: Math.max(5, Math.min(95, left + (Math.random() - 0.5) * 20)),
      drift: (Math.random() - 0.5) * 105, delay: index * 2 + Math.random() * 5,
      size: 13 + Math.random() * 15, hue: 330 + Math.random() * 28,
    }));
    setParticles((current) => [...current, ...burst].slice(-64));
  };
  const removeParticle = (id: number) => setParticles((current) => current.filter((item) => item.id !== id));
  return (
    <section id="garden" className="garden-section">
      <div className="garden-sky"><span className="garden-moon" /><span className="garden-nebula garden-nebula--one" /><span className="garden-nebula garden-nebula--two" />
        {Array.from({ length: 52 }, (_, i) => <i key={i} className="garden-star" style={{ left: `${(i * 19.1) % 100}%`, top: `${(i * 29.3) % 100}%`, animationDelay: `${(i % 9) * -0.5}s` }} />)}
      </div>
      <div className="section-shell garden-shell">
        <Reveal><SectionHeading eyebrow="CHAPTER FOUR · A LITTLE MAGIC" title={experience.gardenTitle} subtitle={experience.gardenSubtitle} light /></Reveal>
        <div className="garden-interactive" onPointerDown={release} role="button" tabIndex={0} aria-label="Tap to send hearts into the universe" onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setCount((value) => value + 1); setParticles((current) => [...current, ...Array.from({ length: 8 }, (_, index) => ({ id: nextId.current++, left: 48 + (Math.random() - 0.5) * 24, drift: (Math.random() - 0.5) * 100, delay: index * 2, size: 13 + Math.random() * 15, hue: 330 + Math.random() * 28 }))]); } }}>
          <div className="garden-ground-glow" />
          <div className="garden-tree">
            <div className="garden-tree-trunk" />
            <div className="garden-tree-crown garden-tree-crown--one" /><div className="garden-tree-crown garden-tree-crown--two" /><div className="garden-tree-crown garden-tree-crown--three" />
            <div className="garden-tree-heart"><Heart fill="currentColor" strokeWidth={0.8} /></div>
            {Array.from({ length: 18 }, (_, i) => <span key={i} className={`garden-leaf garden-leaf--${i % 6}`} style={{ left: `${16 + (i * 17) % 70}%`, top: `${5 + (i * 23) % 74}%`, animationDelay: `${(i % 7) * -0.7}s` }}>✦</span>)}
          </div>
          <div className="garden-hill garden-hill--back" /><div className="garden-hill garden-hill--front" />
          <div className="garden-flowers">{Array.from({ length: 15 }, (_, i) => <span key={i} className={`garden-flower garden-flower--${i % 5}`} style={{ left: `${(i * 31 + 4) % 96}%`, bottom: `${(i * 9 + 4) % 22}%`, animationDelay: `${(i % 5) * -0.8}s` }}>✿</span>)}</div>
          <AnimatePresence>{particles.map((item) => <FloatingGardenHeart key={item.id} item={item} onDone={removeParticle} />)}</AnimatePresence>
          <div className="garden-tap-label"><span className="garden-tap-icon"><Heart size={16} fill="currentColor" /></span><span>Tap anywhere to send love</span></div>
        </div>
        <div className="garden-counter"><span>LOVE SENT INTO THE UNIVERSE</span><strong>{count.toLocaleString('en-IN')}</strong><i><Heart size={14} fill="currentColor" /></i></div>
        <AnimatePresence>{count >= 7 && <motion.p className="garden-message" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{experience.gardenAfterMessage}</motion.p>}</AnimatePresence>
      </div>
    </section>
  );
}

export function BalloonSection() {
  type Rocket = { id: number; phase: 'ascending' | 'burst' | 'done'; shape: number; tone: string };
  type Spark = { id: string; rocket: number; dx: number; dy: number; gravity: number; size: number; shape: 'round' | 'star' | 'dash'; delay: number; tone: string };
  const [rockets, setRockets] = useState<Record<number, Rocket>>({});
  const [sparks, setSparks] = useState<Spark[]>([]);
  const [activeMessage, setActiveMessage] = useState('');
  const [launchCount, setLaunchCount] = useState(0);
  const fireworks = Array.from({ length: 7 }, (_, index) => ({ id: index, tone: ['rose', 'gold', 'lilac', 'pearl', 'coral', 'pink', 'champagne'][index] }));

  const makeSparks = (id: number, tone: string) => {
    const shape = id % 4;
    const total = shape === 2 ? 48 : shape === 3 ? 36 : 40;
    const next = Array.from({ length: total }, (_, index) => {
      const angle = (index / total) * Math.PI * 2 + Math.random() * .08;
      const radius = (shape === 1 ? 65 : shape === 2 ? 112 : shape === 3 ? (index % 2 ? 116 : 56) : 88) + Math.random() * 34;
      const distance = radius * (shape === 2 ? .78 + Math.random() * .5 : .84 + Math.random() * .28);
      return {
        id: `${id}-${index}-${Date.now()}`, rocket: id, dx: Math.cos(angle) * distance,
        dy: Math.sin(angle) * distance - (shape === 2 ? 12 : 0),
        gravity: shape === 2 ? 180 + Math.random() * 110 : 105 + Math.random() * 155,
        size: shape === 1 ? 3 + Math.random() * 3 : 2 + Math.random() * 3,
        shape: (shape === 0 ? 'round' : shape === 1 ? 'star' : shape === 2 ? 'dash' : (index % 2 ? 'star' : 'round')) as Spark['shape'],
        delay: Math.random() * .12, tone,
      };
    });
    setSparks((current) => [...current, ...next]);
    window.setTimeout(() => setSparks((current) => current.filter((spark) => spark.rocket !== id)), 3100);
  };
  const launch = (id: number, tone: string) => {
    if (rockets[id]) return;
    setRockets((current) => ({ ...current, [id]: { id, phase: 'ascending', shape: id % 4, tone } }));
    setLaunchCount((value) => value + 1);
    window.setTimeout(() => {
      setRockets((current) => ({ ...current, [id]: { id, phase: 'burst', shape: id % 4, tone } }));
      makeSparks(id, tone); setActiveMessage(experience.celebrationMessages[id % experience.celebrationMessages.length]);
    }, 930);
    window.setTimeout(() => setRockets((current) => ({ ...current, [id]: { id, phase: 'done', shape: id % 4, tone } })), 1250);
  };
  const reset = () => { setRockets({}); setSparks([]); setActiveMessage(''); setLaunchCount(0); };

  return (
    <section className="balloon-section fireworks-section">
      <div className="balloon-backdrop"><div className="balloon-glow balloon-glow--one" /><div className="balloon-glow balloon-glow--two" /></div>
      <div className="firework-stars" aria-hidden="true">{Array.from({ length: 48 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23 + 7) % 70}%`, animationDelay: `${(i % 8) * -.5}s` }} />)}</div>
      <div className="section-shell balloon-shell">
        <Reveal><SectionHeading eyebrow="CHAPTER SIX · A REASON TO CELEBRATE" title={experience.celebrationTitle} subtitle={experience.celebrationSubtitle} light /></Reveal>
        <div className="firework-sky"><div className="firework-horizon" />
          {fireworks.map((firework, index) => {
            const rocket = rockets[firework.id];
            return <div key={firework.id} className={`firework-launcher firework-launcher--${index + 1}`}>
              {rocket?.phase === 'ascending' && <motion.span className={`firework-rocket firework-rocket--${firework.tone}`} initial={{ opacity: 0, y: 0, scale: .7 }} animate={{ opacity: [0, 1, 1, .95], y: [-4, -90, -190, -275 - (index % 3) * 23], scale: [.55, .8, 1, .65] }} transition={{ duration: .92, ease: [.18, .78, .22, 1] }}><i />✦</motion.span>}
              {sparks.filter((spark) => spark.rocket === firework.id).map((spark) => <motion.span key={spark.id} className={`firework-spark firework-spark--${spark.tone} firework-spark--${spark.shape}`} style={{ left: '50%', top: '0%', width: spark.size, height: spark.size }} initial={{ opacity: 0, x: 0, y: 0, scale: .25, rotate: 0 }} animate={{ opacity: [0, 1, .88, .72, 0], x: [0, spark.dx * .7, spark.dx], y: [0, spark.dy * .58, spark.dy + spark.gravity * .45, spark.dy + spark.gravity], scale: [.3, 1.05, .8, .35], rotate: [0, spark.dx > 0 ? 90 : -90] }} transition={{ duration: 2.35 + spark.gravity / 700, delay: spark.delay, ease: [.12, .72, .24, 1] }} />)}
              {rocket?.phase === 'burst' && <span className={`firework-flash firework-flash--${firework.tone}`} />}
              <button type="button" className={`firework-button ${rocket ? 'is-launched' : ''}`} onClick={() => launch(firework.id, firework.tone)} disabled={!!rocket} aria-label={`Launch firework ${index + 1}`}><span className="firework-button-spark">✦</span><span className="firework-button-label">{rocket ? 'SENT' : 'LAUNCH'}</span></button>
            </div>;
          })}
          <span className="firework-sky-caption">MAKE A WISH & SEND IT SKYWARD</span>
        </div>
        <AnimatePresence mode="wait">{activeMessage ? <motion.div key={activeMessage} className="balloon-message firework-message" initial={{ opacity: 0, y: 15, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }}><span>✦ A LITTLE REMINDER ✦</span><p>“{activeMessage}”</p></motion.div> : <motion.p className="balloon-prompt firework-prompt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Tap a little rocket and watch your wish light up the sky.</motion.p>}</AnimatePresence>
        {launchCount === fireworks.length && <button className="balloon-reset firework-reset" onClick={reset}>Light up the sky again <ArrowRight size={14} /></button>}
        <div className="balloon-count firework-count">{launchCount} <span>OF {fireworks.length} WISHES SENT SKYWARD</span></div>
      </div>
    </section>
  );
}

export function FinalSection({ onShare }: { onShare: () => void }) {
  const [answered, setAnswered] = useState(false);
  const [celebration, setCelebration] = useState(0);
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 });
  const noAreaRef = useRef<HTMLDivElement>(null);
  const noButtonRef = useRef<HTMLButtonElement>(null);
  const chooseAlways = () => {
    setAnswered(true);
    setCelebration((value) => value + 1);
  };
  const dodgeNo = () => {
    const area = noAreaRef.current;
    const button = noButtonRef.current;
    if (!area || !button) return;
    const maxX = Math.max(0, area.clientWidth - button.offsetWidth);
    const maxY = Math.max(0, area.clientHeight - button.offsetHeight);
    const nextX = Math.random() * maxX;
    const nextY = Math.random() * maxY;
    setNoPosition({ x: nextX, y: nextY });
  };
  return (
    <section id="forever" className="final-section">
      <div className="final-stars">{Array.from({ length: 60 }, (_, i) => <i key={i} style={{ left: `${(i * 13.7) % 100}%`, top: `${(i * 27.3) % 100}%`, animationDelay: `${(i % 8) * -.7}s` }} />)}</div>
      <div className="final-glow final-glow--one" /><div className="final-glow final-glow--two" />
      <div className="section-shell final-shell">
        <Reveal><span className="eyebrow eyebrow--center"><span className="eyebrow-line" />{experience.finalEyebrow}<span className="eyebrow-line" /></span></Reveal>
        <Reveal delay={.12}><div className="final-heart"><Heart fill="currentColor" strokeWidth={.9} /><span /></div></Reveal>
        <Reveal delay={.2}><h2>{experience.finalTitle}</h2></Reveal>
        <Reveal delay={.3}><p className="final-question">{experience.finalQuestion}</p></Reveal>
        <div className="final-actions">
          <button className="button button--gold" onClick={chooseAlways}>{experience.finalButtons[0]} <Heart size={15} fill="currentColor" /></button>
          <div className="no-button-arena" ref={noAreaRef}>
            <button
              ref={noButtonRef}
              type="button"
              className="button button--outline no-button"
              style={{ left: `${noPosition.x}px`, top: `${noPosition.y}px` }}
              onPointerEnter={(event) => { if (event.pointerType !== 'touch') dodgeNo(); }}
              onClick={dodgeNo}
              onFocus={dodgeNo}
              aria-label="No, try to catch this button"
            >{experience.finalButtons[1]}</button>
          </div>
        </div>
        <AnimatePresence>
          {answered && <motion.div key={celebration} className="final-answer" initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: .7 }}>
            <div className="final-heart-rain">{Array.from({ length: 24 }, (_, i) => <motion.span key={`${celebration}-${i}`} initial={{ opacity: 0, y: 0, x: 0, scale: .2 }} animate={{ opacity: [0, 1, 0], y: -70 - (i % 5) * 22, x: Math.cos(i * .7) * (35 + i * 2), scale: [.2, 1, .55], rotate: i * 28 }} transition={{ duration: 2.2 + (i % 4) * .25, delay: i * .035 }}><Heart fill="currentColor" size={12 + (i % 3) * 5} /></motion.span>)}</div>
            <div className="final-balloon-rain" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <motion.span key={`${celebration}-balloon-${i}`} className={`final-balloon final-balloon--${i % 4}`} initial={{ opacity: 0, y: 22, x: 0, scale: .5 }} animate={{ opacity: [0, 1, 1, 0], y: -130 - (i % 3) * 25, x: (i - 2.5) * 38, scale: [.5, 1, .9], rotate: (i - 2.5) * 9 }} transition={{ duration: 3.2, delay: .12 + i * .13, ease: 'easeOut' }} />)}</div>
            <p>{experience.finalMessage}</p><span className="final-signature">— {experience.sender}, with love</span>
          </motion.div>}
        </AnimatePresence>
        <button type="button" className="share-link" onClick={onShare}><span>Share this little story</span><ArrowRight size={15} /></button>
      </div>
    </section>
  );
}

export function ConversionSection({ onOrder }: { onOrder: () => void }) {
  return (
    <section className="conversion-section">
      <div className="conversion-ornament conversion-ornament--left">✳</div><div className="conversion-ornament conversion-ornament--right">✳</div>
      <div className="conversion-inner">
        <Reveal><span className="eyebrow eyebrow--center"><span className="eyebrow-line" />A LITTLE SOMETHING FOR YOUR STORY<span className="eyebrow-line" /></span></Reveal>
        <Reveal delay={0.12}><h2>{experience.conversionTitle}</h2></Reveal>
        <Reveal delay={0.24}><p>{experience.conversionText}</p></Reveal>
        <Reveal delay={0.34}><button className="button button--dark" onClick={onOrder}>{experience.conversionButton}<ArrowRight size={16} /></button></Reveal>
        <Reveal delay={0.4}><span className="starting-price">{experience.startingPrice}</span></Reveal>
      </div>
    </section>
  );
}

export function Footer({ onOrder }: { onOrder: () => void }) {
  return (
    <footer className="site-footer">
      <div className="footer-top"><div className="footer-brand"><span className="footer-mark">L.</span><span>{experience.brand}</span></div><p>{experience.footerLine}</p><button type="button" onClick={onOrder}>Create your own experience <ArrowRight size={14} /></button></div>
      <div className="footer-bottom"><span>{experience.tagline}</span><span>{experience.parentBrand.toUpperCase()} EXPERIENCE</span><span>© {new Date().getFullYear()} {experience.brand}</span></div>
    </footer>
  );
}
