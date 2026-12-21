import { Router } from 'express';
import { buscarAniversariantes } from '../services/googleSheets';

const router = Router();

router.get('/', async (req, res) => {
  try {
    const data = await buscarAniversariantes();

    return res.json({
      success: true,
      data,
    });

  } catch (error) {
    console.error('Erro ao carregar aniversariantes:', error);

    return res.status(500).json({
      success: false,
      error: 'Erro ao carregar os aniversariantes.',
    });
  }
});

export default router;