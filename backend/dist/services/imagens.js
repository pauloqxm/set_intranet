"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImagemNaoPermitidaError = void 0;
exports.validarUrlImagem = validarUrlImagem;
exports.obterImagem = obterImagem;
const config_1 = require("../config");
/**
 * Cache de imagens do Google Drive (fotos de aniversariantes e banners).
 *
 * O Google limita (erro 429) as imagens do Drive exibidas em outros sites
 * quando muitos acessos chegam com o mesmo Referer, que é o que acontece
 * com todos os computadores da intranet. Aqui o backend baixa cada imagem
 * uma única vez, sem Referer, e a entrega a todos os usuários pela rede interna.
 */
// Só endereços do Google Drive são aceitos, para a rota não virar um
// "proxy aberto" capaz de buscar qualquer endereço da internet.
const HOSTS_PERMITIDOS = new Set([
    'drive.google.com',
    'lh3.googleusercontent.com',
]);
const TAMANHO_MAXIMO_BYTES = 5 * 1024 * 1024; // 5 MB por imagem
const MAXIMO_IMAGENS_EM_CACHE = 300;
const TIMEOUT_DOWNLOAD_MS = Math.max(config_1.config.timeoutGoogleMs, 15000);
// Tempo antes de tentar de novo uma imagem que falhou (ex.: link quebrado).
const ESPERA_APOS_FALHA_MS = 10 * 60 * 1000;
const cache = new Map();
const downloadsEmAndamento = new Map();
class ImagemNaoPermitidaError extends Error {
}
exports.ImagemNaoPermitidaError = ImagemNaoPermitidaError;
function validarUrlImagem(url) {
    let endereco;
    try {
        endereco = new URL(url);
    }
    catch {
        throw new ImagemNaoPermitidaError('URL de imagem inválida.');
    }
    if (endereco.protocol !== 'https:' || !HOSTS_PERMITIDOS.has(endereco.hostname)) {
        throw new ImagemNaoPermitidaError('Somente imagens do Google Drive são permitidas.');
    }
    return endereco.toString();
}
function guardarNoCache(url, item) {
    // Remove e reinsere para manter a ordem de inserção (mais antigo primeiro).
    cache.delete(url);
    cache.set(url, item);
    while (cache.size > MAXIMO_IMAGENS_EM_CACHE) {
        const maisAntigo = cache.keys().next().value;
        if (maisAntigo === undefined)
            break;
        cache.delete(maisAntigo);
    }
}
function pareceSvg(url, conteudo) {
    if (/\.svg(\?|$)/i.test(url))
        return true;
    const inicio = conteudo.subarray(0, 256).toString('utf8').trimStart();
    return inicio.startsWith('<?xml') || inicio.startsWith('<svg');
}
function tipoImagemAceito(contentType, url, conteudo) {
    const tipo = contentType.split(';')[0].trim().toLowerCase();
    if (tipo.startsWith('image/'))
        return true;
    if (tipo.includes('svg'))
        return true;
    if (pareceSvg(url, conteudo) && (tipo === 'text/xml'
        || tipo === 'application/xml'
        || tipo === 'application/octet-stream'
        || tipo === 'text/plain'
        || tipo === '')) {
        return true;
    }
    return false;
}
function contentTypeDeImagem(contentType, url, conteudo) {
    const tipo = contentType.split(';')[0].trim().toLowerCase();
    if (tipo.startsWith('image/'))
        return contentType;
    if (tipo.includes('svg') || pareceSvg(url, conteudo))
        return 'image/svg+xml';
    return contentType || 'application/octet-stream';
}
async function baixarImagem(url) {
    const response = await fetch(url, {
        signal: AbortSignal.timeout(TIMEOUT_DOWNLOAD_MS),
    });
    const contentType = response.headers.get('content-type') || '';
    const conteudo = Buffer.from(await response.arrayBuffer());
    if (!response.ok || !tipoImagemAceito(contentType, url, conteudo)) {
        throw new Error(`Imagem indisponível (status ${response.status}, tipo "${contentType}").`);
    }
    if (conteudo.length > TAMANHO_MAXIMO_BYTES) {
        throw new Error(`Imagem maior que o limite (${Math.round(conteudo.length / 1024)} KB).`);
    }
    return { conteudo, contentType: contentTypeDeImagem(contentType, url, conteudo) };
}
/**
 * Devolve a imagem do cache ou a baixa do Google.
 * Se o download falhar, continua servindo a última cópia válida, se houver.
 */
async function obterImagem(urlOriginal) {
    const url = validarUrlImagem(urlOriginal);
    const emCache = cache.get(url);
    const agora = Date.now();
    if (emCache?.tipo === 'ok' && agora - emCache.timestamp < config_1.config.cacheImagensMs) {
        return emCache.imagem;
    }
    if (emCache?.tipo === 'falha' && agora - emCache.timestamp < ESPERA_APOS_FALHA_MS) {
        throw new Error('Imagem indisponível (falha recente, aguardando nova tentativa).');
    }
    let download = downloadsEmAndamento.get(url);
    if (!download) {
        download = baixarImagem(url).finally(() => downloadsEmAndamento.delete(url));
        downloadsEmAndamento.set(url, download);
    }
    try {
        const imagem = await download;
        guardarNoCache(url, { tipo: 'ok', imagem, timestamp: Date.now() });
        return imagem;
    }
    catch (error) {
        if (emCache?.tipo === 'ok') {
            console.warn(`[imagens] Falha ao atualizar ${url}. Usando a cópia anterior.`, error);
            guardarNoCache(url, { ...emCache, timestamp: Date.now() });
            return emCache.imagem;
        }
        guardarNoCache(url, { tipo: 'falha', timestamp: Date.now() });
        throw error;
    }
}
