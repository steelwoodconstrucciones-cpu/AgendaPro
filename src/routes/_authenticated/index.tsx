import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, CalendarDays, TrendingUp } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from "recharts";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { SignedImage } from "@/components/signed-image";

export const Route = createFileRoute("/_authenticated/")({
  head: () => ({
    meta: [{ title: "Dashboard · Agenda Profesional" }],
  }),
  component: Dashboard,
});

const COLORS = ["#1E40AF", "#3B82F6", "#60A5FA", "#93C5FD", "#BFDBFE", "#0EA5E9"];

function Dashboard() {
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const today = new Date();
      const start = new Date(today); start.setHours(0, 0, 0, 0);
      const end = new Date(today); end.setHours(23, 59, 59, 999);

      const [clientesRes, activosRes, citasHoyRes, recientesRes, proximasRes] = await Promise.all([
        supabase.from("clientes").select("id", { count: "exact", head: true }),
        supabase.from("clientes").select("id", { count: "exact", head: true }).eq("estado", "activo"),
        supabase.from("citas").select("id", { count: "exact", head: true })
          .gte("fecha", start.toISOString()).lte("fecha", end.toISOString()),
        supabase.from("clientes").select("id,nombre,apellidos,categoria,foto_url,created_at")
          .order("created_at", { ascending: false }).limit(5),
        supabase.from("citas").select("id,titulo,fecha,color,clientes(nombre,apellidos)")
          .gte("fecha", new Date().toISOString()).order("fecha").limit(5),
      ]);

      const { data: catData } = await supabase.from("clientes").select("categoria");
      const catMap = new Map<string, number>();
      catData?.forEach((c) => {
        const k = c.categoria?.trim() || "Sin categoría";
        catMap.set(k, (catMap.get(k) ?? 0) + 1);
      });
      const categorias = Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));

      return {
        totalClientes: clientesRes.count ?? 0,
        activos: activosRes.count ?? 0,
        citasHoy: citasHoyRes.count ?? 0,
        recientes: recientesRes.data ?? [],
        proximas: proximasRes.data ?? [],
        categorias,
      };
    },
  });

  const stats = [
    { label: "Total clientes", value: data?.totalClientes ?? 0, icon: Users, color: "text-blue-600 bg-blue-50" },
    { label: "Clientes activos", value: data?.activos ?? 0, icon: UserCheck, color: "text-emerald-600 bg-emerald-50" },
    { label: "Citas hoy", value: data?.citasHoy ?? 0, icon: CalendarDays, color: "text-violet-600 bg-violet-50" },
    { label: "Categorías", value: data?.categorias.length ?? 0, icon: TrendingUp, color: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Resumen de tu actividad profesional</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="card-elevated card-elevated-hover border-0">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wide">{s.label}</p>
                    <p className="text-3xl font-semibold mt-2">{s.value}</p>
                  </div>
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${s.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="card-elevated border-0">
          <CardHeader><CardTitle className="text-base">Últimos clientes</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {data?.recientes.length === 0 && <p className="text-sm text-muted-foreground">Aún no hay clientes.</p>}
            {data?.recientes.map((c) => (
              <Link key={c.id} to="/clientes/$id" params={{ id: c.id }}
                className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors">
                <SignedImage path={c.foto_url} className="h-10 w-10 rounded-full" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.nombre} {c.apellidos}</p>
                  <p className="text-xs text-muted-foreground truncate">{c.categoria ?? "Sin categoría"}</p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(c.created_at), "dd MMM", { locale: es })}
                </span>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardHeader><CardTitle className="text-base">Próximas citas</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {data?.proximas.length === 0 && <p className="text-sm text-muted-foreground">No hay citas próximas.</p>}
            {data?.proximas.map((c: any) => (
              <div key={c.id} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent transition-colors">
                <div className="h-10 w-1 rounded-full" style={{ background: c.color }} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.titulo}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {c.clientes ? `${c.clientes.nombre} ${c.clientes.apellidos ?? ""}` : "Sin cliente"}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground text-right">
                  {format(new Date(c.fecha), "dd MMM HH:mm", { locale: es })}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="card-elevated border-0">
          <CardHeader><CardTitle className="text-base">Clientes por categoría</CardTitle></CardHeader>
          <CardContent style={{ height: 280 }}>
            {(data?.categorias.length ?? 0) === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data?.categorias}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#1E40AF" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="card-elevated border-0">
          <CardHeader><CardTitle className="text-base">Distribución</CardTitle></CardHeader>
          <CardContent style={{ height: 280 }}>
            {(data?.categorias.length ?? 0) === 0 ? (
              <p className="text-sm text-muted-foreground">Sin datos.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={data?.categorias} dataKey="value" nameKey="name" outerRadius={90} label>
                    {data?.categorias.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Legend />
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
