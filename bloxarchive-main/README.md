# Bloxarchive

Uma coleção para descobrir e organizar experiências da plataforma Roblox. A app permite consultar os jogos, pesquisar pelo nome, filtrar por género, ordenar por visitas, adicionar novos jogos e apagar os que já não fazem parte da coleção.

## Tema e equipa

- **Tema:** jogos e experiências da plataforma Roblox.
- **Feature A — acrescentar jogos:** preenchido por `Francisco`.
- **Feature B — explorar e apagar:** preenchido por `Alexandru`.
- **Feature C — estatísticas e ordenação:** preenchido por `Francisco`.

Atualizem os nomes e a distribuição das features para corresponder ao trabalho real do grupo.

## Requisitos

- Node.js e npm instalados.
- O servidor usa a porta `3000`.
- O Vite usa a porta `5173`.

## Executar a partir de um clone

Na raiz do repositório, abrir dois terminais.

**Terminal 1 — API Express:**

```bash
cd server
npm install
npm start
```

**Terminal 2 — app React:**

```bash
cd client/client
npm install
npm run dev
```

Abrir [http://localhost:5173](http://localhost:5173). A API fica disponível em [http://localhost:3000](http://localhost:3000).

Para validar a versão de produção do client:

```bash
cd client/client
npm run build
```

## Dados

Os jogos são carregados de `server/games.json` e as alterações feitas através da API são guardadas nesse ficheiro. Cada jogo tem um ID numérico, nome, género e número de visitas. O projeto também conserva os IDs dos favoritos em `server/favorites.json`.

Exemplo:

```json
{
  "id": 1,
  "name": "Survive a Psycho",
  "genre": "Survival",
  "visits": 5700000
}
```

## API

O servidor recebe e devolve JSON nas rotas `/api`. Os erros têm o formato `{ "error": "mensagem" }`, salvo indicação em contrário.

### Jogos

| Método e rota | Recebe | Resposta |
|---|---|---|
| `GET /api/jogos` | Opcionalmente `search`, `genre`, `subgenre` e `sort` na query string. A pesquisa procura no nome, criador e descrição. Ordenações suportadas: `name-asc` (predefinição), `name-desc`, `visits-desc` e `likes-desc`. | `200` e a lista de jogos. |
| `GET /api/jogos/:id` | ID do jogo no URL. | `200` e o jogo; `404` se não existir. |
| `POST /api/jogos` | JSON com `name` (texto não vazio), `genre` (texto não vazio) e `visits` (número igual ou superior a zero). | `201` e o jogo criado, incluindo ID novo; `400` e `{ "error": "..." }` se a validação falhar. |
| `DELETE /api/jogos/:id` | ID do jogo no URL. | `204` sem conteúdo se apagado; `404` e `{ "error": "..." }` se não existir. Apagar um jogo também remove-o dos favoritos. |
| `GET /api/jogos/estatisticas` | — | `200` com `total`, `porGenero` e `mediaVisitas`. A média é calculada sobre o número de visitas dos jogos. |

Exemplo de pedido para criar um jogo:

```http
POST /api/jogos
Content-Type: application/json
```

```json
{
  "name": "Novo Mundo",
  "genre": "Adventure",
  "visits": 1200
}
```

Exemplo de estatísticas:

```json
{
  "total": 5,
  "porGenero": {
    "Survival": 2,
    "Roleplay": 2,
    "Obby": 1
  },
  "mediaVisitas": 5520000
}
```

### Géneros e favoritos

| Método e rota | Recebe | Resposta |
|---|---|---|
| `GET /api/generos` | — | `200` com as listas de géneros, subgéneros e níveis de maturidade definidos pelo servidor. |
| `GET /api/favoritos` | — | `200` com os jogos favoritos; `409` se o ficheiro contiver IDs de jogos que já não existem. |
| `POST /api/favoritos` | JSON `{ "id": "1" }`, com ID em texto. | `201` com o ID; `400` se o ID não for indicado, `404` se o jogo não existir ou `409` se já for favorito. |
| `DELETE /api/favoritos/:id` | ID em texto no URL. | `204` sem conteúdo; `404` se não estiver nos favoritos. |

## Funcionalidades implementadas

- **Carregar a coleção:** o client pede os jogos ao servidor e apresenta estados de carregamento e erro.
- **Adicionar jogos:** formulário com nome, género e visitas; validação no servidor; o novo item aparece sem recarregar a página.
- **Apagar jogos:** o item só sai da lista depois da confirmação do servidor; a remoção fica guardada em `games.json`.
- **Pesquisar e filtrar:** pesquisa por nome e filtro por género, com indicação de quantos resultados estão visíveis.
- **Estatísticas:** total de jogos, contagem por género e média de visitas; atualizadas depois de adicionar ou apagar.
- **Ordenar:** alternar entre a ordem original e visitas descendentes.
- **Favoritos:** cada cartão tem um botão de coração para adicionar ou remover o jogo dos favoritos. A aplicação mostra a quantidade de favoritos, permite apresentar apenas os jogos favoritos e mantém a seleção guardada em `server/favorites.json` mesmo depois de reiniciar o servidor.
- **Interface adaptável:** layout responsivo para desktop e ecrãs estreitos.

## Ficheiros principais

- `server/server.js` — configuração Express, persistência JSON e rotas da API.
- `server/games.json` — coleção persistente de jogos.
- `server/favorites.json` — IDs dos jogos favoritos.
- `client/client/src/App.jsx` — estado partilhado da coleção, pesquisa e filtro.
- `client/client/src/components/Formulario.jsx` — formulário e pedido POST.
- `client/client/src/components/Item.jsx` — apresentação e apagamento de um jogo.
- `client/client/src/components/Estatisticas.jsx` — resumo estatístico.
- `client/client/src/App.css` e `client/client/src/index.css` — estilos da app.

## Revisão entre colegas

Ambos eu (Francisco Gonçalves) e Alexandru Marastoni, achámos que ambos fizemos um bom trabalho. Eu trabalhei na parte do servidor, em quanto o Alexandru trabalhou na parte do cliente. O colega Tiago não se encontrava presente quando nós desenvolvemos o trabalho.

## Registo da semana

| Dia/data | Quem trabalhou e o que fez | 
|---|---|
| `3/12/2026` | `Francisco desenvolveu o servidor` |
| `3/12/2026` | `Alexandru desenvolveu o cliente` |

## Testes de demonstração

1. Clonar o repositório, instalar as dependências nos dois diretórios e arrancar o servidor e o client.
2. Confirmar que os jogos são carregados no browser.
3. Adicionar um jogo válido e confirmar que aparece sem atualizar a página.
4. Tentar adicionar um jogo sem nome e confirmar a mensagem de validação.
5. Reiniciar o servidor e confirmar que o jogo válido continua guardado.
6. Filtrar por género, pesquisar por nome e ordenar por visitas.
7. Apagar um jogo, confirmar que desaparece e que as estatísticas mudam; reiniciar o servidor e confirmar que continua apagado.
8. Em dois separadores, apagar o mesmo ID: o segundo pedido deve receber `404`.
