import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t pt-14 pb-8 px-6 md:px-12"
      style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border-card)' }}>
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        <div>
          <div className="flex items-center gap-2.5 font-display font-bold text-xl mb-3"
            style={{ color: 'var(--text-primary)' }}>
            <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center">🥗</div>
            Omnifood India
          </div>
          <p className="text-sm text-slate-500 leading-relaxed max-w-[240px] mb-3">
            Healthy meals delivered across India — 365 days a year.
          </p>
          <p className="text-xs text-brand-400 font-semibold mb-5">Proudly built in India 🇮🇳</p>
          <div className="flex gap-2">
            {['𝕏', 'f', 'in', '▶'].map((icon, i) => (
              <a key={i} href="#"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:text-white text-sm transition-all"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                {icon}
              </a>
            ))}
          </div>
        </div>
        {[
          { title: 'Product', links: [['Meals', '/meals'], ['Pricing', '/pricing'], ['How it works', '/#how'], ['Reviews', '/#testimonials']] },
          { title: 'Company', links: [['About', '/about'], ['Contact', '/contact'], ['Careers', '#'], ['Blog', '#']] },
          { title: 'Legal', links: [['Privacy', '#'], ['Terms', '#'], ['Cookies', '#'], ['Security', '#']] },
        ].map(({ title, links }) => (
          <div key={title}>
            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">{title}</h4>
            {links.map(([label, href]) => (
              <Link key={label} to={href}
                className="block text-sm text-slate-500 hover:text-slate-300 mb-2.5 transition-colors">
                {label}
              </Link>
            ))}
          </div>
        ))}
      </div>
      <div className="max-w-6xl mx-auto border-t pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600"
        style={{ borderColor: 'var(--border-card)' }}>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6">
          <p>© {new Date().getFullYear()} Omnifood India. All rights reserved.</p>
          <p>📍 Jaipur, Rajasthan, India</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2 sm:gap-6 text-center">
          <a href="mailto:support@omnifoodindia.in" className="hover:text-slate-400 transition-colors">support@omnifoodindia.in</a>
          <a href="tel:+919876543210" className="hover:text-slate-400 transition-colors">+91 98765 43210</a>
          <p>Mon–Sat, 9:00 AM – 8:00 PM IST</p>
        </div>
      </div>
    </footer>
  );
}
