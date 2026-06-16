import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useEffectSync } from "@/hooks/use-effect-sync";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CheckSquare, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/tareas")({
  ssr: false,
  head: () => ({ meta: [{ title: "Tareas · Agenda Pro" }] }),
  component: TareasPage,
});

function TareasPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [filter, setFilter] = useState<"todas" | "pendientes" | "completadas">("pendientes");

  const { data: tareas = [] } = useQuery({
    queryKey: ["tareas"],
    queryFn: async () => (await supabase.from("tareas").select("*, obras(nombre)").order("fecha_limite", { ascending: true, nullsFirst: false })).data ?? [],
  });

  const filtered = tareas.filter((t: any) =>
    filter === "todas" ? true : filter === "completadas" ? t.completada : !t.completada
  );
  const refresh = () => qc.invalidateQueries({ queryKey: ["tareas"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Tareas</h1>
          <p className="text-muted-foreground mt-1">{filtered.length} tareas</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Nueva tarea</Button>
      </div>

      <div className="flex gap-2">
        {(["pendientes", "completadas", "todas"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} onClick={() => setFilter(f)}>
            {f === "pendientes" ? "Pendientes" : f === "completadas" ? "Completadas" : "Todas"}
          </Button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <CheckSquare className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin tareas.</p>
        </CardContent></Card>
      ) : (
        <Card className="card-elevated border-0"><CardContent className="p-0 divide-y">
          {filtered.map((t: any) => (
            <div key={t.id} className="flex items-start gap-3 p-4">
              <Checkbox checked={t.completada} onCheckedChange={async (v) => {
                await supabase.from("tareas").update({ completada: !!v }).eq("id", t.id);
                refresh();
              }} className="mt-1" />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className={cn("font-medium", t.completada && "line-through text-muted-foreground")}>{t.titulo}</p>
                  <Badge variant={t.prioridad === "alta" ? "destructive" : t.prioridad === "baja" ? "secondary" : "default"}>{t.prioridad}</Badge>
                  {t.obras && <Badge variant="outline">{t.obras.nombre}</Badge>}
                </div>
                {t.descripcion && <p className="text-sm text-muted-foreground mt-1">{t.descripcion}</p>}
                {t.fecha_limite && <p className="text-xs text-muted-foreground mt-1">Límite: {format(new Date(t.fecha_limite), "dd/MM/yyyy")}</p>}
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => { setEditing(t); setOpen(true); }}><Edit className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={async () => {
                  await supabase.from("tareas").delete().eq("id", t.id); refresh(); toast.success("Eliminada");
                }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            </div>
          ))}
        </CardContent></Card>
      )}

      <TareaDialog open={open} onOpenChange={setOpen} userId={user?.id ?? ""} editing={editing} onSaved={refresh} />
    </div>
  );
}

function TareaDialog({ open, onOpenChange, userId, editing, onSaved }: any) {
  const [form, setForm] = useState<any>({ prioridad: "media", completada: false });
  const { data: obras = [] } = useQuery({
    queryKey: ["obras-select"],
    queryFn: async () => (await supabase.from("obras").select("id,nombre").order("nombre")).data ?? [],
  });
  useEffectSync(open, () => setForm(editing ?? { prioridad: "media", completada: false }));

  const save = async () => {
    if (!form.titulo) return toast.error("Título obligatorio");
    const payload = { ...form, user_id: userId, obra_id: form.obra_id === "none" ? null : form.obra_id, fecha_limite: form.fecha_limite || null };
    const { error } = editing
      ? await supabase.from("tareas").update(payload).eq("id", editing.id)
      : await supabase.from("tareas").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Guardada"); onOpenChange(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{editing ? "Editar tarea" : "Nueva tarea"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Título *</Label><Input value={form.titulo ?? ""} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></div>
          <div className="space-y-1"><Label>Descripción</Label><Textarea value={form.descripcion ?? ""} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Prioridad</Label>
              <Select value={form.prioridad ?? "media"} onValueChange={(v) => setForm({ ...form, prioridad: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="baja">Baja</SelectItem><SelectItem value="media">Media</SelectItem><SelectItem value="alta">Alta</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Fecha límite</Label><Input type="date" value={form.fecha_limite ?? ""} onChange={(e) => setForm({ ...form, fecha_limite: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Obra</Label>
            <Select value={form.obra_id ?? "none"} onValueChange={(v) => setForm({ ...form, obra_id: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin obra</SelectItem>
                {obras.map((o: any) => <SelectItem key={o.id} value={o.id}>{o.nombre}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
