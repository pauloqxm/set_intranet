import { Router } from 'express';
import { ImagemNaoPermitidaError, obterImagem } from '../services/imagens';

const router = Router();

// GET /api/imagem?url=<endereço da imagem no Google Drive>
router.get('/', async (req, res) => {
  const url = typeof req.query.url === 'string' ? req.query.url : '';

  try {
    const imagem = await obterImagem(url);

    res.set({
      'Content-Type': imagem.contentType,
      // O navegador também guarda a imagem por 1 hora.
      'Cache-Control': 'public, max-age=3600',
    });

    res.send(imagem.conteudo);
  } catch (error) {
    if (error instanceof ImagemNaoPermitidaError) {
      res.status(400).json({ success: false, error: error.message });
      return;
    }

    console.error(`Erro ao carregar imagem "${url}":`, error instanceof Error ? error.message : error);

    res.status(502).json({
      success: false,
      error: 'Não foi possível carregar a imagem.',
    });
  }
});

export default router;
