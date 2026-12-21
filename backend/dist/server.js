"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const googleSheets_1 = require("./services/googleSheets");
const noticias_1 = require("./services/noticias");
const ramais_1 = __importDefault(require("./routes/ramais"));
const aniversariantes_1 = __importDefault(require("./routes/aniversariantes"));
const documentos_1 = __importDefault(require("./routes/documentos"));
const sistemasDiarios_1 = __importDefault(require("./routes/sistemasDiarios"));
const institucional_1 = __importDefault(require("./routes/institucional"));
const banners_1 = __importDefault(require("./routes/banners"));
const avisos_1 = __importDefault(require("./routes/avisos"));
const imagem_1 = __importDefault(require("./routes/imagem"));
const noticias_2 = __importDefault(require("./routes/noticias"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get('/', (_req, res) => {
    res.json({
        success: true,
        message: 'Backend da Intranet funcionando!'
    });
});
app.use('/api/ramais', ramais_1.default);
app.use('/api/aniversariantes', aniversariantes_1.default);
app.use('/api/documentos', documentos_1.default);
app.use('/api/sistemas-diarios', sistemasDiarios_1.default);
app.use('/api/institucional', institucional_1.default);
app.use('/api/banners', banners_1.default);
app.use('/api/avisos', avisos_1.default);
app.use('/api/imagem', imagem_1.default);
app.use('/api/noticias', noticias_2.default);
const PORT = Number(process.env.PORT) || 3001;
app.listen(PORT, () => {
    console.log(`Backend rodando na porta ${PORT}`);
    (0, googleSheets_1.aquecerCache)();
    (0, noticias_1.aquecerNoticias)();
});
