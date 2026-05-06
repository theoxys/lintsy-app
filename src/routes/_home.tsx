import { createFileRoute, Outlet } from "@tanstack/react-router";
import { TitleBar } from "@/components/TitleBar";
import { useSettingsStore } from "@/stores/settingsStore";

export const Route = createFileRoute("/_home")({
  component: HomeLayout,
});

function HomeLayout() {
  const { settings } = useSettingsStore();

  const user = settings?.github_username
    ? {
        name: settings.github_display_name || settings.github_username,
        login: settings.github_username,
        avatarUrl: settings.github_avatar_url || "",
      }
    : null;

  return (
    <div className="flex flex-col h-screen">
      <TitleBar variant="default" user={user} />
      <Outlet />
    </div>
  );
}
