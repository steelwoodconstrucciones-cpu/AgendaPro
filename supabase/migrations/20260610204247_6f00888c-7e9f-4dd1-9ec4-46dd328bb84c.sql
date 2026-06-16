
-- Trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- CLIENTES
CREATE TABLE public.clientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  apellidos TEXT,
  telefono TEXT,
  email TEXT,
  direccion TEXT,
  poblacion TEXT,
  provincia TEXT,
  fecha_alta DATE NOT NULL DEFAULT CURRENT_DATE,
  notas TEXT,
  categoria TEXT,
  estado TEXT NOT NULL DEFAULT 'activo',
  favorito BOOLEAN NOT NULL DEFAULT false,
  foto_url TEXT,
  dni_frontal_url TEXT,
  dni_trasera_url TEXT,
  iban TEXT,
  fecha_nacimiento DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.clientes TO authenticated;
GRANT ALL ON public.clientes TO service_role;
ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own clientes" ON public.clientes FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_clientes_upd BEFORE UPDATE ON public.clientes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_clientes_user ON public.clientes(user_id);

-- DOCUMENTOS
CREATE TABLE public.documentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  cliente_id UUID NOT NULL REFERENCES public.clientes ON DELETE CASCADE,
  archivo_url TEXT NOT NULL,
  archivo_path TEXT NOT NULL,
  nombre_original TEXT,
  descripcion TEXT,
  fecha_subida TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.documentos TO authenticated;
GRANT ALL ON public.documentos TO service_role;
ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own documentos" ON public.documentos FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX idx_documentos_cliente ON public.documentos(cliente_id);

-- CITAS
CREATE TABLE public.citas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  cliente_id UUID REFERENCES public.clientes ON DELETE SET NULL,
  fecha TIMESTAMPTZ NOT NULL,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  recordatorio BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.citas TO authenticated;
GRANT ALL ON public.citas TO service_role;
ALTER TABLE public.citas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own citas" ON public.citas FOR ALL
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_citas_upd BEFORE UPDATE ON public.citas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE INDEX idx_citas_user_fecha ON public.citas(user_id, fecha);
