"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const imagens_1 = require("../services/imagens");
const router = (0, express_1.Router)();
// GET /api/imagem?url=<endereço da imagem no Google Drive>
router.get('/', async (req, res) => {
    const url = typeof req.query.url === 'string' ? req.query.url : '';
    try {
        const imagem = await (0, imagens_1.obterImagem)(url);
        res.set({
            'Content-Type': imagem.contentType,
            // O navegador também guarda a imagem por 1 hora.
            'Cache-Control': 'public, max-age=3600',
        });
        res.send(imagem.conteudo);
    }
    catch (error) {
        if (error instanceof imagens_1.ImagemNaoPermitidaError) {
            res.status(400).json({ success: false, error: error.message });
            return;
        }
        console.error(`Erro ao carregar imagem "${url}":`, error instanceof Error ? error.message : error);
        res.status(502).json({
            success: false,
            error: 'Não foi possível carregar a imagem.',
        });
    }
});
exports.default = router;
