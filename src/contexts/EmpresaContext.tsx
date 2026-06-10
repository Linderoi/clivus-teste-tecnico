import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

import type { Empresa } from '@/lib/multiEmpresa';

export type { Empresa };

const STORAGE_ACTIVE = 'clivus:empresa-ativa';
const STORAGE_SELECTED = 'clivus:empresas-selecionadas';

const demoEmpresas: Empresa[] = [
  { id: 'demo-1', nome: 'Clivus Demo PJ', tipo: 'PJ', documento: '12.345.678/0001-90' },
  { id: 'demo-2', nome: 'Clivus Demo PF', tipo: 'PF', documento: '123.456.789-09' },
];

type EmpresaContextValue = {
  empresas: Empresa[];
  empresaAtiva: Empresa | null;
  empresasSelecionadas: string[];
  loading: boolean;
  setEmpresaAtiva: (id: string) => void;
  toggleEmpresaSelecionada: (id: string) => void;
  clearEmpresasSelecionadas: () => void;
  setEmpresasSelecionadas: (ids: string[]) => void;
};

const EmpresaContext = createContext<EmpresaContextValue | undefined>(undefined);

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* ignore quota errors */
  }
}

export function EmpresaProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [empresas, setEmpresas] = useState<Empresa[]>(demoEmpresas);
  const [empresaAtiva, setEmpresaAtivaState] = useState<Empresa | null>(demoEmpresas[0] ?? null);
  const [empresasSelecionadas, setEmpresasSelecionadasState] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const storedActive = readStorage(STORAGE_ACTIVE);
    const storedSelected = readStorage(STORAGE_SELECTED);
    if (storedActive) {
      const found = empresas.find((e) => e.id === storedActive);
      if (found) setEmpresaAtivaState(found);
    }
    if (storedSelected) {
      try {
        const parsed = JSON.parse(storedSelected) as string[];
        if (Array.isArray(parsed)) setEmpresasSelecionadasState(parsed);
      } catch {
        /* invalid json */
      }
    }
  }, [empresas]);

  useEffect(() => {
    if (!supabase || !user) return;

    let mounted = true;
    setLoading(true);

    void (async () => {
      const client = supabase;
      const { data, error } = await client
        .from('empresas')
        .select('id, nome, tipo, documento')
        .order('nome');

      if (!mounted) return;

      if (!error && data && data.length > 0) {
        const mapped: Empresa[] = data.map((row) => ({
          id: row.id,
          nome: row.nome,
          tipo: row.tipo,
          documento: row.documento,
        }));
        setEmpresas(mapped);
        setEmpresaAtivaState((current) => current ?? mapped[0] ?? null);
      }
      setLoading(false);
    })();

    return () => {
      mounted = false;
    };
  }, [user]);

  const setEmpresaAtiva = useCallback(
    (id: string) => {
      const found = empresas.find((e) => e.id === id) ?? null;
      setEmpresaAtivaState(found);
      if (found) writeStorage(STORAGE_ACTIVE, found.id);
    },
    [empresas],
  );

  const setEmpresasSelecionadas = useCallback((ids: string[]) => {
    setEmpresasSelecionadasState(ids);
    writeStorage(STORAGE_SELECTED, JSON.stringify(ids));
  }, []);

  const toggleEmpresaSelecionada = useCallback((id: string) => {
    setEmpresasSelecionadasState((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      writeStorage(STORAGE_SELECTED, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearEmpresasSelecionadas = useCallback(() => {
    setEmpresasSelecionadas([]);
  }, [setEmpresasSelecionadas]);

  const value = useMemo<EmpresaContextValue>(
    () => ({
      empresas,
      empresaAtiva,
      empresasSelecionadas,
      loading,
      setEmpresaAtiva,
      toggleEmpresaSelecionada,
      clearEmpresasSelecionadas,
      setEmpresasSelecionadas,
    }),
    [
      empresas,
      empresaAtiva,
      empresasSelecionadas,
      loading,
      setEmpresaAtiva,
      toggleEmpresaSelecionada,
      clearEmpresasSelecionadas,
      setEmpresasSelecionadas,
    ],
  );

  return <EmpresaContext.Provider value={value}>{children}</EmpresaContext.Provider>;
}

export function useEmpresa(): EmpresaContextValue {
  const ctx = useContext(EmpresaContext);
  if (!ctx) {
    throw new Error('useEmpresa must be used within EmpresaProvider');
  }
  return ctx;
}
