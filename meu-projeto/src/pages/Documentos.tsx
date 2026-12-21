import { useState } from 'react';
import { useDadosApi } from '../hooks/useDadosApi';
import { CabecalhoPagina } from '../components/CabecalhoPagina';
import { MensagemErro } from '../components/MensagemErro';
import { MensagemEstado } from '../components/MensagemEstado';
import { contemTermo } from '../utils/texto';
import type { Documento } from '../types';
import '../styles/shared.css';
import './Documentos.css';

const IMAGENS_POR_TIPO: Record<string, string> = {
  'GESTÃO POR PROCESSOS': '/imagens/Icones/icone_livro.jpg',
  'INFORMATIVO': '/imagens/Icones/icone_publicacao.jpg',
  'PUBLICAÇÕES': '/imagens/Icones/icone_informativo.jpg',
};

// Usada quando o tipo cadastrado na planilha não possui imagem própria.
const IMAGEM_PADRAO_DOCUMENTO = '/imagens/Icones/icone_publicacao.jpg';

type DocumentosProps = {
  onBack: () => void;
};

export function Documentos({ onBack }: DocumentosProps) {
  const [documentoSearch, setDocumentoSearch] = useState('');
  const [documentoTipoFiltro, setDocumentoTipoFiltro] = useState<string>('TODOS');

  const {
    data: documentosData,
    loading: documentosLoading,
    error: documentosError,
    recarregar: recarregarDocumentos
  } = useDadosApi<Documento>('documentos');

  const tiposDocumentosDisponiveis = Array.from(
    new Set(documentosData.map((documento) => documento.tipo).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const filteredDocumentos = documentosData.filter(documento => {
    const correspondeTermo = contemTermo(
      documentoSearch,
      documento.titulo,
      documento.orgao,
      documento.tipo,
      documento.dataPublicacao,
      documento.arquivo
    );

    const correspondeTipo =
      documentoTipoFiltro === 'TODOS' || documento.tipo === documentoTipoFiltro;

    return correspondeTermo && correspondeTipo;
  });

  return (
    <main className="wrap">
      <CabecalhoPagina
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

          {tiposDocumentosDisponiveis.map((tipo) => (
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

      <p className="eyebrow pagina-contador">
        {filteredDocumentos.length} documento(s) encontrado(s)
      </p>

      {documentosLoading ? (

        <MensagemEstado mensagem="Carregando documentos..." />

      ) : documentosError ? (

        <MensagemErro
          mensagem="Não foi possível carregar os documentos."
          onTentarNovamente={recarregarDocumentos}
        />

      ) : filteredDocumentos.length === 0 ? (

        <MensagemEstado mensagem="Nenhum documento encontrado." />

      ) : (

        <div className="documento-grid">

          {filteredDocumentos.map((documento) => {

            const imagemDocumento =
              IMAGENS_POR_TIPO[documento.tipo.toUpperCase().trim()] || IMAGEM_PADRAO_DOCUMENTO;

            const formato =
              documento.arquivo?.split('.').pop()?.toUpperCase() || 'PDF';

            return (
              <a
                key={documento.id}
                href={documento.arquivo}
                target="_blank"
                rel="noopener noreferrer"
                className="documento-card"
              >

                {/* IMAGEM */}
                <div className="documento-card-image-wrapper">
                  <img
                    src={imagemDocumento}
                    alt={`Imagem representativa de ${documento.tipo}`}
                    className="documento-card-image"
                  />

                  <span className="badge documento-badge-formato">
                    {formato}
                  </span>
                </div>

                <div className="documento-card-body">
                  {documento.tipo && (
                    <span className="badge badge-ok documento-badge-tipo">
                      {documento.tipo}
                    </span>
                  )}

                  <h3 className="documento-card-title">
                    {documento.titulo}
                  </h3>

                  <div className="documento-card-footer">
                    <div className="documento-card-meta">
                      {documento.orgao && <span>{documento.orgao}</span>}
                      {documento.dataPublicacao && <span>{documento.dataPublicacao}</span>}
                    </div>

                    <span className="documento-card-open">
                      Abrir ↗
                    </span>
                  </div>

                </div>

              </a>
            );
          })}

        </div>

      )}

    </main>
  );
}
