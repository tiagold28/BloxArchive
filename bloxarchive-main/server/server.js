const cors = require('cors');
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const gamesFile = path.join(__dirname, 'games.json');
const favoritesFile = path.join(__dirname, 'favorites.json');

const GENRES = [
  'Action',
  'Adventure',
  'Education',
  'Entertainment',
  'Horror',
  'Roleplay',
  'Simulation',
  'Sports',
  'Survival',
  'Tycoon',
];
const SUBGENRES = {
  Action: ['Battlegrounds & Fighting', 'Music & Rhythm', 'Open World Action'],
  Adventure: ['Exploration', 'Scavenger Hunt', 'Story'],
  Entertainment: ['Music & Audio', 'Social'],
  Survival: ['1 vs All'],
};
const MATURITY_LEVELS = ['Minimal', 'Mild', 'Moderate', 'Restricted'];

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

function readGames() {
  const games = JSON.parse(fs.readFileSync(gamesFile, 'utf8'));
  if (!Array.isArray(games)) {
    throw new Error('O ficheiro games.json tem de conter uma lista de jogos.');
  }
  return games;
}

function readFavorites() {
  if (!fs.existsSync(favoritesFile)) return [];

  const favorites = JSON.parse(fs.readFileSync(favoritesFile, 'utf8'));
  if (!Array.isArray(favorites) || favorites.some((id) => typeof id !== 'string')) {
    throw new Error('O ficheiro favorites.json tem de conter uma lista de IDs de jogos.');
  }
  return favorites;
}

function save(games) {
  fs.writeFileSync(gamesFile, JSON.stringify(games, null, 2));
}

let favoriteIds = readFavorites();

function writeFavorites(nextFavoriteIds) {
  fs.writeFileSync(favoritesFile, JSON.stringify(nextFavoriteIds, null, 2));
  favoriteIds = nextFavoriteIds;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="pt">
  <head>
    <meta charset="utf-8">
    <title>${escapeHtml(title)}</title>
  </head>
  <body>
    <nav>
      <a href="/">Início</a> ·
      <a href="/jogos">Jogos</a>
    </nav>
    <h1>${escapeHtml(title)}</h1>
    ${body}
  </body>
</html>`;
}

function sendServerError(response, error) {
  console.error(error);
  response.status(500).json({ error: 'Não foi possível ler ou guardar os dados do servidor.' });
}

app.get('/', (_request, response) => {
  response.send(page('Bloxarchive', '<p>Consulta o <a href="/jogos">arquivo de jogos</a>.</p>'));
});

app.get('/jogos', (_request, response) => {
  try {
    const items = readGames()
      .map((game) => `<li><b>${escapeHtml(game.name)}</b> — ${escapeHtml(game.genre)}</li>`)
      .join('');
    response.send(page('Jogos', `<ul>${items}</ul>`));
  } catch (error) {
    sendServerError(response, error);
  }
});

app.get('/api/generos', (_request, response) => {
  response.json({
    genres: GENRES,
    subgenres: SUBGENRES,
    maturityLevels: MATURITY_LEVELS,
  });
});

app.get('/api/jogos', (request, response) => {
  try {
    const search = String(request.query.search || '').trim().toLocaleLowerCase();
    const genre = String(request.query.genre || '').trim().toLocaleLowerCase();
    const subgenre = String(request.query.subgenre || '').trim().toLocaleLowerCase();
    const sort = String(request.query.sort || 'name-asc');
    let games = readGames();

    if (search) {
      games = games.filter((game) =>
        `${game.name} ${game.creator} ${game.description}`.toLocaleLowerCase().includes(search),
      );
    }
    if (genre) {
      games = games.filter((game) => String(game.genre).toLocaleLowerCase() === genre);
    }
    if (subgenre) {
      games = games.filter((game) => String(game.subgenre).toLocaleLowerCase() === subgenre);
    }
    if (sort === 'name-desc') {
      games.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sort === 'visits-desc') {
      games.sort((a, b) => b.visits - a.visits);
    } else if (sort === 'likes-desc') {
      games.sort((a, b) => b.likes - a.likes);
    } else {
      games.sort((a, b) => a.name.localeCompare(b.name));
    }

    response.json(games);
  } catch (error) {
    sendServerError(response, error);
  }
});

app.post('/api/jogos', (request, response) => {
  try {
    const name = typeof request.body?.name === 'string' ? request.body.name.trim() : '';
    const genre = typeof request.body?.genre === 'string' ? request.body.genre.trim() : '';
    const visits = Number(request.body?.visits);

    if (!name) return response.status(400).json({ error: 'O nome é obrigatório.' });
    if (!genre) return response.status(400).json({ error: 'O género é obrigatório.' });
    if (!Number.isFinite(visits) || visits < 0) {
      return response.status(400).json({ error: 'As visitas têm de ser um número maior ou igual a zero.' });
    }

    const games = readGames();
    const numericIds = games.map((game) => Number(game.id)).filter(Number.isFinite);
    const id = numericIds.length ? Math.max(...numericIds) + 1 : 1;
    const item = {
      id,
      name,
      genre,
      visits,
    };

    games.push(item);
    save(games);
    response.status(201).json(item);
  } catch (error) {
    sendServerError(response, error);
  }
});

app.get('/api/jogos/estatisticas', (_request, response) => {
  try {
    const games = readGames();
    const porGenero = {};
    let somaVisitas = 0;

    games.forEach((game) => {
      const genre = String(game.genre || 'Sem género');
      porGenero[genre] = (porGenero[genre] || 0) + 1;
      somaVisitas += Number(game.visits) || 0;
    });

    response.json({
      total: games.length,
      porGenero,
      mediaVisitas: games.length ? somaVisitas / games.length : 0,
    });
  } catch (error) {
    sendServerError(response, error);
  }
});

app.delete('/api/jogos/:id', (request, response) => {
  try {
    const games = readGames();
    const index = games.findIndex((game) => String(game.id) === request.params.id);
    if (index === -1) return response.status(404).json({ error: 'Jogo não encontrado.' });

    games.splice(index, 1);
    save(games);

    const nextFavoriteIds = favoriteIds.filter((id) => id !== request.params.id);
    if (nextFavoriteIds.length !== favoriteIds.length) writeFavorites(nextFavoriteIds);
    response.status(204).send();
  } catch (error) {
    sendServerError(response, error);
  }
});

app.get('/api/jogos/:id', (request, response) => {
  try {
    const game = readGames().find((entry) => String(entry.id) === request.params.id);
    if (!game) return response.status(404).json({ error: 'Jogo não encontrado.' });
    response.json(game);
  } catch (error) {
    sendServerError(response, error);
  }
});

app.get('/api/favoritos', (_request, response) => {
  try {
    const games = readGames();
    const favorites = favoriteIds.map((id) => games.find((game) => String(game.id) === id));
    if (favorites.some((game) => !game)) {
      return response.status(409).json({ error: 'Há favoritos que já não existem em games.json.' });
    }
    response.json(favorites);
  } catch (error) {
    sendServerError(response, error);
  }
});

app.post('/api/favoritos', (request, response) => {
  const id = request.body && request.body.id;
  if (typeof id !== 'string' || !id.trim()) {
    return response.status(400).json({ error: 'O ID do jogo é obrigatório.' });
  }

  try {
    const normalizedId = id.trim();
    if (!readGames().some((game) => String(game.id) === normalizedId)) {
      return response.status(404).json({ error: 'Jogo não encontrado.' });
    }
    if (favoriteIds.includes(normalizedId)) {
      return response.status(409).json({ error: 'Este jogo já está nos favoritos.' });
    }

    const nextFavoriteIds = [...favoriteIds, normalizedId];
    writeFavorites(nextFavoriteIds);
    response.status(201).json({ id: normalizedId });
  } catch (error) {
    sendServerError(response, error);
  }
});

app.delete('/api/favoritos/:id', (request, response) => {
  const nextFavoriteIds = favoriteIds.filter((id) => id !== request.params.id);
  if (nextFavoriteIds.length === favoriteIds.length) {
    return response.status(404).json({ error: 'Favorito não encontrado.' });
  }

  try {
    writeFavorites(nextFavoriteIds);
    response.status(204).send();
  } catch (error) {
    sendServerError(response, error);
  }
});

app.listen(PORT, () => {
  console.log(`Servidor Bloxarchive disponível em http://localhost:${PORT}`);
});
