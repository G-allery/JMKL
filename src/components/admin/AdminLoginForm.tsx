"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Copy, Database, Lock, ShieldCheck } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const ENV_SNIPPET = `NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY`;

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ENV_SNIPPET);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      if (!supabase) {
        setError("Supabase is not configured yet.");
        return;
      }
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid email or password.");
        return;
      }

      const { data: adminRow, error: roleError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (roleError || !adminRow) {
        await supabase.auth.signOut();
        setError(
          "Signed in, but this account is not listed in the admin_users table.",
        );
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Could not sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dark-scrapbook flex min-h-screen flex-col items-center justify-center px-5 py-12 text-[#F3EBDD]">
      <div className="w-full max-w-lg">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#C5A46D]/80 transition hover:text-[#C5A46D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to The Usual Eight
        </Link>

        <div className="rounded-sm border border-[#C5A46D]/35 bg-[#1b1715]/95 p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)] sm:p-10">
          <div className="mb-6 flex items-center gap-3.5">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C5A46D]/45 bg-[#641E2B]/65 text-[#C5A46D]">
              {configured ? (
                <Lock className="h-5 w-5" />
              ) : (
                <Database className="h-5 w-5" />
              )}
            </span>
            <div>
              <h1 className="font-editorial text-3xl text-[#F3EBDD]">
                {configured ? "Curator Sign In" : "Connect Supabase First"}
              </h1>
              <p className="text-xs text-[#F3EBDD]/60">
                {configured
                  ? "Authorized administrator access only."
                  : "Secure authentication and database persistence require Supabase."}
              </p>
            </div>
          </div>

          {!configured ? (
            <div className="space-y-5 text-sm leading-relaxed text-[#F3EBDD]/82">
              <p className="text-xs text-[#F3EBDD]/70">
                For security, the admin dashboard never uses hardcoded passwords or
                client-side bypasses. Follow these three steps to activate full
                editing and persistent storage:
              </p>

              <ol className="list-decimal space-y-3 ps-5 text-xs text-[#F3EBDD]/80">
                <li>
                  Create a free Supabase project, open the{" "}
                  <strong className="text-[#C5A46D]">SQL Editor</strong>, and run{" "}
                  <code className="rounded bg-black/45 px-1.5 py-0.5 text-[#C5A46D]">
                    supabase/schema.sql
                  </code>
                  .
                </li>
                <li>
                  Add your credentials to{" "}
                  <code className="rounded bg-black/45 px-1.5 py-0.5 text-[#C5A46D]">
                    .env.local
                  </code>{" "}
                  in the project root:
                  <div className="relative mt-2 rounded-sm border border-[#C5A46D]/25 bg-black/55 p-3 font-mono text-[11px] text-[#F3EBDD]/85">
                    <pre className="overflow-x-auto">{ENV_SNIPPET}</pre>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded border border-[#C5A46D]/35 bg-[#1b1715] px-2 py-1 text-[10px] text-[#C5A46D] hover:bg-[#641E2B]/50"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3 w-3" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                </li>
                <li>
                  In Supabase <strong className="text-[#C5A46D]">Auth → Users</strong>,
                  create your admin account, then insert its UUID into{" "}
                  <code className="rounded bg-black/45 px-1.5 py-0.5 text-[#C5A46D]">
                    public.admin_users
                  </code>
                  :
                  <pre className="mt-2 overflow-x-auto rounded-sm border border-[#C5A46D]/25 bg-black/55 p-3 font-mono text-[11px] text-[#F3EBDD]/80">
{`insert into public.admin_users (user_id, email)
values ('YOUR_AUTH_USER_UUID', 'you@example.com');`}
                  </pre>
                </li>
              </ol>

              <p className="rounded-sm border border-[#183D32]/60 bg-[#183D32]/25 px-3.5 py-2.5 text-xs text-[#F3EBDD]/75">
                Restart <code className="text-[#C5A46D]">npm run dev</code> after
                creating <code className="text-[#C5A46D]">.env.local</code>, then
                return here to sign in.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[#C5A46D]"
                >
                  Admin Email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-sm border border-[#C5A46D]/30 bg-black/40 px-3.5 py-2.5 text-sm text-[#F3EBDD] outline-none transition focus:border-[#C5A46D]"
                  placeholder="curator@example.com"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs uppercase tracking-[0.16em] text-[#C5A46D]"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-sm border border-[#C5A46D]/30 bg-black/40 px-3.5 py-2.5 text-sm text-[#F3EBDD] outline-none transition focus:border-[#C5A46D]"
                  placeholder="••••••••"
                />
              </div>

              {error && (
                <p className="rounded-sm border border-[#641E2B] bg-[#641E2B]/30 px-3.5 py-2.5 text-xs text-[#F3EBDD]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-[#C5A46D]/60 bg-[#641E2B] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.22em] text-[#F3EBDD] transition hover:brightness-110 disabled:opacity-60"
              >
                <ShieldCheck className="h-4 w-4 text-[#C5A46D]" />
                {loading ? "Verifying..." : "Sign In"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
