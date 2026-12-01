import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AnioEscolar,
  Asignatura,
  AsignaturaPeriodo,
  Calificacion,
  Colegio,
  Perfil,
  Periodo,
} from '../types';

export interface Database {
  public: {
    Tables: {
      perfiles: {
        Row: Perfil;
        Insert: Partial<Perfil> & Pick<Perfil, 'nombre' | 'correo'>;
        Update: Partial<Perfil>;
      };
      colegios: {
        Row: Colegio;
        Insert: Omit<Colegio, 'id'> & { id?: string };
        Update: Partial<Colegio>;
      };
      anios_escolares: {
        Row: AnioEscolar;
        Insert: Omit<AnioEscolar, 'id'> & { id?: string };
        Update: Partial<AnioEscolar>;
      };
      periodos: {
        Row: Periodo;
        Insert: Omit<Periodo, 'id'> & { id?: string };
        Update: Partial<Periodo>;
      };
      asignaturas: {
        Row: Asignatura;
        Insert: Omit<Asignatura, 'id'> & { id?: string };
        Update: Partial<Asignatura>;
      };
      asignatura_periodos: {
        Row: AsignaturaPeriodo;
        Insert: Omit<AsignaturaPeriodo, 'id'> & { id?: string };
        Update: Partial<AsignaturaPeriodo>;
      };
      calificaciones: {
        Row: Calificacion;
        Insert: Omit<Calificacion, 'id'> & { id?: string };
        Update: Partial<Calificacion>;
      };
    };
  };
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseUrl.trim().length > 0 && supabasePublishableKey && supabasePublishableKey.trim().length > 0
);

export const supabase: SupabaseClient<Database> | null = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl!.trim(), supabasePublishableKey!.trim())
  : null;
