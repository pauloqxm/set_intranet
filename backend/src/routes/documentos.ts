import { Router } from 'express';
import { buscarDocumentos } from '../services/googleSheets';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dados = await buscarDocumentos();

    res.json({
      success: true,
      data: dados,
    });
  } catch (error) {
    console.error(
      'Erro ao buscar documentos no Google Sheets:',
      error
    );

    res.status(500).json({
      success: false,
      error: 'Não foi possível carregar os documentos.',
    });
  }
});

export default router;