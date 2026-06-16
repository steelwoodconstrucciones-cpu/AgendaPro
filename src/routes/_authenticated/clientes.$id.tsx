import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { SignedImage } from "@/components/signed-image";
import { ClienteForm, type ClienteFormValues } from "@/components/cliente-form";
import { uploadFile, downloadFile, deleteFile } from "@/lib/storage";
import { exportClienteFichaPDF } from "@/lib/pdf";
import { toast } from "sonner";
import {
  ChevronLeft, FileDown, Mail, Phone, MapPin, Calendar as CalIcon, CreditCard,
  Star, Trash2, Upload, Download, FileText, Plus,
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

export const Route = createFileRoute("/_authenticated/clientes/$id")({
  ssr: false,
  component: ClienteDetail,
});

function ClienteDetail() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [tab, setTab] = useState("ficha");

  const { data: cliente, isLoading } = useQuery({
    queryKey: ["cliente", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("clientes").select("*").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  const { data: documentos = [] } = useQuery({
    queryKey: ["documentos", id],
    queryFn: async () => {
      const { data } = await supabase.from("documentos").select("*").eq("cliente_id", id).order("fecha_subida", { ascending: false });
      return data ?? [];
    },
  });

  const { data: citas = [] } = useQuery({
    queryKey: ["citas-cliente", id],
    queryFn: async () => {
      const { data } = await supabase.from("citas").select("*").eq("cliente_id", id).order("fecha", { ascending: false });
      return data ?? [];
    },
  });

  if (isLoading || !user) return <div className="p-8">Cargando...</div>;
  if (!cliente) return <div className="p-8">Cliente no encontrado.</div>;

  const handleDelete = async () => {
    const { error } = await supabase.from("clientes").delete().eq("id", id);
    if (error) return toast.error(error.message);
    toast.success("Cliente eliminado");
    navigate({ to: "/clientes" });
  };

  return (
    <div className="space-y-6">
      <div>
        <Link to="/clientes" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4 mr-1" /> Volver a clientes
        </Link>
      </div>

      <Card className="card-elevated border-0 overflow-hidden">
        <div className="h-24 bg-gradient-to-r from-primary to-blue-500" />
        <CardContent className="px-6 pb-6 pt-0">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 -mt-12">
            <div className="flex items-end gap-4">
              <SignedImage path={cliente.foto_url} className="h-24 w-24 rounded-2xl border-4 border-background shadow-lg" />
              <div className="mb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight">{cliente.nombre} {cliente.apellidos}</h1>
                  {cliente.favorito && <Star className="h-5 w-5 fill-amber-400 text-amber-400" />}
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {cliente.categoria && <Badge variant="secondary">{cliente.categoria}</Badge>}
                  <Badge variant={cliente.estado === "activo" ? "default" : "outline"} className="capitalize">{cliente.estado}</Badge>
                </div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => exportClienteFichaPDF(cliente)}>
                <FileDown className="h-4 w-4 mr-2" /> Exportar PDF
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Eliminar este cliente?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Esta acción no se puede deshacer. También se eliminarán sus documentos y citas asociados.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>Eliminar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="ficha">Ficha</TabsTrigger>
          <TabsTrigger value="editar">Editar</TabsTrigger>
          <TabsTrigger value="documentos">Documentos ({documentos.length})</TabsTrigger>
          <TabsTrigger value="citas">Citas ({citas.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="ficha" className="space-y-4 mt-6">
          <div className="grid md:grid-cols-2 gap-4">
            <Card className="card-elevated border-0">
              <CardHeader><CardTitle className="text-base">Contacto</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <InfoRow icon={Phone} label="Teléfono" value={cliente.telefono} />
                <InfoRow icon={Mail} label="Email" value={cliente.email} />
                <InfoRow icon={MapPin} label="Dirección" value={[cliente.direccion, cliente.poblacion, cliente.provincia].filter(Boolean).join(", ")} />
              </CardContent>
            </Card>
            <Card className="card-elevated border-0">
              <CardHeader><CardTitle className="text-base">Información</CardTitle></CardHeader>
              <CardContent className="space-y-3 text-sm">
                <InfoRow icon={CalIcon} label="Fecha alta" value={cliente.fecha_alta} />
                <InfoRow icon={CalIcon} label="Fecha nacimiento" value={cliente.fecha_nacimiento} />
                <InfoRow icon={CreditCard} label="IBAN" value={cliente.iban} />
              </CardContent>
            </Card>
          </div>
          {cliente.notas && (
            <Card className="card-elevated border-0">
              <CardHeader><CardTitle className="text-base">Notas</CardTitle></CardHeader>
              <CardContent><p className="text-sm whitespace-pre-wrap">{cliente.notas}</p></CardContent>
            </Card>
          )}
          {(cliente.dni_frontal_url || cliente.dni_trasera_url) && (
            <Card className="card-elevated border-0">
              <CardHeader><CardTitle className="text-base">DNI</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-2 gap-4">
                {cliente.dni_frontal_url && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Frontal</p>
                    <SignedImage path={cliente.dni_frontal_url} className="w-full aspect-video rounded-lg border" />
                  </div>
                )}
                {cliente.dni_trasera_url && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">Trasera</p>
                    <SignedImage path={cliente.dni_trasera_url} className="w-full aspect-video rounded-lg border" />
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="editar" className="mt-6">
          <ClienteForm userId={user.id} initial={cliente as ClienteFormValues} />
        </TabsContent>

        <TabsContent value="documentos" className="mt-6 space-y-4">
          <DocumentosSection clienteId={id} userId={user.id} documentos={documentos}
            onChange={() => qc.invalidateQueries({ queryKey: ["documentos", id] })} />
        </TabsContent>

        <TabsContent value="citas" className="mt-6 space-y-4">
          <CitasSection clienteId={id} userId={user.id} citas={citas}
            onChange={() => qc.invalidateQueries({ queryKey: ["citas-cliente", id] })} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: any; label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5" />
      <div className="flex-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p>{value || "-"}</p>
      </div>
    </div>
  );
}

function DocumentosSection({
  clienteId, userId, documentos, onChange,
}: { clienteId: string; userId: string; documentos: any[]; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [desc, setDesc] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [open, setOpen] = useState(false);

  const upload = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const path = await uploadFile(userId, `clientes/${clienteId}/docs`, file);
      const { error } = await supabase.from("documentos").insert({
        user_id: userId, cliente_id: clienteId, archivo_url: path, archivo_path: path,
        nombre_original: file.name, descripcion: desc || null,
      });
      if (error) throw error;
      toast.success("Documento subido");
      setFile(null); setDesc(""); setOpen(false);
      onChange();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Error");
    } finally { setBusy(false); }
  };

  const remove = async (doc: any) => {
    await deleteFile(doc.archivo_path);
    await supabase.from("documentos").delete().eq("id", doc.id);
    toast.success("Documento eliminado");
    onChange();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Subir documento</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nuevo documento</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Archivo</Label>
                <Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </div>
              <div className="space-y-2">
                <Label>Descripción</Label>
                <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Descripción del documento" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button>
              <Button disabled={!file || busy} onClick={upload}>{busy ? "Subiendo..." : "Subir"}</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {documentos.length === 0 ? (
        <Card className="card-elevated border-0 p-12 text-center text-muted-foreground">
          No hay documentos. Sube el primero.
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {documentos.map((d) => (
            <Card key={d.id} className="card-elevated border-0 p-4">
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{d.nombre_original ?? "Documento"}</p>
                  {d.descripcion && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{d.descripcion}</p>}
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(new Date(d.fecha_subida), "dd MMM yyyy", { locale: es })}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <Button size="sm" variant="outline" className="flex-1"
                  onClick={() => downloadFile(d.archivo_path, d.nombre_original)}>
                  <Download className="h-3.5 w-3.5 mr-1" /> Descargar
                </Button>
                <Button size="sm" variant="ghost" onClick={() => remove(d)}>
                  <Trash2 className="h-3.5 w-3.5 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CitasSection({
  clienteId, userId, citas, onChange,
}: { clienteId: string; userId: string; citas: any[]; onChange: () => void }) {
  const [open, setOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [color, setColor] = useState("#3B82F6");

  const create = async () => {
    if (!titulo || !fecha) return toast.error("Título y fecha obligatorios");
    const { error } = await supabase.from("citas").insert({
      user_id: userId, cliente_id: clienteId, titulo, fecha, descripcion, color, recordatorio: false,
    });
    if (error) return toast.error(error.message);
    toast.success("Cita creada");
    setTitulo(""); setFecha(""); setDescripcion(""); setOpen(false);
    onChange();
  };

  const remove = async (id: string) => {
    await supabase.from("citas").delete().eq("id", id);
    toast.success("Cita eliminada");
    onChange();
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="h-4 w-4 mr-2" /> Nueva cita</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Nueva cita</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Título</Label><Input value={titulo} onChange={(e) => setTitulo(e.target.value)} /></div>
              <div className="space-y-2"><Label>Fecha y hora</Label><Input type="datetime-local" value={fecha} onChange={(e) => setFecha(e.target.value)} /></div>
              <div className="space-y-2"><Label>Color</Label><Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 w-20" /></div>
              <div className="space-y-2"><Label>Descripción</Label><Textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} /></div>
            </div>
            <DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button onClick={create}>Crear</Button></DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {citas.length === 0 ? (
        <Card className="card-elevated border-0 p-12 text-center text-muted-foreground">
          No hay citas con este cliente.
        </Card>
      ) : (
        <div className="space-y-2">
          {citas.map((c) => (
            <Card key={c.id} className="card-elevated border-0 p-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-1 rounded-full" style={{ background: c.color }} />
                <div className="flex-1">
                  <p className="font-medium">{c.titulo}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(c.fecha), "EEEE d MMM yyyy 'a las' HH:mm", { locale: es })}
                  </p>
                  {c.descripcion && <p className="text-sm text-muted-foreground mt-1">{c.descripcion}</p>}
                </div>
                <Button size="sm" variant="ghost" onClick={() => remove(c.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
