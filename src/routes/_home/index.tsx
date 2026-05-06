import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { type HomePRCardData, HomeScreen } from "@/components/home";
import {
  useFetchPR,
  usePRComments,
  usePRFiles,
  useUserReviewRequests,
} from "@/hooks/usePRs";
import { useSettingsStore } from "@/stores/settingsStore";
import type { PullRequest } from "@/types/github";

export const Route = createFileRoute("/_home/")({
  component: HomePage,
});

// Mock data for Home screen (fallback)
const mockHomePRs: HomePRCardData[] = [
  {
    id: 5424,
    number: 5424,
    title:
      "feat(MAP-5147): Shifts page doesn't show the same timebin breakdown as the schedule",
    author: "theoxys",
    additions: 142,
    deletions: 87,
    ciStatus: "pending",
    reviewStatus: "review_required",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 5423,
    number: 5423,
    title: "fix: resolve authentication token refresh issue in mobile app",
    author: "sarahdev",
    additions: 45,
    deletions: 12,
    ciStatus: "success",
    reviewStatus: "approved",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
  },
  {
    id: 5422,
    number: 5422,
    title: "chore: upgrade dependencies and fix security vulnerabilities",
    author: "alexcoder",
    additions: 234,
    deletions: 198,
    ciStatus: "failure",
    reviewStatus: "changes_requested",
    createdAt: new Date(Date.now() - 259200000).toISOString(),
  },
  {
    id: 5421,
    number: 5421,
    title: "feat: add dark mode support for dashboard components",
    author: "emmaui",
    additions: 89,
    deletions: 34,
    ciStatus: "success",
    reviewStatus: "commented",
    createdAt: new Date(Date.now() - 345600000).toISOString(),
  },
  {
    id: 5420,
    number: 5420,
    title: "refactor: improve performance of data fetching hooks",
    author: "mikereact",
    additions: 156,
    deletions: 78,
    ciStatus: "pending",
    reviewStatus: "review_required",
    createdAt: new Date(Date.now() - 432000000).toISOString(),
  },
  {
    id: 5419,
    number: 5419,
    title: "docs: update API documentation for v2 endpoints",
    author: "docwriter",
    additions: 312,
    deletions: 45,
    ciStatus: "success",
    reviewStatus: "approved",
    createdAt: new Date(Date.now() - 518400000).toISOString(),
  },
];

// Helper function to convert PullRequest to HomePRCardData
function prToHomePRCardData(pr: PullRequest): HomePRCardData {
  return {
    id: pr.id,
    number: pr.number,
    title: pr.title,
    author: pr.user.login,
    additions: pr.additions,
    deletions: pr.deletions,
    ciStatus: "none" as const,
    reviewStatus: "review_required" as const,
    createdAt: pr.created_at,
    repository: pr.repository,
  };
}

function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate({ from: "/" });
  const {
    settings,
    isLoading: isSettingsLoading,
    loadSettings,
  } = useSettingsStore();

  // GitHub integration hooks
  const {
    fetchPR,
    isLoading: isFetchingPR,
    error: fetchPRError,
  } = useFetchPR();
  const {
    prs: reviewRequestPRs,
    isLoading: isLoadingReviewRequests,
    error: reviewRequestsError,
    refresh: refreshReviewRequests,
  } = useUserReviewRequests();

  const { fetchFiles } = usePRFiles();
  const { fetchComments } = usePRComments();

  // Convert review request PRs to UI format
  const homePRs: HomePRCardData[] =
    reviewRequestPRs.length > 0
      ? reviewRequestPRs.map(prToHomePRCardData)
      : mockHomePRs;

  const isLoadingPRs = isLoadingReviewRequests || isFetchingPR;

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    if (!isSettingsLoading && settings) {
      if (!settings.onboarding_completed) {
        navigate({ to: "/onboarding/step-1" });
      } else if (settings.github_pat) {
        refreshReviewRequests();
      }
    }
  }, [settings, isSettingsLoading, navigate, refreshReviewRequests]);

  // Show errors
  useEffect(() => {
    if (fetchPRError) {
      toast.error(fetchPRError);
    }
    if (reviewRequestsError) {
      toast.error(reviewRequestsError);
    }
  }, [fetchPRError, reviewRequestsError]);

  const handleURLSubmit = useCallback(
    async (url: string) => {
      const pr = await fetchPR(url);
      if (pr) {
        const [owner, repo] = pr.repository.split("/");
        // Navigate to PR review page
        navigate({
          to: "/pr/$owner/$repo/$number",
          params: { owner, repo, number: String(pr.number) },
        });
        toast.success(t("main.prLoaded"));
      }
    },
    [fetchPR, navigate, t],
  );

  const handleSelectPR = useCallback(
    async (pr: HomePRCardData) => {
      // Find the original PullRequest to get repository info
      const originalPR = reviewRequestPRs.find((p) => p.id === pr.id);
      if (originalPR) {
        const [owner, repo] = originalPR.repository.split("/");
        navigate({
          to: "/pr/$owner/$repo/$number",
          params: { owner, repo, number: String(originalPR.number) },
        });
      }
    },
    [reviewRequestPRs, navigate],
  );

  // Loading state
  if (isSettingsLoading || !settings) {
    return (
      <div className="flex items-center justify-center flex-1">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  return (
    <HomeScreen
      prs={homePRs}
      onURLSubmit={handleURLSubmit}
      onSelectPR={handleSelectPR}
      isLoading={isLoadingPRs}
    />
  );
}
