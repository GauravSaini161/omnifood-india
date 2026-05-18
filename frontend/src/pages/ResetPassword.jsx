import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import api from '../services/api';
import { useAuthStore } from '../store/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match', path: ['confirmPassword'],
});

export default function ResetPassword() {
  const [showPass, setShowPass] = useState(false);
  const { token } = useParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async ({ password }) => {
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      // Auto-login after reset
      if (data.data?.token) {
        localStorage.setItem('token', data.data.token);
        toast.success('Password reset! You are now logged in.');
        navigate('/dashboard');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset link is invalid or expired.');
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
          <h1 className="font-display text-3xl font-bold mb-2" style={{ color: 'var(--text-primary)' }}>Set new password</h1>
          <p className="text-slate-500 text-sm">Choose a strong password for your account.</p>
        </div>
        <div className="card-glass rounded-3xl p-8">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">New Password</label>
              <div className="relative">
                <input {...register('password')} type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" className="input-dark pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-2">Confirm Password</label>
              <input {...register('confirmPassword')} type="password" placeholder="Repeat your password" className="input-dark" />
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting}
              className="btn-brand w-full py-3.5 rounded-xl font-semibold disabled:opacity-60">
              {isSubmitting ? 'Resetting...' : 'Reset password →'}
            </button>
          </form>
        </div>
        <p className="text-center text-sm text-slate-500 mt-6">
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">← Back to login</Link>
        </p>
      </div>
    </div>
  );
}
