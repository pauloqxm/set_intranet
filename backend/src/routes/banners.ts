import { Router } from 'express';
import { buscarBanners } from '../services/googleSheets';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dados = await buscarBanners();

    res.json({
      success: true,
      data: dados,
    });
  } catch (error) {
    console.error('Erro ao buscar banners no Google Sheets:', error);

    res.status(500).json({
      success: false,
      error: 'Não foi possível carregar os banners.',
    });
  }
});

export default router;
