import React, { useEffect, useState } from "react";

export const MEDIA_UPDATED_EVENT = "hiresphere:media-updated";

interface SmartAvatarProps {
  src?: string | null;
  initials: string;
  alt: string;
  className?: string;
}

export const SmartAvatar: React.FC<SmartAvatarProps> = ({
  src,
  initials,
  alt,
  className = "w-10 h-10 rounded-xl bg-primary-600 text-white font-bold text-xs",
}) => {
  const [failed, setFailed] = useState(false);
  const [bump, setBump] = useState(0);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  useEffect(() => {
    const onUpdated = () => {
      setFailed(false);
      setBump((v) => v + 1);
    };
    window.addEventListener(MEDIA_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(MEDIA_UPDATED_EVENT, onUpdated);
  }, []);

  const finalSrc =
    src && bump > 0 ? `${src}${src.includes("?") ? "&" : "?"}r=${bump}` : src;

  if (finalSrc && !failed) {
    return (
      <img
        src={finalSrc}
        alt={alt}
        onError={() => setFailed(true)}
        className={`${className} object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center shrink-0 select-none`}
    >
      {initials}
    </div>
  );
};
