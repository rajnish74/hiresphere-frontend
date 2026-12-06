export function safeRedirect(target: string | null | undefined): string | null {
  if (!target) return null;
  if (
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.includes("\\")
  )
    return null;
  if (target.startsWith("/login") || target.startsWith("/register"))
    return null;
  return target;
}
