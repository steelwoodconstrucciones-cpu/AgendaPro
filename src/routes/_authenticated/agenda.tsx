import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { ChevronLeft, ChevronRight, Plus, FileDown, Trash2 } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameDay, isSameMonth, addMonths, isToday } from "date-fns";
import { es } from "date-fns/locale";
import { toast } from "sonner";
import { exportAgendaDiaPDF } from "@/lib/pdf";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/agenda")({
  ssr: false,
  head: () => ({ meta: [{ title: "Agenda · Agenda Profesional" }] }),
  component: AgendaPage,
});

function AgendaPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [cursor, setCursor] = useState(new Date());
  const [selected, setSelected] = useState(new Date());
  const [open, setOpen] = useState(false);

  const { data: citas = [] } = useQuery({
    queryKey: ["citas-mes", cursor.getFullYear(), cursor.getMonth()],
    queryFn: async () => {
      const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
      const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
      const { data } = await supabase.from("citas")
        .select("*,clientes(nombre,apellidos)")
        .gte("fecha", start.toISOString()).lte("fecha", end.toISOString())
        .order("fecha");
      return data ?? [];
    },
  });

  const { data: clientes = [] } = useQuery({
    queryKey: ["clientes-select"],
    queryFn: async () => {
      const { data } = await supabase.from("clientes").select("id,nombre,apellidos").order("nombre");
      return data ?? [];
    },
  });

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  const citasByDay = useMemo(() => {
    const m = new Map<string, any[]>();
    citas.forEach((c: any) => {
      const k = format(new Date(c.fecha), "yyyy-MM-dd");
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(c);
    });
    return m;
  }, [citas]);

  const citasDia = citasByDay.get(format(selected, "yyyy-MM-dd")) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Agenda</h1>
          <p className="text-muted-foreground mt-1 capitalize">{format(cursor, "MMMM yyyy", { locale: es })}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => setCursor(addMonths(cursor, -1))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" onClick={() => { setCursor(new Date()); setSelected(new Date()); }}>Hoy</Button>
          <Button variant="outline" size="icon" onClick={() => setCursor(addMonths(cursor, 1))}><ChevronRight className="h-4 w-4" /></Button>
          <NuevaCitaDialog
            open={open} onOpenChange={setOpen}
            userId={user?.id ?? ""} clientes={clientes} defaultDate={selected}
            onCreated={() => qc.invalidateQueries({ queryKey: ["citas-mes"] })}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="card-elevated border-0 lg:col-span-2 p-4">
          <div className="grid grid-cols-7 gap-1 text-xs font-medium text-muted-foreground mb-2 text-center">
            {["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"].map((d) => <div key={d} className="py-2">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days.map((d) => {
              const items = citasByDay.get(format(d, "yyyy-MM-dd")) ?? [];
              const inMonth = isSameMonth(d, cursor);
              const isSel = isSameDay(d, selected);
              return (
                <button key={d.toISOString()} onClick={() => setSelected(d)}
                  className={cn(
                    "min-h-20 p-2 rounded-lg text-left transition-colors flex flex-col gap-1",
                    inMonth ? "bg-card hover:bg-accent" : "bg-muted/30 text-muted-foreground",
                    isSel && "ring-2 ring-primary",
                    isToday(d) && "border border-primary"
                  )}
                >
                  <span className="text-sm font-medium">{format(d, "d")}</span>
                  <div className="space-y-0.5">
                    {items.slice(0, 3).map((c: any) => (
                      <div key={c.id} className="text-[10px] truncate px-1.5 py-0.5 rounded text-white"
                        style={{ background: c.color }}>{c.titulo}</div>
                    ))}
                    {items.length > 3 && <div className="text-[10px] text-muted-foreground">+{items.length - 3}</div>}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        <Card className="card-elevated border-0">
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold capitalize">{format(selected, "EEEE d 'de' MMMM", { locale: es })}</h2>
                <p className="text-xs text-muted-foreground">{citasDia.length} citas</p>
              </div>
              {citasDia.length > 0 && (
                <Button size="sm" variant="outline" onClick={() => exportAgendaDiaPDF(
                  selected,
                  citasDia.map((c: any) => ({
                    fecha: c.fecha, titulo: c.titulo, descripcion: c.descripcion,
                    cliente_nombre: c.clientes ? `${c.clientes.nombre} ${c.clientes.apellidos ?? ""}` : null,
                  }))
                )}>
                  <FileDown className="h-3.5 w-3.5 mr-1" /> PDF
                </Button>
              )}
            </div>
            {citasDia.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Sin citas este día.</p>
            ) : (
              <div className="space-y-2">
                {citasDia.map((c: any) => (
                  <div key={c.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/40">
                    <div className="h-full w-1 rounded-full self-stretch" style={{ background: c.color }} />
                    <div className="flex-1">
                      <p className="font-medium text-sm">{c.titulo}</p>
                      <p className="text-xs text-muted-foreground">{format(new Date(c.fecha), "HH:mm")}</p>
                      {c.clientes && <p className="text-xs text-muted-foreground">{c.clientes.nombre} {c.clientes.apellidos}</p>}
                      {c.descripcion && <p className="text-xs mt-1">{c.descripcion}</p>}
                    </div>
                    <Button size="sm" variant="ghost" onClick={async () => {
                      await supabase.from("citas").delete().eq("id", c.id);
                      qc.invalidateQueries({ queryKey: ["citas-mes"] });
                      toast.success("Cita eliminada");
                    }}>
                      <Trash2 className="h-3.5 w-3.5 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function NuevaCitaDialog({
  open, onOpenChange, userId, clientes, defaultDate, onCreated,
}: {
  open: boolean; onOpenChange: (v: boolean) => void; userId: string;
  clientes: any[]; defaultDate: Date; onCreated: () => void;
}) {
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [color, setColor] = useState("#3B82F6");
  const [clienteId, setClienteId] = useState<string>("none");

  const create = async () => {
    if (!titulo || !fecha || !userId) return toast.error("Título y fecha obligatorios");
    const { error } = await supabase.from("citas").insert({
      user_id: userId,
      cliente_id: clienteId === "none" ? null : clienteId,
      titulo, fecha, descripcion, color, recordatorio: false,
    });
    if (error) return toast.error(error.message);
    toast.success("Cita creada");
    setTitulo(""); setFecha(""); setDescripcion(""); setClienteId("none");
    onOpenChange(false);
    onCreated();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => {
      onOpenChange(v);
      if (v && !fecha) {
        const d = new Date(defaultDate); d.setHours(9, 0, 0, 0);
        setFecha(format(d, "yyyy-MM-dd'T'HH:mm"));
      }
    }}>
      <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Nueva cita</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Nueva cita</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2"><Label>Título</Label><Input value={titulo} onChange={(e) => setTitulo(e.target.value)} /></div>
          <div className="space-y-2"><Label>Fecha y hora</Label><Input type="datetime-local" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
          <div className="space-y-2">
            <Label>Cliente</Label>
            <Select value={clienteId} onValueChange={setClienteId}>
              <SelectTrigger><SelectValue placeholder="Sin cliente" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sin cliente</SelectItem>
                {clientes.map((c) => <SelectItem key={c.id} value={c.id}>{c.nombre} {c.apellidos ?? ""}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2"><Label>Color</Label><Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-20" /></div>
          <div className="space-y-2"><Label>Descripción</Label><Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} /></div>
        </div>
        <DialogFooter><Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button><Button onClick={create}>Crear cita</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
