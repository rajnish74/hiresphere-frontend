import React, { useId } from "react";
import { useNavigate } from "react-router-dom";

interface HireSphereLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
  className?: string;
  theme?: "light" | "dark";
}

export const HireSphereLogo: React.FC<HireSphereLogoProps> = ({
  size = "md",
  showText = true,
  className = "",
  theme = "light",
}) => {
  const navigate = useNavigate();
  const uid = useId().replace(/:/g, "");
  const bgId = `hs-bg-${uid}`;
  const arcId = `hs-arc-${uid}`;

  const sizeMap = {
    sm: { icon: 30, text: "text-lg" },
    md: { icon: 36, text: "text-xl" },
    lg: { icon: 44, text: "text-2xl" },
  };

  const { icon: iconSize, text: textSize } = sizeMap[size];

  return (
    <div
      onClick={() => navigate("/")}
      className={`flex items-center gap-2.5 select-none cursor-pointer group ${className}`}
      title="Go to HireSphere Home"
    >
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transition-transform duration-200 group-hover:scale-105"
        >
          <defs>
            <linearGradient
              id={bgId}
              x1="2"
              y1="2"
              x2="42"
              y2="42"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="60%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <linearGradient
              id={arcId}
              x1="12"
              y1="26"
              x2="33"
              y2="13"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#67E8F9" />
            </linearGradient>
          </defs>

          {/* Rounded Squircle App Mark */}
          <rect
            x="2"
            y="2"
            width="40"
            height="40"
            rx="12"
            fill={`url(#${bgId})`}
          />

          {/* Subtle Sphere Ring Accent */}
          <circle
            cx="22"
            cy="22"
            r="14.5"
            stroke="white"
            strokeOpacity="0.16"
            strokeWidth="1.5"
          />

          {/* Geometric H Pillars */}
          <rect x="12.5" y="13" width="4.2" height="18" rx="2.1" fill="white" />
          <rect
            x="27.3"
            y="16.5"
            width="4.2"
            height="14.5"
            rx="2.1"
            fill="white"
          />

          {/* Rising Talent-Bridge Crossbar */}
          <path
            d="M15 24.5C18.5 24.5 21.5 20.5 29.2 19.2"
            stroke={`url(#${arcId})`}
            strokeWidth="3.6"
            strokeLinecap="round"
          />

          {/* Cyan Talent Node */}
          <circle cx="29.4" cy="12.8" r="2.7" fill="#22D3EE" />
        </svg>
      </div>

      {showText && (
        <span
          className={`font-extrabold tracking-tight leading-none ${textSize} ${
            theme === "dark" ? "text-white" : "text-slate-900"
          }`}
        >
          Hire
          <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
            Sphere
          </span>
        </span>
      )}
    </div>
  );
};
