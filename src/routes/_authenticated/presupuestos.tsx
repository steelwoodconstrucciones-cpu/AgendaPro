import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { useEffectSync } from "@/hooks/use-effect-sync";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, FileText, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/presupuestos")({
  ssr: false,
  head: () => ({ meta: [{ title: "Presupuestos · Agenda Pro" }] }),
  component: PresupuestosPage,
});

const eur = (n: number) => Number(n).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

function PresupuestosPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const { data: items = [] } = useQuery({
    queryKey: ["presupuestos"],
    queryFn: async () => (await supabase.from("presupuestos").select("*, clientes(nombre,apellidos), obras(nombre)").order("fecha", { ascending: false })).data ?? [],
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["presupuestos"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Presupuestos</h1>
          <p className="text-muted-foreground mt-1">{items.length} presupuestos</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Nuevo</Button>
      </div>

      {items.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <FileText className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin presupuestos.</p>
        </CardContent></Card>
      ) : (
        <Card className="card-elevated border-0"><CardContent className="p-0 divide-y">
          {items.map((p: any) => (
            <div key={p.id} className="flex items-center gap-4 p-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium">{p.numero || "Sin número"}</p>
                  <Badge variant={p.estado === "aceptado" ? "default" : p.estado === "rechazado" ? "destructive" : "secondary"}>{p.estado}</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  {p.clientes ? `${p.clientes.nombre} ${p.clientes.apellidos ?? ""}` : "Sin cliente"} · {format(new Date(p.fecha), "dd/MM/yyyy")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{eur(p.total)}</p>
              </div>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => { setEditing(p); setOpen(true); }}><Edit className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={async () => {
                  if (!confirm("¿Eliminar?")) return;
                  await supabase.from("presupuestos").delete().eq("id", p.id); refresh(); toast.success("Eliminado");
                }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
              </div>
            </div>
          ))}
        </CardContent></Card>
      )}

      <PresupuestoDialog open={open} onOpenChange={setOpen} userId={user?.id ?? ""} editing={editing} onSaved={refresh} />
    </div>
  );
}

function PresupuestoDialog({ open, onOpenChange, userId, editing, onSaved }: any) {
  const [form, setForm] = useState<any>({ estado: "borrador", iva_porcentaje: 21, fecha: format(new Date(), "yyyy-MM-dd") });
  const [items, setItems] = useState<any[]>([]);

  const { data: clientes = [] } = useQuery({
    queryKey: ["clientes-select"],
    queryFn: async () => (await supabase.from("clientes").select("id,nombre,apellidos").order("nombre")).data ?? [],
  });
  const { data: obras = [] } = useQuery({
    queryKey: ["obras-select"],
    queryFn: async () => (await supabase.from("obras").select("id,nombre").order("nombre")).data ?? [],
  });

  useEffectSync(open, async () => {
    if (editing) {
      setForm(editing);
      const { data } = await supabase.from("presupuesto_items").select("*").eq("presupuesto_id", editing.id).order("orden");
      setItems(data ?? []);
    } else {
      setForm({ estado: "borrador", iva_porcentaje: 21, fecha: format(new Date(), "yyyy-MM-dd") });
      setItems([]);
    }
  });

  const subtotal = useMemo(() => items.reduce((s, i) => s + (Number(i.cantidad) * Number(i.precio_unitario) || 0), 0), [items]);
  const total = useMemo(() => subtotal * (1 + (Number(form.iva_porcentaje) || 0) / 100), [subtotal, form.iva_porcentaje]);

  const save = async () => {
    const payload = {
      user_id: userId,
      cliente_id: form.cliente_id === "none" ? null : form.cliente_id,
      obra_id: form.obra_id === "none" ? null : form.obra_id,
      numero: form.numero ?? null,
      fecha: form.fecha,
      estado: form.estado,
      iva_porcentaje: form.iva_porcentaje,
      subtotal,
      total,
      notas: form.notas ?? null,
    };
    let presupuestoId = editing?.id;
    if (editing) {
      const { error } = await supabase.from("presupuestos").update(payload).eq("id", editing.id);
      if (error) return toast.error(error.message);
      await supabase.from("presupuesto_items").delete().eq("presupuesto_id", editing.id);
    } else {
      const { data, error } = await supabase.from("presupuestos").insert(payload).select().single();
      if (error || !data) return toast.error(error?.message ?? "Error");
      presupuestoId = data.id;
    }
    if (items.length > 0) {
      const rows = items.map((it, idx) => ({
        user_id: userId,
        presupuesto_id: presupuestoId,
        descripcion: it.descripcion,
        cantidad: Number(it.cantidad) || 0,
        precio_unitario: Number(it.precio_unitario) || 0,
        total: (Number(it.cantidad) || 0) * (Number(it.precio_unitario) || 0),
        orden: idx,
      }));
      await supabase.from("presupuesto_items").insert(rows);
    }
    toast.success("Guardado"); onOpenChange(false); onSaved();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>{editing ? "Editar presupuesto" : "Nuevo presupuesto"}</DialogTitle></DialogHeader>
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-1"><Label>Número</Label><Input value={form.numero ?? ""} onChange={(e) => setForm({ ...form, numero: e.target.value })} /></div>
            <div className="space-y-1"><Label>Fecha</Label><Input type="date" value={form.fecha ?? ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
            <div className="space-y-1"><Label>Estado</Label>
              <Select value={form.estado} onValueChange={(v) => setForm({ ...form, estado: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="borrador">Borrador</SelectItem>
                  <SelectItem value="enviado">Enviado</SelectItem>
                  <SelectItem value="aceptado">Aceptado</SelectItem>
                  <SelectItem value="rechazado">Rechazado</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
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
          </div>

          <div className="space-y-2 border-t pt-3">
            <div className="flex items-center justify-between">
              <Label>Partidas</Label>
              <Button size="sm" variant="outline" onClick={() => setItems([...items, { descripcion: "", cantidad: 1, precio_unitario: 0 }])}>
                <Plus className="h-3.5 w-3.5 mr-1" /> Añadir
              </Button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <Input className="col-span-6" placeholder="Descripción" value={it.descripcion} onChange={(e) => {
                  const n = [...items]; n[idx] = { ...it, descripcion: e.target.value }; setItems(n);
                }} />
                <Input className="col-span-2" type="number" step="0.01" placeholder="Cant." value={it.cantidad} onChange={(e) => {
                  const n = [...items]; n[idx] = { ...it, cantidad: e.target.value }; setItems(n);
                }} />
                <Input className="col-span-3" type="number" step="0.01" placeholder="€/u" value={it.precio_unitario} onChange={(e) => {
                  const n = [...items]; n[idx] = { ...it, precio_unitario: e.target.value }; setItems(n);
                }} />
                <Button size="sm" variant="ghost" className="col-span-1" onClick={() => setItems(items.filter((_, i) => i !== idx))}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            ))}
          </div>

          <div className="border-t pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span>Subtotal</span><span>{eur(subtotal)}</span></div>
            <div className="flex justify-between items-center gap-2">
              <span>IVA %</span>
              <Input type="number" className="w-20 h-7" value={form.iva_porcentaje} onChange={(e) => setForm({ ...form, iva_porcentaje: parseFloat(e.target.value) || 0 })} />
            </div>
            <div className="flex justify-between font-semibold text-base pt-1 border-t"><span>Total</span><span>{eur(total)}</span></div>
          </div>

          <div className="space-y-1"><Label>Notas</Label><Textarea value={form.notas ?? ""} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
