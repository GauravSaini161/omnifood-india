import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Login() {
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading } = useAuthStore();
  const { syncFromServer } = useCartStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    const result = await login(data.email, data.password);
    if (result.success) {
      syncFromServer();
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } else {
      toast.error(result.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 pt-20">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 font-display font-bold text-xl mb-6" style={{ color: 'var(--text-primary)' }}>
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">🥗</div>
            Omnifood
          </Link>
          <h1 className="font-display text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Welcome back</h1>
          <p className="text-slate-500 text-sm">Sign in to your account</p>
        </div>
        <div className="card-glass rounded-3xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">Email</label>
              <input {...register('email')} type="email" placeholder="you@example.com" className="input-dark" />
              {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-semibold text-slate-400">Password</label>
                <Link to="/forgot-password" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="••••••••" className="input-dark pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <button type="submit" disabled={isLoading}
              className="btn-brand w-full py-3.5 rounded-xl font-semibold disabled:opacity-60 disabled:cursor-not-allowed">
              {isLoading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>
          <div className="mt-4 p-3 bg-brand-500/8 border border-brand-500/20 rounded-xl text-xs text-slate-400 text-center">
            <strong className="text-slate-300">Demo Admin:</strong> admin@omnifood.com / Admin@123
          </div>
        </div>
        <p className="text-center text-sm text-slate-500 mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-brand-400 hover:text-brand-300 font-medium">Sign up for free</Link>
        </p>
      </div>
    </div>
  );
}
