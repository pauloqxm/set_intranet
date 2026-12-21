const API_URL = import.meta.env.VITE_API_URL;

const TIMEOUT_MS = 15000; // 15 segundos por tentativa
const TOTAL_TENTATIVAS = 3;
const ESPERA_ENTRE_TENTATIVAS_MS = 1500;

type RespostaApi<T> = {
  success: boolean;
  data: T;
  error?: string;
};

function esperar(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, ms);

    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      reject(signal.reason);
    }, { once: true });
  });
}

/**
 * Faz uma única requisição ao backend, cancelando-a
 * caso passe do tempo limite ou o sinal externo seja abortado.
 */
async function requisitar<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const abortarExterno = () => controller.abort();

  signal?.addEventListener('abort', abortarExterno, { once: true });

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Erro ao consultar o backend. Status: ${response.status}`
      );
    }

    const result: RespostaApi<T> = await response.json();

    if (!result.success) {
      throw new Error(result.error || `Erro ao carregar "${endpoint}".`);
    }

    return result.data;

  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abortarExterno);
  }
}

/**
 * Busca dados no backend com timeout e novas tentativas automáticas
 * em caso de falha (rede instável, backend lento, etc.).
 */
export async function buscarDaApi<T>(endpoint: string, signal?: AbortSignal): Promise<T> {
  let ultimoErro: unknown;

  for (let tentativa = 1; tentativa <= TOTAL_TENTATIVAS; tentativa++) {
    try {
      return await requisitar<T>(endpoint, signal);
    } catch (error) {
      if (signal?.aborted) {
        throw error;
      }

      ultimoErro = error;

      if (tentativa < TOTAL_TENTATIVAS) {
        await esperar(ESPERA_ENTRE_TENTATIVAS_MS * tentativa, signal);
      }
    }
  }

  throw ultimoErro;
}
