"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const googleSheets_1 = require("../services/googleSheets");
const router = (0, express_1.Router)();
router.get('/', async (_req, res) => {
    try {
        const dados = await (0, googleSheets_1.buscarSistemasDiarios)();
        res.json({
            success: true,
            data: dados,
        });
    }
    catch (error) {
        console.error('Erro ao buscar sistemas de uso diário no Google Sheets:', error);
        res.status(500).json({
            success: false,
            error: 'Não foi possível carregar os sistemas de uso diário.',
        });
    }
});
exports.default = router;
