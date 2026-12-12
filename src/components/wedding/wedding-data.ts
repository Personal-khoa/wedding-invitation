export const WEDDING = {
  bride: "Yến Linh",
  groom: "Thế Khoa",
  ceremony: "Lễ Thành Hôn",
  /** 10:00, Sunday 27 December 2026, Vietnam time (UTC+7). */
  dateISO: "2026-12-27T10:00:00+07:00",
  dateDisplay: { day: "27", month: "12", year: "2026" },
  timeLabel: "10 giờ 00",
  weekday: "Chủ Nhật",
  lunar: "Tức ngày 19 tháng 11 năm Bính Ngọ",
  venue: {
    hall: "Tại tư gia",
    name: "Thôn Câu Đông",
    address: ["Xã An Quang – Thành phố Hải Phòng"],
    mapUrl: "https://maps.app.goo.gl/64mQ4eRMJbGizDPf7",
  },
  groomFamily: { label: "Nhà trai", parents: ["Vũ Quang Viện", "Đào Thị Xuyến"] },
  brideFamily: { label: "Nhà gái", parents: ["Lương Thanh Cao", "Khương Thị Hải Yến"] },
} as const;

/** How long the cover waits for a tap before pulling the card out by itself. */
export const AUTO_OPEN_MS = 7000;

/** Cover hand-off: the fade into the story starts before the pull ends so the motion never stalls. */
export const COVER_TIMING = {
  /** Longest wait for the card artwork and fonts before showing the cover anyway. */
  maxWaitMs: 2600,
  pullMs: 1800,
  /** Wait for pull to finish (1800ms) + 1s pause to admire the card, then fade to story. */
  revealAfterMs: 2800,
  fadeMs: 1000,
} as const;

export type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  done: boolean;
};

export function getCountdown(targetISO: string, now: Date): Countdown {
  const diff = new Date(targetISO).getTime() - now.getTime();
  if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const s = Math.floor(diff / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: false,
  };
}

/** Background music: soft on the cover, fuller once the story pages start. */
export const MUSIC_VOLUME = { cover: 0.45, story: 0.72 } as const;
export type MusicLevel = keyof typeof MUSIC_VOLUME;
