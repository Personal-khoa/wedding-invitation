import { useEffect, useState, type ReactNode } from "react";
import { motion, type TargetAndTransition, type Variants } from "motion/react";
import { MapPin, RotateCcw } from "lucide-react";
import logoAsset from "@/assets/logo-lk.webp";
import peony from "@/assets/peony-bg.webp";
import pond from "@/assets/couple-lotus-pond.jpg";
import hands from "@/assets/couple-hands-lotus.jpg";
import halong from "@/assets/couple-halong-bay.jpg";
import hall from "@/assets/couple-arched-hall.jpg";
import boat from "@/assets/couple-boat-dawn.jpg";
import aodai from "@/assets/couple-ao-dai-red.jpg";
import { WEDDING, getCountdown, type Countdown } from "../wedding-data";
import { Ornament, Petals } from "../Petals";

export type Pronoun = "chúng tôi" | "chúng con" | "chúng mình";
export type StoryCtx = { visible: boolean; guest?: string | undefined; onReplay: () => void; pronoun?: Pronoun };
export type Story = {
  id: string;
  label: string;
  tone: "paper" | "photo";
  seconds: number;
  render: (ctx: StoryCtx) => ReactNode;
};

const EASE = [0.22, 1, 0.36, 1] as const;
// Entrances only animate opacity and transform: both run on the GPU, so they stay smooth on phones
// even while a page is being turned (blur / letter-spacing / object-position would repaint every frame).
const stagger: Variants = {
  hide: { transition: { duration: 0 } },
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } },
};
const rise: Variants = {
  hide: { opacity: 0, y: 16, transition: { duration: 0 } },
  show: { opacity: 1, y: 0, transition: { duration: 1, ease: EASE } },
};
const pop: Variants = {
  hide: { opacity: 0, scale: 0.86, transition: { duration: 0 } },
  show: { opacity: 1, scale: 1, transition: { duration: 1.3, ease: EASE } },
};

const CONTENT =
  "relative z-10 flex h-full flex-col items-center justify-center px-[2.1em] pb-[3.2em] pt-[4.6em] text-center";

/** Peony paper: the wallpaper drifts in slowly when the page shows (transform only), an ivory glow keeps text legible. */
function PeonyPaper({
  visible,
  pos = "50% 50%",
  tint = "ivory",
  from = { scale: 1.14 },
}: {
  visible: boolean;
  pos?: string;
  tint?: "ivory" | "blush";
  from?: TargetAndTransition;
}) {
  return (
    <div aria-hidden className="peony-paper" data-tint={tint}>
      <motion.img
        src={peony}
        alt=""
        draggable={false}
        style={{ objectPosition: pos }}
        initial={from}
        animate={visible ? { scale: 1, x: 0, y: 0, rotate: 0 } : { ...from, transition: { duration: 0 } }}
        transition={{ duration: 9, ease: EASE }}
      />
    </div>
  );
}

function Corner({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={`gilt-corner ${className}`} aria-hidden>
      <path d="M2 30V10C2 5.6 5.6 2 10 2h20" stroke="currentColor" strokeWidth="1" />
      <path d="M7 30V14c0-3.9 3.1-7 7-7h16" stroke="currentColor" strokeWidth="0.6" opacity="0.6" />
      <circle cx="10" cy="10" r="1.6" fill="currentColor" />
    </svg>
  );
}

/** Double gilt border with corner flourishes; fades in after the page arrives. */
function GiltFrame({ visible }: { visible: boolean }) {
  return (
    <motion.div
      aria-hidden
      className="gilt-frame"
      initial={{ opacity: 0, scale: 1.03 }}
      animate={visible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.03, transition: { duration: 0 } }}
      transition={{ duration: 1.6, ease: EASE, delay: 0.2 }}
    >
      <Corner className="-left-[0.55em] -top-[0.55em]" />
      <Corner className="-right-[0.55em] -top-[0.55em] -scale-x-100" />
      <Corner className="-bottom-[0.55em] -left-[0.55em] -scale-y-100" />
      <Corner className="-bottom-[0.55em] -right-[0.55em] -scale-100" />
    </motion.div>
  );
}

/* ---------- 1 · Lời mời ---------- */
function LetterPage({ visible, guest, pronoun = "chúng mình" }: StoryCtx) {
  return (
    <div className="story-page">
      <PeonyPaper visible={visible} pos="18% 40%" from={{ scale: 1.16, x: "3%" }} />
      <GiltFrame visible={visible} />
      <Petals count={7} />
      <motion.div variants={stagger} initial="hide" animate={visible ? "show" : "hide"} className={CONTENT}>
        {/* <motion.div variants={pop} className="relative grid aspect-square w-[7.6em] place-items-center">
          <span className="absolute inset-0 rounded-full border border-gold/60" />
          <span className="absolute -inset-[0.7em] rounded-full border border-gold/25" />
          <img src={logoAsset} alt="Logo Yến Linh & Thế Khoa" className="relative w-[4.2em]" draggable={false} />
        </motion.div> */}
        <motion.p variants={rise} className="mt-[0.2em] font-script text-[1.8em] leading-tight text-primary">
          Gửi những người thân thương,
        </motion.p>
        <motion.div variants={rise} className="mt-[0.9em]">
          <Ornament />
        </motion.div>
        <motion.p variants={rise} className="mt-[1.1em] text-[0.95em] leading-relaxed text-foreground/85">
          {pronoun.charAt(0).toUpperCase() + pronoun.slice(1)} – chú rể {WEDDING.groom} và cô dâu {WEDDING.bride} – muốn gửi đến những người thân thương nhất lời mời trân quý cho ngày hạnh phúc của mình.
          Sau những tháng ngày cùng nhau vun đắp, trải qua biết bao kỷ niệm và cảm xúc, {pronoun} đã sẵn sàng bước sang một chương mới của cuộc đời.{" "}
          {pronoun.charAt(0).toUpperCase() + pronoun.slice(1)} mong được chia sẻ khoảnh khắc thiêng liêng và ý nghĩa này cùng những người thân yêu – những người đã luôn dõi theo, yêu thương và góp mặt trong hành trình trưởng thành của cả hai.
        </motion.p>
        <motion.div variants={rise} className="mt-[2.5em] flex flex-col items-center text-primary">
          <span className="font-names text-[1.5em] leading-[1.25]">{WEDDING.groom} &amp; {WEDDING.bride}</span>
          {/* <span className="font-script text-[1em] leading-none text-gold">&amp;</span>
          <span className="font-names text-[1.5em] leading-[1.25]">{WEDDING.groom}</span> */}
        </motion.div>
      </motion.div>
      <motion.p
        className="absolute inset-x-0 bottom-[2.3em] z-10 text-center text-eyebrow text-[0.62em] text-muted-foreground"
        initial={{ opacity: 0 }}
        animate={visible ? { opacity: [0.3, 0.9, 0.3] } : { opacity: 0 }}
        transition={{ duration: 2.6, repeat: Infinity, delay: 2.4 }}
      >
        Chạm bên phải để lật trang ›
      </motion.p>
    </div>
  );
}

/* ---------- 2 · Hôn lễ ---------- */
function DetailsPage({ visible }: StoryCtx) {
  const side = "text-eyebrow text-[0.6em] tracking-[0.18em] text-muted-foreground";
  return (
    <div className="story-page">
      <PeonyPaper visible={visible} tint="blush" pos="55% 45%" from={{ scale: 1.18, y: "-2%" }} />
      <GiltFrame visible={visible} />
      <motion.div variants={stagger} initial="hide" animate={visible ? "show" : "hide"} className={CONTENT}>
        {/* <motion.p variants={rise} className="text-eyebrow text-[0.66em] text-muted-foreground">
          Save the date
        </motion.p> */}
        <motion.h2 variants={rise} className="font-script text-[3em] leading-tight text-primary">
          {WEDDING.ceremony}
        </motion.h2>
        <motion.div variants={rise} className="mt-[0.4em]">
          <Ornament />
        </motion.div>

        <motion.div variants={pop} className="mt-[1.4em] flex items-center gap-[0.9em] text-primary">
          <div className="whitespace-nowrap text-right">
            <p className={side}>{WEDDING.weekday}</p>
            <p className={`mt-[0.8em] ${side}`}>{WEDDING.timeLabel}</p>
          </div>
          <div className="flex flex-col items-center border-x border-gold/60 px-[0.9em]">
            <span className="text-numeral text-[3.3em] leading-none">{WEDDING.dateDisplay.day}</span>
            <span className="text-numeral text-[2.7em] leading-none">{WEDDING.dateDisplay.month}</span>
            <span className="mt-[0.4em] h-px w-[2.6em] bg-primary/50" />
            <span className="text-numeral mt-[0.35em] text-[0.95em] tracking-[0.3em]">{WEDDING.dateDisplay.year}</span>
          </div>
          <div className="whitespace-nowrap text-left">
            <p className={side}>Tháng</p>
            <p className={`mt-[0.8em] ${side}`}>Mười hai</p>
          </div>
        </motion.div>
        <motion.p variants={rise} className="mt-[0.9em] text-[0.95em] italic text-muted-foreground">
          {WEDDING.lunar}
        </motion.p>

        <motion.p variants={rise} className="mt-[1.6em] text-eyebrow text-[0.62em] text-muted-foreground">
          Hôn lễ được tổ chức tại
        </motion.p>
        <motion.p variants={rise} className="mt-[0.5em] text-[1.08em] text-foreground">
          {WEDDING.venue.hall}
        </motion.p>
        <motion.p
          variants={rise}
          className="mt-[0.1em] text-balance text-[1.2em] font-semibold uppercase leading-snug tracking-[0.12em] text-primary"
        >
          {WEDDING.venue.name}
        </motion.p>
        <motion.div variants={rise} className="my-[0.7em] w-[8em] border-t border-dotted border-primary/40" />
        <motion.div variants={rise}>
          {WEDDING.venue.address.map((l) => (
            <p key={l} className="text-[0.92em] leading-snug text-foreground/80">
              {l}
            </p>
          ))}
        </motion.div>
        <motion.div variants={rise} className="mt-[1.4em] flex flex-wrap justify-center gap-[0.6em]">
          <a href={WEDDING.venue.mapUrl} target="_blank" rel="noreferrer" className="btn-story-solid">
            <MapPin className="size-[1.2em]" /> Chỉ đường
          </a>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ---------- 3 · Hai gia đình & đếm ngược ---------- */
function CountdownRow({ visible }: { visible: boolean }) {
  const [c, setC] = useState<Countdown | null>(null);
  useEffect(() => {
    if (!visible) return;
    const tick = () => setC(getCountdown(WEDDING.dateISO, new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [visible]);

  if (c?.done) return <p className="font-script text-[2.2em] text-primary">Ngày vui đã đến!</p>;
  const cells: [string, number | undefined][] = [
    ["Ngày", c?.days],
    ["Giờ", c?.hours],
    ["Phút", c?.minutes],
    ["Giây", c?.seconds],
  ];
  return (
    <div className="grid grid-cols-4 gap-[0.5em]">
      {cells.map(([label, v]) => (
        <div key={label} className="flex w-[3.7em] flex-col items-center border border-border bg-card/70 py-[0.55em]">
          <motion.span
            key={v}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="text-numeral text-[1.7em] leading-none text-primary"
          >
            {v == null ? "--" : String(v).padStart(2, "0")}
          </motion.span>
          <span className="mt-[0.5em] text-eyebrow text-[0.55em] text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}

function FamilyPage({ visible }: StoryCtx) {
  return (
    <div className="story-page">
      <PeonyPaper visible={visible} pos="85% 55%" from={{ scale: 1.15, x: "-3%" }} />
      <GiltFrame visible={visible} />
      <Petals count={6} />
      <motion.div variants={stagger} initial="hide" animate={visible ? "show" : "hide"} className={CONTENT}>
        <motion.p variants={rise} className="text-eyebrow text-[0.66em] text-muted-foreground">
          Hai gia đình
        </motion.p>
        <motion.div variants={rise} className="mt-[1.2em] grid w-full grid-cols-2 gap-[1em]">
          {[WEDDING.groomFamily, WEDDING.brideFamily].map((f) => (
            <div key={f.label}>
              <p className="text-eyebrow text-[0.7em] text-primary">{f.label}</p>
              <span className="mx-auto mt-[0.6em] block gold-line w-[3.5em]" />
              {f.parents.map((p) => (
                <p key={p} className="mt-[0.45em] text-[0.98em] leading-snug text-foreground/85">
                  {p}
                </p>
              ))}
            </div>
          ))}
        </motion.div>

        <motion.div variants={pop} className="mt-[1.6em] flex flex-col items-center text-primary">
          <span className="font-names text-[3em] leading-[1.25]">{WEDDING.groom}</span>
          <span className="font-script text-[1.8em] leading-none text-gold">&amp;</span>
          <span className="font-names text-[3em] leading-[1.25]">{WEDDING.bride}</span>
        </motion.div>
        <motion.div variants={rise} className="mt-[0.8em]">
          <Ornament />
        </motion.div>

        <motion.p variants={rise} className="mt-[1.4em] text-eyebrow text-[0.62em] text-muted-foreground">
          Đếm ngược đến ngày vui
        </motion.p>
        <motion.div variants={rise} className="mt-[0.8em]">
          <CountdownRow visible={visible} />
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ---------- 4 · Album ---------- */
type Photo = {
  src: string;
  alt: string;
  caption: string;
  kenBurns?: string;
  /** Scale ảnh so với container — dùng để zoom out ảnh rộng hơn frame.
   *  1.0 = mặc định (fill frame), 1.2 = ảnh 120% → zoom out để thấy nhiều hơn */
  objectScale?: number;
};

export const PHOTOS: Photo[] = [
  {
    src: "https://ik.imagekit.io/qzhl0t6nu/couple-lotus-pond.jpg",
    alt: "Cô dâu chú rể bên hồ sen",
    caption: "",
  },
  {
    src: "https://ik.imagekit.io/qzhl0t6nu/couple-halong-bay.jpg",
    alt: "Cô dâu chú rể trên đỉnh núi nhìn vịnh Hạ Long",
    caption: "",
  },
  {
    src: "https://ik.imagekit.io/qzhl0t6nu/couple-hands-lotus.jpg",
    alt: "Đôi bàn tay với nhẫn cưới và đoá sen",
    caption: "",
  },
  {
    src: "https://ik.imagekit.io/qzhl0t6nu/couple-ao-dai-red.jpg",
    alt: "Cô dâu chú rể trong áo dài đỏ",
    caption: "",
  },
  {
    src: "https://ik.imagekit.io/qzhl0t6nu/couple-boat-dawn.jpg",
    alt: "Cô dâu chú rể trên thuyền giữa đầm sen",
    caption: "",
  },
  {
    src: "https://ik.imagekit.io/qzhl0t6nu/couple-arched-hall.jpg",
    alt: "Cô dâu chú rể trong sảnh vòm",
    caption: "",
    kenBurns: "wideLeft",
  },
];


// Named Ken Burns effects — reference by key in PHOTOS[].kenBurns
type KenBurns = { from: TargetAndTransition; to: TargetAndTransition };
const KB: Record<string, KenBurns> = {
  zoomOut:    { from: { scale: 1.22, y: "3%" },              to: { scale: 1.04, y: "-1%" } },
  panDiag:   { from: { scale: 1.18, x: "5%", y: "2%" },     to: { scale: 1.08, x: "-3%", y: "-1%" } },
  zoomIn:    { from: { scale: 1.02 },                        to: { scale: 1.22 } },
  panRight:  { from: { scale: 1.16, x: "-4%" },              to: { scale: 1.16, x: "4%" } },
  panLeft:   { from: { scale: 1.16, x: "4%" },               to: { scale: 1.16, x: "-4%" } },
  tilt:      { from: { scale: 1.26, rotate: -1.5 },          to: { scale: 1.06, rotate: 0.5 } },
  panDown:   { from: { scale: 1.12, y: "-4%" },              to: { scale: 1.12, y: "4%" } },
  panUp:     { from: { scale: 1.12, y: "4%" },               to: { scale: 1.12, y: "-4%" } },
  wideRight: { from: { scale: 1.14, x: "-6%" },              to: { scale: 1.14, x: "6%" } },
  wideLeft:  { from: { scale: 1.14, x: "6%" },               to: { scale: 1.14, x: "-8%" } },
};

const KEN_BURNS: KenBurns[] = [
  KB.zoomOut!, KB.panDiag!, KB.zoomIn!, KB.panRight!, KB.tilt!, KB.panDown!,
];

const CAPTION_IN: Variants[] = [
  { hide: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0 } },
  { hide: { opacity: 0, scale: 1.12 }, show: { opacity: 1, scale: 1 } },
  { hide: { opacity: 0, y: 12, scale: 0.96 }, show: { opacity: 1, y: 0, scale: 1 } },
  { hide: { opacity: 0, x: -40 }, show: { opacity: 1, x: 0 } },
  { hide: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } },
  { hide: { opacity: 0, y: -24 }, show: { opacity: 1, y: 0 } },
];

function PhotoPage({ visible, photo, i, seconds }: StoryCtx & { photo: Photo; i: number; seconds: number }) {
  const baseKen = (photo.kenBurns ? KB[photo.kenBurns] : undefined) ?? KEN_BURNS[i % KEN_BURNS.length]!;
  const os = photo.objectScale ?? 1;
  const ken: KenBurns = {
    from: { ...baseKen.from, scale: ((baseKen.from as { scale?: number }).scale ?? 1) * os },
    to:   { ...baseKen.to,   scale: ((baseKen.to   as { scale?: number }).scale ?? 1) * os },
  };
  const caption = CAPTION_IN[i % CAPTION_IN.length]!;
  // objectScale < 1: zoom out để hiện full ảnh (object-contain), không crop
  const fitMode = os < 1 ? "object-contain" : "object-cover";
  return (
    <div className="story-page bg-foreground">
      {/* Wrapper clips the Ken Burns motion — image never bleeds outside the frame */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.img
          src={photo.src}
          alt={photo.alt}
          draggable={false}
          className={`absolute inset-0 h-full w-full ${fitMode} will-change-transform`}
          initial={ken.from}
          animate={visible ? ken.to : { ...ken.from, transition: { duration: 0 } }}
          transition={{ duration: seconds + 1.5, ease: "linear" }}
        />
      </div>
      <div className="absolute inset-0 bg-story-scrim" />
      <motion.div
        variants={stagger}
        initial="hide"
        animate={visible ? "show" : "hide"}
        className="bottom-[3em] z-10 flex flex-col items-center px-[2em] text-center text-primary-foreground"
      >
        {/* <motion.p variants={rise} className="text-eyebrow text-[0.62em] opacity-85">
          {ALBUM_TITLE} · {String(i + 1).padStart(2, "0")} / {String(PHOTOS.length).padStart(2, "0")}
        </motion.p> */}
        {/* <motion.p
          variants={{
            hide: { ...(caption["hide"] as object), transition: { duration: 0 } },
            show: { ...(caption["show"] as object), transition: { duration: 1.3, ease: EASE } },
          }}
          className="mt-[0.3em] font-script text-[2.8em] leading-tight"
        >
          {photo.caption}
        </motion.p> */}
        <motion.span variants={rise} className="mt-[0.5em] block gold-line w-[6em]" />
      </motion.div>
    </div>
  );
}

/* ---------- 5 · Cảm ơn ---------- */
function ThanksPage({ visible, onReplay }: StoryCtx) {
  return (
    <div className="story-page">
      <PeonyPaper visible={visible} tint="blush" pos="40% 60%" from={{ scale: 1.16, y: "2%" }} />
      <GiltFrame visible={visible} />
      <Petals count={10} />
      <motion.div variants={stagger} initial="hide" animate={visible ? "show" : "hide"} className={CONTENT}>
        <motion.img variants={pop} src={logoAsset} alt="Logo L&K" className="w-[4.6em]" draggable={false} />
        <motion.p variants={rise} className="mt-[0.3em] font-script text-[3.1em] leading-tight text-primary">
          Lời cảm ơn
        </motion.p>
        <motion.div variants={rise} className="mt-[0.6em]">
          <Ornament />
        </motion.div>
        <motion.p variants={rise} className="mt-[1.2em] text-[1.05em] italic leading-relaxed text-foreground/85">
          “Sự hiện diện cùng những lời chúc tốt đẹp nhất của người thân thương sẽ là món quà vô giá và ý nghĩa đối
          với chúng mình trong ngày trọng đại này.”
        </motion.p>
        <motion.p variants={rise} className="mt-[1.4em] font-names text-[2em] leading-tight text-primary">
          {WEDDING.groom} &amp; {WEDDING.bride}
        </motion.p>
        <motion.p variants={rise} className="mt-[0.3em] text-eyebrow text-[0.66em] text-primary">
          {WEDDING.dateDisplay.day} . {WEDDING.dateDisplay.month} . {WEDDING.dateDisplay.year}
        </motion.p>
        <motion.div variants={rise} className="mt-[1.6em]">
          <button type="button" onClick={onReplay} className="btn-story">
            <RotateCcw className="size-[1.2em]" /> Xem lại thiệp
          </button>
        </motion.div>
        <motion.p variants={rise} className="mt-[1.4em] text-[0.62em] text-muted-foreground">
          Nhạc nền: “Canon in D Major” – Kevin MacLeod (incompetech.com), CC BY 3.0
        </motion.p>
      </motion.div>
    </div>
  );
}

/** Back side of a page while it is being turned. */
export function PageBack() {
  return (
    <div className="story-page">
      <div aria-hidden className="peony-paper" data-tint="blush">
        <img src={peony} alt="" draggable={false} />
      </div>
      <img
        src={logoAsset}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute left-1/2 top-1/2 w-[7em] -translate-x-1/2 -translate-y-1/2 opacity-20"
      />
    </div>
  );
}

const PHOTO_SECONDS = 6;
const ALBUM_TITLE = "KHOẢNH KHẮC CHUNG ĐÔI";

export function makeStories(pronoun: Pronoun): Story[] {
  return [
    { id: "loi-moi", label: "Lời mời", tone: "paper", seconds: 11, render: (c) => <LetterPage {...c} pronoun={pronoun} /> },
    { id: "hon-le", label: "Hôn lễ", tone: "paper", seconds: 13, render: (c) => <DetailsPage {...c} /> },
    { id: "gia-dinh", label: "Hai gia đình", tone: "paper", seconds: 11, render: (c) => <FamilyPage {...c} /> },
    ...PHOTOS.map(
      (p, i): Story => ({
        id: `anh-${i + 1}`,
        label: ALBUM_TITLE,
        tone: "photo",
        seconds: PHOTO_SECONDS,
        render: (c) => <PhotoPage {...c} photo={p} i={i} seconds={PHOTO_SECONDS} />,
      }),
    ),
    { id: "cam-on", label: "Lời cảm ơn", tone: "paper", seconds: 12, render: (c) => <ThanksPage {...c} /> },
  ];
}

// Default: "chúng mình" — this invitation goes to friends.
export const STORIES: Story[] = makeStories("chúng mình");
