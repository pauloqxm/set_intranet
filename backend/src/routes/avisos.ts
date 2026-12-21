import { Router } from 'express';
import { buscarAvisos } from '../services/googleSheets';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dados = await buscarAvisos();

    res.json({
      success: true,
      data: dados,
    });
  } catch (error) {
    console.error('Erro ao buscar avisos no Google Sheets:', error);

    res.status(500).json({
      success: false,
      error: 'Não foi possível carregar os avisos da SET.',
    });
  }
});

export default router;
