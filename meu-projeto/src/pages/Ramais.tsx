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
    <main className="pagina">
      <CabecalhoPagina titulo="📞 Lista de Ramais Internos" onBack={onBack} />

      <div className="ramais-busca">
        <input
          type="text"
          placeholder="Buscar por setor, pessoa ou ramal..."
          value={ramalSearch}
          onChange={(e) => setRamalSearch(e.target.value)}
          className="ramais-busca-input"
        />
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
        <div className="cards-grid">
          {filteredRamais.map((ramal, index) => (
            <div key={index} className="ramal-card">
              <h3 className="ramal-setor">{ramal.setor}</h3>

              <p className="ramal-numero">Ramal: {ramal.ramal}</p>

              <p className="ramal-equipe">Equipe: {ramal.equipe}</p>

              <p className="ramal-email">{ramal.email}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
