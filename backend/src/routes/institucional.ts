import { Router } from 'express';
import { buscarLinksInstitucionais } from '../services/googleSheets';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dados = await buscarLinksInstitucionais();

    res.json({
      success: true,
      data: dados,
    });
  } catch (error) {
    console.error(
      'Erro ao buscar links institucionais no Google Sheets:',
      error
    );

    res.status(500).json({
      success: false,
      error: 'Não foi possível carregar os links institucionais.',
    });
  }
});

export default router;