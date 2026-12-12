import { describe, expect, it } from "vitest";
import { AUTO_OPEN_MS, MUSIC_VOLUME, WEDDING, getCountdown } from "@/components/wedding/wedding-data";

describe("wedding details", () => {
  it("ceremony is 10:00 on Sunday 27 Dec 2026, Vietnam time", () => {
    const d = new Date(WEDDING.dateISO);
    expect(d.toISOString()).toBe("2026-12-27T03:00:00.000Z");
    expect(d.getUTCDay()).toBe(0); // Sunday
  });

  it("countdown from 8 Nov 2026 21:43 Saigon is 48 days 12h 17m", () => {
    const c = getCountdown(WEDDING.dateISO, new Date("2026-11-08T21:43:00+07:00"));
    expect(c).toEqual({ days: 48, hours: 12, minutes: 17, seconds: 0, done: false });
  });

  it("countdown is done once the ceremony starts", () => {
    expect(getCountdown(WEDDING.dateISO, new Date("2026-12-27T10:00:01+07:00")).done).toBe(true);
  });

  it("music is quieter on the cover than on the story pages", () => {
    expect(MUSIC_VOLUME.cover).toBeLessThan(MUSIC_VOLUME.story);
  });

  it("Chỉ đường opens the home address on Google Maps", () => {
    expect(WEDDING.venue.mapUrl).toBe("https://maps.app.goo.gl/64mQ4eRMJbGizDPf7");
  });

  it("cover opens on its own after 7 seconds", () => {
    expect(AUTO_OPEN_MS).toBe(7000);
  });
});

describe("cover opening timing", () => {
  it("fade into the story starts only after the card has fully slid out", async () => {
    const { COVER_TIMING } = await import("@/components/wedding/wedding-data");
    expect(COVER_TIMING.revealAfterMs).toBeGreaterThanOrEqual(COVER_TIMING.pullMs);
  });
});
