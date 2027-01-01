import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { BookmarkIcon, EditIcon, LeaderboardIcon, LibraryIcon, LiveDot, PointerIcon, TimerIcon } from '../components/Icons';

function useParents(showerConfig) {
  return {
    p1: showerConfig?.momName?.trim() || 'Parent A',
    p2: showerConfig?.dadName?.trim() || 'Parent B',
    c1: showerConfig?.momColor || '#F0D08A',
    c2: showerConfig?.dadColor || '#8CA88E',
  };
}

function textColor(hex) {
  const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
  return (r*299 + g*587 + b*114) / 1000 > 140 ? '#2D362C' : '#ffffff';
}

export default function AdminMomOrDad() {
  const { gameId } = useParams();
  const { api, adminGet, state, API_URL, showerConfig, allPlayers } = useGame();
  const { p1, p2, c1, c2 } = useParents(showerConfig);
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [gameInfo, setGameInfo] = useState(null);
  const [timerMode, setTimerMode] = useState('auto');
  const [globalTimer, setGlobalTimer] = useState(30);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [starting, setStarting] = useState(false);
  const [startedBanner, setStartedBanner] = useState(false);

  // Question library
  const [qLibrary, setQLibrary] = useState([]);
  const [showLibrary, setShowLibrary] = useState(false);
  const [libSearch, setLibSearch] = useState('');
  const [selectedQIds, setSelectedQIds] = useState(new Set());
  const [libMsg, setLibMsg] = useState('');
  const [editingLibId, setEditingLibId] = useState(null);
  const [editLibForm, setEditLibForm] = useState({ text: '', answer: 'mom' });

  // Drag-to-reorder
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);

  // Add question form
  const [newText, setNewText] = useState('');
  const [newAnswer, setNewAnswer] = useState('mom');
  const [addingQ, setAddingQ] = useState(false);
  const [saveToLib, setSaveToLib] = useState(false);
  const [addMsg, setAddMsg] = useState('');

  if (sessionStorage.getItem('adminAuthed') !== 'yes') return <Navigate to="/admin" replace />;

  const gameState = state?.gameId === gameId ? state : null;
  const phase = gameState?.phase || gameInfo?.phase || 'lobby';
  const currentQ = gameState?.currentQuestion;
  const participants = gameState?.participants || [];
  const questionResults = gameState?.questionResults || [];
  const currentQIndex = gameState?.currentQuestionIndex ?? -1;
  const gameActive = phase !== 'lobby';

  const canStart = phase === 'lobby' || phase === 'leaderboard';
  const nextIndex = currentQIndex + 1;
  const hasMoreQuestions = nextIndex < questions.length;
  const allDone = canStart && questions.length > 0 && !hasMoreQuestions;
  const guessedCount = participants.filter(p => p.hasGuessed).length;
  const totalForMode = timerMode === 'all-guessed' ? allPlayers.length : participants.length;

  const fetchAll = useCallback(async () => {
    const [gamesData, qs, sets, lib] = await Promise.all([
      adminGet('/admin/games'),
      adminGet(`/admin/games/${gameId}/questions`),
      adminGet(`/admin/games/${gameId}/settings`),
      adminGet('/admin/question-library'),
    ]);
    if (Array.isArray(gamesData)) setGameInfo(gamesData.find(g => g.id === gameId) || null);
    if (Array.isArray(qs)) setQuestions(qs);
    if (sets && !sets.error) {
      setTimerMode(sets.timerMode || 'auto');
      setGlobalTimer(sets.globalTimer || 30);
    }
    if (Array.isArray(lib)) setQLibrary(lib);
  }, [adminGet, gameId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const saveSettings = async () => {
    await api(`/admin/games/${gameId}/settings`, { timerMode, globalTimer });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2000);
  };

  const handleStartRound = async () => {
    setStarting(true);
    await saveSettings();
    const res = await api(`/admin/games/${gameId}/start-round`, {});
    setStarting(false);
    if (res.error) setAddMsg(res.error);
    else { setStartedBanner(true); }
  };

  const endRound = () => api(`/admin/games/${gameId}/end-round`, {});
  const endGame = () => api(`/admin/games/${gameId}/end-game`, {});
  const handleReset = async () => {
    if (!confirm('Reset this game? This clears all questions and scores.')) return;
    await api(`/admin/games/${gameId}/reset`, {});
    fetchAll();
  };
  const logout = () => { sessionStorage.removeItem('adminAuthed'); navigate('/'); };

  const handleNextRound = () => api(`/admin/games/${gameId}/start-round`, {});

  const deleteQuestion = async (qId) => {
    await api(`/admin/games/${gameId}/questions/${qId}`, {}, 'DELETE');
    setQuestions(q => q.filter(x => x.id !== qId));
  };

  const saveQToLibrary = async (q) => {
    const res = await api('/admin/question-library', { text: q.text, answer: q.answer });
    if (res.ok) {
      setQLibrary(l => [...l, res.question]);
      setLibMsg(`"${q.text.slice(0, 30)}…" saved to library!`);
    } else {
      setLibMsg(res.error || 'Already in library');
    }
    setTimeout(() => setLibMsg(''), 3000);
  };

  const deleteFromLibrary = async (id) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    await fetch(`${API_URL}/admin/question-library/${id}`, {
      method: 'DELETE',
      headers: { 'x-admin-secret': secret },
    });
    setQLibrary(l => l.filter(q => q.id !== id));
  };

  const toggleSelectQ = (id) => {
    setSelectedQIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const addFromLibrary = async () => {
    if (selectedQIds.size === 0) return;
    const res = await api(`/admin/games/${gameId}/questions/from-library`, { questionIds: [...selectedQIds] });
    if (res.ok) {
      setQuestions(q => [...q, ...res.added]);
      setSelectedQIds(new Set());
      setLibMsg(`${res.added.length} question${res.added.length !== 1 ? 's' : ''} added to game!`);
      setTimeout(() => setLibMsg(''), 3000);
    }
  };

  const handleEditLibItem = (q) => {
    setEditingLibId(q.id);
    setEditLibForm({ text: q.text, answer: q.answer });
  };

  const handleSaveLibEdit = async (id) => {
    const secret = sessionStorage.getItem('adminSecret') || '';
    const res = await fetch(`${API_URL}/admin/question-library/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: JSON.stringify({ text: editLibForm.text, answer: editLibForm.answer }),
    });
    if (res.ok) {
      setEditingLibId(null);
      setQLibrary(l => l.map(q => q.id === id ? { ...q, ...editLibForm } : q));
    }
  };

  const addQuestion = async e => {
    e.preventDefault();
    if (!newText.trim()) return;
    setAddingQ(true);
    try {
      const res = await api(`/admin/games/${gameId}/questions`, { text: newText.trim(), answer: newAnswer });
      if (res.ok) {
        setQuestions(q => [...q, res.question]);
        if (saveToLib) {
          const libRes = await api('/admin/question-library', { text: newText.trim(), answer: newAnswer });
          if (libRes.ok) setQLibrary(l => [...l, libRes.question]);
        }
        setNewText('');
        setNewAnswer('mom');
        setSaveToLib(false);
        setAddMsg(saveToLib ? 'Question added + saved to library!' : 'Question added!');
        setTimeout(() => setAddMsg(''), 2500);
      } else {
        setAddMsg(res.error || 'Server error — please try again');
      }
    } catch {
      setAddMsg('Network error — please try again');
    }
    setAddingQ(false);
  };

  const filteredLib = qLibrary.filter(q =>
    !libSearch || q.text.toLowerCase().includes(libSearch.toLowerCase())
  );

  const handleDragStart = (e, index) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleDragOver = (e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverIndex(index);
  };
  const handleDrop = async (e, dropIndex) => {
    e.preventDefault();
    if (dragIndex === null || dragIndex === dropIndex) { setDragIndex(null); setDragOverIndex(null); return; }
    const reordered = [...questions];
    const [moved] = reordered.splice(dragIndex, 1);
    reordered.splice(dropIndex, 0, moved);
    setQuestions(reordered);
    setDragIndex(null); setDragOverIndex(null);
    const secret = sessionStorage.getItem('adminSecret') || '';
    await fetch(`${API_URL}/admin/games/${gameId}/reorder-questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-admin-secret': secret },
      body: JSON.stringify({ ids: reordered.map(q => q.id) }),
    });
  };
  const handleDragEnd = () => { setDragIndex(null); setDragOverIndex(null); };

  return (
    <div className="min-h-screen bg-canvas pb-16">

      {/* ── TOP BAR ── */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-semibold text-wood text-base">{gameInfo?.name || 'Guess Which Parent'}</div>
          <div className="text-xs text-sage-mid">Admin · Guess Which Parent</div>
        </div>
        <div className="flex gap-3 items-center">
          {participants.length > 0 && <span className="text-xs text-sage-mid">{participants.length} joined</span>}
          <button onClick={() => navigate('/admin/mom-or-dad')} className="text-sm text-wood-light hover:text-wood-mid transition">← Games</button>
          <button onClick={logout} className="text-sm text-red-400 hover:text-red-500 transition">Logout</button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">

        {/* ── GAME SETTINGS ── */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
          <div className="bg-sage px-5 py-3">
            <h2 className="text-white font-semibold text-base">Game Settings</h2>
          </div>
          <div className="p-5 space-y-5">

            {/* Timer mode */}
            <div>
              <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-3">Timer</label>
              <div className="flex rounded-xl overflow-hidden border border-sage-light">
                <button onClick={() => setTimerMode('auto')}
                  className={`flex-1 py-2.5 text-sm font-semibold transition ${timerMode === 'auto' ? 'bg-sage text-white' : 'bg-canvas text-sage-mid hover:bg-sage-pale'}`}
                >Auto</button>
                <button onClick={() => setTimerMode('manual')}
                  className={`flex-1 py-2.5 text-sm font-semibold transition border-l border-sage-light ${timerMode === 'manual' ? 'bg-sage text-white' : 'bg-canvas text-sage-mid hover:bg-sage-pale'}`}
                >Manual</button>
                <button onClick={() => setTimerMode('all-guessed')}
                  className={`flex-1 py-2.5 text-sm font-semibold transition border-l border-sage-light ${timerMode === 'all-guessed' ? 'bg-sage text-white' : 'bg-canvas text-sage-mid hover:bg-sage-pale'}`}
                >All Guessed</button>
              </div>
              {timerMode === 'auto' ? (
                <div className="mt-3 flex items-center gap-3">
                  <label className="text-sm text-wood whitespace-nowrap">Seconds per question:</label>
                  <input
                    type="number" min="5" max="300"
                    value={globalTimer}
                    onChange={e => setGlobalTimer(Math.max(5, Number(e.target.value)))}
                    className="w-20 bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-wood text-center font-semibold focus:outline-none focus:ring-2 focus:ring-sage-light"
                  />
                  <span className="text-xs text-sage-mid">closes automatically</span>
                </div>
              ) : timerMode === 'all-guessed' ? (
                <p className="mt-3 text-sm text-sage-mid">Round ends automatically once <strong className="text-wood">every player guesses</strong>. Use the override below if someone leaves early.</p>
              ) : (
                <p className="mt-3 text-sm text-sage-mid">You'll click <strong className="text-wood">Close Guessing</strong> manually after each question.</p>
              )}
            </div>

            {/* Active round status chips + controls */}
            {gameActive && (
              <div className="border-t border-sage-light/30 pt-4">
                <div className="flex flex-wrap gap-2 mb-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    phase === 'active'       ? 'bg-sage-pale text-sage border-sage-light' :
                    phase === 'leaderboard' ? 'bg-wood-pale text-wood-mid border-wood-light/40' :
                    'bg-honey-pale text-honey border-honey-light'
                  }`}>{phase}</span>
                  <span className="px-3 py-1 bg-honey-pale text-honey border border-honey-light rounded-full text-xs font-semibold">
                    Question {currentQIndex + 1} of {questions.length}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                    timerMode === 'all-guessed' && phase === 'active'
                      ? guessedCount === totalForMode
                        ? 'bg-sage-pale text-sage border-sage-light'
                        : 'bg-honey-pale text-honey border-honey-light'
                      : 'bg-wood-pale text-wood-mid border-wood-light/40'
                  }`}>
                    {guessedCount}/{totalForMode} guessed{timerMode === 'all-guessed' && phase === 'active' ? (guessedCount === totalForMode ? ' ✓' : ' — waiting') : ''}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {phase === 'active' && timerMode === 'manual' && (
                    <button onClick={endRound}
                      className="bg-wood-pale hover:bg-wood-light/30 text-wood-mid border border-wood-light/40 px-4 py-2 rounded-xl font-semibold text-sm transition">
                      ⏹ Close Guessing
                    </button>
                  )}
                  {phase === 'active' && timerMode === 'all-guessed' && (
                    <button onClick={endRound}
                      className="bg-wood-pale hover:bg-wood-light/30 text-wood-mid border border-wood-light/40 px-4 py-2 rounded-xl font-semibold text-sm transition">
                      ⏹ End Round Early (override)
                    </button>
                  )}
                  {(phase === 'leaderboard') && hasMoreQuestions && (
                    <button onClick={handleNextRound}
                      className="bg-sage-pale hover:bg-sage-light text-sage border border-sage-light px-4 py-2 rounded-xl font-semibold text-sm transition">
                      ▶ Next Question
                    </button>
                  )}
                  {allDone && (
                    <button onClick={endGame}
                      className="bg-sage-pale hover:bg-sage-light text-sage border border-sage-light px-4 py-2 rounded-xl font-semibold text-sm transition">
                      <LeaderboardIcon className="w-4 h-4 mr-1 align-text-bottom" />Final Results
                    </button>
                  )}
                  <button onClick={handleReset}
                    className="bg-red-50 hover:bg-red-100 text-red-400 border border-red-200 px-4 py-2 rounded-xl font-semibold text-sm transition">
                    🗑 Reset All
                  </button>
                </div>
              </div>
            )}

            {/* Save settings */}
            <div className="flex items-center gap-3">
              <button
                onClick={saveSettings}
                className="flex-1 bg-honey-pale hover:bg-honey-light/40 text-honey border border-honey-light font-semibold py-2.5 rounded-full text-sm transition"
              >Save Settings</button>
              {settingsSaved && <span className="text-sm text-sage font-medium">✓ Saved</span>}
            </div>

            {/* Start game button */}
            {!gameActive && !startedBanner && (
              <button
                onClick={handleStartRound}
                disabled={questions.length === 0 || starting}
                className="w-full bg-sage hover:bg-sage-mid disabled:opacity-60 text-white font-semibold py-3.5 rounded-full text-base transition flex items-center justify-center gap-2"
              >
                {starting ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Starting…
                  </>
                ) : questions.length === 0 ? 'Add questions below to start' : '▶  Start Game'}
              </button>
            )}
            {!gameActive && startedBanner && (
              <div className="w-full bg-sage text-white text-sm font-semibold py-3 rounded-full text-center">
                🎉 Game started! Round 1 is live.
              </div>
            )}
          </div>
        </div>

        {/* ── PLAYERS ── */}
        {participants.length > 0 && (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
            <div className="bg-sage px-5 py-3"><h2 className="text-white font-semibold text-base">Players ({participants.length})</h2></div>
            <div className="p-4 space-y-2">
              {[...participants].sort((a, b) => b.totalScore - a.totalScore).map((p, i) => (
                <div key={p.name} className="flex items-center gap-3 text-sm">
                  <span className="text-wood-light w-4">{i + 1}</span>
                  <span className="flex-1 text-wood font-medium">{p.name}</span>
                  {p.hasGuessed && phase === 'active' && <span className="text-xs text-sage">✓ Guessed</span>}
                  <span className="font-semibold text-sage">{p.totalScore} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── QUESTION LIBRARY ── */}
        {libMsg && (
          <div className="bg-sage-pale border border-sage-light text-sage text-sm font-medium px-4 py-2.5 rounded-xl text-center">{libMsg}</div>
        )}

        <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
          <button
            onClick={() => setShowLibrary(v => !v)}
            className="w-full flex items-center justify-between bg-sage px-5 py-3 hover:bg-sage-mid transition"
          >
            <h2 className="text-white font-semibold text-base text-left">
              Question Library <span className="font-normal text-white/70 text-sm">({qLibrary.length})</span>
            </h2>
            <span className={`text-white/80 transition-transform text-sm ${showLibrary ? 'rotate-180' : ''}`}>▼</span>
          </button>

          {showLibrary && (
            <div className="px-5 pb-5 space-y-3 border-t border-sage-light/20 pt-4">
              <input
                value={libSearch}
                onChange={e => setLibSearch(e.target.value)}
                placeholder="Search library…"
                className="w-full bg-sage-pale border border-sage-light rounded-xl px-3 py-2 text-wood placeholder-sage-mid focus:outline-none focus:ring-2 focus:ring-sage-light text-sm"
              />

              {qLibrary.length === 0 ? (
                <div className="text-center text-sage-mid text-sm py-4">No saved questions yet. Add questions below and save them to the library.</div>
              ) : (
                <div className="space-y-2 max-h-72 scrollbar-thin pr-1">
                  {filteredLib.map(q => {
                    const sel = selectedQIds.has(q.id);
                    const alreadyInGame = questions.some(gq => gq.text.toLowerCase() === q.text.toLowerCase());
                    const isEditing = editingLibId === q.id;
                    return (
                      <div key={q.id} className="rounded-xl border border-sage-light/20 overflow-hidden">
                        {isEditing ? (
                          <div className="p-3 space-y-2 bg-sage-pale">
                            <input
                              value={editLibForm.text}
                              onChange={e => setEditLibForm(f => ({ ...f, text: e.target.value }))}
                              placeholder="Question text"
                              className="w-full bg-white border border-sage-light rounded-lg px-3 py-1.5 text-wood text-sm focus:outline-none focus:ring-2 focus:ring-sage-light"
                            />
                            <div className="flex gap-2">
                              <button type="button" onClick={() => setEditLibForm(f => ({ ...f, answer: 'mom' }))}
                                className="flex-1 py-1.5 rounded-lg font-semibold text-sm border-2 transition"
                                style={editLibForm.answer === 'mom' ? { background: c1, borderColor: c1, color: textColor(c1) } : {}}>
                                {p1}
                              </button>
                              <button type="button" onClick={() => setEditLibForm(f => ({ ...f, answer: 'dad' }))}
                                className="flex-1 py-1.5 rounded-lg font-semibold text-sm border-2 transition"
                                style={editLibForm.answer === 'dad' ? { background: c2, borderColor: c2, color: textColor(c2) } : {}}>
                                {p2}
                              </button>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => handleSaveLibEdit(q.id)} className="flex-1 bg-sage text-white text-sm font-semibold py-1.5 rounded-lg transition hover:bg-sage-mid">Save</button>
                              <button onClick={() => setEditingLibId(null)} className="flex-1 bg-white text-sage-mid text-sm font-semibold py-1.5 rounded-lg border border-sage-light transition hover:bg-canvas">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div
                            className={`flex items-center gap-3 p-2.5 transition cursor-pointer ${
                              alreadyInGame ? 'opacity-40 cursor-not-allowed' :
                              sel ? 'bg-sage-pale' : 'hover:bg-canvas'
                            }`}
                            onClick={() => !alreadyInGame && toggleSelectQ(q.id)}
                          >
                            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 transition ${
                              alreadyInGame ? 'border-sage-light/30' :
                              sel ? 'bg-sage border-sage' : 'border-sage-light'
                            }`}>
                              {sel && !alreadyInGame && <span className="text-white text-xs font-bold">✓</span>}
                              {alreadyInGame && <span className="text-sage-mid text-xs">✓</span>}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="text-sm text-wood font-medium">{q.text}</div>
                              <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold inline-block mt-0.5"
                                style={{ background: q.answer === 'mom' ? c1 : c2, color: textColor(q.answer === 'mom' ? c1 : c2) }}>
                                {q.answer === 'mom' ? p1 : p2}
                              </span>
                            </div>
                            {alreadyInGame && <span className="text-xs text-sage-mid flex-shrink-0">In game</span>}
                            <button
                              onClick={e => { e.stopPropagation(); handleEditLibItem(q); }}
                              className="text-sage-mid hover:text-sage transition flex-shrink-0"
                              title="Edit"
                            ><EditIcon className="w-5 h-5" /></button>
                            <button
                              onClick={e => { e.stopPropagation(); deleteFromLibrary(q.id); }}
                              className="text-red-200 hover:text-red-400 transition text-sm flex-shrink-0 ml-1"
                              title="Remove from library"
                            >✕</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedQIds.size > 0 && (
                <button
                  onClick={addFromLibrary}
                  className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-2.5 rounded-full transition text-sm"
                >
                  + Add {selectedQIds.size} Question{selectedQIds.size !== 1 ? 's' : ''} to Game
                </button>
              )}
            </div>
          )}
        </div>

        {/* ── ADD QUESTION FORM ── */}
        <form onSubmit={addQuestion} className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
          <div className="bg-sage px-5 py-3">
            <h2 className="text-white font-semibold text-base">Add Question <span className="font-normal text-white/70 text-sm">#{questions.length + 1}</span></h2>
          </div>
          <div className="p-5 space-y-4">

          {addMsg && <div className={`text-xs ${addMsg.includes('Failed') ? 'text-red-500' : 'text-sage'}`}>{addMsg}</div>}

          <div>
            <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Statement</label>
            <input
              value={newText}
              onChange={e => setNewText(e.target.value)}
              placeholder="e.g. Who cried at the gender reveal?"
              className="w-full bg-sage-pale border border-sage-light rounded-xl px-4 py-3 text-wood placeholder-sage-mid focus:outline-none focus:ring-2 focus:ring-sage-light text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Correct Answer</label>
            <div className="flex gap-3">
              <button type="button" onClick={() => setNewAnswer('mom')}
                className="flex-1 py-3 rounded-xl font-bold text-base transition border-2"
                style={newAnswer === 'mom' ? { background: c1, borderColor: c1, color: textColor(c1) } : {}}>
                {p1}
              </button>
              <button type="button" onClick={() => setNewAnswer('dad')}
                className="flex-1 py-3 rounded-xl font-bold text-base transition border-2"
                style={newAnswer === 'dad' ? { background: c2, borderColor: c2, color: textColor(c2) } : {}}>
                {p2}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={saveToLib} onChange={e => setSaveToLib(e.target.checked)}
              className="w-4 h-4 accent-sage rounded" />
            <span className="text-sm text-wood-mid">Save to question library</span>
          </label>

          <button type="submit" disabled={addingQ || !newText.trim()}
            className="w-full bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3 rounded-full transition text-sm">
            {addingQ ? 'Adding…' : 'Add Question'}
          </button>
          </div>
        </form>

        {/* ── QUESTIONS IN GAME ── */}
        {questions.length > 0 && (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
            <div className="bg-sage px-5 py-3 flex items-center justify-between">
              <h2 className="text-white font-semibold text-base">Questions in Game <span className="font-normal text-white/70 text-sm">({questions.length})</span></h2>
              <span className="text-white/60 text-xs">drag to reorder</span>
            </div>
            <div className="divide-y divide-sage-light/20">
              {questions.map((q, idx) => {
                const done = questionResults.some(r => r.questionId === q.id);
                const isCurrent = currentQ?.id === q.id;
                const draggable = !done && !isCurrent;
                return (
                  <div
                    key={q.id}
                    draggable={draggable}
                    onDragStart={draggable ? e => handleDragStart(e, idx) : undefined}
                    onDragOver={e => handleDragOver(e, idx)}
                    onDrop={e => handleDrop(e, idx)}
                    onDragEnd={handleDragEnd}
                    className={`px-5 py-3.5 flex items-start gap-3 transition ${
                      isCurrent ? 'bg-sage-pale' :
                      dragOverIndex === idx && dragIndex !== idx ? 'bg-honey-pale' :
                      dragIndex === idx ? 'opacity-40' :
                      done ? 'opacity-50' : ''
                    }`}
                  >
                    <div className={`text-lg select-none leading-none mt-0.5 flex-shrink-0 ${draggable ? 'cursor-grab active:cursor-grabbing text-sage-light' : 'text-canvas'}`}>⠿</div>
                    <div className="text-xs text-sage-mid font-semibold w-4 mt-0.5 flex-shrink-0">{idx + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium text-sm ${isCurrent ? 'text-sage' : 'text-wood'}`}>{q.text}</div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs px-1.5 py-0.5 rounded-full font-semibold"
                          style={{ background: q.answer === 'mom' ? c1 : c2, color: textColor(q.answer === 'mom' ? c1 : c2) }}>
                          {q.answer === 'mom' ? p1 : p2}
                        </span>
                        {isCurrent && <span className="text-xs text-sage font-semibold">▶ Current</span>}
                        {done && <span className="text-xs text-sage-mid">✓ Done</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 items-center flex-shrink-0">
                      {qLibrary.some(l => l.text.toLowerCase() === q.text.toLowerCase()) ? (
                        <span className="text-sage-mid flex-shrink-0" title="In library"><LibraryIcon className="w-5 h-5" /></span>
                      ) : (
                        <button
                          onClick={() => saveQToLibrary(q)}
                          className="text-xs text-sage-mid hover:text-sage transition"
                          title="Save to library"
                        ><BookmarkIcon className="w-5 h-5" /></button>
                      )}
                      {draggable && (
                        <button onClick={() => deleteQuestion(q.id)}
                          className="text-wood-light hover:text-red-400 transition text-sm"
                          title="Delete">✕</button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
