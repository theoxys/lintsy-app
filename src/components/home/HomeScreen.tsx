import type { HomePRCardData } from "./HomePRCard";
import { PRGrid } from "./PRGrid";
import { URLInputSection } from "./URLInputSection";

interface HomeScreenProps {
  prs: HomePRCardData[];
  onURLSubmit: (url: string) => void;
  onSelectPR: (pr: HomePRCardData) => void;
  isLoading?: boolean;
}

export function HomeScreen({
  prs,
  onURLSubmit,
  onSelectPR,
  isLoading,
}: HomeScreenProps) {
  return (
    <main className="flex-1 bg-muted px-8 py-20 overflow-auto">
      <div className="flex flex-col items-center gap-10">
        {/* Logo + URL Input */}
        <URLInputSection onSubmit={onURLSubmit} isLoading={isLoading} />

        {/* PR Grid */}
        <PRGrid prs={prs} onSelectPR={onSelectPR} isLoading={isLoading} />
      </div>
    </main>
  );
}
