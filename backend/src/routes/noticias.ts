import { Router } from 'express';
import { buscarNoticias } from '../services/noticias';

const router = Router();

router.get('/', async (_req, res) => {
  try {
    const dados = await buscarNoticias();

    res.json({
      success: true,
      data: dados,
    });
  } catch (error) {
    console.error('Erro ao buscar notícias do portal do governo:', error);

    res.status(502).json({
      success: false,
      error: 'Não foi possível carregar as notícias do Governo do Estado.',
    });
  }
});

export default router;
