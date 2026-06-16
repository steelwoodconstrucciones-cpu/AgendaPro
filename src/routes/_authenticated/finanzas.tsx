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
import { Plus, Wallet, Trash2, Edit, TrendingUp, TrendingDown } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/finanzas")({
  ssr: false,
  head: () => ({ meta: [{ title: "Finanzas · Agenda Pro" }] }),
  component: FinanzasPage,
});

const eur = (n: number) => Number(n).toLocaleString("es-ES", { style: "currency", currency: "EUR" });

function FinanzasPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const { data: items = [] } = useQuery({
    queryKey: ["movimientos"],
    queryFn: async () => (await supabase.from("movimientos").select("*, obras(nombre)").order("fecha", { ascending: false })).data ?? [],
  });
  const totals = useMemo(() => {
    let ing = 0, gas = 0;
    items.forEach((m: any) => { if (m.tipo === "ingreso") ing += Number(m.importe); else gas += Number(m.importe); });
    return { ing, gas, neto: ing - gas };
  }, [items]);
  const refresh = () => qc.invalidateQueries({ queryKey: ["movimientos"] });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Finanzas</h1>
          <p className="text-muted-foreground mt-1">{items.length} movimientos</p>
        </div>
        <Button onClick={() => { setEditing(null); setOpen(true); }}><Plus className="h-4 w-4 mr-2" /> Nuevo</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="card-elevated border-0"><CardContent className="p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Ingresos</p><TrendingUp className="h-4 w-4 text-emerald-600" /></div>
          <p className="text-2xl font-semibold mt-2 text-emerald-600">{eur(totals.ing)}</p>
        </CardContent></Card>
        <Card className="card-elevated border-0"><CardContent className="p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Gastos</p><TrendingDown className="h-4 w-4 text-rose-600" /></div>
          <p className="text-2xl font-semibold mt-2 text-rose-600">{eur(totals.gas)}</p>
        </CardContent></Card>
        <Card className="card-elevated border-0"><CardContent className="p-5">
          <div className="flex items-center justify-between"><p className="text-sm text-muted-foreground">Beneficio neto</p><Wallet className="h-4 w-4 text-primary" /></div>
          <p className={cn("text-2xl font-semibold mt-2", totals.neto >= 0 ? "text-primary" : "text-rose-600")}>{eur(totals.neto)}</p>
        </CardContent></Card>
      </div>

      {items.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <Wallet className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin movimientos.</p>
        </CardContent></Card>
      ) : (
        <Card className="card-elevated border-0"><CardContent className="p-0 divide-y">
          {items.map((m: any) => (
            <div key={m.id} className="flex items-center gap-4 p-4">
              <Badge variant={m.tipo === "ingreso" ? "default" : "destructive"}>{m.tipo}</Badge>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{m.concepto}</p>
                <p className="text-xs text-muted-foreground">
                  {format(new Date(m.fecha), "dd/MM/yyyy")}
                  {m.categoria ? ` · ${m.categoria}` : ""}
                  {m.obras ? ` · ${m.obras.nombre}` : ""}
                </p>
              </div>
              <p className={cn("font-semibold", m.tipo === "ingreso" ? "text-emerald-600" : "text-rose-600")}>
                {m.tipo === "ingreso" ? "+" : "-"}{eur(m.importe)}
              </p>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => { setEditing(m); setOpen(true); }}><Edit className="h-3.5 w-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={async () => {
                  await supabase.from("movimientos").delete().eq("id", m.id); refresh(); toast.success("Eliminado");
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
  const [form, setForm] = useState<any>({ tipo: "gasto", fecha: format(new Date(), "yyyy-MM-dd") });
  const { data: obras = [] } = useQuery({
    queryKey: ["obras-select"],
    queryFn: async () => (await supabase.from("obras").select("id,nombre").order("nombre")).data ?? [],
  });
  useEffectSync(open, () => setForm(editing ?? { tipo: "gasto", fecha: format(new Date(), "yyyy-MM-dd") }));
  const save = async () => {
    if (!form.concepto) return toast.error("Concepto obligatorio");
    const payload = { ...form, user_id: userId, importe: Number(form.importe) || 0, obra_id: form.obra_id === "none" ? null : form.obra_id };
    const { error } = editing
      ? await supabase.from("movimientos").update(payload).eq("id", editing.id)
      : await supabase.from("movimientos").insert(payload);
    if (error) return toast.error(error.message);
    toast.success("Guardado"); onOpenChange(false); onSaved();
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader><DialogTitle>{editing ? "Editar movimiento" : "Nuevo movimiento"}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Tipo</Label>
              <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="ingreso">Ingreso</SelectItem><SelectItem value="gasto">Gasto</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-1"><Label>Fecha</Label><Input type="date" value={form.fecha ?? ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
          </div>
          <div className="space-y-1"><Label>Concepto *</Label><Input value={form.concepto ?? ""} onChange={(e) => setForm({ ...form, concepto: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1"><Label>Importe (€)</Label><Input type="number" step="0.01" value={form.importe ?? ""} onChange={(e) => setForm({ ...form, importe: e.target.value })} /></div>
            <div className="space-y-1"><Label>Categoría</Label><Input value={form.categoria ?? ""} onChange={(e) => setForm({ ...form, categoria: e.target.value })} /></div>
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
          <div className="space-y-1"><Label>Notas</Label><Textarea value={form.notas ?? ""} onChange={(e) => setForm({ ...form, notas: e.target.value })} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={save}>Guardar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
