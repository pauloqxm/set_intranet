const API_URL = import.meta.env.VITE_API_URL;

const HOSTS_GOOGLE_DRIVE = ['drive.google.com', 'lh3.googleusercontent.com'];

/**
 * Imagens do Google Drive passam pelo backend, que guarda uma cópia em cache.
 * Carregá-las direto do Google faz o Drive bloquear o acesso (erro 429)
 * quando muitos computadores da intranet as pedem ao mesmo tempo.
 * Caminhos locais e outros sites são usados como estão.
 */
export function urlDeImagem(src: string | undefined | null): string {
  const endereco = (src || '').trim();

  try {
    const { hostname } = new URL(endereco);

    if (HOSTS_GOOGLE_DRIVE.includes(hostname)) {
      return `${API_URL}imagem?url=${encodeURIComponent(endereco)}`;
    }
  } catch {
    // Não é uma URL absoluta (ex.: /imagens/...): usa como está.
  }

  return endereco;
}
