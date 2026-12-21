import { Router } from 'express';
import { buscarRamais } from '../services/googleSheets';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dados = await buscarRamais();

    res.json({
      success: true,
      data: dados,
    });
  } catch (error) {
    console.error('Erro ao buscar ramais no Google Sheets:', error);

    res.status(500).json({
      success: false,
      error: 'Não foi possível carregar os ramais.',
    });
  }
});

export default router;