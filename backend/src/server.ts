import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { aquecerCache } from './services/googleSheets';
import ramaisRouter from './routes/ramais';
import aniversariantesRouter from './routes/aniversariantes';
import documentosRouter from './routes/documentos';
import sistemasDiariosRouter from './routes/sistemasDiarios';
import institucionalRouter from './routes/institucional';
import bannersRouter from './routes/banners';
import imagemRouter from './routes/imagem';
const app = express();

app.use(cors());
app.use(express.json());


app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Backend da Intranet funcionando!'
  });
});

app.use('/api/ramais', ramaisRouter);
app.use('/api/aniversariantes', aniversariantesRouter);
app.use('/api/documentos', documentosRouter);
app.use('/api/sistemas-diarios', sistemasDiariosRouter);
app.use('/api/institucional', institucionalRouter);
app.use('/api/banners', bannersRouter);
app.use('/api/imagem', imagemRouter);

const PORT = Number(process.env.PORT) || 3001;

app.listen(PORT, () => {
  console.log(`Backend rodando na porta ${PORT}`);

  aquecerCache();
});