import React from "react";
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

  const sizeMap = {
    sm: { icon: 30, text: "text-lg", dot: "w-1.5 h-1.5" },
    md: { icon: 38, text: "text-xl", dot: "w-2 h-2" },
    lg: { icon: 48, text: "text-2xl", dot: "w-2.5 h-2.5" },
  };

  const { icon: iconSize, text: textSize, dot } = sizeMap[size];

  return (
    <div
      onClick={() => navigate("/")} // <-- Anywhere clicked, navigates straight to Home!
      className={`flex items-center gap-3 select-none cursor-pointer group ${className}`}
      title="Go to HireSphere Home"
    >
      {/* 3D Quantum Orbital Sphere */}
      <div className="relative flex items-center justify-center shrink-0">
        <svg
          width={iconSize}
          height={iconSize}
          viewBox="0 0 44 44"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="transform group-hover:rotate-12 transition-transform duration-300"
        >
          <defs>
            <linearGradient
              id="orbit-cyan"
              x1="0"
              y1="0"
              x2="44"
              y2="44"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#4F46E5" />
              <stop offset="50%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>

            <linearGradient
              id="orbit-purple"
              x1="44"
              y1="0"
              x2="0"
              y2="44"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#9333EA" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>

            <radialGradient id="core-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="60%" stopColor="#6366F1" />
              <stop offset="100%" stopColor="#4F46E5" />
            </radialGradient>
          </defs>

          <ellipse
            cx="22"
            cy="22"
            rx="19"
            ry="9"
            transform="rotate(-30 22 22)"
            stroke="url(#orbit-cyan)"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          <ellipse
            cx="22"
            cy="22"
            rx="19"
            ry="9"
            transform="rotate(45 22 22)"
            stroke="url(#orbit-purple)"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="90 15"
          />

          <ellipse
            cx="22"
            cy="22"
            rx="8"
            ry="19"
            stroke="url(#orbit-cyan)"
            strokeWidth="2.5"
            opacity="0.5"
          />

          <circle cx="22" cy="22" r="5" fill="url(#core-glow)" />
          <circle cx="20.5" cy="20.5" r="1.5" fill="white" />
        </svg>

        <div className="absolute inset-0 bg-primary-500/20 rounded-full blur-md -z-10 group-hover:bg-primary-500/35 transition-colors" />
      </div>

      {/* Typography with Dark/Light Support */}
      {showText && (
        <div className="flex items-center gap-1.5 leading-none">
          <span
            className={`font-black tracking-tight ${textSize} ${
              theme === "dark" ? "text-white" : "text-slate-900"
            }`}
          >
            Hire
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-500 via-primary-400 to-purple-500">
              Sphere
            </span>
          </span>
          <span
            className={`${dot} rounded-full bg-cyan-400 animate-pulse mt-0.5`}
          />
        </div>
      )}
    </div>
  );
};
