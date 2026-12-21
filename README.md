# Intranet da Secretaria do Trabalho (SET)

Intranet com ramais, aniversariantes, documentos, sistemas de uso diário, links institucionais e notícias do Governo do Estado. O conteúdo interno é mantido em uma **planilha do Google Sheets**: basta editar a planilha, sem precisar alterar o código. As notícias da página inicial vêm do portal [ce.gov.br](https://www.ce.gov.br/).

## Estrutura

```
backend/       API em Node.js + Express que lê a planilha e mantém um cache
meu-projeto/   Site em React + Vite (frontend)
```

O frontend nunca acessa a planilha nem o portal do governo diretamente, e sim o backend (`/api/...`). O backend consulta o Google e o [ce.gov.br](https://www.ce.gov.br/), guarda os dados em cache e continua servindo o último dado válido se a origem falhar.

## Como rodar localmente

Requisitos: **Node.js 18 ou superior**.

**Backend** (porta 3001):

```bash
cd backend
npm install
cp .env.example .env   # opcional; sem ele, os valores padrão são usados
npm run dev
```

**Frontend** (porta 5173), em outro terminal:

```bash
cd meu-projeto
npm install
npm run dev
```

Acesse `http://localhost:5173/`.

## Configuração

### Backend (`backend/.env`)

Todas as variáveis são opcionais. Veja o modelo em [backend/.env.example](backend/.env.example).

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3001` | Porta da API |
| `GOOGLE_SHEETS_ID` | planilha atual | ID da planilha (trecho da URL entre `/d/` e `/edit`) |
| `CACHE_TTL_MINUTOS` | `1` | Tempo máximo para uma alteração na planilha aparecer no site |
| `TIMEOUT_GOOGLE_SEGUNDOS` | `8` | Tempo de espera pela resposta do Google |
| `CACHE_IMAGENS_HORAS` | `6` | Tempo que as imagens do Drive (fotos e banners) ficam guardadas no backend |
| `CACHE_NOTICIAS_MINUTOS` | `15` | Tempo máximo para uma notícia nova do portal aparecer na intranet |
| `TIMEOUT_NOTICIAS_SEGUNDOS` | `10` | Tempo de espera pela resposta do portal do governo |
| `NOTICIAS_QUANTIDADE` | `5` | Quantidade de notícias exibidas na página inicial |

### Frontend (`meu-projeto/.env`)

| Variável | Exemplo | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001/api/` | Endereço da API, **com a barra no final**. Precisa ser um endereço acessível a partir do computador de quem usa o site. |

A variável é gravada no momento do `npm run build`, então é preciso gerar o build novamente sempre que ela mudar.

## Planilha

A planilha precisa estar compartilhada como **"Qualquer pessoa com o link pode ver"**. Cada aba é lida pelo nome, e a **primeira linha é o cabeçalho** (ignorada). As colunas são lidas pela posição, então a ordem importa:

| Aba | Colunas (A, B, C...) |
|---|---|
| `Ramais` | Setor, Ramal, E-mail, Equipe |
| `Aniversariantes` | Nome, Dia, Mês (número de 1 a 12, **sem zero à esquerda**: `9`, não `09`), Link da foto |
| `SistemasDiarios` | Título, URL, Ícone (opcional) |
| `Documentos` | Título, Data da publicação, Órgão, Tipo, Arquivo (link ou caminho) |
| `Institucional` | Título, URL |
| `Banners` | Título, Imagem, Data de início (opcional), Data de fim (opcional), Ativo (opcional: SIM/NÃO) |
| `Avisos` | Título, Texto, Data (exibição), Link (opcional), Data de início, Data de fim, Ativo (SIM/NÃO), Fixar (SIM/NÃO) |

Observações:

- **Banners:**
  - o título serve para identificar a linha na planilha e é usado como texto alternativo da imagem (lido por leitores de tela);
  - a coluna Imagem aceita link de compartilhamento do Google Drive (compartilhado com "qualquer pessoa com o link"), qualquer URL de imagem ou um caminho do projeto (ex.: `/imagens/Banner/aviso.jpg`);
  - as datas usam o formato `DD/MM/AAAA` e incluem o próprio dia, no fuso `America/Fortaleza`;
  - sem datas e com Ativo vazio ou SIM, o banner fica visível; NÃO esconde o banner;
  - imagens que não carregam são ignoradas;
  - sem nenhum banner válido, o carrossel some e o layout se ajusta.
- **Avisos da SET:** se a aba não existir, o bloco não aparece. Só entram avisos ativos e dentro da validade. Fixar = SIM coloca o aviso no início da lista.
- **Nome das abas:** se uma aba for renomeada ou apagada, o site mantém os últimos dados carregados (ou fica vazio) e registra um aviso no log do backend. Isso é necessário porque, nesse caso, o Google devolve a primeira aba da planilha no lugar da pedida.
- **Fotos de aniversariantes:** aceitam o link de compartilhamento do Google Drive (compartilhado com "qualquer pessoa com o link") ou um link público. Se a foto estiver vazia ou não carregar, é exibida uma imagem padrão.
- **Imagens do Google Drive:** fotos e banners do Drive passam pelo backend (`/api/imagem`), que baixa cada imagem uma vez e a guarda por `CACHE_IMAGENS_HORAS`. Isso é necessário porque o Google bloqueia (erro 429) imagens do Drive exibidas diretamente em outro site quando muitos computadores as pedem ao mesmo tempo. Se a imagem for substituída no Drive mantendo o mesmo link, o site leva até esse tempo para mostrar a nova versão. Um link novo aparece assim que a planilha é relida (até `CACHE_TTL_MINUTOS`).
- **Tipos de documento:** os filtros da página são "Gestão por processos", "Informativos" e "Publicações". Os valores da planilha (`INFORMATIVO`, `PUBLICAÇÕES` etc.) são agrupados nesses três.
- **Tempo de atualização:** uma alteração na planilha aparece no site em até `CACHE_TTL_MINUTOS` minutos.

## Páginas

| Endereço | Página |
|---|---|
| `#/` | Início |
| `#/ramais` | Lista de ramais |
| `#/documentos` | Documentos e arquivos |
| `#/aniversariantes` | Todos os aniversariantes |

Os endereços usam `#` para funcionar em qualquer servidor web sem configuração extra, inclusive ao recarregar a página.

## Publicação

```bash
# Backend: compila para backend/dist e inicia
cd backend
npm run build
npm start

# Frontend: gera os arquivos estáticos em meu-projeto/dist
cd meu-projeto
npm run build
```

O conteúdo de `meu-projeto/dist` pode ser servido por qualquer servidor de arquivos estáticos (IIS, Nginx, Apache etc.).

Atalhos extras da página inicial (ponto, e-mail, processos, contracheque, chamado de TI) ficam em `meu-projeto/src/config/acessoRapido.ts`. Só aparecem se a URL estiver preenchida.

O sistema "Sistemas de Projetos" usa um endereço HTTP interno vindo da planilha. Não altere para HTTPS sem confirmar com a TI que o servidor aceita.

## Scripts úteis

| Onde | Comando | O que faz |
|---|---|---|
| `backend` | `npm run dev` | Inicia a API reiniciando a cada alteração no código |
| `meu-projeto` | `npm run dev` | Inicia o site em modo de desenvolvimento |
| `meu-projeto` | `npm run lint` | Verifica problemas no código (oxlint) |
| ambos | `npm run build` | Gera a versão de produção |
