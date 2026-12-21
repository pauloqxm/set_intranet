"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const googleSheets_1 = require("../services/googleSheets");
const router = (0, express_1.Router)();
router.get('/', async (req, res) => {
    try {
        const data = await (0, googleSheets_1.buscarAniversariantes)();
        return res.json({
            success: true,
            data,
        });
    }
    catch (error) {
        console.error('Erro ao carregar aniversariantes:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro ao carregar os aniversariantes.',
        });
    }
});
exports.default = router;
