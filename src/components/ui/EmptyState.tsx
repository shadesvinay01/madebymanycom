import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 rounded-2xl bg-[#FAF1E6]/70 border border-[#54264F]/10">
      <div className="w-14 h-14 rounded-full bg-[#EEE5F5] text-[#54264F] flex items-center justify-center mb-4">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-serif text-2xl text-[#28232A] mb-2">{title}</h3>
      <p className="text-sm text-[#5C535F] max-w-md mb-6 leading-relaxed">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-colors"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && onAction && !actionTo && (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#54264F] text-[#FFF9F3] text-sm font-medium hover:bg-[#783D72] transition-colors cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
