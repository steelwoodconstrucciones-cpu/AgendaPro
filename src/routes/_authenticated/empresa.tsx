import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/empresa")({
  ssr: false,
  head: () => ({ meta: [{ title: "Empresa · Agenda Pro" }] }),
  component: EmpresaPage,
});

function EmpresaPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [form, setForm] = useState<any>({});
  const { data } = useQuery({
    queryKey: ["empresa"],
    queryFn: async () => (await supabase.from("empresa").select("*").maybeSingle()).data,
  });

  useEffect(() => { if (data) setForm(data); }, [data]);

  const save = async () => {
    if (!user) return;
    const payload = { ...form, user_id: user.id };
    delete payload.id; delete payload.created_at; delete payload.updated_at;
    const { error } = await supabase.from("empresa").upsert(payload, { onConflict: "user_id" });
    if (error) return toast.error(error.message);
    toast.success("Guardado"); qc.invalidateQueries({ queryKey: ["empresa"] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight flex items-center gap-2"><Building2 className="h-7 w-7" /> Ficha de Empresa</h1>
        <p className="text-muted-foreground mt-1">Datos de tu empresa para presupuestos y facturas</p>
      </div>

      <Card className="card-elevated border-0"><CardContent className="p-6 space-y-4 max-w-2xl">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Nombre / Razón social</Label><Input value={form.nombre ?? ""} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
          <div className="space-y-1"><Label>CIF / NIF</Label><Input value={form.cif ?? ""} onChange={(e) => setForm({ ...form, cif: e.target.value })} /></div>
        </div>
        <div className="space-y-1"><Label>Dirección</Label><Input value={form.direccion ?? ""} onChange={(e) => setForm({ ...form, direccion: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Población</Label><Input value={form.poblacion ?? ""} onChange={(e) => setForm({ ...form, poblacion: e.target.value })} /></div>
          <div className="space-y-1"><Label>Provincia</Label><Input value={form.provincia ?? ""} onChange={(e) => setForm({ ...form, provincia: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Teléfono</Label><Input value={form.telefono ?? ""} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
          <div className="space-y-1"><Label>Email</Label><Input type="email" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1"><Label>Web</Label><Input value={form.web ?? ""} onChange={(e) => setForm({ ...form, web: e.target.value })} /></div>
          <div className="space-y-1"><Label>IBAN</Label><Input value={form.iban ?? ""} onChange={(e) => setForm({ ...form, iban: e.target.value })} /></div>
        </div>
        <div className="space-y-1"><Label>Logo (URL)</Label><Input value={form.logo_url ?? ""} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} /></div>
        <div className="pt-2"><Button onClick={save}>Guardar cambios</Button></div>
      </CardContent></Card>
    </div>
  );
}
