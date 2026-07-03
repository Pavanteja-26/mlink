import { Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";
import { PageSpinner } from "./components/LoadingSpinner";
import HomePage from "./pages/HomePage";
import StatsPage from "./components/StatsPage";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";

// React Query client — reasonable defaults for a small app
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ErrorBoundary>
          <div className="min-h-screen">
            <Navbar />

            <Suspense fallback={<PageSpinner />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/login" element={<AuthPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/stats/:code" element={<StatsPage />} />
              </Routes>
            </Suspense>

            {/* Footer */}
            <footer className="border-t border-white/5 py-8 text-center space-y-2">
              <p className="text-xs text-slate-600">
                Built with ❤️ using React · Express · PostgreSQL · Prisma
              </p>
              <p className="text-xs text-slate-700">
                Made with ❤️ by{" "}
                <a
                  href="https://www.linkedin.com/in/pavan-teja-mangaraju"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-brand-400 transition-colors duration-200 font-medium"
                >
                  Michael
                </a>
              </p>
            </footer>
          </div>

          {/* Toast notifications */}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "#1e293b",
                color: "#f1f5f9",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: "12px",
                fontSize: "14px",
              },
              success: {
                iconTheme: { primary: "#818cf8", secondary: "#1e293b" },
              },
              error: {
                iconTheme: { primary: "#f87171", secondary: "#1e293b" },
              },
            }}
          />
        </ErrorBoundary>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
