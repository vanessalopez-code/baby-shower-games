import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { DadIcon, LeaderboardIcon, LiveDot, MomIcon, PointerIcon, TimerIcon } from '../components/Icons';

export default function AdminMomOrDad() {
  const { gameId } = useParams();
  const { api, adminGet, state } = useGame();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [gameInfo, setGameInfo] = useState(null);
  const [settings, setSettings] = useState({ timerMode: 'auto', globalTimer: 30 });
  const [newText, setNewText] = useState('');
  const [newAnswer, setNewAnswer] = useState('mom');
  const [addingQ, setAddingQ] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [settingsMsg, setSettingsMsg] = useState('');

  if (sessionStorage.getItem('adminAuthed') !== 'yes') {
    return <Navigate to="/admin" replace />;
  }

  const gameState = state?.gameId === gameId ? state : null;

  const fetchAll = useCallback(async () => {
    const [gamesData, qs, sets] = await Promise.all([
      adminGet('/admin/games'),
      adminGet(`/admin/games/${gameId}/questions`),
      adminGet(`/admin/games/${gameId}/settings`),
    ]);
    if (Array.isArray(gamesData)) {
      setGameInfo(gamesData.find(g => g.id === gameId) || null);
    }
    if (Array.isArray(qs)) setQuestions(qs);
    if (sets && !sets.error) setSettings(sets);
  }, [adminGet, gameId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addQuestion = async e => {
    e.preventDefault();
    if (!newText.trim()) return;
    setAddingQ(true);
    const res = await api(`/admin/games/${gameId}/questions`, { text: newText.trim(), answer: newAnswer });
    setAddingQ(false);
    if (res.ok) {
      setNewText('');
      setNewAnswer('mom');
      setShowAdd(false);
      setQuestions(q => [...q, res.question]);
    }
  };

  const deleteQuestion = async (qId) => {
    await api(`/admin/games/${gameId}/questions/${qId}`, {}, 'DELETE');
    setQuestions(q => q.filter(x => x.id !== qId));
  };

  const saveSettings = async () => {
    await api(`/admin/games/${gameId}/settings`, settings);
    setSettingsMsg('Saved!');
    setTimeout(() => setSettingsMsg(''), 2000);
  };

  const startRound = () => api(`/admin/games/${gameId}/start-round`, {});
  const endRound = () => api(`/admin/games/${gameId}/end-round`, {});
  const endGame = () => api(`/admin/games/${gameId}/end-game`, {});

  const phase = gameState?.phase || 'lobby';
  const currentQ = gameState?.currentQuestion;
  const participants = gameState?.participants || [];
  const questionResults = gameState?.questionResults || [];
  const currentQIndex = gameState?.currentQuestionIndex ?? -1;

  const canStart = phase === 'lobby' || phase === 'leaderboard';
  const nextIndex = currentQIndex + 1;
  const hasMoreQuestions = nextIndex < questions.length;
  const allDone = canStart && questions.length > 0 && !hasMoreQuestions;

  return (
    <div className="min-h-screen bg-canvas pb-20">
      {/* Top bar */}
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <button onClick={() => navigate('/admin/mom-or-dad')} className="text-xs text-wood-light hover:text-wood-mid transition">← Games</button>
          <div className="font-semibold text-wood text-base mt-0.5">{gameInfo?.name || 'Loading…'}</div>
        </div>
        <div className="flex gap-2 items-center">
          <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${
            phase === 'active' ? 'bg-sage-pale text-sage border-sage-light' :
            phase === 'leaderboard' ? 'bg-honey-pale text-honey border-honey-light' :
            'bg-wood-pale text-wood-mid border-wood-light/40'
          }`}>
            {phase === 'active' ? <><LiveDot /> Live</> : phase === 'leaderboard' ? 'Leaderboard' : 'Lobby'}
          </span>
          <span className="text-xs text-sage-mid">{participants.length} players</span>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-5 space-y-5">

        {/* Round controls */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-5 space-y-3">
          <h2 className="font-semibold text-wood text-base">Round Controls</h2>

          {phase === 'active' && currentQ && (
            <div className="bg-sage-pale rounded-xl p-4 border border-sage-light">
              <div className="text-xs font-semibold text-sage-mid uppercase tracking-wide mb-1">Current Question</div>
              <div className="font-semibold text-wood">{currentQ.text}</div>
              <div className="text-sm text-sage-mid mt-1">
                {participants.filter(p => p.hasGuessed).length} / {participants.length} guessed
              </div>
            </div>
          )}

          {phase === 'leaderboard' && questionResults.length > 0 && (
            <div className="bg-honey-pale rounded-xl p-4 border border-honey-light">
              <div className="text-xs font-semibold text-honey uppercase tracking-wide mb-1">Last Question Result</div>
              <div className="font-semibold text-wood">{questionResults[questionResults.length - 1].text}</div>
              <div className="text-sm text-sage-mid mt-1">
                Answer: <span className="font-semibold capitalize">{questionResults[questionResults.length - 1].answer}</span>
                {' · '}
                {questionResults[questionResults.length - 1].guesses.filter(g => g.correct).length} correct
              </div>
            </div>
          )}

          <div className="flex gap-3 flex-wrap">
            {phase === 'active' && (
              <button
                onClick={endRound}
                className="flex-1 bg-wood text-white font-semibold py-3 rounded-full hover:bg-wood-mid transition text-sm"
              >
                Close Guesses & Reveal
              </button>
            )}
            {canStart && (
              <button
                onClick={startRound}
                disabled={!hasMoreQuestions}
                className="flex-1 bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3 rounded-full transition text-sm"
              >
                {phase === 'lobby' ? 'Start Round 1' : `Next Question (${nextIndex + 1}/${questions.length})`}
              </button>
            )}
          </div>

          {allDone && (
            <button
              onClick={endGame}
              className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-3 rounded-full transition text-sm"
            >
              <LeaderboardIcon className="w-5 h-5 mr-1 align-text-bottom" />Show Final Results
            </button>
          )}
          {questions.length === 0 && (
            <p className="text-sm text-sage-mid text-center">Add questions below to get started.</p>
          )}
        </div>

        {/* Questions */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 overflow-hidden">
          <div className="bg-sage px-5 py-3 flex items-center justify-between">
            <h2 className="text-white font-semibold text-base">Questions ({questions.length})</h2>
            {!showAdd && (
              <button
                onClick={() => setShowAdd(true)}
                className="bg-white/20 hover:bg-white/30 text-white text-sm font-semibold px-3 py-1 rounded-full transition"
              >
                + Add
              </button>
            )}
          </div>

          {showAdd && (
            <form onSubmit={addQuestion} className="p-5 space-y-3 border-b border-sage-light/20">
              <div>
                <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Statement</label>
                <input
                  value={newText}
                  onChange={e => setNewText(e.target.value)}
                  placeholder="e.g. Who cried at the gender reveal?"
                  autoFocus
                  className="w-full bg-sage-pale border border-sage-light rounded-xl px-4 py-3 text-wood placeholder-sage-mid focus:outline-none focus:ring-2 focus:ring-sage-light"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Correct Answer</label>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setNewAnswer('mom')}
                    className={`flex-1 py-3 rounded-xl font-bold text-base transition border-2 ${newAnswer === 'mom' ? 'bg-pink-100 border-pink-400 text-pink-700' : 'bg-canvas border-sage-light text-sage-mid hover:bg-pink-50'}`}
                  >
                    <MomIcon className="w-5 h-5 mr-1 align-text-bottom" />Mom
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewAnswer('dad')}
                    className={`flex-1 py-3 rounded-xl font-bold text-base transition border-2 ${newAnswer === 'dad' ? 'bg-blue-100 border-blue-400 text-blue-700' : 'bg-canvas border-sage-light text-sage-mid hover:bg-blue-50'}`}
                  >
                    <DadIcon className="w-5 h-5 mr-1 align-text-bottom" />Dad
                  </button>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={addingQ || !newText.trim()}
                  className="flex-1 bg-sage hover:bg-sage-mid disabled:opacity-40 text-white font-semibold py-3 rounded-full transition"
                >
                  {addingQ ? 'Adding…' : 'Add Question'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowAdd(false); setNewText(''); setNewAnswer('mom'); }}
                  className="px-5 py-3 rounded-full border border-sage-light text-sage-mid hover:bg-canvas transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {questions.length === 0 ? (
            <div className="p-8 text-center text-sage-mid text-sm">No questions yet. Add one above!</div>
          ) : (
            <div className="divide-y divide-sage-light/20">
              {questions.map((q, idx) => {
                const done = questionResults.some(r => r.questionId === q.id);
                const isCurrent = currentQ?.id === q.id;
                return (
                  <div key={q.id} className={`px-5 py-4 flex items-start gap-3 ${done ? 'opacity-50' : ''}`}>
                    <div className="text-xs text-sage-mid font-semibold w-5 mt-0.5 flex-shrink-0">{idx + 1}</div>
                    <div className="flex-1 min-w-0">
                      <div className={`font-medium text-wood text-sm ${isCurrent ? 'text-sage' : ''}`}>{q.text}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${q.answer === 'mom' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'}`}>
                          {q.answer === 'mom' ? <><MomIcon className="w-4 h-4 mr-1 align-text-bottom" />Mom</> : <><DadIcon className="w-4 h-4 mr-1 align-text-bottom" />Dad</>}
                        </span>
                        {isCurrent && <span className="text-xs text-sage font-semibold">▶ Current</span>}
                        {done && <span className="text-xs text-sage-mid">✓ Done</span>}
                      </div>
                    </div>
                    {!done && !isCurrent && (
                      <button
                        onClick={() => deleteQuestion(q.id)}
                        className="text-wood-light hover:text-red-400 transition text-sm flex-shrink-0 mt-0.5"
                        title="Delete"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-5 space-y-4">
          <h2 className="font-semibold text-wood text-base">Settings</h2>
          <div>
            <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">Timer Mode</label>
            <div className="flex gap-2">
              {['auto', 'manual'].map(mode => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setSettings(s => ({ ...s, timerMode: mode }))}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition border-2 ${settings.timerMode === mode ? 'bg-sage text-white border-sage' : 'bg-canvas text-wood-mid border-sage-light hover:bg-sage-pale'}`}
                >
                  {mode === 'auto' ? <><TimerIcon className="w-5 h-5 mr-1 align-text-bottom" />Auto</> : <><PointerIcon className="w-5 h-5 mr-1 align-text-bottom" />Manual</>}
                </button>
              ))}
            </div>
          </div>
          {settings.timerMode === 'auto' && (
            <div>
              <label className="block text-xs font-semibold text-wood-mid uppercase tracking-wide mb-2">
                Timer: {settings.globalTimer}s
              </label>
              <input
                type="range"
                min={10} max={120} step={5}
                value={settings.globalTimer}
                onChange={e => setSettings(s => ({ ...s, globalTimer: Number(e.target.value) }))}
                className="w-full accent-sage"
              />
              <div className="flex justify-between text-xs text-sage-mid mt-1"><span>10s</span><span>120s</span></div>
            </div>
          )}
          <button
            onClick={saveSettings}
            className="w-full bg-sage hover:bg-sage-mid text-white font-semibold py-3 rounded-full transition text-sm"
          >
            {settingsMsg || 'Save Settings'}
          </button>
        </div>

        {/* Players */}
        {participants.length > 0 && (
          <div className="bg-white rounded-2xl shadow border border-sage-light/30 p-5">
            <h2 className="font-semibold text-wood text-base mb-3">Players ({participants.length})</h2>
            <div className="space-y-2">
              {[...participants].sort((a, b) => b.totalScore - a.totalScore).map((p, i) => (
                <div key={p.name} className="flex items-center gap-3">
                  <span className="text-xs text-sage-mid w-4">{i + 1}</span>
                  <span className="flex-1 text-sm text-wood font-medium">{p.name}</span>
                  {p.hasGuessed && phase === 'active' && <span className="text-xs text-sage">✓ Guessed</span>}
                  <span className="text-sm font-semibold text-sage">{p.totalScore} pts</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
