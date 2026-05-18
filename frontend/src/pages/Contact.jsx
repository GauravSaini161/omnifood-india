import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import api from '../services/api';
import toast from 'react-hot-toast';
import { useState } from 'react';

const schema = z.object({
  name: z.string().min(2), email: z.string().email(),
  subject: z.string().optional(), message: z.string().min(10),
});

export default function Contact() {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (data) => {
    try {
      await api.post('/contact', data);
      toast.success('Message sent! We\'ll get back to you soon.');
      reset(); setSent(true);
    } catch { toast.error('Failed to send. Try again.'); }
  };

  return (
    <div className="pt-28 pb-20 px-6 md:px-12 min-h-screen">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div>
            <p className="section-tag">Contact</p>
            <h1 className="section-title mb-4">Let's talk 🇮🇳</h1>
            <p className="text-slate-500 mb-8 leading-relaxed">Have questions about our meal plans, subscriptions, or anything else? We'd love to hear from you.</p>
            {[
              { icon: '📧', label: 'Email', val: 'support@omnifoodindia.in' },
              { icon: '📞', label: 'Phone', val: '+91 98765 43210' },
              { icon: '📍', label: 'Address', val: 'Jaipur, Rajasthan, India' },
              { icon: '⏰', label: 'Business Hours', val: 'Mon–Sat, 9:00 AM – 8:00 PM IST' },
            ].map(({ icon, label, val }) => (
              <div key={label} className="flex items-center gap-4 mb-5">
                <div className="w-10 h-10 bg-brand-500/12 rounded-xl flex items-center justify-center">{icon}</div>
                <div><p className="text-xs text-slate-500">{label}</p><p className="text-white font-medium">{val}</p></div>
              </div>
            ))}
          </div>
          <div className="card-glass rounded-3xl p-8">
            {sent ? (
              <div className="text-center py-10">
                <div className="text-5xl mb-4">✉️</div>
                <h3 className="font-display text-2xl font-bold text-white mb-2">Message sent!</h3>
                <p className="text-slate-500 mb-6">We'll get back to you within 24 hours.</p>
                <button onClick={() => setSent(false)} className="btn-brand px-6 py-2.5 rounded-xl text-sm">Send another</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {[
                  { name: 'name', label: 'Name', placeholder: 'Your name', type: 'text' },
                  { name: 'email', label: 'Email', placeholder: 'you@example.com', type: 'email' },
                  { name: 'subject', label: 'Subject (optional)', placeholder: 'How can we help?', type: 'text' },
                ].map(({ name, label, placeholder, type }) => (
                  <div key={name}>
                    <label className="block text-xs font-semibold text-slate-400 mb-2">{label}</label>
                    <input {...register(name)} type={type} placeholder={placeholder} className="input-dark" />
                    {errors[name] && <p className="text-red-400 text-xs mt-1">{errors[name].message}</p>}
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-2">Message</label>
                  <textarea {...register('message')} rows={5} placeholder="Tell us more..." className="input-dark resize-none" />
                  {errors.message && <p className="text-red-400 text-xs mt-1">{errors.message.message}</p>}
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-brand w-full py-3.5 rounded-xl font-semibold disabled:opacity-60">
                  {isSubmitting ? 'Sending...' : 'Send message →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
