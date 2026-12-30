"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Camera,
  CheckCircle2,
  ExternalLink,
  Feather,
  Images,
  LogOut,
  Mail,
  Music2,
  Palette,
  Settings,
  XCircle,
} from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import type { SiteBundle } from "@/lib/types";
import { TabAppearance } from "./TabAppearance";
import { TabFinalLetter } from "./TabFinalLetter";
import { TabGeneral } from "./TabGeneral";
import { TabGroupPhoto } from "./TabGroupPhoto";
import { TabMemories } from "./TabMemories";
import { TabMessages } from "./TabMessages";
import { TabMusic } from "./TabMusic";

type AdminTab =
  | "general"
  | "lineup"
  | "memories"
  | "messages"
  | "final"
  | "music"
  | "appearance";

const TABS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "general", label: "General", icon: Settings },
  { id: "lineup", label: "Group Photo", icon: Camera },
  { id: "memories", label: "Memories", icon: Images },
  { id: "messages", label: "Messages (002–008)", icon: Mail },
  { id: "final", label: "Final (#001)", icon: Feather },
  { id: "music", label: "Music", icon: Music2 },
  { id: "appearance", label: "Appearance", icon: Palette },
];

export function AdminDashboard({
  initialBundle,
  adminEmail,
}: {
  initialBundle: SiteBundle;
  adminEmail: string;
}) {
  const router = useRouter();
  const [bundle, setBundle] = useState(initialBundle);
  const [tab, setTab] = useState<AdminTab>("general");
  const [toast, setToast] = useState<{ msg: string; isError: boolean } | null>(
    null,
  );

  const notify = (msg: string, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSignOut = async () => {
    const supabase = createSupabaseBrowserClient();
    await supabase?.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="dark-scrapbook min-h-screen text-[#F3EBDD]">
      {/* Top Studio Header */}
      <header className="sticky top-0 z-30 border-b border-[#C5A46D]/25 bg-[#12100e]/92 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A46D]/45 bg-[#641E2B]/70 font-editorial text-sm text-[#C5A46D]">
              VIII
            </span>
            <div>
              <h1 className="font-editorial text-xl leading-none text-[#F3EBDD]">
                Curator Studio
              </h1>
              <p className="mt-0.5 text-[10px] text-[#C5A46D]/70">
                {adminEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/"
              target="_blank"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#C5A46D]/35 px-3 py-1.5 text-xs text-[#F3EBDD]/85 transition hover:border-[#C5A46D] hover:text-[#C5A46D]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-sm border border-[#641E2B]/70 bg-[#641E2B]/35 px-3 py-1.5 text-xs text-[#F3EBDD] transition hover:bg-[#641E2B]"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Tab Bar */}
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 pt-1 sm:px-6">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-sm px-3.5 py-2 text-xs uppercase tracking-[0.14em] transition ${
                tab === id
                  ? "border border-[#C5A46D]/55 bg-[#641E2B]/65 text-[#F3EBDD]"
                  : "border border-transparent text-[#F3EBDD]/62 hover:text-[#C5A46D]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {tab === "general" && (
          <TabGeneral
            settings={bundle.settings}
            members={bundle.members}
            onSettingsSaved={(settings) =>
              setBundle((prev) => ({ ...prev, settings }))
            }
            onMembersSaved={(members) =>
              setBundle((prev) => ({ ...prev, members }))
            }
            notify={notify}
          />
        )}

        {tab === "lineup" && (
          <TabGroupPhoto
            groupPhoto={bundle.groupPhoto}
            members={bundle.members}
            onSaved={(groupPhoto, members) =>
              setBundle((prev) => ({ ...prev, groupPhoto, members }))
            }
            notify={notify}
          />
        )}

        {tab === "memories" && (
          <TabMemories
            albums={bundle.albums}
            photos={bundle.photos}
            onChanged={(albums, photos) =>
              setBundle((prev) => ({ ...prev, albums, photos }))
            }
            notify={notify}
          />
        )}

        {tab === "messages" && (
          <TabMessages
            messages={bundle.messages}
            onSaved={(messages) => setBundle((prev) => ({ ...prev, messages }))}
            notify={notify}
          />
        )}

        {tab === "final" && (
          <TabFinalLetter
            letter={bundle.finalLetter}
            onSaved={(finalLetter) =>
              setBundle((prev) => ({ ...prev, finalLetter }))
            }
            notify={notify}
          />
        )}

        {tab === "music" && (
          <TabMusic
            music={bundle.music}
            onSaved={(music) => setBundle((prev) => ({ ...prev, music }))}
            notify={notify}
          />
        )}

        {tab === "appearance" && (
          <TabAppearance
            appearance={bundle.appearance}
            onSaved={(appearance) =>
              setBundle((prev) => ({ ...prev, appearance }))
            }
            notify={notify}
          />
        )}
      </main>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 end-5 z-50 flex items-center gap-2.5 rounded-sm border px-4 py-3 text-xs shadow-2xl backdrop-blur-md ${
            toast.isError
              ? "border-red-400/50 bg-[#3a1219]/95 text-[#F3EBDD]"
              : "border-[#C5A46D]/60 bg-[#183D32]/95 text-[#F3EBDD]"
          }`}
          role="status"
        >
          {toast.isError ? (
            <XCircle className="h-4 w-4 text-red-300" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-[#C5A46D]" />
          )}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}
