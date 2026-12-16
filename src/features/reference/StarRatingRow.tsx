import React from "react";
import { Star } from "lucide-react";

interface StarRatingRowProps {
  label: string;
  value: number;
  onChange: (rating: number) => void;
}

export const StarRatingRow: React.FC<StarRatingRowProps> = ({
  label,
  value,
  onChange,
}) => {
  return (
    <div className="flex items-center justify-between gap-3 py-2 border-b border-slate-100 last:border-b-0">
      <span className="text-sm font-semibold text-slate-800">{label}</span>
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 rounded-md hover:bg-amber-50 transition-colors cursor-pointer"
            aria-label={`${label} ${star} out of 5`}
          >
            <Star
              className={`w-5 h-5 ${
                star <= value
                  ? "fill-amber-400 text-amber-400"
                  : "text-slate-300"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
};
