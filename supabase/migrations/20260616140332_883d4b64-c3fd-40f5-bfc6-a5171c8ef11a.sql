
-- OBRAS
CREATE TABLE public.obras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  cliente_id uuid REFERENCES public.clientes(id) ON DELETE SET NULL,
  nombre text NOT NULL,
  direccion text,
  poblacion text,
  estado text NOT NULL DEFAULT 'activa',
  fecha_inicio date,
  fecha_fin date,
  presupuesto_total numeric(12,2) DEFAULT 0,
  notas text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.obras TO authenticated;
GRANT ALL ON public.obras TO service_role;
ALTER TABLE public.obras ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own obras" ON public.obras FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_obras_updated BEFORE UPDATE ON public.obras FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- TAREAS
CREATE TABLE public.tareas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  obra_id uuid REFERENCES public.obras(id) ON DELETE SET NULL,
  titulo text NOT NULL,
  descripcion text,
  completada boolean NOT NULL DEFAULT false,
  prioridad text NOT NULL DEFAULT 'media',
  fecha_limite date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tareas TO authenticated;
GRANT ALL ON public.tareas TO service_role;
ALTER TABLE public.tareas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own tareas" ON public.tareas FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_tareas_updated BEFORE UPDATE ON public.tareas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- CONTRATISTAS
CREATE TABLE public.contratistas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  nombre text NOT NULL,
  especialidad text,
  telefono text,
  email text,
  direccion text,
  cif text,
  notas text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contratistas TO authenticated;
GRANT ALL ON public.contratistas TO service_role;
ALTER TABLE public.contratistas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own contratistas" ON public.contratistas FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_contratistas_updated BEFORE UPDATE ON public.contratistas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PRESUPUESTOS
CREATE TABLE public.presupuestos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  cliente_id uuid REFERENCES public.clientes(id) ON DELETE SET NULL,
  obra_id uuid REFERENCES public.obras(id) ON DELETE SET NULL,
  numero text,
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  estado text NOT NULL DEFAULT 'borrador',
  subtotal numeric(12,2) NOT NULL DEFAULT 0,
  iva_porcentaje numeric(5,2) NOT NULL DEFAULT 21,
  total numeric(12,2) NOT NULL DEFAULT 0,
  notas text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.presupuestos TO authenticated;
GRANT ALL ON public.presupuestos TO service_role;
ALTER TABLE public.presupuestos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own presupuestos" ON public.presupuestos FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_presupuestos_updated BEFORE UPDATE ON public.presupuestos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PRESUPUESTO ITEMS
CREATE TABLE public.presupuesto_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  presupuesto_id uuid NOT NULL REFERENCES public.presupuestos(id) ON DELETE CASCADE,
  descripcion text NOT NULL,
  cantidad numeric(12,2) NOT NULL DEFAULT 1,
  precio_unitario numeric(12,2) NOT NULL DEFAULT 0,
  total numeric(12,2) NOT NULL DEFAULT 0,
  orden int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.presupuesto_items TO authenticated;
GRANT ALL ON public.presupuesto_items TO service_role;
ALTER TABLE public.presupuesto_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own presupuesto_items" ON public.presupuesto_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- MOVIMIENTOS
CREATE TABLE public.movimientos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  obra_id uuid REFERENCES public.obras(id) ON DELETE SET NULL,
  tipo text NOT NULL DEFAULT 'gasto',
  concepto text NOT NULL,
  importe numeric(12,2) NOT NULL DEFAULT 0,
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  categoria text,
  notas text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.movimientos TO authenticated;
GRANT ALL ON public.movimientos TO service_role;
ALTER TABLE public.movimientos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own movimientos" ON public.movimientos FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_movimientos_updated BEFORE UPDATE ON public.movimientos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ENTREGAS A CUENTA
CREATE TABLE public.entregas_cuenta (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  cliente_id uuid REFERENCES public.clientes(id) ON DELETE SET NULL,
  obra_id uuid REFERENCES public.obras(id) ON DELETE SET NULL,
  importe numeric(12,2) NOT NULL DEFAULT 0,
  fecha date NOT NULL DEFAULT CURRENT_DATE,
  metodo text,
  notas text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.entregas_cuenta TO authenticated;
GRANT ALL ON public.entregas_cuenta TO service_role;
ALTER TABLE public.entregas_cuenta ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own entregas_cuenta" ON public.entregas_cuenta FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_entregas_updated BEFORE UPDATE ON public.entregas_cuenta FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ARCHIVOS NUBE
CREATE TABLE public.archivos_nube (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  nombre text NOT NULL,
  archivo_path text NOT NULL,
  carpeta text DEFAULT 'general',
  tamano bigint,
  mime text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.archivos_nube TO authenticated;
GRANT ALL ON public.archivos_nube TO service_role;
ALTER TABLE public.archivos_nube ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own archivos_nube" ON public.archivos_nube FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- POST ITS
CREATE TABLE public.post_its (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  contenido text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT '#FEF3C7',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.post_its TO authenticated;
GRANT ALL ON public.post_its TO service_role;
ALTER TABLE public.post_its ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own post_its" ON public.post_its FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_postits_updated BEFORE UPDATE ON public.post_its FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- EMPRESA
CREATE TABLE public.empresa (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE,
  nombre text NOT NULL DEFAULT '',
  cif text,
  direccion text,
  poblacion text,
  provincia text,
  telefono text,
  email text,
  web text,
  iban text,
  logo_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.empresa TO authenticated;
GRANT ALL ON public.empresa TO service_role;
ALTER TABLE public.empresa ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own empresa" ON public.empresa FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_empresa_updated BEFORE UPDATE ON public.empresa FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
