import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { 
  Link2, 
  ExternalLink, 
  BarChart2, 
  Copy, 
  Check, 
  Calendar, 
  LogOut, 
  Plus, 
  Activity, 
  ListFilter,
  Loader2 
} from "lucide-react";
import { supabase } from "../lib/supabase";
import apiClient from "../api/client";
import toast from "react-hot-toast";

interface UserLink {
  id: string;
  code: string;
  longUrl: string;
  customAlias: string | null;
  createdAt: string;
  expiresAt: string | null;
  shortUrl: string;
  clickCount: number;
}

export default function DashboardPage() {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const navigate = useNavigate();

  // Redirect if guest
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/login");
      }
    });
  }, [navigate]);

  // React Query to fetch links
  const { data: links = [], isLoading, error } = useQuery<UserLink[]>({
    queryKey: ["user-links"],
    queryFn: async () => {
      const response = await apiClient.get("/api/user/links");
      return response.data as UserLink[];
    },
  });

  async function handleLogout() {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Successfully logged out.");
      navigate("/");
    } catch (err: any) {
      toast.error(err.message || "Logout failed.");
    }
  }

  async function copyToClipboard(url: string, code: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedCode(code);
      toast.success("Link copied!");
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      toast.error("Copy failed.");
    }
  }

  const totalClicks = links.reduce((sum, link) => sum + link.clickCount, 0);

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10 pb-6 border-b border-white/5">
        <div>
          <h1 className="text-3xl font-black text-white">Your Dashboard</h1>
          <p className="text-slate-400 text-sm mt-1">Manage and track your shortened links</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Link to="/" className="btn-primary py-2.5 px-4 text-xs font-semibold flex-1 sm:flex-initial">
            <Plus className="w-3.5 h-3.5" />
            Shorten New URL
          </Link>
          <button onClick={handleLogout} className="btn-secondary py-2.5 px-4 text-xs font-semibold flex-grow-0">
            <LogOut className="w-3.5 h-3.5 text-red-400" />
            Log Out
          </button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-brand-500/15 flex items-center justify-center text-brand-400 border border-brand-500/20">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Links</p>
            <p className="text-2xl font-bold text-white mt-0.5">{isLoading ? "..." : links.length}</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-xl bg-violet-500/15 flex items-center justify-center text-violet-400 border border-violet-500/20">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Click Visits</p>
            <p className="text-2xl font-bold text-white mt-0.5">{isLoading ? "..." : totalClicks}</p>
          </div>
        </div>

        <div className="glass-card p-6 flex items-center gap-4 sm:col-span-2 lg:col-span-1">
          <div className="h-12 w-12 rounded-xl bg-green-500/15 flex items-center justify-center text-green-400 border border-green-500/20">
            <ListFilter className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Active Domain</p>
            <p className="text-lg font-bold text-white mt-1 truncate">mlink.com</p>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-card p-6">
        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
          Your Shortened Links
        </h2>

        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-slate-500 gap-2">
            <Loader2 className="w-8 h-8 animate-spin text-brand-400" />
            <p className="text-sm">Fetching links...</p>
          </div>
        ) : error ? (
          <div className="py-20 text-center text-red-400">
            <p>Failed to load links. Please make sure your server is running.</p>
          </div>
        ) : links.length === 0 ? (
          <div className="py-20 text-center text-slate-500">
            <p className="text-sm mb-4">You haven't shortened any links yet.</p>
            <Link to="/" className="btn-secondary text-xs px-4 py-2.5">
              Create your first link
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                  <th className="pb-3 pr-4">Short URL</th>
                  <th className="pb-3 pr-4 hidden md:table-cell">Original Target</th>
                  <th className="pb-3 pr-4 text-center">Clicks</th>
                  <th className="pb-3 pr-4 hidden sm:table-cell">Expiry</th>
                  <th className="pb-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm">
                {links.map((link) => {
                  const isExpiring = Boolean(link.expiresAt);
                  const expiryDate = link.expiresAt
                    ? new Date(link.expiresAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })
                    : null;
                  
                  // Check if expired
                  const isStale = link.expiresAt ? new Date(link.expiresAt) < new Date() : false;

                  return (
                    <tr key={link.id} className="hover:bg-white/[0.01] transition-colors">
                      {/* Short Link */}
                      <td className="py-4 pr-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-brand-400 select-all truncate max-w-[200px] sm:max-w-xs">
                            {link.shortUrl}
                          </span>
                          {link.customAlias && (
                            <span className="text-[10px] text-violet-400 font-semibold">
                              custom: {link.customAlias}
                            </span>
                          )}
                        </div>
                      </td>
                      
                      {/* Original Target */}
                      <td className="py-4 pr-4 hidden md:table-cell text-slate-400 max-w-xs truncate">
                        {link.longUrl}
                      </td>

                      {/* Click Count */}
                      <td className="py-4 pr-4 text-center text-white font-semibold">
                        {link.clickCount}
                      </td>

                      {/* Expiration badge */}
                      <td className="py-4 pr-4 hidden sm:table-cell">
                        {isExpiring ? (
                          <span className={`inline-flex items-center gap-1 text-[11px] font-medium rounded-full px-2.5 py-0.5 ${
                            isStale
                              ? "bg-red-500/10 border border-red-500/20 text-red-400"
                              : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                          }`}>
                            <Calendar className="w-3 h-3" />
                            {isStale ? `Expired` : expiryDate}
                          </span>
                        ) : (
                          <span className="text-slate-600">—</span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          <button
                            onClick={() => copyToClipboard(link.shortUrl, link.code)}
                            className={`p-2 rounded-lg transition-all ${
                              copiedCode === link.code
                                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                : "bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white"
                            }`}
                            aria-label="Copy short URL"
                          >
                            {copiedCode === link.code ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          
                          <a
                            href={link.shortUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-lg bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white transition-all"
                            aria-label="Test URL"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>

                          <Link
                            to={`/stats/${link.code}`}
                            className="p-2 rounded-lg bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10 hover:text-white transition-all"
                            aria-label="View analytics"
                          >
                            <BarChart2 className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
