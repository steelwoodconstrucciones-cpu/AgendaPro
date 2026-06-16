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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Wrench, Trash2, Edit, Phone, Mail } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/contratistas")({
  ssr: false,
  head: () => ({ meta: [{ title: "Contratistas · Agenda Pro" }] }),
  component: ContratistasPage,
});

function ContratistasPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const { data: items = [] } = useQuery({
    queryKey: ["contratistas"],
    queryFn: async () => (await supabase.from("contratistas").select("*").order("nombre")).data ?? [],
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["contratistas"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Contratistas</h1>
          <p className="text-muted-foreground mt-1">{items.length} contratistas</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Nuevo</Button>
      </div>

      {items.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <Wrench className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin contratistas.</p>
        </CardContent></Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((c: any) => (
            <Card key={c.id} className="card-elevated border-0">
              <CardContent className="p-5 space-y-2">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold">{c.nombre}</h3>
                    {c.especialidad && <p className="text-xs text-muted-foreground">{c.especialidad}</p>}
                  </div>
                </div>
                {c.telefono && <p className="text-sm flex items-center gap-2"><Phone className="h-3.5 w-3.5 text-muted-foreground" />{c.telefono}</p>}
                {c.email && <p className="text-sm flex items-center gap-2"><Mail className="h-3.5 w-3.5 text-muted-foreground" />{c.email}</p>}
                {c.notas && <p className="text-xs text-muted-foreground">{c.notas}</p>}
                <div className="flex gap-2 pt-2 border-t">
                  <Button size="sm" variant="ghost" onClick={() => { setEditing(c); setOpen(true); }}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (!confirm("¿Eliminar?")) return;
                    await supabase.from("contratistas").delete().eq("id", c.id); refresh(); toast.success("Eliminado");
                  }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dlg open={open} onOpenChange={setOpen} userId={user?.id ?? ""} editing={editing} onSaved={refresh} />
    </div>
  );
}

function Dlg({ open, onOpenChange, userId, editing, onSaved }: any) {
  const [form, setForm] = useState<any>({});
  useEffectSync(open, () => setForm(editing ?? {}));
  const save = async () => {
    if (!form.nombre) return toast.error("Nombre obligatorio");
    const payload = { ...form, user_id: userId };
    const { error } = editing
      ? await supabase.from("contratistas").update(payload).eq("id", editing.id)
      : await supabase.from("contratistas").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Guardado"); onOpenChange(false); onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{editing ? "Editar contratista" : "Nuevo contratista"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1"><Label>Nombre *</Label><Input value={form.nombre ?? ""} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Especialidad</Label><Input value={form.especialidad ?? ""} onChange={(e) => setForm({ ...form, especialidad: e.target.value })} /></div>
            <div className="space-y-1"><Label>CIF</Label><Input value={form.cif ?? ""} onChange={(e) => setForm({ ...form, cif: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Teléfono</Label><Input value={form.telefono ?? ""} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
            <div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Dirección</Label><Input value={form.direccion ?? ""} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></div>
          <div className="space-y-1"><Label>Notas</Label><Textarea value={form.notas ?? ""} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
