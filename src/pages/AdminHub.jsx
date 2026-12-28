import { useNavigate, Navigate } from 'react-router-dom';

export default function AdminHub() {
  const navigate = useNavigate();

  if (sessionStorage.getItem('adminAuthed') !== 'yes') {
    return <Navigate to="/admin" replace />;
  }

  const logout = () => {
    sessionStorage.removeItem('adminAuthed');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-canvas">
      <div className="bg-white shadow-sm px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-sage-light/30">
        <div>
          <div className="font-semibold text-wood text-base">Admin</div>
          <div className="text-xs text-sage-mid">Select a game to manage</div>
        </div>
        <div className="flex gap-3 items-center">
          <button onClick={() => navigate('/')} className="text-sm text-wood-light hover:text-wood-mid transition">Home</button>
          <button onClick={logout} className="text-sm text-red-400 hover:text-red-500 transition">Logout</button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-8 space-y-4">
        <h2 className="text-xs font-semibold text-wood-mid uppercase tracking-wide mb-4">Games</h2>

        <button
          onClick={() => navigate('/admin/price-is-right')}
          className="w-full bg-white rounded-2xl shadow p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
        >
          <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center text-3xl flex-shrink-0">💰</div>
          <div>
            <div className="font-semibold text-wood text-lg">Price Is Right</div>
            <div className="text-sm text-sage-mid">Manage items, run rounds, view scores</div>
          </div>
          <span className="ml-auto text-sage-mid">→</span>
        </button>

        <button
          onClick={() => navigate('/admin/mom-or-dad')}
          className="w-full bg-white rounded-2xl shadow p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
        >
          <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center text-3xl flex-shrink-0">👨‍👩‍👦</div>
          <div>
            <div className="font-semibold text-wood text-lg">Mommy or Daddy?</div>
            <div className="text-sm text-sage-mid">Manage questions, run rounds, view scores</div>
          </div>
          <span className="ml-auto text-sage-mid">→</span>
        </button>

        <button
          onClick={() => navigate('/admin/baby-food')}
          className="w-full bg-white rounded-2xl shadow p-5 flex items-center gap-4 text-left hover:shadow-md hover:border-sage-mid border border-sage-light/30 transition"
        >
          <div className="w-14 h-14 rounded-xl bg-sage-pale flex items-center justify-center text-3xl flex-shrink-0">🍼</div>
          <div>
            <div className="font-semibold text-wood text-lg">Baby Food</div>
            <div className="text-sm text-sage-mid">Add foods, start game, reveal answers</div>
          </div>
          <span className="ml-auto text-sage-mid">→</span>
        </button>
      </div>
    </div>
  );
}
