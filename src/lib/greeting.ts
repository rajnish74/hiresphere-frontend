export function getTimeGreeting(
  fullName?: string | null,
  fallback = "there",
): { greeting: string; dateLabel: string } {
  const now = new Date();
  const hour = now.getHours();
  const firstName = fullName?.trim().split(/\s+/)[0] || fallback;

  let prefix = "Working late";
  if (hour >= 5 && hour < 12) prefix = "Good morning";
  else if (hour >= 12 && hour < 17) prefix = "Good afternoon";
  else if (hour >= 17 && hour < 22) prefix = "Good evening";

  const dateLabel = now.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "short",
  });

  return { greeting: `${prefix}, ${firstName}`, dateLabel };
}
