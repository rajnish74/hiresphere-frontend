import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop Component:
 * Fixes React Router's default behavior where scroll position remains at the bottom
 * when navigating between pages (especially from footer links).
 * Automatically resets scroll to (0, 0) on route change, or scrolls to hash anchor if present.
 */
export const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace("#", ""));
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    // Instant reset to page top
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant",
    });
  }, [pathname, hash]);

  return null;
};
