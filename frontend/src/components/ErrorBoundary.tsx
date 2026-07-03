/// <reference types="vite/client" />
import React from "react";
import { AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

interface Props {
  children: React.ReactNode;
}
interface State {
  hasError: boolean;
  message: string;
}

/**
 * Catches render errors anywhere in the tree and shows a friendly fallback.
 */
export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/20">
            <AlertTriangle className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-bold text-white">Something went wrong</h1>
          <p className="text-slate-400 max-w-md">
            An unexpected error occurred. Try refreshing the page.
          </p>
          {import.meta.env.DEV && (
            <pre className="mt-2 rounded-lg bg-red-500/10 p-4 text-left text-xs text-red-300 max-w-lg overflow-auto">
              {this.state.message}
            </pre>
          )}
          <Link to="/" className="btn-primary mt-2">
            Go home
          </Link>
        </div>
      );
    }
    return this.props.children;
  }
}
