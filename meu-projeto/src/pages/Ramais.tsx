import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDadosApi } from '../hooks/useDadosApi';
import { CabecalhoPagina } from '../components/CabecalhoPagina';
import { MensagemErro } from '../components/MensagemErro';
import { MensagemEstado } from '../components/MensagemEstado';
import { contemTermo } from '../utils/texto';
import { contarItens, nomesDaEquipe, NUMERO_GERAL_SET, ramalCurto } from '../utils/formato';
import type { Ramal } from '../types';
import '../styles/shared.css';
import './Ramais.css';

type RamaisProps = {
  onBack: () => void;
};

export function Ramais({ onBack }: RamaisProps) {
  const [params] = useSearchParams();
  const [ramalSearch, setRamalSearch] = useState(params.get('q') || '');
  const [ramalCopiado, setRamalCopiado] = useState<string | null>(null);

  const {
    data: ramaisData,
    loading: ramaisLoading,
    error: ramaisError,
    recarregar: recarregarRamais
  } = useDadosApi<Ramal>('ramais');

  useEffect(() => {
    setRamalSearch(params.get('q') || '');
  }, [params]);

  const filteredRamais = ramaisData.filter((item) =>
    contemTermo(ramalSearch, item.setor, item.equipe, item.ramal, item.email)
  );

  const copiarRamal = async (valor: string) => {
    const texto = ramalCurto(valor) || valor;

    try {
      await navigator.clipboard.writeText(texto);
      setRamalCopiado(texto);
      window.setTimeout(() => setRamalCopiado((atual) => (atual === texto ? null : atual)), 2000);
    } catch {
      setRamalCopiado(null);
    }
  };

  return (
    <main className="wrap">
      <CabecalhoPagina
        icone="ramais.png"
        titulo="Lista de ramais"
        subtitulo="Telefones, equipes e e-mails dos setores da Secretaria."
        onBack={onBack}
      />

      <div className="panel pagina-filtros">
        <label className="campo-busca">
          <span className="sr-only">Buscar ramal</span>
          <input
            type="search"
            placeholder="Buscar por setor, pessoa, ramal ou e-mail..."
            value={ramalSearch}
            onChange={(e) => setRamalSearch(e.target.value)}
            className="campo"
          />
        </label>
      </div>

      {ramaisLoading ? (
        <MensagemEstado mensagem="Carregando lista de ramais..." />
      ) : ramaisError ? (
        <MensagemErro
          mensagem="Não foi possível carregar a lista de ramais."
          onTentarNovamente={recarregarRamais}
        />
      ) : filteredRamais.length === 0 ? (
        <MensagemEstado mensagem="Nenhum ramal encontrado." />
      ) : (
        <>
          <p className="eyebrow pagina-contador">
            {contarItens(filteredRamais.length, 'ramal', 'ramais')}
          </p>

          <div className="cards-grid">
            {filteredRamais.map((ramal, index) => {
              const curto = ramalCurto(ramal.ramal);
              const nomes = nomesDaEquipe(ramal.equipe);

              return (
                <div key={`${ramal.setor}-${index}`} className="ramal-card">
                  <h2 className="ramal-setor">{ramal.setor}</h2>

                  <p className="ramal-numero">
                    <span className="eyebrow">Ramal</span>
                    <strong>{curto || ramal.ramal || '-'}</strong>
                  </p>

                  <p className="ramal-geral">{NUMERO_GERAL_SET}</p>

                  {nomes.length > 0 && (
                    <ul className="ramal-nomes">
                      {nomes.map((nome) => (
                        <li key={nome}>{nome}</li>
                      ))}
                    </ul>
                  )}

                  {ramal.email && (
                    <a className="ramal-email" href={`mailto:${ramal.email}`}>
                      {ramal.email}
                    </a>
                  )}

                  {curto && (
                    <button
                      type="button"
                      className="btn-ghost btn-small ramal-copiar"
                      onClick={() => copiarRamal(ramal.ramal)}
                    >
                      {ramalCopiado === curto ? 'Ramal copiado' : 'Copiar ramal'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
