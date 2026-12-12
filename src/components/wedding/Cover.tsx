import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChevronUp, Music2, VolumeX } from "lucide-react";
import peonyAsset from "@/assets/peony-bg.webp";
import logoAsset from "@/assets/logo-lk.webp";
import { AUTO_OPEN_MS, COVER_TIMING, WEDDING } from "./wedding-data";
import { useMusic } from "./music";
import { Petals } from "./Petals";
import { PHOTOS } from "./story/StoryPages";

type Phase = "idle" | "pulling" | "leaving";
/** Front pocket of the envelope: straight sides, a soft dip toward the wax seal in the middle. */
const POCKET_EDGE = "M0,548 C190,552 300,628 390,664 C480,628 590,552 780,548";
const POCKET = `${POCKET_EDGE} L780,1157 L0,1157 Z`;

/** Slow grip, long glide, soft landing — like sliding a card out of a paper sleeve. */
const PULL_EASE = [0.6, 0.02, 0.2, 1] as const;
const SETTLE_EASE = [0.22, 1, 0.36, 1] as const;

/** Wait until the card artwork and script fonts are ready so nothing pops in mid-animation. */
function useAssetsReady(maxMs: number) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const done = () => alive && setReady(true);
    // Preload cover assets + first story photo so there's no red flash on handoff
    const firstPhoto = PHOTOS[0]?.src;
    const imageSrcs = [peonyAsset, logoAsset, ...(firstPhoto ? [firstPhoto] : [])];
    const images = imageSrcs.map((src) => {
      const img = new Image();
      img.src = src;
      return img.decode().catch(() => undefined);
    });
    const names = `${WEDDING.bride} ${WEDDING.groom} &`;
    const fonts = document.fonts
      ? Promise.all([
          document.fonts.load('400 1em "Pinyon Script"', names),
          document.fonts.load('400 1em "Great Vibes"', names),
          document.fonts.load('italic 500 1em "Cormorant Garamond"', "Chạm để mở thiệp"),
        ]).catch(() => undefined)
      : Promise.resolve();
    void Promise.all([...images, fonts]).then(done);
    const t = window.setTimeout(done, maxMs);
    return () => {
      alive = false;
      window.clearTimeout(t);
    };
  }, [maxMs]);
  return ready;
}

export function Cover({
  guest,
  onOpenStart,
  onReveal,
  onDone,
}: {
  guest?: string | undefined;
  /** Called synchronously inside the user gesture so music may start. */
  onOpenStart: () => void;
  /** Card is (almost) out of the sleeve; the cover starts fading into the story pages. */
  onReveal: () => void;
  onDone: () => void;
}) {
  const ready = useAssetsReady(COVER_TIMING.maxWaitMs);
  const reduce = useReducedMotion();
  const { playing, toggle, play } = useMusic();
  const [phase, setPhase] = useState<Phase>("idle");
  const started = useRef(false);
  const readyRef = useRef(false);
  readyRef.current = ready;
  const touchY = useRef<number | null>(null);

  // Attempt autoplay immediately on mount — browser will grant it if the user
  // has already interacted with the page (e.g. clicked a link to open it).
  // If blocked, music.tsx arms a capture-phase listener so the first touch/click
  // anywhere on the cover triggers playback automatically.
  useEffect(() => {
    play();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const open = useCallback(() => {
    if (started.current || !readyRef.current) return;
    started.current = true;
    onOpenStart();
    setPhase("pulling");
  }, [onOpenStart]);
  useEffect(() => {
    if (phase !== "pulling") return;
    const t = window.setTimeout(
      () => {
        setPhase("leaving");
        onReveal();
      },
      reduce ? 100 : COVER_TIMING.revealAfterMs,
    );
    return () => window.clearTimeout(t);
  }, [phase, onReveal, reduce]);

  // Auto-pull the card if the guest doesn't interact (counted from when the cover is fully shown).
  useEffect(() => {
    if (!ready) return;
    const t = window.setTimeout(open, AUTO_OPEN_MS);
    return () => window.clearTimeout(t);
  }, [ready, open]);

  // Lock page scroll while the cover is showing.
  useEffect(() => {
    window.scrollTo(0, 0);
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY > 8) open();
    };
    const onKey = (e: KeyboardEvent) => {
      if (["Enter", " ", "ArrowDown", "ArrowUp", "PageDown"].includes(e.key)) open();
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pull = phase !== "idle";
  const pullS = COVER_TIMING.pullMs / 1000;
  const W = WEDDING;

  return (
    <motion.div
      role="dialog"
      aria-label="Bìa thiệp cưới"
      className="cover-screen fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      initial={{ opacity: 1 }}
      animate={{ opacity: phase === "leaving" ? 0 : 1 }}
      transition={{ duration: reduce ? 0.3 : COVER_TIMING.fadeMs / 1000, ease: [0.4, 0, 0.2, 1] }}
      onAnimationComplete={() => phase === "leaving" && onDone()}
      onClick={open}
      onTouchStart={(e) => (touchY.current = e.touches[0]?.clientY ?? null)}
      onTouchEnd={(e) => {
        const start = touchY.current;
        const end = e.changedTouches[0]?.clientY;
        if (start != null && end != null && start - end > 40) open();
      }}
    >
      {/* Peony wallpaper breathing slowly behind the envelope */}
      <motion.img
        src={peonyAsset}
        alt=""
        aria-hidden
        draggable={false}
        className="cover-wallpaper"
        initial={{ scale: 1.12 }}
        animate={{ scale: 1 }}
        transition={{ duration: 14, ease: "easeOut" }}
      />
      <div aria-hidden className="cover-wallpaper-wash" />
      <Petals count={12} />

      <motion.button
        type="button"
        data-music-toggle
        aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 grid size-11 place-items-center rounded-full bg-card/70 text-primary shadow-soft ring-1 ring-gold/60 backdrop-blur-sm"
        onClick={(e) => {
          e.stopPropagation();
          toggle();
        }}
        onTouchEnd={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: ready && phase === "idle" ? 1 : 0, scale: ready ? 1 : 0.8 }}
        transition={{ duration: 0.6, ease: SETTLE_EASE }}
      >
        {playing ? <Music2 className="size-5 animate-pulse" /> : <VolumeX className="size-5" />}
      </motion.button>

      {ready && (
        <motion.div
          className="cover-stage cursor-pointer"
          initial={{ opacity: 0, y: 36, scale: 0.95 }}
          animate={pull ? { opacity: 1, y: "24%", scale: 0.86 } : { opacity: 1, y: 0, scale: 1 }}
          transition={pull ? { duration: pullS, ease: PULL_EASE } : { duration: 1.3, ease: SETTLE_EASE }}
        >
          {/* 1 · Back of the envelope */}
          <div className="cover-back">
            <img src={peonyAsset} alt="" aria-hidden draggable={false} />
          </div>

          {/* 2 · The ivory card that slides out of the pocket */}
          <motion.div
            className="cover-card"
            initial={{ y: "0%" }}
            animate={pull ? { y: "-45%" } : { y: ["0%", "-1.6%", "0%"] }}
            transition={
              pull ? { duration: pullS, ease: PULL_EASE } : { duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 1.5 }
            }
          >
            <img src={logoAsset} alt="Logo L&K" className="cover-card-logo" draggable={false} />
            <p className="cover-card-eyebrow text-eyebrow">Trân trọng kính mời</p>
            <p className="cover-card-ceremony font-script">{W.ceremony}</p>
            <div className="cover-card-names">
              <p className="font-names">{W.groom}</p>
              <p className="font-script cover-card-amp">&amp;</p>
              <p className="font-names">{W.bride}</p>
            </div>
            <div className="cover-card-date">
              <span className="gold-line" />
              <p className="text-numeral">
                {W.dateDisplay.day} . {W.dateDisplay.month} . {W.dateDisplay.year}
              </p>
              <span className="gold-line" />
            </div>
            <p className="cover-card-time">
              {W.timeLabel} · {W.weekday}
            </p>
          </motion.div>

          {/* 3 · Front pocket in the peony paper, gilded edge */}
          <svg className="cover-pocket" viewBox="0 0 780 1157" preserveAspectRatio="none" aria-hidden>
            <defs>
              <clipPath id="cover-pocket-clip">
                <path d={POCKET} />
              </clipPath>
              <linearGradient id="cover-pocket-wash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0.45" stopColor="#fff8f8" stopOpacity="0.15" />
                <stop offset="1" stopColor="#f7d6dc" stopOpacity="0.35" />
              </linearGradient>
              <radialGradient id="cover-pocket-glow" cx="0.5" cy="0.78" r="0.42">
                <stop offset="0" stopColor="#fffafa" stopOpacity="0.92" />
                <stop offset="0.6" stopColor="#fffafa" stopOpacity="0.55" />
                <stop offset="1" stopColor="#fffafa" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g clipPath="url(#cover-pocket-clip)">
              <rect width="780" height="1157" fill="#fdf2f3" />
              <image href={peonyAsset} x="-260" y="300" width="1300" height="866" preserveAspectRatio="xMidYMid slice" />
              <rect width="780" height="1157" fill="url(#cover-pocket-wash)" />
              <rect width="780" height="1157" fill="url(#cover-pocket-glow)" />
              <rect x="20" y="20" width="740" height="1117" fill="none" className="cover-pocket-frame" strokeWidth="1.6" />
              <rect x="30" y="30" width="720" height="1097" fill="none" className="cover-pocket-frame" strokeWidth="0.8" opacity="0.6" />
            </g>
            <path d={POCKET_EDGE} fill="none" className="cover-pocket-frame" strokeWidth="3" />
          </svg>

          {/* Wax-seal style monogram sitting on the pocket's dip */}
          <motion.div
            className="cover-seal"
            initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
            animate={pull ? { opacity: 1, scale: 0.92, rotate: 0 } : { opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: pull ? 0.6 : 1.1, delay: pull ? 0 : 0.7, ease: SETTLE_EASE }}
          >
            {!pull && <span className="cover-seal-ripple animate-ripple" />}
            <img src={logoAsset} alt="" draggable={false} />
          </motion.div>

          <motion.div
            className="cover-invite"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 1, ease: SETTLE_EASE }}
          >
            <p className="cover-invite-title font-script">Thân gửi</p>
            <p className="cover-invite-guest font-names">{guest || "Quý khách"}</p>
            <span className="cover-invite-line" />
          </motion.div>

          <motion.button
            type="button"
            className="cover-cta"
            onClick={(e) => {
              e.stopPropagation();
              open();
            }}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: pull ? 0 : 1, y: 0 }}
            transition={{ delay: pull ? 0 : 1.6, duration: pull ? 0.4 : 0.8 }}
          >
            <motion.span
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
              className="flex"
            >
              <ChevronUp style={{ width: "4.4cqw", height: "4.4cqw" }} />
            </motion.span>
            <span className="text-shimmer">Chạm để mở thiệp</span>
          </motion.button>
        </motion.div>
      )}
    </motion.div>
  );
}
