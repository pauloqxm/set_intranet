import { useCallback, useEffect, useState } from 'react';
import { buscarDaApi } from '../api';

/**
 * Carrega uma lista do backend e expõe os estados de
 * carregamento/erro, além de uma função para tentar novamente.
 */
export function useDadosApi<T>(endpoint: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [recarregamentos, setRecarregamentos] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError(false);

    buscarDaApi<T[]>(endpoint, controller.signal)
      .then((dados) => {
        setData(dados);
      })
      .catch((err) => {
        // Requisição cancelada porque o componente foi desmontado.
        if (controller.signal.aborted) return;

        console.error(`Erro ao carregar "${endpoint}":`, err);
        setError(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [endpoint, recarregamentos]);

  const recarregar = useCallback(() => {
    setRecarregamentos((atual) => atual + 1);
  }, []);

  return { data, loading, error, recarregar };
}
