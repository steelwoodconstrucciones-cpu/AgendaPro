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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, CreditCard, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/entregas")({
  ssr: false,
  head: () => ({ meta: [{ title: "Entregas a Cuenta · Agenda Pro" }] }),
  component: EntregasPage,
});

const eur = (n: number) => Number(n).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

function EntregasPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const { data: items = [] } = useQuery({
    queryKey: ["entregas"],
    queryFn: async () => (await supabase.from("entregas_cuenta").select("*, clientes(nombre,apellidos), obras(nombre)").order("fecha", { ascending: false })).data ?? [],
  });
  const total = items.reduce((s: number, i: any) => s + Number(i.importe), 0);
  const refresh = () => qc.invalidateQueries({ queryKey: ["entregas"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Entregas a Cuenta</h1>
          <p className="text-muted-foreground mt-1">{items.length} entregas · Total {eur(total)}</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Nueva</Button>
      </div>

      {items.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin entregas.</p>
        </CardContent></Card>
      ) : (
        <Card className="card-elevated border-0"><CardContent className="p-0 divide-y">
          {items.map((e: any) => (
            <div key={e.id} className="flex items-center gap-4 p-4">
              <div className="flex-1 min-w-0">
                <p className="font-medium">{e.clientes ? `${e.clientes.nombre} ${e.clientes.apellidos ?? ""}` : "Sin cliente"}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(e.fecha), "dd/MM/yyyy")}
                  {e.metodo ? ` · ${e.metodo}` : ""}
                  {e.obras ? ` · ${e.obras.nombre}` : ""}
                </p>
                {e.notas && <p className="text-xs text-muted-foreground mt-1">{e.notas}</p>}
              </div>
              <p className="font-semibold text-emerald-600">{eur(e.importe)}</p>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => { setEditing(e); setOpen(true); }}><Edit className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={async () => {
                  await supabase.from("entregas_cuenta").delete().eq("id", e.id); refresh(); toast.success("Eliminada");
                }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            </div>
          ))}
        </CardContent></Card>
      )}

      <Dlg open={open} onOpenChange={setOpen} userId={user?.id ?? ""} editing={editing} onSaved={refresh} />
    </div>
  );
}

function Dlg({ open, onOpenChange, userId, editing, onSaved }: any) {
  const [form, setForm] = useState<any>({ fecha: format(new Date(), "yyyy-MM-dd") });
  const { data: clientes = [] } = useQuery({
    queryKey: ["clientes-select"],
    queryFn: async () => (await supabase.from("clientes").select("id,nombre,apellidos").order("nombre")).data ?? [],
  });
  const { data: obras = [] } = useQuery({
    queryKey: ["obras-select"],
    queryFn: async () => (await supabase.from("obras").select("id,nombre").order("nombre")).data ?? [],
  });
  useEffectSync(open, () => setForm(editing ?? { fecha: format(new Date(), "yyyy-MM-dd") }));
  const save = async () => {
    const payload = {
      ...form, user_id: userId,
      importe: Number(form.importe) || 0,
      cliente_id: form.cliente_id === "none" ? null : form.cliente_id,
      obra_id: form.obra_id === "none" ? null : form.obra_id,
    };
    const { error } = editing
      ? await supabase.from("entregas_cuenta").update(payload).eq("id", editing.id)
      : await supabase.from("entregas_cuenta").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Guardada"); onOpenChange(false); onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{editing ? "Editar entrega" : "Nueva entrega a cuenta"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Importe (€) *</Label><Input type="number" step="0.01" value={form.importe ?? ""} onChange={(e) => setForm({ ...form, importe: e.target.value })} /></div>
            <div className="space-y-1"><Label>Fecha</Label><Input type="date" value={form.fecha ?? ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Cliente</Label>
            <Select value={form.cliente_id ?? "none"} onValueChange={(v) => setForm({ ...form, cliente_id: v })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin cliente</SelectItem>
                {clientes.map((c: any) => <SelectItem key={c.id} value={c.id}>{c.nombre} {c.apellidos ?? ""}</SelectItem>)}
              </SelectContent>
            </Select>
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
          <div className="space-y-1"><Label>Método de pago</Label><Input value={form.metodo ?? ""} onChange={(e) => setForm({ ...form, metodo: e.target.value })} placeholder="Transferencia, efectivo, bizum..." /></div>
          <div className="space-y-1"><Label>Notas</Label><Textarea value={form.notas ?? ""} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
