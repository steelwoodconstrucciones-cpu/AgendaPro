import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { uploadFile } from "@/lib/storage";
import { toast } from "sonner";
import { SignedImage } from "@/components/signed-image";
import { Card } from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";
import { Upload } from "lucide-react";

export type ClienteFormValues = {
  id?: string;
  nombre: string;
  apellidos?: string | null;
  telefono?: string | null;
  email?: string | null;
  direccion?: string | null;
  poblacion?: string | null;
  provincia?: string | null;
  fecha_alta?: string | null;
  fecha_nacimiento?: string | null;
  notas?: string | null;
  categoria?: string | null;
  estado?: string | null;
  favorito?: boolean;
  iban?: string | null;
  foto_url?: string | null;
  dni_frontal_url?: string | null;
  dni_trasera_url?: string | null;
};

export function ClienteForm({ initial, userId }: { initial?: ClienteFormValues; userId: string }) {
  const [v, setV] = useState<ClienteFormValues>(
    initial ?? {
      nombre: "", apellidos: "", telefono: "", email: "", direccion: "",
      poblacion: "", provincia: "", fecha_alta: new Date().toISOString().slice(0, 10),
      fecha_nacimiento: "", notas: "", categoria: "", estado: "activo", favorito: false, iban: "",
    }
  );
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  const set = <K extends keyof ClienteFormValues>(k: K, val: ClienteFormValues[K]) =>
    setV((p) => ({ ...p, [k]: val }));

  const handleUpload = async (field: "foto_url" | "dni_frontal_url" | "dni_trasera_url", file: File) => {
    try {
      const path = await uploadFile(userId, field, file);
      set(field, path);
      toast.success("Imagen subida");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error subiendo");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const payload: any = {
        ...v,
        user_id: userId,
        estado: v.estado || "activo",
        fecha_nacimiento: v.fecha_nacimiento || null,
        fecha_alta: v.fecha_alta || new Date().toISOString().slice(0, 10),
      };
      delete payload.id;
      if (initial?.id) {
        const { error } = await supabase.from("clientes").update(payload).eq("id", initial.id);
        if (error) throw error;
        toast.success("Cliente actualizado");
        navigate({ to: "/clientes/$id", params: { id: initial.id } });
      } else {
        const { data, error } = await supabase.from("clientes").insert(payload).select("id").single();
        if (error) throw error;
        toast.success("Cliente creado");
        navigate({ to: "/clientes/$id", params: { id: data.id } });
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error al guardar");
    } finally {
      setBusy(false);
    }
  };

  const ImageUploader = ({
    field, label, shape = "rounded-xl",
  }: { field: "foto_url" | "dni_frontal_url" | "dni_trasera_url"; label: string; shape?: string }) => (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center gap-3">
        <SignedImage path={v[field]} className={`h-20 w-20 ${shape}`} />
        <label className="flex-1 cursor-pointer">
          <div className="flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-border hover:border-primary hover:bg-accent/40 transition-colors text-sm text-muted-foreground">
            <Upload className="h-4 w-4" /> Subir imagen
          </div>
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => e.target.files?.[0] && handleUpload(field, e.target.files[0])} />
        </label>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} className="space-y-6">
      <Card className="card-elevated border-0 p-6 space-y-4">
        <h2 className="font-semibold text-lg">Datos personales</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Nombre *"><Input required value={v.nombre} onChange={(e) => set("nombre", e.target.value)} /></Field>
          <Field label="Apellidos"><Input value={v.apellidos ?? ""} onChange={(e) => set("apellidos", e.target.value)} /></Field>
          <Field label="Teléfono"><Input value={v.telefono ?? ""} onChange={(e) => set("telefono", e.target.value)} /></Field>
          <Field label="Email"><Input type="email" value={v.email ?? ""} onChange={(e) => set("email", e.target.value)} /></Field>
          <Field label="Fecha de nacimiento"><Input type="date" value={v.fecha_nacimiento ?? ""} onChange={(e) => set("fecha_nacimiento", e.target.value)} /></Field>
          <Field label="Fecha de alta"><Input type="date" value={v.fecha_alta ?? ""} onChange={(e) => set("fecha_alta", e.target.value)} /></Field>
          <Field label="IBAN"><Input value={v.iban ?? ""} onChange={(e) => set("iban", e.target.value)} placeholder="ES00 0000 0000 0000 0000 0000" /></Field>
          <Field label="Categoría"><Input value={v.categoria ?? ""} onChange={(e) => set("categoria", e.target.value)} placeholder="Ej. VIP, Particular, Empresa" /></Field>
        </div>
      </Card>

      <Card className="card-elevated border-0 p-6 space-y-4">
        <h2 className="font-semibold text-lg">Dirección</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="Dirección" className="md:col-span-2"><Input value={v.direccion ?? ""} onChange={(e) => set("direccion", e.target.value)} /></Field>
          <Field label="Población"><Input value={v.poblacion ?? ""} onChange={(e) => set("poblacion", e.target.value)} /></Field>
          <Field label="Provincia"><Input value={v.provincia ?? ""} onChange={(e) => set("provincia", e.target.value)} /></Field>
        </div>
      </Card>

      <Card className="card-elevated border-0 p-6 space-y-4">
        <h2 className="font-semibold text-lg">Estado</h2>
        <div className="grid md:grid-cols-3 gap-4 items-end">
          <Field label="Estado">
            <Select value={v.estado ?? "activo"} onValueChange={(val) => set("estado", val)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="activo">Activo</SelectItem>
                <SelectItem value="inactivo">Inactivo</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <div className="flex items-center gap-3 pt-6">
            <Switch checked={!!v.favorito} onCheckedChange={(c) => set("favorito", c)} />
            <Label>Marcar como favorito</Label>
          </div>
        </div>
      </Card>

      <Card className="card-elevated border-0 p-6 space-y-4">
        <h2 className="font-semibold text-lg">Imágenes</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <ImageUploader field="foto_url" label="Foto del cliente" shape="rounded-full" />
          <ImageUploader field="dni_frontal_url" label="DNI Frontal" />
          <ImageUploader field="dni_trasera_url" label="DNI Trasera" />
        </div>
      </Card>

      <Card className="card-elevated border-0 p-6 space-y-4">
        <h2 className="font-semibold text-lg">Notas</h2>
        <Textarea rows={5} value={v.notas ?? ""} onChange={(e) => set("notas", e.target.value)} placeholder="Información adicional, observaciones..." />
      </Card>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => history.back()}>Cancelar</Button>
        <Button type="submit" disabled={busy}>{busy ? "Guardando..." : initial?.id ? "Guardar cambios" : "Crear cliente"}</Button>
      </div>
    </form>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-2 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
