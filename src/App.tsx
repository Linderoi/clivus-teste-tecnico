import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { AuthProvider } from '@/contexts/AuthContext';
import { EmpresaProvider } from '@/contexts/EmpresaContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import Agenda from '@/pages/Agenda';
import Alertas from '@/pages/Alertas';
import Assinatura from '@/pages/Assinatura';
import Auth from '@/pages/Auth';
import BI from '@/pages/BI';
import Conciliacao from '@/pages/Conciliacao';
import Conta from '@/pages/Conta';
import ContasPagar from '@/pages/ContasPagar';
import ContasReceber from '@/pages/ContasReceber';
import DRE from '@/pages/DRE';
import Empresas from '@/pages/Empresas';
import FluxoCaixa from '@/pages/FluxoCaixa';
import Funcionarios from '@/pages/Funcionarios';
import Gateways from '@/pages/Gateways';
import Index from '@/pages/Index';
import Investimentos from '@/pages/Investimentos';
import Lancamentos from '@/pages/Lancamentos';
import Landing from '@/pages/Landing';
import Loja from '@/pages/Loja';
import NotFound from '@/pages/NotFound';
import Pessoas from '@/pages/Pessoas';
import Planejamento from '@/pages/Planejamento';
import PlanoAddons from '@/pages/PlanoAddons';
import Planos from '@/pages/Planos';
import Produtos from '@/pages/Produtos';
import Projetos from '@/pages/Projetos';
import Regras from '@/pages/Regras';
import Tarefas from '@/pages/Tarefas';
import Usuarios from '@/pages/Usuarios';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/auth" element={<Auth />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Index />} />
        <Route path="/lancamentos" element={<Lancamentos />} />
        <Route path="/fluxo-caixa" element={<FluxoCaixa />} />
        <Route path="/dre" element={<DRE />} />
        <Route path="/bi" element={<BI />} />
        <Route path="/empresas" element={<Empresas />} />
        <Route path="/pessoas" element={<Pessoas />} />
        <Route path="/contas-pagar" element={<ContasPagar />} />
        <Route path="/contas-receber" element={<ContasReceber />} />
        <Route path="/conciliacao" element={<Conciliacao />} />
        <Route path="/produtos" element={<Produtos />} />
        <Route path="/projetos" element={<Projetos />} />
        <Route path="/tarefas" element={<Tarefas />} />
        <Route path="/funcionarios" element={<Funcionarios />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/planejamento" element={<Planejamento />} />
        <Route path="/investimentos" element={<Investimentos />} />
        <Route path="/alertas" element={<Alertas />} />
        <Route path="/regras" element={<Regras />} />
        <Route path="/assinatura" element={<Assinatura />} />
        <Route path="/loja" element={<Loja />} />
        <Route path="/planos" element={<Planos />} />
        <Route path="/plano-addons" element={<PlanoAddons />} />
        <Route path="/gateways" element={<Gateways />} />
        <Route path="/usuarios" element={<Usuarios />} />
        <Route path="/conta" element={<Conta />} />
        </Route>
      </Route>
      <Route path="/app" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <EmpresaProvider>
              <AppRoutes />
            </EmpresaProvider>
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
