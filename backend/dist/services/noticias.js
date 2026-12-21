"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.buscarNoticias = buscarNoticias;
exports.aquecerNoticias = aquecerNoticias;
const node_https_1 = __importDefault(require("node:https"));
const config_1 = require("../config");
const PORTAL = 'https://www.ce.gov.br';
const CABECALHOS = {
    Accept: 'application/json',
    'User-Agent': 'IntranetSET/1.0 (Governo do Estado do Ceará)',
};
let cache = null;
let consultaEmAndamento = null;
function limparHtml(html) {
    return html
        .replace(/<[^>]+>/g, ' ')
        .replace(/\[&hellip;\]/gi, '')
        .replace(/&hellip;/gi, '')
        .replace(/\[\u2026\]/g, '')
        .replace(/\u2026/g, '')
        .replace(/\[\.\.\.\]/g, '')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;|&apos;/gi, "'")
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&#(\d+);/g, (_, codigo) => String.fromCharCode(Number(codigo)))
        .replace(/&#x([0-9a-f]+);/gi, (_, codigo) => String.fromCharCode(parseInt(codigo, 16)))
        .replace(/\s+/g, ' ')
        .trim();
}
function formatarData(iso) {
    const data = new Date(iso);
    if (Number.isNaN(data.getTime())) {
        return '';
    }
    const dataParte = data.toLocaleDateString('pt-BR', {
        timeZone: 'America/Fortaleza',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
    const horaParte = data.toLocaleTimeString('pt-BR', {
        timeZone: 'America/Fortaleza',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
    return `${dataParte}, ${horaParte.replace(':', 'h')}`;
}
const PALAVRAS_TRABALHO = [
    'secretaria do trabalho',
    'mercado de trabalho',
    'carteira de trabalho',
    'emprego',
    'empreg',
    'desemprego',
    'qualific',
    'capacit',
    'empreendedor',
    'aprendiz',
    'sine',
    'idt',
    'vaga de emprego',
    'curriculo',
    'profissionalizante',
    'estagio',
    'cvt',
    'trabalhador',
    'trabalhista',
    'jovem aprendiz',
    'educacao profissional',
];
function pontuarNoticia(noticia) {
    const texto = `${noticia.titulo} ${noticia.resumo}`
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
    return PALAVRAS_TRABALHO.reduce((total, palavra) => {
        const chave = palavra.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const padrao = new RegExp(`(?:^|[^a-z0-9])${chave}`);
        return total + (padrao.test(texto) ? 1 : 0);
    }, 0);
}
function escolherImagem(midia) {
    if (!midia) {
        return null;
    }
    const tamanhos = midia.media_details?.sizes ?? {};
    const preferidos = [
        'boletim-thumb',
        'medium',
        'medium_large',
        'single-banner',
        'full',
    ];
    for (const nome of preferidos) {
        const url = tamanhos[nome]?.source_url?.trim();
        if (url) {
            return url;
        }
    }
    return midia.source_url?.trim() || null;
}
/**
 * O certificado do ce.gov.br chega ao Node sem a cadeia intermediária
 * (UNABLE_TO_VERIFY_LEAF_SIGNATURE). A consulta fica restrita a esse
 * endereço e só desliga a verificação TLS nessa origem.
 */
function consultarJson(url) {
    const endereco = new URL(url);
    if (endereco.origin !== PORTAL || endereco.protocol !== 'https:') {
        return Promise.reject(new Error(`Origem não permitida para notícias: ${endereco.origin}`));
    }
    return new Promise((resolve, reject) => {
        const pedido = node_https_1.default.get(endereco, {
            headers: CABECALHOS,
            timeout: config_1.config.timeoutNoticiasMs,
            rejectUnauthorized: false,
        }, (resposta) => {
            const status = resposta.statusCode ?? 0;
            if (status < 200 || status >= 300) {
                resposta.resume();
                reject(new Error(`Portal do governo respondeu ${status} em ${url}`));
                return;
            }
            const partes = [];
            resposta.on('data', (parte) => partes.push(parte));
            resposta.on('end', () => {
                try {
                    resolve(JSON.parse(Buffer.concat(partes).toString('utf8')));
                }
                catch (error) {
                    reject(error);
                }
            });
        });
        pedido.on('timeout', () => {
            pedido.destroy();
            reject(new Error('Tempo esgotado ao consultar o portal do governo.'));
        });
        pedido.on('error', reject);
    });
}
async function buscarNoPortal() {
    const quantidade = config_1.config.noticiasQuantidade;
    const buscar = Math.min(20, Math.max(quantidade, 12));
    const postsUrl = `${PORTAL}/wp-json/wp/v2/posts` +
        `?per_page=${buscar}&_fields=id,date,link,title,excerpt,featured_media`;
    const posts = await consultarJson(postsUrl);
    if (!Array.isArray(posts) || posts.length === 0) {
        throw new Error('O portal do governo não devolveu notícias.');
    }
    const idsMidia = [...new Set(posts
            .map((post) => post.featured_media)
            .filter((id) => typeof id === 'number' && id > 0))];
    const midiaPorId = new Map();
    if (idsMidia.length > 0) {
        try {
            const midias = await consultarJson(`${PORTAL}/wp-json/wp/v2/media?include=${idsMidia.join(',')}&per_page=${idsMidia.length}&_fields=id,source_url,media_details`);
            for (const midia of midias) {
                midiaPorId.set(midia.id, midia);
            }
        }
        catch (error) {
            console.warn('[noticias] Não foi possível carregar as imagens do portal:', error instanceof Error ? error.message : error);
        }
    }
    const noticias = posts.map((post) => ({
        id: post.id,
        titulo: limparHtml(post.title?.rendered || 'Notícia'),
        resumo: limparHtml(post.excerpt?.rendered || ''),
        url: post.link,
        data: post.date,
        dataFormatada: formatarData(post.date),
        imagem: escolherImagem(midiaPorId.get(post.featured_media ?? 0)),
    }));
    const ranqueadas = noticias
        .map((noticia) => ({ noticia, pontos: pontuarNoticia(noticia) }))
        .sort((a, b) => b.pontos - a.pontos || b.noticia.data.localeCompare(a.noticia.data));
    const relacionadas = ranqueadas.filter((item) => item.pontos > 0);
    const gerais = ranqueadas.filter((item) => item.pontos === 0);
    return [...relacionadas, ...gerais].slice(0, quantidade).map((item) => item.noticia);
}
async function atualizarNoticias() {
    const dados = await buscarNoPortal();
    cache = { dados, timestamp: Date.now() };
    return dados;
}
async function buscarNoticias() {
    if (cache && Date.now() - cache.timestamp < config_1.config.cacheNoticiasMs) {
        return cache.dados;
    }
    if (!consultaEmAndamento) {
        consultaEmAndamento = atualizarNoticias().finally(() => {
            consultaEmAndamento = null;
        });
    }
    try {
        return await consultaEmAndamento;
    }
    catch (error) {
        if (cache) {
            console.warn('[noticias] Mantendo o último cache após falha no portal:', error instanceof Error ? error.message : error);
            return cache.dados;
        }
        throw error;
    }
}
async function aquecerNoticias() {
    try {
        await buscarNoticias();
    }
    catch (error) {
        console.error('Falha ao pré-carregar as notícias do portal do governo:', error instanceof Error ? error.message : error);
    }
}
