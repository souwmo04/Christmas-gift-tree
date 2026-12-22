export type ChristmasState =
  | { kind: "countdown"; target: Date; days: number; hours: number; minutes: number; seconds: number }
  | { kind: "christmas"; year: number };

/**
 * Counts down to Christmas morning (00:00 on 25 December, visitor's local time).
 * On Christmas Day it celebrates; from the 26th it counts towards next year.
 */
export function getChristmasState(now: Date): ChristmasState {
  const year = now.getFullYear();
  const christmas = new Date(year, 11, 25);
  const boxingDay = new Date(year, 11, 26);
  if (now >= christmas && now < boxingDay) return { kind: "christmas", year };

  const target = now < christmas ? christmas : new Date(year + 1, 11, 25);
  let s = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const days = Math.floor(s / 86400);
  s -= days * 86400;
  const hours = Math.floor(s / 3600);
  s -= hours * 3600;
  const minutes = Math.floor(s / 60);
  const seconds = s - minutes * 60;
  return { kind: "countdown", target, days, hours, minutes, seconds };
}
