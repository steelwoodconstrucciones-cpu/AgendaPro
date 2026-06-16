import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, StickyNote } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/postits")({
  ssr: false,
  head: () => ({ meta: [{ title: "Post-its · Agenda Pro" }] }),
  component: PostitsPage,
});

const COLORS = ["#FEF3C7", "#FECACA", "#BBF7D0", "#BFDBFE", "#DDD6FE", "#FBCFE8"];

function PostitsPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const { data: items = [] } = useQuery({
    queryKey: ["postits"],
    queryFn: async () => (await supabase.from("post_its").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["postits"] });

  const [drafts, setDrafts] = useState<Record<string, string>>({});

  const add = async () => {
    if (!user) return;
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const { error } = await supabase.from("post_its").insert({ user_id: user.id, contenido: "", color });
    if (error) return toast.error(error.message);
    refresh();
  };

  const update = async (id: string, contenido: string) => {
    await supabase.from("post_its").update({ contenido }).eq("id", id);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Post-its</h1>
          <p className="text-muted-foreground mt-1">{items.length} notas</p>
        </div>
        <Button onClick={add}><Plus className="h-4 w-4 mr-2" /> Nuevo post-it</Button>
      </div>

      {items.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <StickyNote className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin post-its.</p>
        </CardContent></Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((p: any) => {
            const val = drafts[p.id] ?? p.contenido;
            return (
              <div key={p.id} className="rounded-lg shadow-md p-3 min-h-40 flex flex-col" style={{ background: p.color }}>
                <textarea
                  value={val}
                  onChange={(e) => setDrafts({ ...drafts, [p.id]: e.target.value })}
                  onBlur={() => { if (val !== p.contenido) update(p.id, val); }}
                  className="flex-1 bg-transparent resize-none outline-none text-sm text-slate-900 placeholder:text-slate-600/60"
                  placeholder="Escribe tu nota..."
                />
                <div className="flex justify-between items-center pt-2 border-t border-black/10">
                  <div className="flex gap-1">
                    {COLORS.map((c) => (
                      <button key={c} className="h-4 w-4 rounded-full border border-black/20"
                        style={{ background: c }}
                        onClick={async () => { await supabase.from("post_its").update({ color: c }).eq("id", p.id); refresh(); }}
                      />
                    ))}
                  </div>
                  <button onClick={async () => {
                    await supabase.from("post_its").delete().eq("id", p.id); refresh();
                  }}>
                    <Trash2 className="h-3.5 w-3.5 text-slate-900/60 hover:text-slate-900" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
