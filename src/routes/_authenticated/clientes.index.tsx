import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Plus, Search, Star, FileDown, Mail, Phone, MapPin } from "lucide-react";
import { SignedImage } from "@/components/signed-image";
import { exportClientesListPDF } from "@/lib/pdf";

export const Route = createFileRoute("/_authenticated/clientes/")({
  head: () => ({ meta: [{ title: "Clientes · Agenda Profesional" }] }),
  component: ClientesList,
});

function ClientesList() {
  const [q, setQ] = useState("");
  const [categoria, setCategoria] = useState<string>("all");
  const [estado, setEstado] = useState<string>("all");
  const [favOnly, setFavOnly] = useState(false);
  const [orden, setOrden] = useState<"nombre" | "fecha" | "categoria">("fecha");

  const { data: clientes = [] } = useQuery({
    queryKey: ["clientes-list"],
    queryFn: async () => {
      const { data, error } = await supabase.from("clientes").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const categorias = useMemo(
    () => Array.from(new Set(clientes.map((c) => c.categoria).filter(Boolean))) as string[],
    [clientes]
  );

  const filtrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    let r = clientes.filter((c) => {
      if (categoria !== "all" && c.categoria !== categoria) return false;
      if (estado !== "all" && c.estado !== estado) return false;
      if (favOnly && !c.favorito) return false;
      if (term) {
        const hay = `${c.nombre} ${c.apellidos ?? ""} ${c.email ?? ""} ${c.telefono ?? ""} ${c.poblacion ?? ""}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
    r = [...r].sort((a, b) => {
      if (orden === "nombre") return a.nombre.localeCompare(b.nombre);
      if (orden === "categoria") return (a.categoria ?? "").localeCompare(b.categoria ?? "");
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    return r;
  }, [clientes, q, categoria, estado, favOnly, orden]);

  const toggleFav = async (id: string, current: boolean) => {
    await supabase.from("clientes").update({ favorito: !current }).eq("id", id);
    // optimistic refetch via invalidation would be cleaner; quick refetch:
    window.location.reload();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground mt-1">{filtrados.length} de {clientes.length} clientes</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => exportClientesListPDF(filtrados)}>
            <FileDown className="h-4 w-4 mr-2" /> Exportar PDF
          </Button>
          <Button asChild>
            <Link to="/clientes/nuevo"><Plus className="h-4 w-4 mr-2" /> Nuevo cliente</Link>
          </Button>
        </div>
      </div>

      <Card className="card-elevated border-0 p-4">
        <div className="grid md:grid-cols-5 gap-3">
          <div className="relative md:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, email, teléfono..." className="pl-9" />
          </div>
          <Select value={categoria} onValueChange={setCategoria}>
            <SelectTrigger><SelectValue placeholder="Categoría" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas las categorías</SelectItem>
              {categorias.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={estado} onValueChange={setEstado}>
            <SelectTrigger><SelectValue placeholder="Estado" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los estados</SelectItem>
              <SelectItem value="activo">Activo</SelectItem>
              <SelectItem value="inactivo">Inactivo</SelectItem>
            </SelectContent>
          </Select>
          <Select value={orden} onValueChange={(v) => setOrden(v as any)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="fecha">Más recientes</SelectItem>
              <SelectItem value="nombre">Nombre A-Z</SelectItem>
              <SelectItem value="categoria">Categoría</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="mt-3">
          <Button size="sm" variant={favOnly ? "default" : "outline"} onClick={() => setFavOnly(!favOnly)}>
            <Star className={`h-4 w-4 mr-2 ${favOnly ? "fill-current" : ""}`} /> Solo favoritos
          </Button>
        </div>
      </Card>

      {filtrados.length === 0 ? (
        <Card className="card-elevated border-0 p-12 text-center">
          <p className="text-muted-foreground">No se han encontrado clientes.</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtrados.map((c) => (
            <Card key={c.id} className="card-elevated card-elevated-hover border-0 overflow-hidden group">
              <Link to="/clientes/$id" params={{ id: c.id }} className="block p-5">
                <div className="flex items-start gap-4">
                  <SignedImage path={c.foto_url} className="h-16 w-16 rounded-xl flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-semibold truncate">{c.nombre} {c.apellidos}</h3>
                      <button
                        onClick={(e) => { e.preventDefault(); toggleFav(c.id, c.favorito); }}
                        className="text-muted-foreground hover:text-amber-500 transition-colors"
                      >
                        <Star className={`h-4 w-4 ${c.favorito ? "fill-amber-400 text-amber-400" : ""}`} />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {c.categoria && <Badge variant="secondary" className="text-xs">{c.categoria}</Badge>}
                      <Badge variant={c.estado === "activo" ? "default" : "outline"} className="text-xs capitalize">{c.estado}</Badge>
                    </div>
                    <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                      {c.telefono && <div className="flex items-center gap-1.5"><Phone className="h-3 w-3" />{c.telefono}</div>}
                      {c.email && <div className="flex items-center gap-1.5 truncate"><Mail className="h-3 w-3" />{c.email}</div>}
                      {c.poblacion && <div className="flex items-center gap-1.5"><MapPin className="h-3 w-3" />{c.poblacion}</div>}
                    </div>
                  </div>
                </div>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
