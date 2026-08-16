import { useState, useEffect } from 'react';
import Layout from '../components/layout/Layout';
import { getDashboardStats } from '../services/api';
import { MdAttachMoney, MdReceipt, MdMedication, MdWarning, MdSchedule, MdError } from 'react-icons/md';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await getDashboardStats();
      setStats(res.data);
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="loading-spinner"><div className="spinner"></div></div>
      </Layout>
    );
  }

  const statCards = [
    { label: "Today's Sales", value: `₹${(stats?.todaySales || 0).toLocaleString('en-IN')}`, icon: MdAttachMoney, color: '#10b981' },
    { label: "Today's Bills", value: stats?.todayBills || 0, icon: MdReceipt, color: '#3b82f6' },
    { label: 'Total Medicines', value: stats?.totalMedicines || 0, icon: MdMedication, color: '#8b5cf6' },
    { label: 'Low Stock', value: stats?.lowStockCount || 0, icon: MdWarning, color: '#f59e0b' },
    { label: 'Expiring Soon', value: stats?.expiringSoonCount || 0, icon: MdSchedule, color: '#f97316' },
    { label: 'Expired', value: stats?.expiredCount || 0, icon: MdError, color: '#ef4444' },
  ];

  return (
    <Layout title="Dashboard">
      {/* Stats Cards */}
      <div className="stats-grid">
        {statCards.map((card, i) => (
          <div key={i} className="stat-card" style={{ '--stat-color': card.color }}>
            <div className="stat-icon" style={{ background: `${card.color}20`, color: card.color }}>
              <card.icon />
            </div>
            <div className="stat-info">
              <h3>{card.value}</h3>
              <p>{card.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Sales Trend (Last 7 Days)</h3>
          {stats?.dailySalesChart?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={stats.dailySalesChart}>
                <defs>
                  <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3a4e" />
                <XAxis dataKey="date" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #2a3a4e', borderRadius: '8px', color: '#e2e8f0' }} />
                <Area type="monotone" dataKey="amount" stroke="#10b981" fill="url(#salesGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><p>No sales data yet</p></div>
          )}
        </div>

        <div className="chart-card">
          <h3>Top Selling Medicines</h3>
          {stats?.topSellingMedicines?.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={stats.topSellingMedicines} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#2a3a4e" />
                <XAxis type="number" stroke="#64748b" fontSize={12} />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={11} width={120} />
                <Tooltip contentStyle={{ background: '#1e2a3a', border: '1px solid #2a3a4e', borderRadius: '8px', color: '#e2e8f0' }} />
                <Bar dataKey="quantity" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state"><p>No sales data yet</p></div>
          )}
        </div>
      </div>

      {/* Alerts + Recent Sales */}
      <div className="charts-grid">
        {/* Expiry Alerts */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">⚠️ Expiry Alerts</h3>
            <span className="badge badge-warning">{stats?.expiryAlerts?.length || 0} items</span>
          </div>
          <div className="alert-list">
            {stats?.expiryAlerts?.length > 0 ? (
              stats.expiryAlerts.slice(0, 6).map((alert, i) => (
                <div key={i} className={`alert-item ${alert.daysUntilExpiry <= 30 ? 'alert-danger' : 'alert-warning'}`}>
                  <div className="alert-item-text">
                    <strong>{alert.medicineName}</strong>
                    <span>Batch: {alert.batchNumber} · Qty: {alert.availableQuantity} · Expires in {alert.daysUntilExpiry} days</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state" style={{ padding: '24px' }}><p>No expiry alerts</p></div>
            )}
          </div>
        </div>

        {/* Recent Sales */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🧾 Recent Sales</h3>
          </div>
          <div className="data-table-container" style={{ border: 'none' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Method</th>
                </tr>
              </thead>
              <tbody>
                {stats?.recentSales?.length > 0 ? (
                  stats.recentSales.map((sale, i) => (
                    <tr key={i}>
                      <td style={{ color: 'var(--color-accent)', fontWeight: 600 }}>{sale.invoiceNumber}</td>
                      <td>{sale.customerName || 'Walk-in'}</td>
                      <td>₹{sale.totalAmount?.toLocaleString('en-IN')}</td>
                      <td><span className="badge badge-info">{sale.paymentMethod}</span></td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>No sales yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      {stats?.lowStockAlerts?.length > 0 && (
        <div className="card" style={{ marginTop: '20px' }}>
          <div className="card-header">
            <h3 className="card-title">📦 Low Stock Alerts</h3>
            <span className="badge badge-danger">{stats.lowStockAlerts.length} medicines</span>
          </div>
          <div className="alert-list">
            {stats.lowStockAlerts.map((alert, i) => (
              <div key={i} className="alert-item alert-danger">
                <div className="alert-item-text">
                  <strong>{alert.medicineName}</strong>
                  <span>Current: {alert.currentStock} units · Reorder Level: {alert.reorderLevel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Layout>
  );
}
