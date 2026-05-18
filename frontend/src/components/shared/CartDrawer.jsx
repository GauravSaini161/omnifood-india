import { X, Minus, Plus, Trash2, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateItem, removeItem, getTotal } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const loggedIn = isAuthenticated();
  const total = getTotal();
  const TAX_RATE = 0.05;
  const DELIVERY = 49;
  const tax = total * TAX_RATE;
  const grandTotal = total + tax + DELIVERY;

  return (
    <>
      {/* Backdrop */}
      <div onClick={closeCart}
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-[140] transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`} />

      {/* Drawer */}
      <div className={`fixed right-0 top-0 h-full w-full max-w-[420px] z-[150] flex flex-col transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : 'translate-x-full'
      }`} style={{ background: 'var(--bg-secondary)', borderLeft: '1px solid var(--border-card)' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid var(--border-card)' }}>
          <div>
            <h2 className="font-display font-bold text-xl" style={{ color: 'var(--text-primary)' }}>Your Cart</h2>
            {items.length > 0 && (
              <p className="text-xs text-slate-500 mt-0.5">{items.length} item{items.length !== 1 ? 's' : ''}</p>
            )}
          </div>
          <button onClick={closeCart}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white transition-all"
            style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
            <X size={16} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-slate-500">
              <ShoppingCart size={48} className="mb-4 opacity-20" />
              <p className="font-medium mb-1" style={{ color: 'var(--text-primary)' }}>Your cart is empty</p>
              <p className="text-sm mb-6">Add some delicious meals to get started</p>
              <Link to="/meals" onClick={closeCart} className="btn-brand text-sm px-5 py-2.5 rounded-xl">
                Browse Meals →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div key={item.meal._id} className="flex gap-3 rounded-2xl p-3.5"
                  style={{ background: 'var(--bg-card)', border: '1px solid var(--border-card)' }}>
                  <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                    style={{ background: 'var(--bg-primary)' }}>
                    {item.meal.emoji}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold mb-0.5 truncate" style={{ color: 'var(--text-primary)' }}>
                      {item.meal.name}
                    </p>
                    <p className="text-sm font-bold text-brand-400 mb-2">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </p>
                    <div className="flex items-center gap-2">
                      <button onClick={() => updateItem(item.meal._id, item.quantity - 1, loggedIn)}
                        className="w-6 h-6 rounded-lg border border-white/10 text-slate-400 hover:border-brand-500 hover:text-brand-400 flex items-center justify-center transition-all">
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-semibold w-5 text-center" style={{ color: 'var(--text-primary)' }}>
                        {item.quantity}
                      </span>
                      <button onClick={() => updateItem(item.meal._id, item.quantity + 1, loggedIn)}
                        className="w-6 h-6 rounded-lg border border-white/10 text-slate-400 hover:border-brand-500 hover:text-brand-400 flex items-center justify-center transition-all">
                        <Plus size={12} />
                      </button>
                    </div>
                  </div>
                  <button onClick={() => removeItem(item.meal._id, loggedIn)}
                    className="text-slate-500 hover:text-red-400 transition-colors self-start pt-0.5">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Summary + CTA */}
        {items.length > 0 && (
          <div className="px-6 py-5" style={{ borderTop: '1px solid var(--border-card)' }}>
            <div className="space-y-2 mb-4 text-sm">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span><span>₹{total.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>GST (5%)</span><span>₹{tax.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Delivery fee</span><span>₹{DELIVERY}</span>
              </div>
              <div className="flex justify-between font-bold text-base pt-3" style={{ color: 'var(--text-primary)', borderTop: '1px solid var(--border-card)' }}>
                <span>Total</span><span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            </div>
            <Link
              to={loggedIn ? '/checkout' : '/login'}
              onClick={closeCart}
              className="btn-brand w-full text-center block py-3.5 rounded-xl font-semibold">
              {loggedIn ? 'Proceed to Checkout →' : 'Login to Checkout →'}
            </Link>
            <Link to="/cart" onClick={closeCart}
              className="block text-center text-xs text-slate-500 hover:text-slate-300 mt-3 transition-colors">
              View full cart
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
