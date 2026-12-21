import type { LinkBusca, Page } from './types';

// Caminho de cada página no roteador (acessadas como #/ramais, #/documentos...).
export const ROTAS: Record<Page, string> = {
  home: '/',
  ramais: '/ramais',
  documentos: '/documentos',
  aniversariantes: '/aniversariantes'
};

export const BANNER_ESQUERDA_SUPERIOR = '/imagens/Aniversariantes/semImagem.png';

export const SISTEMAS_INTERNOS: LinkBusca[] = [
  {
    text: 'LISTA DE RAMAIS',
    categoria: 'Sistema Interno',
    page: 'ramais'
  },
  {
    text: 'DOCUMENTOS E ARQUIVOS',
    categoria: 'Sistema Interno',
    page: 'documentos'
  }
];
