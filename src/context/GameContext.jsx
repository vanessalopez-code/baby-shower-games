import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';

const GameContext = createContext(null);

const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || /^192\.168\./.test(window.location.hostname);
const WS_URL = isLocal ? `ws://${window.location.hostname}:3001` : `wss://${window.location.host}`;
const API_URL = isLocal ? `http://${window.location.hostname}:3001` : '';

export function GameProvider({ children }) {
  const [state, setState] = useState(null);
  const [availableGames, setAvailableGames] = useState([]);
  const [showerConfig, setShowerConfig] = useState({ name: '', momName: '', dadName: '', momColor: '#F0D08A', dadColor: '#8CA88E' });
  const [allPlayers, setAllPlayers] = useState([]);
  const [connected, setConnected] = useState(false);
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('babyShower_name') || '');
  const [avatar, setAvatarState] = useState(() => localStorage.getItem('babyShower_avatar') || '');

  const wsRef = useRef(null);
  const reconnectTimer = useRef(null);
  const currentGameIdRef = useRef(null);

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen = () => {
      setConnected(true);
      const name = localStorage.getItem('babyShower_name');
      const av = localStorage.getItem('babyShower_avatar') ?? '';
      if (name) ws.send(JSON.stringify({ type: 'REGISTER', name, avatar: av }));
      if (currentGameIdRef.current && playerName) {
        ws.send(JSON.stringify({ type: 'JOIN', name: playerName, gameId: currentGameIdRef.current }));
      }
    };
    ws.onmessage = e => {
      const data = JSON.parse(e.data);
      if (data.type === 'GAMES') {
        setAvailableGames(data.games);
        if (data.showerConfig) setShowerConfig(data.showerConfig);
        if (data.players) setAllPlayers(data.players);
      } else if (data.type === 'SHOWER') {
        setShowerConfig(data.showerConfig);
      } else if (data.type === 'PLAYERS') {
        setAllPlayers(data.players);
      } else if (data.type === 'STATE') {
        setState(data);
      } else if (data.type === 'ARCHIVED') {
        setState(null);
        currentGameIdRef.current = null;
      }
    };
    ws.onclose = () => {
      setConnected(false);
      reconnectTimer.current = setTimeout(connect, 2000);
    };
    ws.onerror = () => ws.close();
  }, [playerName]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const register = useCallback((name, av) => {
    wsRef.current?.send(JSON.stringify({ type: 'REGISTER', name, avatar: av ?? localStorage.getItem('babyShower_avatar') ?? '' }));
  }, []);

  const setAvatar = useCallback((val) => {
    localStorage.setItem('babyShower_avatar', val);
    setAvatarState(val);
    const name = localStorage.getItem('babyShower_name');
    if (name) register(name, val);
  }, [register]);

  const joinGame = useCallback((name) => {
    const oldName = localStorage.getItem('babyShower_name');
    localStorage.setItem('babyShower_name', name);
    setPlayerName(name);
    if (oldName && oldName !== name) {
      const av = localStorage.getItem('babyShower_avatar') ?? '';
      wsRef.current?.send(JSON.stringify({ type: 'RENAME', oldName, newName: name, avatar: av }));
    } else {
      register(name);
    }
  }, [register]);

  const joinGameRoom = useCallback((gameId, name) => {
    const resolvedName = name || playerName;
    currentGameIdRef.current = gameId;
    const av = localStorage.getItem('babyShower_avatar') || '';
    wsRef.current?.send(JSON.stringify({ type: 'JOIN', name: resolvedName, gameId, avatar: av }));
  }, [playerName]);

  const submitGuess = useCallback((guess) => {
    wsRef.current?.send(JSON.stringify({ type: 'GUESS', name: playerName, guess }));
  }, [playerName]);

  const submitAll = useCallback((guesses) => {
    wsRef.current?.send(JSON.stringify({ type: 'SUBMIT', name: playerName, guesses }));
  }, [playerName]);

  const api = useCallback(async (path, body, method = 'POST') => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    const res = await fetch(`${API_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    try { return await res.json(); } catch { return { ok: res.ok, status: res.status }; }
  }, []);

  const adminGet = useCallback(async (path) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    const res = await fetch(`${API_URL}${path}`, { headers: { 'x-admin-secret': secret } });
    return res.json();
  }, []);

  return (
    <GameContext.Provider value={{ state, availableGames, showerConfig, allPlayers, connected, playerName, avatar, setAvatar, joinGame, joinGameRoom, submitGuess, submitAll, api, adminGet, API_URL }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  return useContext(GameContext);
}
