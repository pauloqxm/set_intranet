import { useState } from 'react';
import { BANNER_ESQUERDA_SUPERIOR } from '../constants';
import { CabecalhoPagina } from '../components/CabecalhoPagina';
import { MensagemErro } from '../components/MensagemErro';
import { MensagemEstado } from '../components/MensagemEstado';
import { contemTermo } from '../utils/texto';
import { urlDeImagem } from '../utils/imagens';
import {
  compararPorData,
  diaEMesAtuais,
  fazAniversarioNoDia,
  fazAniversarioNoMes,
  formatarDiaMes
} from '../utils/aniversario';
import type { Aniversariante } from '../types';
import '../styles/shared.css';
import './Aniversariantes.css';

const MESES_DO_ANO = [
  { valor: '1', nome: 'Janeiro' },
  { valor: '2', nome: 'Fevereiro' },
  { valor: '3', nome: 'Março' },
  { valor: '4', nome: 'Abril' },
  { valor: '5', nome: 'Maio' },
  { valor: '6', nome: 'Junho' },
  { valor: '7', nome: 'Julho' },
  { valor: '8', nome: 'Agosto' },
  { valor: '9', nome: 'Setembro' },
  { valor: '10', nome: 'Outubro' },
  { valor: '11', nome: 'Novembro' },
  { valor: '12', nome: 'Dezembro' }
];

type AniversariantesProps = {
  aniversariantesData: Aniversariante[];
  aniversariantesLoading: boolean;
  aniversariantesError: boolean;
  onRecarregarAniversariantes: () => void;
  onBack: () => void;
};

export function Aniversariantes({
  aniversariantesData,
  aniversariantesLoading,
  aniversariantesError,
  onRecarregarAniversariantes,
  onBack
}: AniversariantesProps) {
  const [aniversarianteSearch, setAniversarianteSearch] = useState('');
  const [aniversarianteMesFiltro, setAniversarianteMesFiltro] = useState('TODOS');

  const { dia: diaAtual, mes: mesAtual } = diaEMesAtuais();

  const filteredAniversariantes = aniversariantesData
    .filter((person) => {
      const correspondeNome = contemTermo(aniversarianteSearch, person.name);

      const correspondeMes =
        aniversarianteMesFiltro === 'TODOS' ||
        fazAniversarioNoMes(person, Number(aniversarianteMesFiltro));

      return correspondeNome && correspondeMes;
    })
    .sort(compararPorData);

  return (
    <main className="pagina">
      <CabecalhoPagina titulo="🎉 Todos os Aniversariantes" onBack={onBack} />

      {/* BARRA DE BUSCA E FILTRO */}
      <div className="aniversariante-search-panel">

        <div className="aniversariante-search-wrapper">
          <div className="aniversariante-search-campo">
            <span className="aniversariante-search-icon">
              🔍
            </span>

            <input
              type="text"
              placeholder="Buscar aniversariante..."
              value={aniversarianteSearch}
              onChange={(e) => setAniversarianteSearch(e.target.value)}
              className="aniversariante-search-input"
            />

            {aniversarianteSearch && (
              <button
                type="button"
                onClick={() => setAniversarianteSearch('')}
                aria-label="Limpar busca"
                className="aniversariante-limpar-busca"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <select
          value={aniversarianteMesFiltro}
          onChange={(e) => setAniversarianteMesFiltro(e.target.value)}
          className="aniversariante-mes-select"
        >
          <option value="TODOS">Todos os meses</option>

          {MESES_DO_ANO.map((mes) => (
            <option key={mes.valor} value={mes.valor}>
              {mes.nome}
            </option>
          ))}
        </select>

      </div>

      {aniversariantesLoading ? (
        <MensagemEstado mensagem="Carregando aniversariantes..." />
      ) : aniversariantesError ? (
        <MensagemErro
          mensagem="Não foi possível carregar os aniversariantes."
          onTentarNovamente={onRecarregarAniversariantes}
        />
      ) : filteredAniversariantes.length === 0 ? (
        <MensagemEstado mensagem="Nenhum aniversariante encontrado." />
      ) : (
        <div className="cards-grid">
          {filteredAniversariantes.map((person) => {
            const isHoje = fazAniversarioNoDia(person, diaAtual, mesAtual);

            return (
              <div
                key={person.id}
                className={isHoje ? 'ramal-card aniversariante-card hoje' : 'ramal-card aniversariante-card'}
              >
                <img
                  src={
                    person.image?.trim()
                      ? urlDeImagem(person.image)
                      : BANNER_ESQUERDA_SUPERIOR
                  }
                  alt={`Foto de ${person.name}`}
                  onError={(e) => {
                    e.currentTarget.src = BANNER_ESQUERDA_SUPERIOR;
                  }}
                  className="aniversariante-foto"
                />

                <div>
                  <h3 className="aniversariante-nome">
                    {person.name}
                  </h3>

                  <p className="aniversariante-data">
                    🎂 {formatarDiaMes(person)}

                    {isHoje && (
                      <span className="selo-hoje">🎂 HOJE</span>
                    )}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
