import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDadosApi } from '../hooks/useDadosApi';
import { CabecalhoPagina } from '../components/CabecalhoPagina';
import { MensagemErro } from '../components/MensagemErro';
import { MensagemEstado } from '../components/MensagemEstado';
import { contemTermo } from '../utils/texto';
import { contarItens, FILTROS_DOCUMENTO, tipoDocumentoPadrao, tituloExibicao } from '../utils/formato';
import type { Documento } from '../types';
import '../styles/shared.css';
import './Documentos.css';

type DocumentosProps = {
  onBack: () => void;
};

function classeCapa(tipo: string): string {
  const padrao = tipoDocumentoPadrao(tipo);

  if (padrao === 'Gestão por processos') return 'documento-capa-processos';
  if (padrao === 'Informativos') return 'documento-capa-informativos';
  if (padrao === 'Publicações') return 'documento-capa-publicacoes';
  return 'documento-capa-outros';
}

export function Documentos({ onBack }: DocumentosProps) {
  const [params] = useSearchParams();
  const [documentoSearch, setDocumentoSearch] = useState(params.get('q') || '');
  const [documentoTipoFiltro, setDocumentoTipoFiltro] = useState<string>('TODOS');

  const {
    data: documentosData,
    loading: documentosLoading,
    error: documentosError,
    recarregar: recarregarDocumentos
  } = useDadosApi<Documento>('documentos');

  useEffect(() => {
    setDocumentoSearch(params.get('q') || '');
  }, [params]);

  const filteredDocumentos = documentosData.filter((documento) => {
    const tipo = tipoDocumentoPadrao(documento.tipo);
    const correspondeTermo = contemTermo(
      documentoSearch,
      documento.titulo,
      documento.orgao,
      documento.tipo,
      tipo,
      documento.dataPublicacao,
      documento.arquivo
    );

    const correspondeTipo = documentoTipoFiltro === 'TODOS' || tipo === documentoTipoFiltro;

    return correspondeTermo && correspondeTipo;
  });

  return (
    <main className="wrap">
      <CabecalhoPagina
        icone="documentos.png"
        titulo="Documentos e arquivos"
        subtitulo="Publicações, informativos e materiais de gestão da Secretaria."
        onBack={onBack}
      />

      <div className="panel pagina-filtros">
        <label className="campo-busca">
          <span className="sr-only">Buscar documento</span>
          <input
            type="search"
            placeholder="Buscar documento, órgão ou assunto..."
            value={documentoSearch}
            onChange={(e) => setDocumentoSearch(e.target.value)}
            className="campo"
          />
        </label>

        <div className="documento-filtros-tipo" role="group" aria-label="Filtrar por tipo">
          <button
            type="button"
            onClick={() => setDocumentoTipoFiltro('TODOS')}
            aria-pressed={documentoTipoFiltro === 'TODOS'}
            className={documentoTipoFiltro === 'TODOS' ? 'chip is-on' : 'chip'}
          >
            Todos
          </button>

          {FILTROS_DOCUMENTO.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setDocumentoTipoFiltro(tipo)}
              aria-pressed={documentoTipoFiltro === tipo}
              className={documentoTipoFiltro === tipo ? 'chip is-on' : 'chip'}
            >
              {tipo}
            </button>
          ))}
        </div>
      </div>

      {documentosLoading ? (
        <MensagemEstado mensagem="Carregando documentos..." />
      ) : documentosError ? (
        <MensagemErro
          mensagem="Não foi possível carregar os documentos."
          onTentarNovamente={recarregarDocumentos}
        />
      ) : filteredDocumentos.length === 0 ? (
        <>
          <p className="eyebrow pagina-contador">{contarItens(0, 'documento', 'documentos')}</p>
          <MensagemEstado mensagem="Nenhum documento encontrado." />
        </>
      ) : (
        <>
          <p className="eyebrow pagina-contador">
            {contarItens(filteredDocumentos.length, 'documento', 'documentos')}
          </p>

          <div className="documento-grid">
            {filteredDocumentos.map((documento) => {
              const tipo = tipoDocumentoPadrao(documento.tipo);
              const formato = documento.arquivo?.split('.').pop()?.toUpperCase() || 'PDF';
              const titulo = tituloExibicao(documento.titulo);

              return (
                <a
                  key={documento.id}
                  href={documento.arquivo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="documento-card"
                >
                  <div className={`documento-capa ${classeCapa(documento.tipo)}`}>
                    <span className="badge documento-badge-formato">{formato}</span>
                    <p className="documento-capa-categoria">{tipo}</p>
                    <p className="documento-capa-titulo">{titulo}</p>
                  </div>

                  <div className="documento-card-body">
                    {tipo && (
                      <span className="badge badge-ok documento-badge-tipo">
                        {tipo}
                      </span>
                    )}

                    <h3 className="documento-card-title">{titulo}</h3>

                    <div className="documento-card-footer">
                      <div className="documento-card-meta">
                        {documento.orgao && <span>{documento.orgao}</span>}
                        {documento.dataPublicacao && <span>{documento.dataPublicacao}</span>}
                      </div>

                      <span className="documento-card-open">Abrir</span>
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </>
      )}
    </main>
  );
}
