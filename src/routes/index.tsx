import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: App });

function App() {
  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Bem-vindo ao Lintsy</h1>
        <p className="text-muted-foreground">
          Sistema de Code Review com IA
        </p>
      </div>
    </div>
  );
}