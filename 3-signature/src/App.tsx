import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { ArrowRight, Heart, Menu, Music2, Pause, X } from 'lucide-react';
import { experience } from './config/experience';
import {
  BalloonSection,
  ConversionSection,
  FinalSection,
  FloatingAtmosphere,
  Footer,
  GallerySection,
  HeartGardenSection,
  HeroSection,
  LetterSection,
  StorySection,
  TulipSection,
} from './components/ExperienceSections';

function Navigation({ onOrder, isLocked, onLockedNavigate }: { onOrder: () => void; isLocked: boolean; onLockedNavigate: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="floating-navigation">
        <button className={`nav-menu-toggle ${open ? 'is-open' : ''}`} onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close navigation' : 'Open navigation'}>
          {open ? <X size={18} /> : <Menu size={18} />}
          <span>{open ? 'CLOSE' : 'EXPLORE'}</span>
        </button>
        <button className="nav-mini-brand" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to beginning"><span>L.</span></button>
      </div>
      <AnimatePresence>
        {open && <>
          <motion.button className="nav-scrim" aria-label="Close menu" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.nav className="nav-panel" initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.97 }} transition={{ duration: 0.25 }} aria-label="Main navigation">
            <span className="nav-panel-eyebrow">A STORY IN LITTLE CHAPTERS</span>
            {experience.navigation.map((item, index) => <a key={item.href} href={item.href} onClick={(event) => { if (isLocked && !['#beginning', '#story', '#memories', '#letter', '#tulips'].includes(item.href)) { event.preventDefault(); setOpen(false); onLockedNavigate(); return; } setOpen(false); }}><span>{String(index + 1).padStart(2, '0')}</span>{item.label}<ArrowRight size={15} /></a>)}
            <div className="nav-panel-bottom"><span>{experience.brand}</span><button onClick={() => { setOpen(false); onOrder(); }}>Make one of your own <Heart size={13} fill="currentColor" /></button></div>
          </motion.nav>
        </>}
      </AnimatePresence>
    </>
  );
}

function MusicControl({ onToast }: { onToast: (message: string) => void }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => () => {
    audioRef.current?.pause();
    audioRef.current = null;
  }, []);

  const toggle = async () => {
    if (!experience.musicUrl.trim()) {
      onToast('Add a music file URL to experience.musicUrl to enable the soundtrack.');
      return;
    }
    if (!audioRef.current) {
      audioRef.current = new Audio(experience.musicUrl);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.32;
      audioRef.current.addEventListener('ended', () => setPlaying(false));
      audioRef.current.addEventListener('error', () => {
        setPlaying(false);
        onToast('The soundtrack could not be loaded. Check the configured audio URL.');
      });
    }
    try {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        await audioRef.current.play();
        setPlaying(true);
      }
    } catch {
      setPlaying(false);
      onToast('Audio could not start. Try another music file URL.');
    }
  };

  return <button type="button" className={`music-control ${playing ? 'is-playing' : ''}`} onClick={toggle} aria-label={playing ? 'Pause background music' : 'Play background music'} title={playing ? 'Pause music' : 'Play music'}>
    <span className="music-icon">{playing ? <Pause size={14} /> : <Music2 size={14} />}</span><span>{playing ? 'MUSIC ON' : 'SOUND OFF'}</span><span className="music-bars"><i /><i /><i /><i /></span>
  </button>;
}

function CursorGlow() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced || !window.matchMedia('(pointer: fine)').matches) return;
    let frame = 0;
    let x = -100;
    let y = -100;
    let rx = -100;
    let ry = -100;
    const move = (event: MouseEvent) => {
      x = event.clientX;
      y = event.clientY;
    };
    const tick = () => {
      rx += (x - rx) * 0.16;
      ry += (y - ry) * 0.16;
      if (dotRef.current) dotRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (ringRef.current) ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
      frame = window.requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', move, { passive: true });
    frame = window.requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', move);
      window.cancelAnimationFrame(frame);
    };
  }, [reduced]);
  if (reduced) return null;
  return <div className="cursor-system" aria-hidden="true"><div ref={ringRef} className="cursor-ring" /><div ref={dotRef} className="cursor-dot" /></div>;
}

export default function App() {
  const [pickedFlowers, setPickedFlowers] = useState<number[]>([]);
  const [heroReady, setHeroReady] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef<number | null>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scrollProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, mass: 0.2 });

  useEffect(() => {
    if (!toast) return;
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 3800);
    return () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); };
  }, [toast]);

  const showToast = (message: string) => setToast(message);
  const isTulipGateLocked = pickedFlowers.length < experience.tulipFlowers.length;

  useEffect(() => {
    if (!heroReady || !isTulipGateLocked) return;
    let raf = 0;
    const clampPastGardenGate = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const section = document.getElementById('tulips');
        if (!section) return;
        const sectionBottom = section.getBoundingClientRect().bottom + window.scrollY;
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        const maximum = Math.max(sectionTop, sectionBottom - window.innerHeight);
        if (window.scrollY > maximum + 1) window.scrollTo({ top: maximum, behavior: 'auto' });
      });
    };
    let touchY = 0;
    const getGateMaximum = () => {
      const section = document.getElementById('tulips');
      if (!section) return 0;
      const bottom = section.getBoundingClientRect().bottom + window.scrollY;
      const top = section.getBoundingClientRect().top + window.scrollY;
      return Math.max(top, bottom - window.innerHeight);
    };
    const stopWheelPastGate = (event: WheelEvent) => {
      if (event.deltaY > 0 && window.scrollY >= getGateMaximum() - 1) event.preventDefault();
    };
    const rememberTouch = (event: TouchEvent) => { touchY = event.touches[0]?.clientY ?? 0; };
    const stopTouchPastGate = (event: TouchEvent) => {
      const nextY = event.touches[0]?.clientY ?? touchY;
      if (touchY > nextY && window.scrollY >= getGateMaximum() - 1) event.preventDefault();
      touchY = nextY;
    };
    window.addEventListener('scroll', clampPastGardenGate, { passive: true });
    window.addEventListener('resize', clampPastGardenGate);
    window.addEventListener('hashchange', clampPastGardenGate);
    window.addEventListener('popstate', clampPastGardenGate);
    window.addEventListener('wheel', stopWheelPastGate, { passive: false });
    window.addEventListener('touchstart', rememberTouch, { passive: true });
    window.addEventListener('touchmove', stopTouchPastGate, { passive: false });
    clampPastGardenGate();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', clampPastGardenGate);
      window.removeEventListener('resize', clampPastGardenGate);
      window.removeEventListener('hashchange', clampPastGardenGate);
      window.removeEventListener('popstate', clampPastGardenGate);
      window.removeEventListener('wheel', stopWheelPastGate);
      window.removeEventListener('touchstart', rememberTouch);
      window.removeEventListener('touchmove', stopTouchPastGate);
    };
  }, [heroReady, isTulipGateLocked]);

  useEffect(() => {
    if (heroReady) return;
    const keepOpeningInView = () => {
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('scroll', keepOpeningInView, { passive: true });
    window.addEventListener('hashchange', keepOpeningInView);
    keepOpeningInView();
    return () => {
      window.removeEventListener('scroll', keepOpeningInView);
      window.removeEventListener('hashchange', keepOpeningInView);
    };
  }, [heroReady]);

  useEffect(() => {
    if (!heroReady || !isTulipGateLocked) return;
    const guardInPageLinks = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href') || '';
      const allowed = ['#beginning', '#story', '#memories', '#letter', '#tulips'];
      if (href && !allowed.includes(href)) {
        event.preventDefault();
        event.stopPropagation();
        explainTulipGate();
      }
    };
    document.addEventListener('click', guardInPageLinks, true);
    return () => document.removeEventListener('click', guardInPageLinks, true);
  }, [heroReady, isTulipGateLocked]);

  const explainTulipGate = () => {
    document.getElementById('tulips')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showToast('A little more gathering: collect every tulip to unlock the next chapter.');
  };

  const shareExperience = async () => {
    const shareData = { title: `${experience.brand} — ${experience.recipient}`, text: experience.tagline, url: window.location.href };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareData.url);
        showToast('Link copied. Send a little love to someone.');
        return;
      }
      const input = document.createElement('textarea');
      input.value = shareData.url;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      const copied = document.execCommand('copy');
      input.remove();
      showToast(copied ? 'Link copied. Send a little love to someone.' : 'Copy this page link from your browser address bar.');
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return;
      showToast('Sharing is unavailable here. Copy the page link from your address bar.');
    }
  };

  const goToOrder = () => {
    const url = experience.orderUrl.trim();
    if (!url || url.includes('YOUR-ORDER-URL')) {
      showToast('Set your Curated Lumiere enquiry URL in src/config/experience.ts before publishing.');
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="app-shell">
      <motion.div className="scroll-progress" style={{ scaleX: scrollProgress }} />
      <FloatingAtmosphere />
      <CursorGlow />
      <motion.svg className="story-thread-connector" viewBox="0 0 80 1000" preserveAspectRatio="none" aria-hidden="true">
        <motion.path d="M42 -18 C8 56 68 92 38 164 S8 270 42 336 S70 450 35 514 S8 626 42 694 S68 808 36 866 S18 954 44 1020" style={{ pathLength: scrollProgress }} />
        <motion.circle cx="44" cy="0" r="4" style={{ opacity: scrollProgress }} />
      </motion.svg>
      <main>
        <HeroSection onComplete={() => setHeroReady(true)} />
        <StorySection />
        <GallerySection />
        <LetterSection />
        <TulipSection picked={pickedFlowers} setPicked={setPickedFlowers} />
        <HeartGardenSection />
        <BalloonSection />
        <FinalSection onShare={shareExperience} />
        <ConversionSection onOrder={goToOrder} />
      </main>
      <Footer onOrder={goToOrder} />
      {heroReady && <div className="global-controls"><Navigation onOrder={goToOrder} isLocked={isTulipGateLocked} onLockedNavigate={explainTulipGate} /><MusicControl onToast={showToast} /></div>}
      <AnimatePresence>{toast && <motion.div className="toast-message" role="status" initial={{ opacity: 0, y: 20, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.25 }}><Heart size={14} fill="currentColor" /><span>{toast}</span><button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={14} /></button></motion.div>}</AnimatePresence>
      <span className="sr-only">{reduced ? 'Reduced motion is enabled.' : ''}</span>
    </div>
  );
}
