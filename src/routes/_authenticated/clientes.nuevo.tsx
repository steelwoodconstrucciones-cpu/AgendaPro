import { createFileRoute, Link } from "@tanstack/react-router";
import { ClienteForm } from "@/components/cliente-form";
import { useAuth } from "@/hooks/use-auth";
import { ChevronLeft } from "lucide-react";

export const Route = createFileRoute("/_authenticated/clientes/nuevo")({
  head: () => ({ meta: [{ title: "Nuevo cliente · Agenda Profesional" }] }),
  component: NuevoCliente,
});

function NuevoCliente() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link to="/clientes" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="h-4 w-4 mr-1" /> Volver
        </Link>
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight mt-2">Nuevo cliente</h1>
      </div>
      <ClienteForm userId={user.id} />
    </div>
  );
}
