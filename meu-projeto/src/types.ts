export type Ramal = {
  setor: string;
  ramal: string;
  email: string;
  equipe: string;
};

export type Aniversariante = {
  id: number;
  name: string;
  day: string;
  month: string;
  image: string;
};

export type Documento = {
  id: number;
  titulo: string;
  dataPublicacao: string;
  orgao: string;
  tipo: string;
  arquivo: string;
};

export type SistemaDiario = {
  id: number;
  titulo: string;
  url: string;
  imagem: string;
};

export type LinkInstitucional = {
  id: number;
  texto: string;
  url: string;
};

export type LinkBusca = {
  text: string;
  href?: string;
  categoria: string;
  page?: 'ramais' | 'documentos';
};

export type Page = 'home' | 'ramais' | 'documentos' | 'aniversariantes';

export type Banner = {
  id: number;
  titulo: string;
  imagem: string;
  // Datas no formato AAAA-MM-DD, ou null quando não definidas.
  inicio: string | null;
  fim: string | null;
};
