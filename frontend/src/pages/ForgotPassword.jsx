import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import toast from 'react-hot-toast';

const schema = z.object({ email: z.string().email('Invalid email') });

export default function ForgotPassword() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ email }) => {
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch {
      toast.error('Something went wrong. Please try again.');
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
          <h1 className="font-display text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Forgot password?</h1>
          <p className="text-slate-500 text-sm">No worries — we'll send you reset instructions.</p>
        </div>

        <div className="card-glass rounded-3xl p-8">
          {sent ? (
            <div className="text-center py-4">
              <div className="text-5xl mb-4">📧</div>
              <h3 className="font-display text-xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Check your email</h3>
              <p className="text-slate-400 text-sm mb-6">If an account exists for that email, we've sent password reset instructions.</p>
              <Link to="/login" className="btn-brand px-6 py-2.5 rounded-xl text-sm">Back to login</Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-2">Email address</label>
                <input {...register('email')} type="email" placeholder="you@example.com" className="input-dark" />
                {errors.email && <p className="text-red-400 text-xs mt-1">{errors.email.message}</p>}
              </div>
              <button type="submit" disabled={isSubmitting}
                className="btn-brand w-full py-3.5 rounded-xl font-semibold disabled:opacity-60">
                {isSubmitting ? 'Sending...' : 'Send reset link →'}
              </button>
            </form>
          )}
        </div>
        <p className="text-center text-sm text-slate-500 mt-6">
          Remember your password?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
