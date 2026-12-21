"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const noticias_1 = require("../services/noticias");
const router = (0, express_1.Router)();
router.get('/', async (_req, res) => {
    try {
        const dados = await (0, noticias_1.buscarNoticias)();
        res.json({
            success: true,
            data: dados,
        });
    }
    catch (error) {
        console.error('Erro ao buscar notícias do portal do governo:', error);
        res.status(502).json({
            success: false,
            error: 'Não foi possível carregar as notícias do Governo do Estado.',
        });
    }
});
exports.default = router;
