import { useState, useEffect, useRef } from 'react';
import Layout from '../components/layout/Layout';
import { searchMedicines, getFefoBatch, createSale } from '../services/api';
import { MdSearch, MdDelete, MdPointOfSale, MdCheckCircle } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function Billing() {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastInvoice, setLastInvoice] = useState(null);
  const searchRef = useRef(null);

  const TAX_RATE = 0.05;

  useEffect(() => {
    if (query.length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await searchMedicines(query);
          setSuggestions(res.data);
        } catch (err) { console.error(err); }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSuggestions([]);
    }
  }, [query]);

  const addToCart = async (medicine) => {
    // Check if already in cart
    if (cart.find(item => item.medicineId === medicine.id)) {
      toast.error('Already in cart. Update quantity instead.');
      setQuery('');
      setSuggestions([]);
      return;
    }

    try {
      const res = await getFefoBatch(medicine.id);
      const batch = res.data;

      setCart([...cart, {
        medicineId: medicine.id,
        medicineName: medicine.name,
        batchId: batch.id,
        batchNumber: batch.batchNumber,
        expiryDate: batch.expiryDate,
        unitPrice: batch.sellingPrice,
        availableQty: batch.availableQuantity,
        quantity: 1,
      }]);

      setQuery('');
      setSuggestions([]);
      toast.success(`${medicine.name} added`);
    } catch (err) {
      toast.error(err.response?.data?.error || 'No stock available');
    }
  };

  const updateCartQty = (index, qty) => {
    const updated = [...cart];
    const maxQty = updated[index].availableQty;
    updated[index].quantity = Math.min(Math.max(1, parseInt(qty) || 1), maxQty);
    setCart(updated);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const taxableAmount = subtotal - discount;
  const tax = Math.round(taxableAmount * TAX_RATE * 100) / 100;
  const grandTotal = Math.round((taxableAmount + tax) * 100) / 100;

  const handleSubmit = async () => {
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    setSubmitting(true);
    try {
      const res = await createSale({
        customerName: customerName || 'Walk-in',
        customerPhone,
        discount,
        paymentMethod,
        items: cart.map(item => ({
          medicineId: item.medicineId,
          batchId: item.batchId,
          quantity: item.quantity,
        }))
      });
      setLastInvoice(res.data);
      setCart([]);
      setDiscount(0);
      setCustomerName('');
      setCustomerPhone('');
      toast.success('Bill generated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create bill');
    } finally {
      setSubmitting(false);
    }
  };

  const newBill = () => { setLastInvoice(null); searchRef.current?.focus(); };

  // Invoice success screen
  if (lastInvoice) {
    return (
      <Layout title="Billing (POS)">
        <div style={{ maxWidth: '500px', margin: '40px auto', textAlign: 'center' }}>
          <div className="card" style={{ padding: '40px' }}>
            <MdCheckCircle size={64} color="var(--color-accent)" />
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-text-white)', marginTop: '16px' }}>Bill Generated!</h2>
            <p style={{ color: 'var(--color-text-muted)', marginTop: '8px' }}>Invoice #{lastInvoice.invoiceNumber}</p>
            <div style={{ margin: '24px 0', padding: '20px', background: 'var(--color-bg-primary)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-accent)' }}>₹{lastInvoice.totalAmount?.toLocaleString('en-IN')}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                Customer: {lastInvoice.customerName} · {lastInvoice.paymentMethod}
              </div>
            </div>
            <button className="btn btn-primary" onClick={newBill} style={{ width: '100%', padding: '14px' }}>
              <MdPointOfSale /> New Bill
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Billing (POS)">
      <div className="billing-layout">
        {/* Left: Search + Cart */}
        <div className="billing-cart">
          {/* Search */}
          <div className="card" style={{ marginBottom: '16px', position: 'relative' }}>
            <div className="search-bar">
              <MdSearch />
              <input
                ref={searchRef}
                placeholder="Search medicine by name..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                autoFocus
              />
            </div>
            {suggestions.length > 0 && (
              <div style={{ position: 'absolute', left: '20px', right: '20px', top: '60px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', zIndex: 50, maxHeight: '240px', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}>
                {suggestions.map(med => (
                  <div key={med.id} onClick={() => addToCart(med)} style={{ padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid var(--color-border-light)', transition: 'background 0.15s' }} onMouseEnter={e => e.target.style.background = 'var(--color-bg-hover)'} onMouseLeave={e => e.target.style.background = 'transparent'}>
                    <strong style={{ color: 'var(--color-text-white)' }}>{med.name}</strong>
                    <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{med.genericName} · {med.manufacturer}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Cart table */}
          <div className="data-table-container" style={{ flex: 1 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch</th>
                  <th>Expiry</th>
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Total</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cart.length > 0 ? cart.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 600, color: 'var(--color-text-white)' }}>{item.medicineName}</td>
                    <td><span className="badge badge-info">{item.batchNumber}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{item.expiryDate}</td>
                    <td>₹{item.unitPrice}</td>
                    <td>
                      <input type="number" className="form-input" style={{ width: '60px', padding: '6px 8px' }}
                        min="1" max={item.availableQty} value={item.quantity}
                        onChange={e => updateCartQty(i, e.target.value)} />
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--color-accent)' }}>₹{(item.unitPrice * item.quantity).toFixed(2)}</td>
                    <td><button className="btn btn-danger btn-sm btn-icon" onClick={() => removeFromCart(i)}><MdDelete /></button></td>
                  </tr>
                )) : (
                  <tr><td colSpan="7" className="empty-state" style={{ padding: '60px 20px' }}>
                    <MdPointOfSale size={40} style={{ opacity: 0.3 }} /><p>Search and add medicines to start billing</p>
                  </td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Summary */}
        <div className="billing-summary">
          <h3 className="card-title" style={{ marginBottom: '16px' }}>Bill Summary</h3>

          <div className="form-group">
            <label className="form-label">Customer Name</label>
            <input className="form-input" placeholder="Walk-in" value={customerName} onChange={e => setCustomerName(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-input" placeholder="Optional" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
          </div>

          <div style={{ flex: 1 }} />

          <div className="billing-total-row">
            <span>Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>
          <div className="billing-total-row">
            <span>Discount</span>
            <input type="number" className="form-input" style={{ width: '90px', padding: '4px 8px', textAlign: 'right' }}
              min="0" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)} />
          </div>
          <div className="billing-total-row">
            <span>Tax (5% GST)</span>
            <span>₹{tax.toFixed(2)}</span>
          </div>
          <div className="billing-total-row grand-total">
            <span>Grand Total</span>
            <span>₹{grandTotal.toFixed(2)}</span>
          </div>

          <div style={{ marginTop: '16px' }}>
            <label className="form-label">Payment Method</label>
            <div className="payment-methods">
              {['CASH', 'CARD', 'UPI'].map(method => (
                <button key={method} type="button"
                  className={`payment-btn ${paymentMethod === method ? 'selected' : ''}`}
                  onClick={() => setPaymentMethod(method)}>
                  {method}
                </button>
              ))}
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting || cart.length === 0}
            style={{ width: '100%', padding: '14px', fontSize: '1rem', marginTop: '12px' }}>
            <MdPointOfSale /> {submitting ? 'Processing...' : 'Generate Bill'}
          </button>
        </div>
      </div>
    </Layout>
  );
}
