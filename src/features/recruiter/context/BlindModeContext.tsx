import React, { createContext, useContext, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface BlindModeValue {
  blindMode: boolean;
  toggleBlindMode: () => void;
}

const BlindModeContext = createContext<BlindModeValue>({
  blindMode: false,
  toggleBlindMode: () => {},
});

export const BlindModeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [blindMode, setBlindMode] = useState(false);
  return (
    <BlindModeContext.Provider
      value={{ blindMode, toggleBlindMode: () => setBlindMode((v) => !v) }}
    >
      {children}
    </BlindModeContext.Provider>
  );
};

export const useBlindMode = () => useContext(BlindModeContext);

export const BlindModeToggle: React.FC = () => {
  const { blindMode, toggleBlindMode } = useBlindMode();
  return (
    <button
      type="button"
      onClick={toggleBlindMode}
      className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
        blindMode
          ? "bg-slate-900 text-white border-slate-900 shadow-2xs"
          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
      }`}
    >
      {blindMode ? (
        <>
          <EyeOff className="w-3.5 h-3.5 text-amber-400" />
          Blind Screening: ON
        </>
      ) : (
        <>
          <Eye className="w-3.5 h-3.5 text-slate-400" />
          Blind Screening
        </>
      )}
    </button>
  );
};
