import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { useAuth } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Toaster } from "@/components/ui/sonner";
import { AlertCircle, Briefcase, CheckCircle2, Chrome, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Acceso · Agenda Profesional" },
      { name: "description", content: "Inicia sesión o crea tu cuenta en Agenda Profesional." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  useEffect(() => {
    if (!loading && user) navigate({ to: "/", replace: true });
  }, [user, loading, navigate]);

  if (loading || user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const validateForm = () => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) return "Introduce un email válido.";
    if (password.length < 6) return "La contraseña debe tener al menos 6 caracteres.";
    return "";
  };

  const showError = (message: string) => {
    setFormError(message);
    setFormSuccess("");
    toast.error(message);
  };

  const goToDashboard = () => {
    navigate({ to: "/", replace: true });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");

    const validationError = validateForm();
    if (validationError) {
      showError(validationError);
      return;
    }

    setBusy(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (error) throw error;
        setFormSuccess("Sesión iniciada correctamente.");
        toast.success("Bienvenido de nuevo");
        goToDashboard();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) {
          const { error: signInError } = await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });
          if (signInError) throw signInError;
        }
        setFormSuccess("Cuenta creada correctamente.");
        toast.success("Cuenta creada correctamente");
        goToDashboard();
      }
    } catch (err) {
      showError(err instanceof Error ? err.message : "Error de acceso");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setFormError("");
    setFormSuccess("");
    setGoogleBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });

      if (result.redirected) return;
      if (result.error) throw result.error;

      const { data } = await supabase.auth.getSession();
      if (!data.session) throw new Error("No se pudo crear la sesión con Google.");

      setFormSuccess("Sesión iniciada con Google.");
      toast.success("Sesión iniciada con Google");
      goToDashboard();
    } catch (err) {
      showError(err instanceof Error ? err.message : "Error al iniciar sesión con Google");
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-background via-background to-accent/30">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg mb-4">
            <Briefcase className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">Agenda Profesional</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestiona tus clientes, documentos y citas
          </p>
        </div>
        <Card className="card-elevated border-0">
          <CardHeader>
            <CardTitle>{mode === "login" ? "Iniciar sesión" : "Crear cuenta"}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4" noValidate>
              {formError ? (
                <div className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              ) : null}
              {formSuccess ? (
                <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formSuccess}</span>
                </div>
              ) : null}
              <Button type="button" variant="outline" className="w-full" disabled={busy || googleBusy} onClick={handleGoogleSignIn}>
                {googleBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Chrome className="h-4 w-4" />}
                Iniciar sesión con Google
              </Button>
              <div className="flex items-center gap-3">
                <Separator className="flex-1" />
                <span className="text-xs text-muted-foreground">o</span>
                <Separator className="flex-1" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} placeholder="tu@email.com" autoComplete="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Contraseña</Label>
                <Input id="password" type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete={mode === "login" ? "current-password" : "new-password"} />
              </div>
              <Button type="submit" className="w-full" disabled={busy || googleBusy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {busy ? "Procesando..." : mode === "login" ? "Entrar" : "Registrarme"}
              </Button>
              <button type="button" onClick={() => {
                setMode(mode === "login" ? "signup" : "login");
                setFormError("");
                setFormSuccess("");
              }}
                className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors">
                {mode === "login"
                  ? "¿No tienes cuenta? Crear una"
                  : "¿Ya tienes cuenta? Inicia sesión"}
              </button>
            </form>
          </CardContent>
        </Card>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
