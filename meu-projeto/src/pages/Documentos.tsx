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
    <main className="pagina">
      {/* CABEÇALHO DA PÁGINA */}
      <CabecalhoPagina titulo="📁 Documentos e Arquivos" onBack={onBack} />


      {/* BARRA DE BUSCA E FILTROS */}
      <div className="documento-search-panel">

        <div className="documento-search-input-wrapper">
          <span className="documento-search-icon">🔍</span>
          <input
            type="text"
            placeholder="Buscar documento, setor ou assunto..."
            value={documentoSearch}
            onChange={(e) => setDocumentoSearch(e.target.value)}
            className="documento-search-input"
          />
        </div>

        <div className="documento-filtros-tipo">
          <button
            type="button"
            onClick={() => setDocumentoTipoFiltro('TODOS')}
            className={
              documentoTipoFiltro === 'TODOS'
                ? 'documento-filtro-btn active'
                : 'documento-filtro-btn'
            }
          >
            Todos
          </button>

          {tiposDocumentosDisponiveis.map((tipo) => (
            <button
              key={tipo}
              type="button"
              onClick={() => setDocumentoTipoFiltro(tipo)}
              className={
                documentoTipoFiltro === tipo
                  ? 'documento-filtro-btn active'
                  : 'documento-filtro-btn'
              }
            >
              {tipo}
            </button>
          ))}
        </div>

      </div>

      {/* CONTADOR DE RESULTADOS */}
      <div className="documento-resultados-contador">
        ▦ {filteredDocumentos.length} documento(s) encontrado(s)
      </div>


      {/* RESULTADOS */}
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

                  <span className="documento-badge-tipo">
                    {documento.tipo}
                  </span>

                  <span className="documento-badge-formato">
                    {formato}
                  </span>
                </div>



                {/* INFORMAÇÕES */}
                <div className="documento-card-body">

                  <h3 className="documento-card-title">
                    {documento.titulo}
                  </h3>

                  <div className="documento-card-footer">
                    <div className="documento-card-meta">
                      <span>🏛️ {documento.orgao}</span>
                      <span>📅 {documento.dataPublicacao}</span>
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
