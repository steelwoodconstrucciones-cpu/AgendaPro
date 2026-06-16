import { createFileRoute } from "@tanstack/react-router";
import { useEffectSync } from "@/hooks/use-effect-sync";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, HardHat, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/obras")({
  ssr: false,
  head: () => ({ meta: [{ title: "Obras · Agenda Pro" }] }),
  component: ObrasPage,
});

type Obra = any;

function ObrasPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Obra | null>(null);

  const { data: obras = [] } = useQuery({
    queryKey: ["obras"],
    queryFn: async () => {
      const { data } = await supabase.from("obras").select("*, clientes(nombre,apellidos)").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const refresh = () => qc.invalidateQueries({ queryKey: ["obras"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Obras</h1>
          <p className="text-muted-foreground mt-1">{obras.length} proyectos</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" /> Nueva obra
        </Button>
      </div>

      {obras.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <HardHat className="h-12 w-12 mx-auto mb-3 opacity-40" />
          <p>No hay obras todavía.</p>
        </CardContent></Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {obras.map((o: Obra) => (
            <Card key={o.id} className="card-elevated border-0">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{o.nombre}</h3>
                    {o.clientes && <p className="text-xs text-muted-foreground">{o.clientes.nombre} {o.clientes.apellidos ?? ""}</p>}
                  </div>
                  <Badge variant={o.estado === "activa" ? "default" : o.estado === "finalizada" ? "secondary" : "outline"}>{o.estado}</Badge>
                </div>
                {o.direccion && <p className="text-sm text-muted-foreground">{o.direccion}{o.poblacion ? `, ${o.poblacion}` : ""}</p>}
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{Number(o.presupuesto_total ?? 0).toLocaleString("es-ES", { style: "currency", currency: "EUR" })}</span>
                  {o.fecha_inicio && <span className="text-xs text-muted-foreground">{format(new Date(o.fecha_inicio), "dd/MM/yyyy")}</span>}
                </div>
                <div className="flex gap-2 pt-2 border-t">
                  <Button size="sm" variant="ghost" onClick={() => { setEditing(o); setOpen(true); }}><Edit className="h-3.5 w-3.5" /></Button>
                  <Button size="sm" variant="ghost" onClick={async () => {
                    if (!confirm("¿Eliminar obra?")) return;
                    await supabase.from("obras").delete().eq("id", o.id);
                    toast.success("Eliminada"); refresh();
                  }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <ObraDialog open={open} onOpenChange={setOpen} userId={user?.id ?? ""} editing={editing} onSaved={refresh} />
    </div>
  );
}

function ObraDialog({ open, onOpenChange, userId, editing, onSaved }: any) {
  const [form, setForm] = useState<any>({ estado: "activa", presupuesto_total: 0 });
  const { data: clientes = [] } = useQuery({
    queryKey: ["clientes-select"],
    queryFn: async () => (await supabase.from("clientes").select("id,nombre,apellidos").order("nombre")).data ?? [],
  });

  useEffectSync(open, () => setForm(editing ?? { estado: "activa", presupuesto_total: 0 }));


  const save = async () => {
    if (!form.nombre) return toast.error("Nombre obligatorio");
    const payload = { ...form, user_id: userId, cliente_id: form.cliente_id === "none" ? null : form.cliente_id };
    const { error } = editing
      ? await supabase.from("obras").update(payload).eq("id", editing.id)
      : await supabase.from("obras").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Guardado"); onOpenChange(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>{editing ? "Editar obra" : "Nueva obra"}</DialogTitle></DialogHeader>
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          <div className="space-y-1"><Label>Nombre *</Label><Input value={form.nombre ?? ""} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
          <div className="space-y-1"><Label>Cliente</Label>
            <Select value={form.cliente_id ?? "none"} onValueChange={(v) => setForm({ ...form, cliente_id: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin cliente</SelectItem>
                {clientes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.nombre} {c.apellidos ?? ""}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Dirección</Label><Input value={form.direccion ?? ""} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></div>
            <div className="space-y-1"><Label>Población</Label><Input value={form.poblacion ?? ""} onChange={(e) => setForm({ ...form, poblacion: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1"><Label>Estado</Label>
              <Select value={form.estado ?? "activa"} onValueChange={(v) => setForm({ ...form, estado: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="activa">Activa</SelectItem>
                  <SelectItem value="pausada">Pausada</SelectItem>
                  <SelectItem value="finalizada">Finalizada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Inicio</Label><Input type="date" value={form.fecha_inicio ?? ""} onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value || null })} /></div>
            <div className="space-y-1"><Label>Fin</Label><Input type="date" value={form.fecha_fin ?? ""} onChange={(e) => setForm({ ...form, fecha_fin: e.target.value || null })} /></div>
          </div>
          <div className="space-y-1"><Label>Presupuesto total (€)</Label><Input type="number" step="0.01" value={form.presupuesto_total ?? 0} onChange={(e) => setForm({ ...form, presupuesto_total: parseFloat(e.target.value) || 0 })} /></div>
          <div className="space-y-1"><Label>Notas</Label><Textarea value={form.notas ?? ""} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
