export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      archivos_nube: {
        Row: {
          archivo_path: string
          carpeta: string | null
          created_at: string
          id: string
          mime: string | null
          nombre: string
          tamano: number | null
          user_id: string
        }
        Insert: {
          archivo_path: string
          carpeta?: string | null
          created_at?: string
          id?: string
          mime?: string | null
          nombre: string
          tamano?: number | null
          user_id: string
        }
        Update: {
          archivo_path?: string
          carpeta?: string | null
          created_at?: string
          id?: string
          mime?: string | null
          nombre?: string
          tamano?: number | null
          user_id?: string
        }
        Relationships: []
      }
      citas: {
        Row: {
          cliente_id: string | null
          color: string
          created_at: string
          descripcion: string | null
          fecha: string
          id: string
          recordatorio: boolean
          titulo: string
          updated_at: string
          user_id: string
        }
        Insert: {
          cliente_id?: string | null
          color?: string
          created_at?: string
          descripcion?: string | null
          fecha: string
          id?: string
          recordatorio?: boolean
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          cliente_id?: string | null
          color?: string
          created_at?: string
          descripcion?: string | null
          fecha?: string
          id?: string
          recordatorio?: boolean
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "citas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          apellidos: string | null
          categoria: string | null
          created_at: string
          direccion: string | null
          dni_frontal_url: string | null
          dni_trasera_url: string | null
          email: string | null
          estado: string
          favorito: boolean
          fecha_alta: string
          fecha_nacimiento: string | null
          foto_url: string | null
          iban: string | null
          id: string
          nombre: string
          notas: string | null
          poblacion: string | null
          provincia: string | null
          telefono: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          apellidos?: string | null
          categoria?: string | null
          created_at?: string
          direccion?: string | null
          dni_frontal_url?: string | null
          dni_trasera_url?: string | null
          email?: string | null
          estado?: string
          favorito?: boolean
          fecha_alta?: string
          fecha_nacimiento?: string | null
          foto_url?: string | null
          iban?: string | null
          id?: string
          nombre: string
          notas?: string | null
          poblacion?: string | null
          provincia?: string | null
          telefono?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          apellidos?: string | null
          categoria?: string | null
          created_at?: string
          direccion?: string | null
          dni_frontal_url?: string | null
          dni_trasera_url?: string | null
          email?: string | null
          estado?: string
          favorito?: boolean
          fecha_alta?: string
          fecha_nacimiento?: string | null
          foto_url?: string | null
          iban?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          poblacion?: string | null
          provincia?: string | null
          telefono?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      contratistas: {
        Row: {
          cif: string | null
          created_at: string
          direccion: string | null
          email: string | null
          especialidad: string | null
          id: string
          nombre: string
          notas: string | null
          telefono: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cif?: string | null
          created_at?: string
          direccion?: string | null
          email?: string | null
          especialidad?: string | null
          id?: string
          nombre: string
          notas?: string | null
          telefono?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cif?: string | null
          created_at?: string
          direccion?: string | null
          email?: string | null
          especialidad?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          telefono?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      documentos: {
        Row: {
          archivo_path: string
          archivo_url: string
          cliente_id: string
          created_at: string
          descripcion: string | null
          fecha_subida: string
          id: string
          nombre_original: string | null
          user_id: string
        }
        Insert: {
          archivo_path: string
          archivo_url: string
          cliente_id: string
          created_at?: string
          descripcion?: string | null
          fecha_subida?: string
          id?: string
          nombre_original?: string | null
          user_id: string
        }
        Update: {
          archivo_path?: string
          archivo_url?: string
          cliente_id?: string
          created_at?: string
          descripcion?: string | null
          fecha_subida?: string
          id?: string
          nombre_original?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      empresa: {
        Row: {
          cif: string | null
          created_at: string
          direccion: string | null
          email: string | null
          iban: string | null
          id: string
          logo_url: string | null
          nombre: string
          poblacion: string | null
          provincia: string | null
          telefono: string | null
          updated_at: string
          user_id: string
          web: string | null
        }
        Insert: {
          cif?: string | null
          created_at?: string
          direccion?: string | null
          email?: string | null
          iban?: string | null
          id?: string
          logo_url?: string | null
          nombre?: string
          poblacion?: string | null
          provincia?: string | null
          telefono?: string | null
          updated_at?: string
          user_id: string
          web?: string | null
        }
        Update: {
          cif?: string | null
          created_at?: string
          direccion?: string | null
          email?: string | null
          iban?: string | null
          id?: string
          logo_url?: string | null
          nombre?: string
          poblacion?: string | null
          provincia?: string | null
          telefono?: string | null
          updated_at?: string
          user_id?: string
          web?: string | null
        }
        Relationships: []
      }
      entregas_cuenta: {
        Row: {
          cliente_id: string | null
          created_at: string
          fecha: string
          id: string
          importe: number
          metodo: string | null
          notas: string | null
          obra_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cliente_id?: string | null
          created_at?: string
          fecha?: string
          id?: string
          importe?: number
          metodo?: string | null
          notas?: string | null
          obra_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          fecha?: string
          id?: string
          importe?: number
          metodo?: string | null
          notas?: string | null
          obra_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "entregas_cuenta_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entregas_cuenta_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      movimientos: {
        Row: {
          categoria: string | null
          concepto: string
          created_at: string
          fecha: string
          id: string
          importe: number
          notas: string | null
          obra_id: string | null
          tipo: string
          updated_at: string
          user_id: string
        }
        Insert: {
          categoria?: string | null
          concepto: string
          created_at?: string
          fecha?: string
          id?: string
          importe?: number
          notas?: string | null
          obra_id?: string | null
          tipo?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          categoria?: string | null
          concepto?: string
          created_at?: string
          fecha?: string
          id?: string
          importe?: number
          notas?: string | null
          obra_id?: string | null
          tipo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "movimientos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      obras: {
        Row: {
          cliente_id: string | null
          created_at: string
          direccion: string | null
          estado: string
          fecha_fin: string | null
          fecha_inicio: string | null
          id: string
          nombre: string
          notas: string | null
          poblacion: string | null
          presupuesto_total: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          cliente_id?: string | null
          created_at?: string
          direccion?: string | null
          estado?: string
          fecha_fin?: string | null
          fecha_inicio?: string | null
          id?: string
          nombre: string
          notas?: string | null
          poblacion?: string | null
          presupuesto_total?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          direccion?: string | null
          estado?: string
          fecha_fin?: string | null
          fecha_inicio?: string | null
          id?: string
          nombre?: string
          notas?: string | null
          poblacion?: string | null
          presupuesto_total?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "obras_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      post_its: {
        Row: {
          color: string
          contenido: string
          created_at: string
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          color?: string
          contenido?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          contenido?: string
          created_at?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      presupuesto_items: {
        Row: {
          cantidad: number
          created_at: string
          descripcion: string
          id: string
          orden: number
          precio_unitario: number
          presupuesto_id: string
          total: number
          user_id: string
        }
        Insert: {
          cantidad?: number
          created_at?: string
          descripcion: string
          id?: string
          orden?: number
          precio_unitario?: number
          presupuesto_id: string
          total?: number
          user_id: string
        }
        Update: {
          cantidad?: number
          created_at?: string
          descripcion?: string
          id?: string
          orden?: number
          precio_unitario?: number
          presupuesto_id?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "presupuesto_items_presupuesto_id_fkey"
            columns: ["presupuesto_id"]
            isOneToOne: false
            referencedRelation: "presupuestos"
            referencedColumns: ["id"]
          },
        ]
      }
      presupuestos: {
        Row: {
          cliente_id: string | null
          created_at: string
          estado: string
          fecha: string
          id: string
          iva_porcentaje: number
          notas: string | null
          numero: string | null
          obra_id: string | null
          subtotal: number
          total: number
          updated_at: string
          user_id: string
        }
        Insert: {
          cliente_id?: string | null
          created_at?: string
          estado?: string
          fecha?: string
          id?: string
          iva_porcentaje?: number
          notas?: string | null
          numero?: string | null
          obra_id?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          cliente_id?: string | null
          created_at?: string
          estado?: string
          fecha?: string
          id?: string
          iva_porcentaje?: number
          notas?: string | null
          numero?: string | null
          obra_id?: string | null
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "presupuestos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "presupuestos_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      tareas: {
        Row: {
          completada: boolean
          created_at: string
          descripcion: string | null
          fecha_limite: string | null
          id: string
          obra_id: string | null
          prioridad: string
          titulo: string
          updated_at: string
          user_id: string
        }
        Insert: {
          completada?: boolean
          created_at?: string
          descripcion?: string | null
          fecha_limite?: string | null
          id?: string
          obra_id?: string | null
          prioridad?: string
          titulo: string
          updated_at?: string
          user_id: string
        }
        Update: {
          completada?: boolean
          created_at?: string
          descripcion?: string | null
          fecha_limite?: string | null
          id?: string
          obra_id?: string | null
          prioridad?: string
          titulo?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tareas_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
