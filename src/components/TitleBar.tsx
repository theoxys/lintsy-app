import { ArrowRight, Gear, Sidebar, Sparkle } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { platform } from "@tauri-apps/plugin-os";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface UserData {
  name: string;
  login: string;
  avatarUrl: string;
}

interface PRBranchData {
  headBranch: string;
  baseBranch: string;
}

interface TitleBarDefaultProps {
  variant?: "default";
  user?: UserData | null;
}

interface TitleBarPRReviewProps {
  variant: "pr-review";
  pr: PRBranchData;
  onAnalyze: () => void;
  onSubmitReview: () => void;
  onToggleSidebar?: () => void;
  isAnalyzing?: boolean;
  isSidebarOpen?: boolean;
}

type TitleBarProps = TitleBarDefaultProps | TitleBarPRReviewProps;

export function TitleBar(props: TitleBarProps) {
  const [isMac, setIsMac] = useState<boolean | null>(null);
  const appWindow = getCurrentWindow();

  useEffect(() => {
    setIsMac(platform() === "macos");
  }, []);

  const handleDoubleClick = async () => {
    const isMaximized = await appWindow.isMaximized();
    if (isMaximized) {
      await appWindow.unmaximize();
    } else {
      await appWindow.maximize();
    }
  };

  // Don't render until we know the OS
  if (isMac === null) return null;

  // Only render on macOS
  if (!isMac) return null;

  if (props.variant === "pr-review") {
    return <TitleBarPRReview {...props} onDoubleClick={handleDoubleClick} />;
  }

  return <TitleBarDefault {...props} onDoubleClick={handleDoubleClick} />;
}

interface TitleBarDefaultInternalProps extends TitleBarDefaultProps {
  onDoubleClick: () => void;
}

function TitleBarDefault({
  user,
  onDoubleClick,
}: TitleBarDefaultInternalProps) {
  return (
    <header
      data-tauri-drag-region
      onDoubleClick={onDoubleClick}
      className="h-[61px] border-b border-border bg-background px-5 flex items-center justify-between select-none"
    >
      {/* Left: Window controls + Settings */}
      <div className="flex items-center gap-6">
        {/* Window controls area (macOS) */}
        <div className="w-14" />
        <Button variant="ghost" size="icon-xs" asChild>
          <Link to="/settings">
            <Gear size={18} weight="bold" />
          </Link>
        </Button>
      </div>

      {/* Right: User info */}
      {user && (
        <div className="flex items-center gap-3">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="size-6 rounded"
          />
          <div className="flex items-center gap-2">
            <span className="font-semibold text-sm text-foreground">
              {user.name}
            </span>
            <span className="text-muted-foreground">|</span>
            <span className="text-xs text-muted-foreground">@{user.login}</span>
          </div>
        </div>
      )}
    </header>
  );
}

interface TitleBarPRReviewInternalProps extends TitleBarPRReviewProps {
  onDoubleClick: () => void;
}

function TitleBarPRReview({
  pr,
  onAnalyze,
  onSubmitReview,
  onToggleSidebar,
  isAnalyzing,
  onDoubleClick,
}: TitleBarPRReviewInternalProps) {
  const { t } = useTranslation();

  return (
    <header className="h-[61px] flex select-none shrink-0">
      {/* Left: Sidebar header */}
      <div
        data-tauri-drag-region
        onDoubleClick={onDoubleClick}
        className="w-[330px] shrink-0 bg-muted border-b border-r border-border px-5 flex items-center justify-between"
      >
        {/* Window controls area (macOS) */}
        <div className="w-14" />

        {/* Settings + Sidebar toggle */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon-xs" asChild>
            <Link to="/settings">
              <Gear size={18} weight="bold" />
            </Link>
          </Button>
          {onToggleSidebar && (
            <Button variant="ghost" size="icon-xs" onClick={onToggleSidebar}>
              <Sidebar size={18} weight="bold" />
            </Button>
          )}
        </div>
      </div>

      {/* Right: Main navbar */}
      <div
        data-tauri-drag-region
        onDoubleClick={onDoubleClick}
        className="flex-1 bg-background border-b border-border px-3 flex items-center justify-between"
      >
        {/* Left: Logo + Branch Info */}
        <div className="flex items-center gap-3 min-w-0">
          <Logo className="h-6 w-auto" />

          <div className="h-6 w-px bg-border" />

          <div className="flex items-center gap-3">
            <span className="font-medium text-sm text-foreground truncate max-w-40">
              {pr.headBranch}
            </span>
            <ArrowRight
              size={12}
              weight="bold"
              className="text-muted-foreground shrink-0"
            />
            <span className="font-medium text-sm text-foreground truncate max-w-20">
              {pr.baseBranch}
            </span>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          <Button onClick={onAnalyze} disabled={isAnalyzing} className="gap-2">
            {isAnalyzing ? (
              <Spinner size="xs" />
            ) : (
              <Sparkle size={14} weight="fill" />
            )}
            {isAnalyzing
              ? t("main.navbar.analyzing")
              : t("main.navbar.analyzeWithAI")}
          </Button>
          <Button
            variant="secondary"
            onClick={onSubmitReview}
            className="bg-foreground text-background hover:bg-foreground/90"
          >
            {t("main.navbar.submitReview")}
          </Button>
        </div>
      </div>
    </header>
  );
}
