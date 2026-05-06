import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { invoke } from "@tauri-apps/api/core";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { DiffViewer } from "@/components/diff";
import { MainLayout } from "@/components/main";
import { SubmitReviewDialog } from "@/components/main/SubmitReviewDialog";
import type { PRCardData, PRHeaderData } from "@/components/sidebar";
import { TitleBar } from "@/components/TitleBar";
import { useAIAnalysis } from "@/hooks/useAIAnalysis";
import {
  useFetchPR,
  usePRComments,
  usePRFiles,
  useUserReviewRequests,
} from "@/hooks/usePRs";
import { useReviewProfilesStore } from "@/stores/reviewProfilesStore";
import { useSettingsStore } from "@/stores/settingsStore";
import type { AIComment } from "@/types/diff";
import type { PRFile, PullRequest, ReviewEvent } from "@/types/github";

export const Route = createFileRoute("/pr/$owner/$repo/$number")({
  component: PRReviewPage,
});

// Helper function to convert PullRequest to PRCardData
function prToCardData(pr: PullRequest): PRCardData {
  return {
    id: pr.id,
    number: pr.number,
    title: pr.title,
    repository: pr.repository,
    author: {
      login: pr.user.login,
      avatarUrl: pr.user.avatar_url,
    },
    additions: pr.additions,
    deletions: pr.deletions,
    createdAt: pr.created_at,
  };
}

// Helper function to convert PullRequest to PRHeaderData
function prToHeaderData(pr: PullRequest): PRHeaderData {
  return {
    id: pr.id,
    number: pr.number,
    title: pr.title,
    author: {
      login: pr.user.login,
      avatarUrl: pr.user.avatar_url,
    },
    additions: pr.additions,
    deletions: pr.deletions,
    commentsCount: 0,
    ciStatus: "none" as const,
    reviewStatus: "review_required" as const,
    createdAt: pr.created_at,
  };
}

function PRReviewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { owner, repo, number } = Route.useParams();
  const { settings } = useSettingsStore();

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
  const {
    files: diffFiles,
    fileTree,
    isLoading: isLoadingFiles,
    error: filesError,
    fetchFiles,
    clearFiles,
  } = usePRFiles();
  const {
    comments: githubComments,
    isLoading: isLoadingComments,
    error: commentsError,
    fetchComments,
    clearComments,
  } = usePRComments();

  // Review profiles store
  const { profiles, loadProfiles } = useReviewProfilesStore();

  // PR state
  const [selectedPR, setSelectedPR] = useState<PRHeaderData | null>(null);
  const [selectedPRData, setSelectedPRData] = useState<PullRequest | null>(null);
  const [selectedFilePath, setSelectedFilePath] = useState<string | undefined>();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // AI Analysis hook
  const prUrl = selectedPRData?.html_url ?? null;
  const {
    comments: aiComments,
    isAnalyzing,
    isSubmittingReview,
    regeneratingIds,
    placingIds,
    error: analysisError,
    analyzePR,
    updateComment,
    updateCommentStatus,
    regenerateComment,
    placeComment,
    submitReview,
    clearComments: clearAIComments,
  } = useAIAnalysis(prUrl);

  // Submit Review dialog state
  const [isSubmitReviewDialogOpen, setIsSubmitReviewDialogOpen] = useState(false);

  // Convert review request PRs to UI format
  const prs: PRCardData[] = reviewRequestPRs.map(prToCardData);

  const isLoadingPRs =
    isLoadingReviewRequests ||
    isFetchingPR ||
    isLoadingFiles ||
    isLoadingComments;

  // Get user data from settings
  const user = settings?.github_username
    ? {
        name: settings.github_display_name || settings.github_username,
        login: settings.github_username,
        avatarUrl: settings.github_avatar_url || "",
      }
    : null;

  // Load PR data on mount
  useEffect(() => {
    const loadPR = async () => {
      const prNumber = parseInt(number, 10);
      if (isNaN(prNumber)) return;

      // Try to find in review requests first
      const existingPR = reviewRequestPRs.find(
        (p) => p.repository === `${owner}/${repo}` && p.number === prNumber
      );

      if (existingPR) {
        setSelectedPRData(existingPR);
        setSelectedPR(prToHeaderData(existingPR));
        await Promise.all([
          fetchFiles(owner, repo, prNumber),
          fetchComments(owner, repo, prNumber),
        ]);
      } else {
        // Fetch PR from URL
        const url = `https://github.com/${owner}/${repo}/pull/${number}`;
        const pr = await fetchPR(url);
        if (pr) {
          setSelectedPRData(pr);
          setSelectedPR(prToHeaderData(pr));
          await Promise.all([
            fetchFiles(owner, repo, pr.number),
            fetchComments(owner, repo, pr.number),
          ]);
        }
      }
    };

    loadPR();
    refreshReviewRequests();
  }, [owner, repo, number, fetchPR, fetchFiles, fetchComments, refreshReviewRequests]);

  // Show errors
  useEffect(() => {
    if (fetchPRError) toast.error(fetchPRError);
    if (reviewRequestsError) toast.error(reviewRequestsError);
    if (filesError) toast.error(filesError);
    if (commentsError) toast.error(commentsError);
    if (analysisError) toast.error(t("errors.analysisError", { error: analysisError }));
  }, [fetchPRError, reviewRequestsError, filesError, commentsError, analysisError, t]);

  const handleSelectPR = useCallback(
    async (pr: PRCardData) => {
      const originalPR = reviewRequestPRs.find((p) => p.id === pr.id);
      if (originalPR) {
        const [prOwner, prRepo] = originalPR.repository.split("/");
        navigate({
          to: "/pr/$owner/$repo/$number",
          params: { owner: prOwner, repo: prRepo, number: String(originalPR.number) },
        });
      }
    },
    [reviewRequestPRs, navigate]
  );

  const handleDeselectPR = useCallback(() => {
    clearFiles();
    clearComments();
    clearAIComments();
    navigate({ to: "/" });
  }, [clearFiles, clearComments, clearAIComments, navigate]);

  const handleSelectFile = useCallback((path: string) => {
    setSelectedFilePath(path);
  }, []);

  const handleURLSubmit = useCallback(
    async (url: string) => {
      const pr = await fetchPR(url);
      if (pr) {
        const [prOwner, prRepo] = pr.repository.split("/");
        navigate({
          to: "/pr/$owner/$repo/$number",
          params: { owner: prOwner, repo: prRepo, number: String(pr.number) },
        });
        toast.success(t("main.prLoaded"));
      }
    },
    [fetchPR, navigate, t]
  );

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await refreshReviewRequests();
    setIsRefreshing(false);
  }, [refreshReviewRequests]);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!selectedPRData || !settings?.selected_llm_provider) {
      toast.error(t("errors.noLLMProvider"));
      return;
    }

    let currentProfiles = profiles;
    if (!currentProfiles) {
      await loadProfiles();
      currentProfiles = useReviewProfilesStore.getState().profiles;
    }

    const defaultProfile =
      currentProfiles?.find((p) => p.isDefault) || currentProfiles?.[0];
    if (!defaultProfile) {
      toast.error(t("errors.noReviewProfile"));
      return;
    }

    const [prOwner, prRepo] = selectedPRData.repository.split("/");
    let prFiles: PRFile[];
    try {
      prFiles = await invoke<PRFile[]>("fetch_pr_files", {
        owner: prOwner,
        repo: prRepo,
        number: selectedPRData.number,
      });
    } catch (err) {
      toast.error(t("errors.analysisError", { error: String(err) }));
      return;
    }

    const filesForAnalysis = prFiles
      .filter((f) => f.patch)
      .map((f) => ({
        path: f.filename,
        status: f.status,
        patch: f.patch as string,
      }));

    if (filesForAnalysis.length === 0) {
      toast.error(t("errors.noFilesToAnalyze"));
      return;
    }

    const result = await analyzePR({
      provider: settings.selected_llm_provider,
      prTitle: selectedPRData.title,
      prDescription: selectedPRData.body,
      baseBranch: selectedPRData.base.ref_name,
      headBranch: selectedPRData.head.ref_name,
      files: filesForAnalysis,
      profileName: defaultProfile.name,
      profilePrompt: defaultProfile.prompt,
    });

    if (result.length > 0) {
      toast.success(t("main.analysisComplete", { count: result.length }));
    } else {
      toast.info(t("main.noCommentsGenerated"));
    }
  }, [selectedPRData, settings, profiles, loadProfiles, analyzePR, t]);

  const handleSubmitReview = useCallback(() => {
    setIsSubmitReviewDialogOpen(true);
  }, []);

  const handleConfirmSubmitReview = useCallback(
    async (event: ReviewEvent, body?: string) => {
      if (!selectedPRData) return;

      const [prOwner, prRepo] = selectedPRData.repository.split("/");
      const pendingComments = aiComments.filter((c) => c.status === "pending");

      await submitReview({
        owner: prOwner,
        repo: prRepo,
        prNumber: selectedPRData.number,
        commitSha: selectedPRData.head.sha,
        event,
        body,
        pendingComments,
      });

      toast.success(t("main.submitReview.success"));
      setIsSubmitReviewDialogOpen(false);
    },
    [selectedPRData, aiComments, submitReview, t]
  );

  const handleEditComment = useCallback(
    async (comment: AIComment, newContent: string) => {
      await updateComment(comment.id, newContent);
    },
    [updateComment]
  );

  const handleRegenerateComment = useCallback(
    async (comment: AIComment) => {
      if (!selectedPRData || !settings?.selected_llm_provider) {
        toast.error(t("errors.noLLMProvider"));
        return;
      }

      let currentProfiles = profiles;
      if (!currentProfiles) {
        await loadProfiles();
        currentProfiles = useReviewProfilesStore.getState().profiles;
      }

      const defaultProfile =
        currentProfiles?.find((p) => p.isDefault) || currentProfiles?.[0];
      if (!defaultProfile) {
        toast.error(t("errors.noReviewProfile"));
        return;
      }

      const [prOwner, prRepo] = selectedPRData.repository.split("/");
      try {
        const prFiles = await invoke<PRFile[]>("fetch_pr_files", {
          owner: prOwner,
          repo: prRepo,
          number: selectedPRData.number,
        });
        const file = prFiles.find((f) => f.filename === comment.filePath);
        if (!file?.patch) {
          toast.error(t("diff.errors.noPatch"));
          return;
        }

        await regenerateComment({
          provider: settings.selected_llm_provider,
          comment,
          prTitle: selectedPRData.title,
          prDescription: selectedPRData.body,
          baseBranch: selectedPRData.base.ref_name,
          headBranch: selectedPRData.head.ref_name,
          filePatch: file.patch,
          profileName: defaultProfile.name,
          profilePrompt: defaultProfile.prompt,
        });

        toast.success(t("diff.commentRegenerated"));
      } catch (err) {
        toast.error(t("errors.analysisError", { error: String(err) }));
      }
    },
    [selectedPRData, settings, profiles, loadProfiles, regenerateComment, t]
  );

  const handleDiscardComment = useCallback(
    async (comment: AIComment) => {
      await updateCommentStatus(comment.id, "discarded");
    },
    [updateCommentStatus]
  );

  const handleRestoreComment = useCallback(
    async (comment: AIComment) => {
      await updateCommentStatus(comment.id, "pending");
    },
    [updateCommentStatus]
  );

  const handlePlaceComment = useCallback(
    async (comment: AIComment) => {
      if (!selectedPRData) return;

      const [prOwner, prRepo] = selectedPRData.repository.split("/");

      try {
        await placeComment({
          comment,
          owner: prOwner,
          repo: prRepo,
          prNumber: selectedPRData.number,
          commitSha: selectedPRData.head.sha,
        });

        toast.success(t("diff.commentPlaced"));
      } catch (err) {
        toast.error(t("diff.errors.placeFailed", { error: String(err) }));
      }
    },
    [selectedPRData, placeComment, t]
  );

  // Loading state
  if (!selectedPR) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">{t("common.loading")}</p>
        </div>
      </div>
    );
  }

  // PR branch data for TitleBar
  const prBranchData = {
    headBranch: selectedPRData?.head.ref_name || "feature-branch",
    baseBranch: selectedPRData?.base.ref_name || "main",
  };

  return (
    <div className="flex flex-col h-screen">
      <TitleBar
        variant="pr-review"
        pr={prBranchData}
        onAnalyze={handleAnalyze}
        onSubmitReview={handleSubmitReview}
        onToggleSidebar={handleToggleSidebar}
        isAnalyzing={isAnalyzing}
        isSidebarOpen={isSidebarOpen}
      />
      <MainLayout
        prs={prs}
        selectedPR={selectedPR}
        selectedPRId={selectedPR?.id}
        selectedFilePath={selectedFilePath}
        fileTree={fileTree}
        user={user}
        onSelectPR={handleSelectPR}
        onDeselectPR={handleDeselectPR}
        onSelectFile={handleSelectFile}
        onURLSubmit={handleURLSubmit}
        onRefresh={handleRefresh}
        isLoading={isLoadingPRs}
        isRefreshing={isRefreshing}
        hideSidebarHeader
      >
        <DiffViewer
          files={diffFiles}
          selectedFilePath={selectedFilePath}
          aiComments={aiComments}
          githubComments={githubComments}
          regeneratingIds={regeneratingIds}
          placingIds={placingIds}
          onEditComment={handleEditComment}
          onRegenerateComment={handleRegenerateComment}
          onDiscardComment={handleDiscardComment}
          onRestoreComment={handleRestoreComment}
          onPlaceComment={handlePlaceComment}
        />

        <SubmitReviewDialog
          open={isSubmitReviewDialogOpen}
          onOpenChange={setIsSubmitReviewDialogOpen}
          pendingCommentsCount={
            aiComments.filter((c) => c.status === "pending").length
          }
          isSubmitting={isSubmittingReview}
          onSubmit={handleConfirmSubmitReview}
        />
      </MainLayout>
    </div>
  );
}
