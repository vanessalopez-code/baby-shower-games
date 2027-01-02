import express from 'express';
import { WebSocketServer } from 'ws';
import cors from 'cors';
import { createServer } from 'http';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'fs';

const __dirname = dirname(fileURLToPath(import.meta.url));

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const ADMIN_SECRET = process.env.ADMIN_SECRET || 'changeme-set-env-var';

function requireAdmin(req, res, next) {
  if (req.headers['x-admin-secret'] !== ADMIN_SECRET) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

// Only protect API routes under /admin — not frontend page routes served by the SPA
app.use('/admin/games', requireAdmin);
app.use('/admin/library', requireAdmin);
app.use('/admin/question-library', requireAdmin);
app.use('/admin/baby-food-library', requireAdmin);
app.use('/admin/shower-config', requireAdmin);
app.use('/admin/players', requireAdmin);

// Serve built frontend in production
const distPath = join(__dirname, '../dist');
if (existsSync(distPath)) {
  app.use(express.static(distPath));
}

const server = createServer(app);
const wss = new WebSocketServer({ server });

// --- Global player registry ---

const players = new Map(); // name -> { name, avatar }

function broadcastPlayers() {
  broadcastAll({ type: 'PLAYERS', players: [...players.values()] });
  saveState();
}

// --- Shower config ---

let showerConfig = { name: '', momName: '', dadName: '', momColor: '#F0D08A', dadColor: '#8CA88E' };

app.get('/admin/shower-config', (req, res) => {
  res.json(showerConfig);
});

app.post('/admin/shower-config', (req, res) => {
  const { name, momName, dadName, momColor, dadColor } = req.body;
  if (name !== undefined) showerConfig.name = name.trim();
  if (momName !== undefined) showerConfig.momName = momName.trim();
  if (dadName !== undefined) showerConfig.dadName = dadName.trim();
  if (momColor !== undefined) showerConfig.momColor = momColor;
  if (dadColor !== undefined) showerConfig.dadColor = dadColor;
  broadcastAll({ type: 'SHOWER', showerConfig });
  saveState();
  res.json({ ok: true, showerConfig });
});

app.get('/admin/players', (req, res) => {
  res.json([...players.values()]);
});

app.delete('/admin/players/:name', (req, res) => {
  const name = decodeURIComponent(req.params.name);
  if (!players.has(name)) return res.status(404).json({ error: 'Player not found' });
  players.delete(name);
  broadcastPlayers();
  res.json({ ok: true });
});

// --- Item Library (global, persists across games) ---

let itemLibrary = []; // [{ id, name, price, imageUrl, savedAt }]
let questionLibrary = []; // [{ id, text, answer, savedAt }]
let babyFoodLibrary = []; // [{ id, correctFlavor, fakeFlavors, savedAt }]

// --- Multi-game state ---

const games = new Map(); // gameId -> gameData

// --- Persistence ---

const DATA_DIR = process.env.DATA_DIR || '/data';
const STATE_FILE = join(DATA_DIR, 'state.json');

function saveState() {
  try {
    mkdirSync(DATA_DIR, { recursive: true });
    const serialized = {
      showerConfig,
      itemLibrary,
      questionLibrary,
      babyFoodLibrary,
      players: [...players.values()],
      games: [...games.entries()].map(([id, g]) => [id, {
        id: g.id,
        name: g.name,
        status: g.status,
        createdAt: g.createdAt,
        gameType: g.gameType,
        adminItems: g.adminItems,
        gameSettings: g.gameSettings,
        questions: g.questions,
        babyFoods: g.babyFoods,
        gameState: g.gameState,
      }]),
    };
    writeFileSync(STATE_FILE, JSON.stringify(serialized), 'utf8');
  } catch (e) {
    console.error('Failed to save state:', e.message);
  }
}

function loadState() {
  try {
    if (!existsSync(STATE_FILE)) return;
    const data = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
    if (data.showerConfig) Object.assign(showerConfig, data.showerConfig);
    if (Array.isArray(data.itemLibrary)) itemLibrary = data.itemLibrary;
    if (Array.isArray(data.questionLibrary)) questionLibrary = data.questionLibrary;
    if (Array.isArray(data.babyFoodLibrary)) babyFoodLibrary = data.babyFoodLibrary;
    if (Array.isArray(data.players)) {
      data.players.forEach(p => players.set(p.name, p));
    }
    if (Array.isArray(data.games)) {
      data.games.forEach(([id, g]) => {
        if (g.name === 'Mommy or Daddy?') g.name = 'Guess Which Parent';
        const savedState = g.gameState;
        games.set(id, {
          ...g,
          gameState: savedState ?? {
            phase: 'lobby',
            participants: {},
            currentItem: null,
            items: g.adminItems ? [...g.adminItems] : [],
            currentItemIndex: -1,
            itemResults: [],
            currentQuestion: null,
            currentQuestionIndex: -1,
            questionResults: [],
          },
        });
      });
    }
    console.log(`State loaded: ${games.size} games, ${players.size} players, ${itemLibrary.length} library items`);
  } catch (e) {
    console.error('Failed to load state:', e.message);
  }
}

loadState();

function createGame(name, gameType = 'price-is-right') {
  const id = Date.now().toString();
  const game = {
    id,
    name,
    status: 'active',
    createdAt: Date.now(),
    gameType,
    // Price Is Right fields
    adminItems: [],
    gameSettings: { timerMode: 'auto', globalTimer: gameType === 'mom-or-dad' ? 30 : 60, maxPrice: 500, fakeFlavorsCount: 5 },
    // Mom or Dad fields
    questions: [],
    // Baby Food fields
    babyFoods: [], // [{ id, number, correctFlavor, fakeFlavors: [5], shuffledOptions }]
    gameState: {
      phase: 'lobby',
      participants: {},
      // PIR fields
      currentItem: null,
      items: [],
      currentItemIndex: -1,
      itemResults: [],
      // MoD fields
      currentQuestion: null,
      currentQuestionIndex: -1,
      questionResults: [],
    },
  };
  games.set(id, game);
  return game;
}

function syncItems(game) {
  game.gameState.items = game.adminItems.map(({ id, name, imageUrl }) => ({ id, name, imageUrl }));
}

function publicStatePIR(game) {
  const { gameState, gameSettings } = game;
  const { participants, phase, currentItem, currentItemIndex, items, itemResults } = gameState;
  return {
    type: 'STATE',
    gameType: 'price-is-right',
    gameId: game.id,
    gameName: game.name,
    phase,
    participants: Object.values(participants).map(p => ({
      name: p.name,
      totalScore: p.totalScore,
      avatar: p.avatar || '',
      hasGuessed: currentItem ? p.guesses[currentItem.id] !== undefined : false,
    })),
    currentItem: currentItem ? {
      id: currentItem.id,
      name: currentItem.name,
      imageUrl: currentItem.imageUrl,
      timer: currentItem.timer,
      endTime: currentItem.endTime,
    } : null,
    currentItemIndex,
    totalItems: items.length,
    itemResults,
    gameSettings,
  };
}

function publicStateMoD(game) {
  const { gameState, gameSettings } = game;
  const { participants, phase, currentQuestion, currentQuestionIndex, questionResults } = gameState;
  return {
    type: 'STATE',
    gameType: 'mom-or-dad',
    gameId: game.id,
    gameName: game.name,
    phase,
    participants: Object.values(participants).map(p => ({
      name: p.name,
      totalScore: p.totalScore,
      avatar: p.avatar || '',
      hasGuessed: currentQuestion ? p.guesses[currentQuestion.id] !== undefined : false,
    })),
    currentQuestion: currentQuestion ? {
      id: currentQuestion.id,
      text: currentQuestion.text,
      timer: currentQuestion.timer,
      endTime: currentQuestion.endTime,
      // Only reveal answer after active phase
      answer: phase !== 'active' ? currentQuestion.answer : undefined,
    } : null,
    currentQuestionIndex,
    totalQuestions: game.questions.length,
    questionResults,
    gameSettings,
  };
}

function publicStateBabyFood(game) {
  const { gameState, babyFoods } = game;
  const { phase, participants } = gameState;
  return {
    type: 'STATE',
    gameType: 'baby-food',
    gameId: game.id,
    gameName: game.name,
    phase,
    participants: Object.values(participants).map(p => ({
      name: p.name,
      totalScore: p.totalScore,
      avatar: p.avatar || '',
      submitted: p.submitted || false,
    })),
    foods: babyFoods.map(f => ({
      id: f.id,
      number: f.number,
      options: f.shuffledOptions || [],
      correctFlavor: phase === 'revealed' ? f.correctFlavor : undefined,
    })),
  };
}

function publicState(game) {
  if (game.gameType === 'baby-food') return publicStateBabyFood(game);
  return game.gameType === 'mom-or-dad' ? publicStateMoD(game) : publicStatePIR(game);
}

function publicGamesList() {
  return {
    type: 'GAMES',
    games: [...games.values()]
      .filter(g => g.status === 'active')
      .map(g => ({
        id: g.id,
        name: g.name,
        gameType: g.gameType,
        phase: g.gameState.phase,
        participantCount: Object.keys(g.gameState.participants).length,
      })),
  };
}

function broadcastToGame(gameId, data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === 1 && client.gameId === gameId) client.send(msg);
  });
}

function broadcastAll(data) {
  const msg = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(msg);
  });
}

function calculateScores(game, itemId) {
  const item = game.adminItems.find(i => i.id === itemId);
  if (!item) return;

  const { gameState } = game;
  const guesses = [];
  Object.values(gameState.participants).forEach(p => {
    const guess = p.guesses[itemId];
    if (guess !== undefined) {
      guesses.push({ name: p.name, guess, diff: Math.abs(guess - item.price) });
    }
  });

  if (guesses.length === 0) return;

  const minDiff = Math.min(...guesses.map(g => g.diff));
  const maxDiff = Math.max(...guesses.map(g => g.diff));
  const range = maxDiff - minDiff;

  guesses.forEach(g => {
    const score = range === 0 ? 100 : Math.round(100 * (1 - (g.diff - minDiff) / range));
    g.score = score;
    if (gameState.participants[g.name]) {
      gameState.participants[g.name].itemScores = gameState.participants[g.name].itemScores || {};
      gameState.participants[g.name].itemScores[itemId] = score;
    }
  });

  Object.values(gameState.participants).forEach(p => {
    const scores = Object.values(p.itemScores || {});
    p.totalScore = scores.reduce((a, b) => a + b, 0);
  });

  const result = {
    itemId,
    itemName: item.name,
    price: item.price,
    imageUrl: item.imageUrl,
    guesses: guesses.sort((a, b) => b.score - a.score),
  };
  gameState.itemResults.push(result);
  return result;
}

function endRound(game, itemId) {
  const result = calculateScores(game, itemId);
  game.gameState.phase = 'leaderboard';
  broadcastToGame(game.id, { ...publicState(game), type: 'STATE', roundResult: result });
}

function getGame(req, res) {
  const game = games.get(req.params.gameId);
  if (!game) { res.status(404).json({ error: 'Game not found' }); return null; }
  return game;
}

// --- Public REST ---

app.get('/games', (req, res) => {
  res.json([...games.values()]
    .filter(g => g.status === 'active')
    .map(g => ({
      id: g.id,
      name: g.name,
      phase: g.gameState.phase,
      participantCount: Object.keys(g.gameState.participants).length,
    }))
  );
});

// --- Admin REST ---

app.get('/admin/games', (req, res) => {
  res.json([...games.values()].map(g => ({
    id: g.id,
    name: g.name,
    gameType: g.gameType,
    status: g.status,
    createdAt: g.createdAt,
    phase: g.gameState.phase,
    participantCount: Object.keys(g.gameState.participants).length,
    itemCount: g.gameType === 'mom-or-dad' ? g.questions.length : g.gameType === 'baby-food' ? g.babyFoods.length : g.adminItems.length,
  })));
});

const GAME_TITLES = {
  'price-is-right': 'Price Is Right',
  'mom-or-dad': 'Guess Which Parent',
  'baby-food': 'Baby Food',
};

// One live game per game type: the party has a single Price Is Right, a single
// Mommy or Daddy?, etc. An admin archives a finished game to start a fresh one.
function activeGameOfType(gameType, exceptId) {
  return [...games.values()].find(g => g.gameType === gameType && g.status === 'active' && g.id !== exceptId);
}

app.post('/admin/games', (req, res) => {
  const gameType = req.body.gameType || 'price-is-right';
  if (!GAME_TITLES[gameType]) return res.status(400).json({ error: 'Unknown game type' });
  const existing = activeGameOfType(gameType);
  if (existing) {
    return res.status(409).json({
      error: 'There is already an active game of this type. Archive it to start a new one.',
      game: { id: existing.id, name: existing.name, gameType: existing.gameType },
    });
  }
  const name = req.body.name?.trim() || GAME_TITLES[gameType];
  const game = createGame(name, gameType);
  broadcastAll(publicGamesList());
  saveState();
  res.json({ ok: true, game: { id: game.id, name: game.name, gameType: game.gameType } });
});

app.post('/admin/games/:gameId/archive', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  game.status = 'archived';
  broadcastToGame(game.id, { type: 'ARCHIVED' });
  broadcastAll(publicGamesList());
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/unarchive', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  if (activeGameOfType(game.gameType, game.id)) {
    return res.status(409).json({ error: 'Archive the current game of this type before restoring another.' });
  }
  game.status = 'active';
  broadcastAll(publicGamesList());
  saveState();
  res.json({ ok: true });
});

app.get('/admin/games/:gameId/settings', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  res.json(game.gameSettings);
});

app.post('/admin/games/:gameId/settings', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { timerMode, globalTimer, maxPrice, fakeFlavorsCount } = req.body;
  if (timerMode) game.gameSettings.timerMode = timerMode;
  if (globalTimer !== undefined) game.gameSettings.globalTimer = Number(globalTimer);
  if (maxPrice !== undefined) game.gameSettings.maxPrice = Number(maxPrice);
  if (fakeFlavorsCount !== undefined) game.gameSettings.fakeFlavorsCount = Math.min(5, Math.max(1, Number(fakeFlavorsCount)));
  // If switching to auto mid-round, start the countdown from now
  if (game.gameSettings.timerMode === 'auto' && game.gameState.phase === 'active') {
    const secs = game.gameSettings.globalTimer;
    if (game.gameState.currentItem && !game.gameState.currentItem.endTime) {
      game.gameState.currentItem.endTime = Date.now() + secs * 1000;
      game.gameState.currentItem.timer = secs;
    }
    if (game.gameState.currentQuestion && !game.gameState.currentQuestion.endTime) {
      game.gameState.currentQuestion.endTime = Date.now() + secs * 1000;
      game.gameState.currentQuestion.timer = secs;
    }
  }
  broadcastToGame(game.id, publicState(game));
  saveState();
  res.json({ ok: true, gameSettings: game.gameSettings });
});

app.get('/admin/games/:gameId/items', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  res.json(game.adminItems);
});

app.post('/admin/games/:gameId/items', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { name, imageUrl, price } = req.body;
  const item = { id: Date.now().toString(), name, imageUrl, price };
  game.adminItems.push(item);
  syncItems(game);
  saveState();
  res.json({ ok: true, item });
});

app.delete('/admin/games/:gameId/items/:itemId', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  game.adminItems = game.adminItems.filter(i => i.id !== req.params.itemId);
  syncItems(game);
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/reorder-items', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
  const map = Object.fromEntries(game.adminItems.map(i => [i.id, i]));
  game.adminItems = ids.map(id => map[id]).filter(Boolean);
  syncItems(game);
  saveState();
  res.json({ ok: true });
});

// --- Mom or Dad questions endpoints ---

app.get('/admin/games/:gameId/questions', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  res.json(game.questions);
});

app.post('/admin/games/:gameId/questions', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { text, answer } = req.body;
  if (!text?.trim() || !['mom', 'dad'].includes(answer)) {
    return res.status(400).json({ error: 'text and answer (mom|dad) required' });
  }
  const question = { id: Date.now().toString(), text: text.trim(), answer };
  game.questions.push(question);
  saveState();
  res.json({ ok: true, question });
});

app.delete('/admin/games/:gameId/questions/:questionId', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  game.questions = game.questions.filter(q => q.id !== req.params.questionId);
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/reorder-questions', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
  const map = Object.fromEntries(game.questions.map(q => [q.id, q]));
  game.questions = ids.map(id => map[id]).filter(Boolean);
  saveState();
  res.json({ ok: true });
});

// --- Baby Food endpoints ---

app.get('/admin/games/:gameId/baby-foods', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  res.json(game.babyFoods);
});

app.post('/admin/games/:gameId/baby-foods', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { correctFlavor, fakeFlavors } = req.body;
  const required = game.gameSettings.fakeFlavorsCount ?? 5;
  if (!correctFlavor?.trim() || !Array.isArray(fakeFlavors) || fakeFlavors.length !== required) {
    return res.status(400).json({ error: `correctFlavor and ${required} fakeFlavors required` });
  }
  const number = game.babyFoods.length + 1;
  const food = { id: Date.now().toString(), number, correctFlavor: correctFlavor.trim(), fakeFlavors: fakeFlavors.map(f => f.trim()) };
  game.babyFoods.push(food);
  broadcastToGame(game.id, publicState(game));
  saveState();
  res.json({ ok: true, food });
});

app.delete('/admin/games/:gameId/baby-foods/:foodId', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  game.babyFoods = game.babyFoods.filter(f => f.id !== req.params.foodId);
  game.babyFoods.forEach((f, i) => { f.number = i + 1; });
  broadcastToGame(game.id, publicState(game));
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/reorder-foods', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { ids } = req.body;
  if (!Array.isArray(ids)) return res.status(400).json({ error: 'ids must be an array' });
  const map = Object.fromEntries(game.babyFoods.map(f => [f.id, f]));
  game.babyFoods = ids.map(id => map[id]).filter(Boolean);
  game.babyFoods.forEach((f, i) => { f.number = i + 1; });
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/start-game', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  if (game.gameType !== 'baby-food') return res.status(400).json({ error: 'Only for baby-food games' });
  if (game.babyFoods.length === 0) return res.status(400).json({ error: 'Add at least one food first' });
  // Shuffle options for each food
  game.babyFoods.forEach(f => {
    const all = [f.correctFlavor, ...f.fakeFlavors];
    for (let i = all.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [all[i], all[j]] = [all[j], all[i]];
    }
    f.shuffledOptions = all;
  });
  game.gameState.phase = 'active';
  broadcastToGame(game.id, publicState(game));
  res.json({ ok: true });
});

// --- Round controls (dispatches by gameType) ---

app.post('/admin/games/:gameId/start-round', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  if (game.gameType === 'mom-or-dad') return startMoDRound(game, res);

  const { gameState, adminItems, gameSettings } = game;
  const nextIndex = gameState.currentItemIndex + 1;
  if (nextIndex >= adminItems.length) return res.status(400).json({ error: 'No more items' });

  const item = adminItems[nextIndex];
  const isAuto = gameSettings.timerMode === 'auto';
  const timer = isAuto ? gameSettings.globalTimer : null;
  const endTime = isAuto ? Date.now() + timer * 1000 : null;

  gameState.currentItemIndex = nextIndex;
  gameState.currentItem = { ...item, timer, endTime };
  gameState.phase = 'active';
  broadcastToGame(game.id, publicState(game));

  if (isAuto && timer) {
    setTimeout(() => {
      if (gameState.currentItem?.id === item.id && gameState.phase === 'active') {
        endRound(game, item.id);
      }
    }, timer * 1000 + 500);
  }
  res.json({ ok: true });
});

function startMoDRound(game, res) {
  const { gameState, questions, gameSettings } = game;
  const nextIndex = gameState.currentQuestionIndex + 1;
  if (nextIndex >= questions.length) return res.status(400).json({ error: 'No more questions' });

  const question = questions[nextIndex];
  const isAuto = gameSettings.timerMode === 'auto';
  const timer = isAuto ? gameSettings.globalTimer : null;
  const endTime = isAuto ? Date.now() + timer * 1000 : null;

  gameState.currentQuestionIndex = nextIndex;
  gameState.currentQuestion = { ...question, timer, endTime };
  gameState.phase = 'active';
  broadcastToGame(game.id, publicState(game));

  if (isAuto && timer) {
    setTimeout(() => {
      if (gameState.currentQuestion?.id === question.id && gameState.phase === 'active') {
        endMoDRound(game, question.id);
      }
    }, timer * 1000 + 500);
  }
  return res.json({ ok: true });
}

function endMoDRound(game, questionId) {
  const question = game.questions.find(q => q.id === questionId);
  if (!question) return;

  const { gameState } = game;
  const guesses = [];
  Object.values(gameState.participants).forEach(p => {
    const guess = p.guesses[questionId];
    const correct = guess !== undefined && guess === question.answer;
    const score = correct ? 1 : 0;
    if (guess !== undefined) {
      guesses.push({ name: p.name, guess, correct, score });
    }
    if (correct) {
      p.questionScores = p.questionScores || {};
      p.questionScores[questionId] = score;
    }
  });

  Object.values(gameState.participants).forEach(p => {
    const scores = Object.values(p.questionScores || {});
    p.totalScore = scores.reduce((a, b) => a + b, 0);
  });

  const result = { questionId, text: question.text, answer: question.answer, guesses };
  gameState.questionResults.push(result);
  gameState.phase = 'leaderboard';
  broadcastToGame(game.id, { ...publicStateMoD(game), type: 'STATE', roundResult: result });
}

app.post('/admin/games/:gameId/end-round', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  if (game.gameType === 'mom-or-dad') {
    if (!game.gameState.currentQuestion) return res.status(400).json({ error: 'No active round' });
    endMoDRound(game, game.gameState.currentQuestion.id);
    return res.json({ ok: true });
  }
  if (!game.gameState.currentItem) return res.status(400).json({ error: 'No active round' });
  endRound(game, game.gameState.currentItem.id);
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/end-game', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  if (game.gameType === 'baby-food') {
    // Calculate scores from submitted guesses
    game.babyFoods.forEach(f => {
      Object.values(game.gameState.participants).forEach(p => {
        const guess = (p.guesses || {})[f.id];
        if (guess === f.correctFlavor) {
          p.foodScores = p.foodScores || {};
          p.foodScores[f.id] = 1;
        }
      });
    });
    Object.values(game.gameState.participants).forEach(p => {
      p.totalScore = Object.values(p.foodScores || {}).reduce((a, b) => a + b, 0);
    });
    game.gameState.phase = 'revealed';
  } else {
    game.gameState.phase = 'game-over';
  }
  broadcastToGame(game.id, publicState(game));
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/show-leaderboard', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  game.gameState.phase = 'leaderboard';
  broadcastToGame(game.id, publicState(game));
  res.json({ ok: true });
});

// --- Item Library endpoints ---

app.get('/admin/library', (req, res) => {
  res.json(itemLibrary);
});

app.post('/admin/library', (req, res) => {
  const { name, price, imageUrl } = req.body;
  if (!name || price === undefined) return res.status(400).json({ error: 'name and price required' });
  // Avoid exact duplicates by name
  const exists = itemLibrary.some(i => i.name.toLowerCase() === name.toLowerCase());
  if (exists) return res.status(409).json({ error: 'Item already in library' });
  const item = { id: Date.now().toString(), name, price: Number(price), imageUrl: imageUrl || null, savedAt: Date.now() };
  itemLibrary.push(item);
  saveState();
  res.json({ ok: true, item });
});

app.put('/admin/library/:id', (req, res) => {
  const item = itemLibrary.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  const { name, price, imageUrl } = req.body;
  if (name !== undefined) item.name = name;
  if (price !== undefined) item.price = Number(price);
  if (imageUrl !== undefined) item.imageUrl = imageUrl;
  saveState();
  res.json({ ok: true, item });
});

app.delete('/admin/library/:id', (req, res) => {
  itemLibrary = itemLibrary.filter(i => i.id !== req.params.id);
  saveState();
  res.json({ ok: true });
});

// --- Question Library ---

app.get('/admin/question-library', (req, res) => {
  res.json(questionLibrary);
});

app.post('/admin/question-library', (req, res) => {
  const { text, answer } = req.body;
  if (!text?.trim() || !['mom', 'dad'].includes(answer)) return res.status(400).json({ error: 'text and answer (mom|dad) required' });
  const exists = questionLibrary.some(q => q.text.toLowerCase() === text.toLowerCase());
  if (exists) return res.status(409).json({ error: 'Question already in library' });
  const question = { id: Date.now().toString(), text: text.trim(), answer, savedAt: Date.now() };
  questionLibrary.push(question);
  saveState();
  res.json({ ok: true, question });
});

app.put('/admin/question-library/:id', (req, res) => {
  const { text, answer } = req.body;
  if (!text?.trim() || !['mom', 'dad'].includes(answer)) return res.status(400).json({ error: 'text and answer (mom|dad) required' });
  const q = questionLibrary.find(q => q.id === req.params.id);
  if (!q) return res.status(404).json({ error: 'Not found' });
  q.text = text.trim();
  q.answer = answer;
  saveState();
  res.json({ ok: true });
});

app.delete('/admin/question-library/:id', (req, res) => {
  questionLibrary = questionLibrary.filter(q => q.id !== req.params.id);
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/questions/from-library', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { questionIds } = req.body;
  if (!Array.isArray(questionIds) || questionIds.length === 0) return res.status(400).json({ error: 'questionIds array required' });
  const added = [];
  for (const qId of questionIds) {
    const libQ = questionLibrary.find(q => q.id === qId);
    if (!libQ) continue;
    const question = { id: Date.now().toString() + Math.random().toString(36).slice(2), text: libQ.text, answer: libQ.answer };
    game.questions.push(question);
    added.push(question);
  }
  saveState();
  res.json({ ok: true, added });
});

// --- Baby Food Library ---

app.get('/admin/baby-food-library', (req, res) => {
  res.json(babyFoodLibrary);
});

app.post('/admin/baby-food-library', (req, res) => {
  const { correctFlavor, fakeFlavors } = req.body;
  if (!correctFlavor?.trim() || !Array.isArray(fakeFlavors) || fakeFlavors.length === 0) {
    return res.status(400).json({ error: 'correctFlavor and fakeFlavors required' });
  }
  const exists = babyFoodLibrary.some(f => f.correctFlavor.toLowerCase() === correctFlavor.toLowerCase());
  if (exists) return res.status(409).json({ error: 'Food already in library' });
  const item = { id: Date.now().toString(), correctFlavor: correctFlavor.trim(), fakeFlavors: fakeFlavors.map(f => f.trim()), savedAt: Date.now() };
  babyFoodLibrary.push(item);
  saveState();
  res.json({ ok: true, item });
});

app.put('/admin/baby-food-library/:id', (req, res) => {
  const { correctFlavor, fakeFlavors } = req.body;
  if (!correctFlavor?.trim() || !Array.isArray(fakeFlavors) || fakeFlavors.length === 0) {
    return res.status(400).json({ error: 'correctFlavor and fakeFlavors required' });
  }
  const item = babyFoodLibrary.find(f => f.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.correctFlavor = correctFlavor.trim();
  item.fakeFlavors = fakeFlavors.map(f => f.trim());
  saveState();
  res.json({ ok: true });
});

app.delete('/admin/baby-food-library/:id', (req, res) => {
  babyFoodLibrary = babyFoodLibrary.filter(f => f.id !== req.params.id);
  saveState();
  res.json({ ok: true });
});

app.post('/admin/games/:gameId/baby-foods/from-library', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { foodIds } = req.body;
  if (!Array.isArray(foodIds) || foodIds.length === 0) return res.status(400).json({ error: 'foodIds array required' });
  const fakeFlavorsCount = game.gameSettings?.fakeFlavorsCount ?? 5;
  const added = [];
  for (const fId of foodIds) {
    const libF = babyFoodLibrary.find(f => f.id === fId);
    if (!libF) continue;
    const number = game.babyFoods.length + 1;
    const food = {
      id: Date.now().toString() + Math.random().toString(36).slice(2),
      number,
      correctFlavor: libF.correctFlavor,
      fakeFlavors: libF.fakeFlavors.slice(0, fakeFlavorsCount),
    };
    game.babyFoods.push(food);
    added.push(food);
  }
  game.babyFoods.forEach((f, i) => { f.number = i + 1; });
  saveState();
  res.json({ ok: true, added });
});

// Add one or more library items to a game
app.post('/admin/games/:gameId/items/from-library', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  const { libraryItemIds } = req.body; // array of library item ids
  if (!Array.isArray(libraryItemIds) || libraryItemIds.length === 0) {
    return res.status(400).json({ error: 'libraryItemIds array required' });
  }
  const added = [];
  for (const libId of libraryItemIds) {
    const libItem = itemLibrary.find(i => i.id === libId);
    if (!libItem) continue;
    const item = { id: Date.now().toString() + Math.random().toString(36).slice(2), name: libItem.name, imageUrl: libItem.imageUrl, price: libItem.price };
    game.adminItems.push(item);
    added.push(item);
  }
  syncItems(game);
  saveState();
  res.json({ ok: true, added });
});

app.post('/admin/games/:gameId/reset', (req, res) => {
  const game = getGame(req, res); if (!game) return;
  game.adminItems = [];
  game.questions = [];
  game.babyFoods = [];
  game.gameState = {
    phase: 'lobby',
    participants: {},
    currentItem: null,
    items: [],
    currentItemIndex: -1,
    itemResults: [],
    currentQuestion: null,
    currentQuestionIndex: -1,
    questionResults: [],
  };
  broadcastToGame(game.id, publicState(game));
  broadcastAll(publicGamesList());
  saveState();
  res.json({ ok: true });
});

// --- WebSocket ---

wss.on('connection', ws => {
  ws.gameId = null;
  ws.send(JSON.stringify({ ...publicGamesList(), showerConfig, players: [...players.values()] }));

  ws.on('message', raw => {
    let msg;
    try { msg = JSON.parse(raw); } catch { return; }

    if (msg.type === 'REGISTER') {
      const { name, avatar } = msg;
      if (!name?.trim()) return;
      players.set(name, { name, avatar: avatar || '' });
      broadcastPlayers();
      // Keep avatars in sync for games this player has already joined
      for (const game of games.values()) {
        const participant = game.gameState.participants?.[name];
        if (participant && participant.avatar !== (avatar || '')) {
          participant.avatar = avatar || '';
          if (game.status === 'active') broadcastToGame(game.id, publicState(game));
        }
      }
    }

    if (msg.type === 'RENAME') {
      const { oldName, newName, avatar } = msg;
      if (!oldName?.trim() || !newName?.trim() || oldName === newName) return;
      const existing = players.get(oldName);
      players.delete(oldName);
      players.set(newName, { name: newName, avatar: avatar || existing?.avatar || '' });
      // Update any game participants that used the old name
      for (const game of games.values()) {
        const participant = game.gameState.participants?.[oldName];
        if (participant) {
          game.gameState.participants[newName] = { ...participant, name: newName };
          delete game.gameState.participants[oldName];
          if (game.status === 'active') broadcastToGame(game.id, publicState(game));
        }
      }
      broadcastPlayers();
    }

    if (msg.type === 'JOIN') {
      const { name, gameId, avatar } = msg;
      const game = games.get(gameId);
      if (!game || game.status !== 'active') return;
      ws.gameId = gameId;
      if (!game.gameState.participants[name]) {
        game.gameState.participants[name] = { name, totalScore: 0, guesses: {}, itemScores: {}, avatar: avatar || '' };
      } else if (avatar) {
        game.gameState.participants[name].avatar = avatar;
      }
      broadcastToGame(gameId, publicState(game));
    }

    if (msg.type === 'SUBMIT') {
      const { name, guesses } = msg; // guesses: { [foodId]: flavorString }
      const game = ws.gameId ? games.get(ws.gameId) : null;
      if (!game || game.gameType !== 'baby-food' || game.gameState.phase !== 'active') return;
      const participant = game.gameState.participants[name];
      if (!participant) return;
      participant.guesses = { ...(participant.guesses || {}), ...guesses };
      participant.submitted = true;
      broadcastToGame(ws.gameId, publicState(game));
    }

    if (msg.type === 'GUESS') {
      const { name, guess } = msg;
      const game = ws.gameId ? games.get(ws.gameId) : null;
      if (!game || game.gameState.phase !== 'active') return;
      if (!game.gameState.participants[name]) return;

      if (game.gameType === 'mom-or-dad') {
        if (!game.gameState.currentQuestion) return;
        const qId = game.gameState.currentQuestion.id;
        if (game.gameState.participants[name].guesses[qId] !== undefined) return; // no changing answer
        game.gameState.participants[name].guesses[qId] = guess;

        if (game.gameSettings.timerMode === 'all-guessed') {
          const registeredNames = [...players.keys()];
          const allGuessed = registeredNames.length > 0 && registeredNames.every(pName => {
            const participant = game.gameState.participants[pName];
            return participant && participant.guesses[qId] !== undefined;
          });
          if (allGuessed) {
            setTimeout(() => endMoDRound(game, qId), 300);
            return;
          }
        }
      } else {
        if (!game.gameState.currentItem) return;
        const itemId = game.gameState.currentItem.id;
        game.gameState.participants[name].guesses[itemId] = guess;

        // Auto-end round when all registered players have guessed
        if (game.gameSettings.timerMode === 'all-guessed') {
          const registeredNames = [...players.keys()];
          const allGuessed = registeredNames.length > 0 && registeredNames.every(pName => {
            const participant = game.gameState.participants[pName];
            return participant && participant.guesses[itemId] !== undefined;
          });
          if (allGuessed) {
            setTimeout(() => endRound(game, itemId), 300);
            return;
          }
        }
      }
      broadcastToGame(ws.gameId, publicState(game));
    }
  });
});

// SPA fallback — must be after all API routes
if (existsSync(distPath)) {
  app.use((req, res) => {
    res.sendFile(join(distPath, 'index.html'));
  });
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Baby Shower Games server running on port ${PORT}`);
});
