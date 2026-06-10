import { useState, type FormEvent } from 'react';
import { PageContent } from '@/components/PageContent';
import { CNPJInput, CPFInput } from '@/components/forms/BrazilianInputs';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useEmpresa } from '@/contexts/EmpresaContext';
import { criarEmpresa } from '@/lib/empresas';
import { formatEmpresaLabel } from '@/lib/multiEmpresa';

export default function Empresas() {
  const { empresas, empresaAtiva } = useEmpresa();
  const [tipo, setTipo] = useState<'PJ' | 'PF'>('PJ');
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setErro(null);
    setMensagem(null);

    try {
      await criarEmpresa({
        nome: String(form.get('nome')),
        tipo,
        documento: String(form.get('documento')),
      });
      setMensagem('Empresa cadastrada com sucesso. Atualize a página para recarregar a lista de empresas.');
      event.currentTarget.reset();
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Erro ao cadastrar empresa.');
    }
  }

  return (
    <PageContent
      title="Empresas"
      description="Cadastro de CNPJs e estruturas PF com validação brasileira e limite comercial."
    >
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground">
          Empresa ativa: {empresaAtiva?.nome ?? '—'} · Total: {empresas.length}
        </p>

        {mensagem ? <p className="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-700">{mensagem}</p> : null}
        {erro ? <p className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{erro}</p> : null}

        <form onSubmit={(event) => void onSubmit(event)} className="grid gap-4 rounded-lg border p-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome / Razão social</Label>
            <Input id="nome" name="nome" required placeholder="Ex.: Clivus Tecnologia" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo</Label>
            <select
              id="tipo"
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={tipo}
              onChange={(event) => setTipo(event.target.value as 'PJ' | 'PF')}
            >
              <option value="PJ">Pessoa jurídica / CNPJ</option>
              <option value="PF">Pessoa física / CPF</option>
            </select>
          </div>
          <div className="md:col-span-2">
            {tipo === 'PJ' ? (
              <CNPJInput name="documento" label="CNPJ" required placeholder="00.000.000/0000-00" />
            ) : (
              <CPFInput name="documento" label="CPF" required placeholder="000.000.000-00" />
            )}
          </div>
          <Button type="submit" className="md:col-span-2">Cadastrar empresa</Button>
        </form>

        <div className="grid gap-3 md:grid-cols-2">
          {empresas.map((empresa) => (
            <Card key={empresa.id}>
              <CardContent className="p-4">
                <p className="font-medium">{empresa.nome}</p>
                <p className="text-sm text-muted-foreground">{formatEmpresaLabel(empresa)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </PageContent>
  );
}
