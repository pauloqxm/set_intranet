import { useState } from 'react';
import { useDadosApi } from '../hooks/useDadosApi';
import { CabecalhoPagina } from '../components/CabecalhoPagina';
import { MensagemErro } from '../components/MensagemErro';
import { MensagemEstado } from '../components/MensagemEstado';
import { contemTermo } from '../utils/texto';
import type { Ramal } from '../types';
import '../styles/shared.css';
import './Ramais.css';

type RamaisProps = {
  onBack: () => void;
};

export function Ramais({ onBack }: RamaisProps) {
  const [ramalSearch, setRamalSearch] = useState('');

  const {
    data: ramaisData,
    loading: ramaisLoading,
    error: ramaisError,
    recarregar: recarregarRamais
  } = useDadosApi<Ramal>('ramais');

  const filteredRamais = ramaisData.filter(item =>
    contemTermo(ramalSearch, item.setor, item.equipe, item.ramal, item.email)
  );

  return (
    <main className="wrap">
      <CabecalhoPagina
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
            {filteredRamais.length} ramal(is) encontrado(s)
          </p>

          <div className="cards-grid">
            {filteredRamais.map((ramal, index) => (
              <div key={index} className="ramal-card">
                <h3 className="ramal-setor">{ramal.setor}</h3>

                <p className="ramal-numero">
                  <span className="eyebrow">Ramal</span>
                  <strong>{ramal.ramal || '—'}</strong>
                </p>

                {ramal.equipe && <p className="ramal-equipe">{ramal.equipe}</p>}

                {ramal.email && (
                  <a className="ramal-email" href={`mailto:${ramal.email}`}>
                    {ramal.email}
                  </a>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
