import { ArrowsClockwise, CheckCircle, XCircle } from "@phosphor-icons/react";
import { useTranslation } from "react-i18next";
import { cn, formatDistanceToNow } from "@/lib/utils";

export type CIStatus = "success" | "failure" | "pending" | "none";
export type ReviewStatus =
  | "approved"
  | "changes_requested"
  | "review_required"
  | "commented";

export interface HomePRCardData {
  id: number;
  number: number;
  title: string;
  author: string;
  additions: number;
  deletions: number;
  ciStatus: CIStatus;
  reviewStatus: ReviewStatus;
  createdAt: string;
  repository?: string;
}

interface HomePRCardProps {
  pr: HomePRCardData;
  onClick: () => void;
}

const ciStatusConfig: Record<
  CIStatus,
  { icon: typeof CheckCircle; bg: string; color: string }
> = {
  success: { icon: CheckCircle, bg: "bg-green-100", color: "text-green-600" },
  failure: { icon: XCircle, bg: "bg-red-100", color: "text-red-600" },
  pending: {
    icon: ArrowsClockwise,
    bg: "bg-yellow-100",
    color: "text-yellow-600",
  },
  none: { icon: CheckCircle, bg: "bg-gray-100", color: "text-gray-400" },
};

const reviewStatusConfig: Record<
  ReviewStatus,
  { labelKey: string; bg: string; border: string; text: string }
> = {
  approved: {
    labelKey: "home.reviewStatus.approved",
    bg: "bg-green-100",
    border: "border-green-200",
    text: "text-green-700",
  },
  changes_requested: {
    labelKey: "home.reviewStatus.changesRequested",
    bg: "bg-red-100",
    border: "border-red-200",
    text: "text-red-700",
  },
  review_required: {
    labelKey: "home.reviewStatus.reviewRequired",
    bg: "bg-orange-100",
    border: "border-orange-200",
    text: "text-orange-700",
  },
  commented: {
    labelKey: "home.reviewStatus.commented",
    bg: "bg-blue-100",
    border: "border-blue-200",
    text: "text-blue-700",
  },
};

export function HomePRCard({ pr, onClick }: HomePRCardProps) {
  const { t } = useTranslation();
  const ciConfig = ciStatusConfig[pr.ciStatus];
  const reviewConfig = reviewStatusConfig[pr.reviewStatus];
  const CIIcon = ciConfig.icon;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full bg-white border border-gray-200 p-3.5 text-left hover:border-gray-300 transition-colors"
    >
      {/* Title + CI Status */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <h3 className="font-medium text-sm text-foreground line-clamp-3 leading-tight flex-1">
          {pr.title}
        </h3>
        <div className={cn("shrink-0 p-1", ciConfig.bg)}>
          <CIIcon size={16} weight="fill" className={ciConfig.color} />
        </div>
      </div>

      {/* PR Number + Author */}
      <p className="text-xs text-muted-foreground mb-2">
        #{pr.number} | {pr.author}
      </p>

      {/* Review Status Badge */}
      <span
        className={cn(
          "inline-flex items-center px-1.5 py-0.5 text-[10px] font-mono border mb-2",
          reviewConfig.bg,
          reviewConfig.border,
          reviewConfig.text,
        )}
      >
        {t(reviewConfig.labelKey)}
      </span>

      {/* Time + Stats */}
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-400">
          {formatDistanceToNow(pr.createdAt)}
        </span>
        <div className="flex items-center gap-2">
          <span className="text-xs text-green-600">+{pr.additions}</span>
          <span className="text-xs text-red-600">-{pr.deletions}</span>
        </div>
      </div>
    </button>
  );
}
