import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
      <div className="text-8xl mb-6">🍽️</div>
      <h1 className="font-display text-6xl font-bold text-white mb-3">404</h1>
      <p className="text-xl text-slate-400 mb-2">Page not found</p>
      <p className="text-slate-500 mb-10 max-w-sm">Looks like this page got eaten. Let's find you something better.</p>
      <Link to="/" className="btn-brand px-8 py-3.5 rounded-2xl">Back to Home</Link>
    </div>
  );
}
