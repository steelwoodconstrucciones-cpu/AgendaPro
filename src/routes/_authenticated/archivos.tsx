import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { uploadFile, downloadFile, deleteFile } from "@/lib/storage";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Cloud, Upload, Download, Trash2, FileIcon } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

export const Route = createFileRoute("/_authenticated/archivos")({
  ssr: false,
  head: () => ({ meta: [{ title: "Archivos Nube · Agenda Pro" }] }),
  component: ArchivosPage,
});

function fmtSize(b?: number | null) {
  if (!b) return "";
  const u = ["B", "KB", "MB", "GB"]; let i = 0; let n = b;
  while (n >= 1024 && i < u.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(1)} ${u[i]}`;
}

function ArchivosPage() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const inputRef = useRef<HTMLInputElement>(null);
  const [carpeta, setCarpeta] = useState("general");
  const [uploading, setUploading] = useState(false);

  const { data: items = [] } = useQuery({
    queryKey: ["archivos-nube"],
    queryFn: async () => (await supabase.from("archivos_nube").select("*").order("created_at", { ascending: false })).data ?? [],
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["archivos-nube"] });

  const handleUpload = async (files: FileList | null) => {
    if (!files || !user) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const path = await uploadFile(user.id, `nube/${carpeta}`, file);
        await supabase.from("archivos_nube").insert({
          user_id: user.id,
          nombre: file.name,
          archivo_path: path,
          carpeta,
          tamano: file.size,
          mime: file.type,
        });
      }
      toast.success("Subidos");
      refresh();
    } catch (e: any) {
      toast.error(e.message ?? "Error subiendo");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const carpetas = Array.from(new Set(items.map((i: any) => i.carpeta).filter(Boolean) as string[]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Archivos en la nube</h1>
          <p className="text-muted-foreground mt-1">{items.length} archivos</p>
        </div>
      </div>

      <Card className="card-elevated border-0"><CardContent className="p-5 flex flex-wrap items-end gap-3">
        <div className="space-y-1 flex-1 min-w-48">
          <label className="text-xs text-muted-foreground">Carpeta</label>
          <Input value={carpeta} onChange={(e) => setCarpeta(e.target.value)} placeholder="general" />
        </div>
        <Button onClick={() => inputRef.current?.click()} disabled={uploading}>
          <Upload className="h-4 w-4 mr-2" /> {uploading ? "Subiendo..." : "Subir archivos"}
        </Button>
        <input ref={inputRef} type="file" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
        {carpetas.length > 0 && (
          <div className="text-xs text-muted-foreground w-full">Carpetas: {carpetas.join(", ")}</div>
        )}
      </CardContent></Card>

      {items.length === 0 ? (
        <Card className="card-elevated border-0"><CardContent className="p-12 text-center text-muted-foreground">
          <Cloud className="h-12 w-12 mx-auto mb-3 opacity-40" /><p>Sin archivos.</p>
        </CardContent></Card>
      ) : (
        <Card className="card-elevated border-0"><CardContent className="p-0 divide-y">
          {items.map((f: any) => (
            <div key={f.id} className="flex items-center gap-3 p-4">
              <FileIcon className="h-5 w-5 text-muted-foreground shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{f.nombre}</p>
                <p className="text-xs text-muted-foreground">{f.carpeta} · {fmtSize(f.tamano)} · {format(new Date(f.created_at), "dd/MM/yyyy")}</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => downloadFile(f.archivo_path, f.nombre).catch(() => toast.error("Error"))}>
                <Download className="h-3.5 w-3.5" />
              </Button>
              <Button size="sm" variant="ghost" onClick={async () => {
                if (!confirm("¿Eliminar?")) return;
                await deleteFile(f.archivo_path);
                await supabase.from("archivos_nube").delete().eq("id", f.id);
                refresh(); toast.success("Eliminado");
              }}>
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>
          ))}
        </CardContent></Card>
      )}
    </div>
  );
}
