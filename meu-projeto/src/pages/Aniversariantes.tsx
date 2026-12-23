import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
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
  const { dia: diaAtual, mes: mesAtual } = diaEMesAtuais();
  const [params] = useSearchParams();
  const termoInicial = params.get('q') || '';

  const [aniversarianteSearch, setAniversarianteSearch] = useState(termoInicial);
  const [aniversarianteMesFiltro, setAniversarianteMesFiltro] = useState(
    termoInicial ? 'TODOS' : String(mesAtual)
  );

  useEffect(() => {
    const termo = params.get('q') || '';
    setAniversarianteSearch(termo);
    if (termo) {
      setAniversarianteMesFiltro('TODOS');
    }
  }, [params]);

  const correspondemABusca = aniversariantesData.filter((person) =>
    contemTermo(aniversarianteSearch, person.name)
  );

  const totalPorMes = (mes: string) =>
    correspondemABusca.filter((person) => fazAniversarioNoMes(person, Number(mes))).length;

  const blocosDeMeses = MESES_DO_ANO
    .filter((mes) => aniversarianteMesFiltro === 'TODOS' || mes.valor === aniversarianteMesFiltro)
    .map((mes) => ({
      ...mes,
      pessoas: correspondemABusca
        .filter((person) => fazAniversarioNoMes(person, Number(mes.valor)))
        .sort(compararPorData)
    }))
    .filter((mes) => mes.pessoas.length > 0);

  return (
    <main className="wrap">
      <CabecalhoPagina
        icone="aniversarios.png"
        titulo="Aniversariantes"
        subtitulo="Todos os aniversariantes da Secretaria, mês a mês."
        onBack={onBack}
      />

      <div className="panel pagina-filtros">
        <label className="campo-busca">
          <span className="sr-only">Buscar aniversariante</span>
          <input
            type="text"
            placeholder="Buscar aniversariante..."
            value={aniversarianteSearch}
            onChange={(e) => setAniversarianteSearch(e.target.value)}
            className="campo aniversariante-search-input"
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
        </label>

        <button
          type="button"
          className={aniversarianteMesFiltro === 'TODOS' ? 'chip is-on' : 'chip'}
          aria-pressed={aniversarianteMesFiltro === 'TODOS'}
          onClick={() => setAniversarianteMesFiltro('TODOS')}
        >
          Todos os meses ({correspondemABusca.length})
        </button>

        <div className="meses-grade" role="group" aria-label="Filtrar por mês">
          {MESES_DO_ANO.map((mes) => {
            const total = totalPorMes(mes.valor);
            const selecionado = aniversarianteMesFiltro === mes.valor;
            const classes = [
              'mes-bloco',
              selecionado && 'is-on',
              Number(mes.valor) === mesAtual && 'is-atual',
              total === 0 && 'is-vazio'
            ].filter(Boolean).join(' ');

            return (
              <button
                key={mes.valor}
                type="button"
                className={classes}
                aria-pressed={selecionado}
                aria-label={`${mes.nome}: ${total} aniversariante${total === 1 ? '' : 's'}`}
                onClick={() => setAniversarianteMesFiltro(mes.valor)}
              >
                <span className="mes-bloco-nome">{mes.nome.slice(0, 3)}</span>
                <span className="mes-bloco-total">{total}</span>
                {Number(mes.valor) === mesAtual && (
                  <span className="mes-bloco-selo">Mês atual</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {aniversariantesLoading ? (
        <MensagemEstado mensagem="Carregando aniversariantes..." />
      ) : aniversariantesError ? (
        <MensagemErro
          mensagem="Não foi possível carregar os aniversariantes."
          onTentarNovamente={onRecarregarAniversariantes}
        />
      ) : blocosDeMeses.length === 0 ? (
        <MensagemEstado mensagem="Nenhum aniversariante encontrado." />
      ) : (
        blocosDeMeses.map((mes) => (
          <section key={mes.valor} className="panel mes-secao">
            <header className="mes-secao-cabecalho">
              <h2 className="mes-secao-titulo">{mes.nome}</h2>
              <span className="badge badge-ok">
                {mes.pessoas.length} aniversariante{mes.pessoas.length === 1 ? '' : 's'}
              </span>
            </header>

            <div className="cards-grid">
              {mes.pessoas.map((person) => {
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
                        {formatarDiaMes(person)}

                        {isHoje && (
                          <span className="selo-hoje">Hoje</span>
                        )}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))
      )}
    </main>
  );
}
