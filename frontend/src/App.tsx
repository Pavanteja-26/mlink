import { Suspense } from "react";
import { Github, Linkedin, Globe } from "lucide-react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import ErrorBoundary from "./components/ErrorBoundary";
import { PageSpinner } from "./components/LoadingSpinner";
import HomePage from "./pages/HomePage";
import StatsPage from "./components/StatsPage";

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
                <Route path="/stats/:code" element={<StatsPage />} />
              </Routes>
            </Suspense>

            {/* Footer */}
            <footer className="border-t border-white/5 py-8 text-center flex flex-col items-center justify-center gap-4 mt-8">
              <div className="flex items-center gap-5">
                <a 
                  href="https://pavantejamangaraju.vercel.app/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-slate-500 hover:text-brand-400 transition-colors"
                  aria-label="Personal Portfolio"
                >
                  <Globe className="w-5 h-5" />
                </a>
                <a 
                  href="https://github.com/Pavanteja-26/mlink" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-slate-500 hover:text-white transition-colors"
                  aria-label="GitHub Repository"
                >
                  <Github className="w-5 h-5" />
                </a>
                <a 
                  href="https://www.linkedin.com/in/pavan-teja-mangaraju" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-slate-500 hover:text-[#0a66c2] transition-colors"
                  aria-label="LinkedIn Profile"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              </div>
              <p className="text-xs text-slate-600">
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
