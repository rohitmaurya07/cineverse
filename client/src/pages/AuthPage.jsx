import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Film } from 'lucide-react';
import { clearAuthError, loginUser, registerUser } from '../store/slices/authSlice';

export function AuthPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      if (mode === 'login') {
        await dispatch(loginUser({ email, password })).unwrap();
      } else {
        await dispatch(registerUser({ name, email, password })).unwrap();
      }
      navigate('/');
    } catch {
      // handled in redux state
    }
  }

  function switchMode(nextMode) {
    dispatch(clearAuthError());
    setMode(nextMode);
  }

  return (
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-[#242424] bg-[#141414] p-6 sm:p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[#f2542d] text-white">
          <Film className="h-5 w-5" />
        </span>
        <h1 className="text-xl font-semibold text-[#f1f1f1]">
          {mode === 'login' ? 'Sign in to CineVerse' : 'Create your CineVerse account'}
        </h1>
        <p className="mt-1 text-xs text-[#aaaaaa]">
          Sync your watchlist, favourites, and playback history.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-[#f2542d]/40 bg-[#f2542d]/10 px-3.5 py-2.5 text-xs text-[#f2542d]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#cccccc]">Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="h-10 w-full rounded-lg border border-[#2c2c2c] bg-[#0f0f0f] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#cccccc]">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="h-10 w-full rounded-lg border border-[#2c2c2c] bg-[#0f0f0f] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#cccccc]">Password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="h-10 w-full rounded-lg border border-[#2c2c2c] bg-[#0f0f0f] px-3 text-sm text-[#f1f1f1] focus:border-[#f2542d] focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-10 w-full rounded-full bg-[#f2542d] text-sm font-semibold text-white transition hover:bg-[#e04822] disabled:opacity-60"
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
        </button>
      </form>

      <div className="mt-5 text-center text-xs text-[#aaaaaa]">
        {mode === 'login' ? (
          <>
            Don&apos;t have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('register')}
              className="font-medium text-[#f2542d] hover:underline"
            >
              Sign up
            </button>
          </>
        ) : (
          <>
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="font-medium text-[#f2542d] hover:underline"
            >
              Sign in
            </button>
          </>
        )}
      </div>
    </div>
  );
}
