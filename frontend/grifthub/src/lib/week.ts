// Small date helpers shared by the Dashboard and the Leaderboard.

// "Nov 23 – Nov 29"
export function weekLabel(weekStart: string) {
  const start = new Date(weekStart + "T00:00:00");
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(start)} – ${fmt(end)}`;
}

// "Resets in 4d 6h" (next Monday at midnight)
export function resetCountdown(weekStart: string) {
  const reset = new Date(weekStart + "T00:00:00");
  reset.setDate(reset.getDate() + 7);
  const ms = Math.max(0, reset.getTime() - Date.now());
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  return days > 0 ? `Resets in ${days}d ${hours}h` : `Resets in ${hours}h`;
}

// "Good morning" / "Good afternoon" / "Good evening"
export function greeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
