import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Download, Search, Users, DollarSign } from 'lucide-react';
import './index.css'; // <-- important: import the stylesheet

const donationsData = [
  { donation_id: 'DNT-1011', date: '2025-11-03', donor_name: 'Neha Malhotra', donor_type: 'Individual', amount_inr: 1800, payment_method: 'UPI', campaign: 'Medical Aid', notes: 'One-time gift' },
  { donation_id: 'DNT-1012', date: '2025-11-10', donor_name: 'CareWell Industries', donor_type: 'Corporate', amount_inr: 75000, payment_method: 'NEFT', campaign: 'Research Fund', notes: 'CSR contribution' },
  { donation_id: 'DNT-1013', date: '2025-10-28', donor_name: 'Vikram Singh', donor_type: 'Individual', amount_inr: 2500, payment_method: 'Card', campaign: 'Patient Support', notes: 'In honor of family member' },
  { donation_id: 'DNT-1014', date: '2025-10-02', donor_name: 'Pooja Nair', donor_type: 'Individual', amount_inr: 1000, payment_method: 'UPI', campaign: 'Early Detection', notes: 'Recurring (quarterly)' },
  { donation_id: 'DNT-1015', date: '2025-09-14', donor_name: 'HealthFirst Trust', donor_type: 'Corporate', amount_inr: 40000, payment_method: 'NEFT', campaign: 'General Fund', notes: 'Annual grant' },
  { donation_id: 'DNT-1016', date: '2025-08-29', donor_name: 'Amit Kulkarni', donor_type: 'Individual', amount_inr: 600, payment_method: 'UPI', campaign: 'Emergency Fund', notes: 'One-time' },
  { donation_id: 'DNT-1017', date: '2025-08-11', donor_name: 'Ritu Chawla', donor_type: 'Individual', amount_inr: 2200, payment_method: 'Card', campaign: 'Medical Aid', notes: 'Birthday fundraiser' },
  { donation_id: 'DNT-1018', date: '2025-07-07', donor_name: 'Unity Corp', donor_type: 'Corporate', amount_inr: 90000, payment_method: 'NEFT', campaign: 'Patient Support', notes: 'Matching donation' },
  { donation_id: 'DNT-1019', date: '2025-06-18', donor_name: 'Sandeep Iyer', donor_type: 'Individual', amount_inr: 350, payment_method: 'UPI', campaign: 'General Fund', notes: 'Micro-donation' },
  { donation_id: 'DNT-1020', date: '2025-05-26', donor_name: 'Kavita Deshmukh', donor_type: 'Individual', amount_inr: 5000, payment_method: 'Card', campaign: 'Research Fund', notes: 'One-time' },
];


export default function DonationDashboard() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDonorType, setFilterDonorType] = useState('All');
  const [filterCampaign, setFilterCampaign] = useState('All');
  const [chartView, setChartView] = useState('amount'); // 'amount' or 'count'
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });

  const kpis = useMemo(() => {
    const totalDonations = donationsData.reduce((s, d) => s + d.amount_inr, 0);
    const uniqueDonors = new Set(donationsData.map(d => d.donor_name)).size;
    const avgDonation = Math.round(totalDonations / donationsData.length);
    return { totalDonations, uniqueDonors, avgDonation };
  }, []);

  const monthlyData = useMemo(() => {
    const map = {};
    donationsData.forEach(d => {
      const dt = new Date(d.date);
      const key = `${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,'0')}`;
      if (!map[key]) map[key] = { month:key, amount:0, count:0 };
      map[key].amount += d.amount_inr;
      map[key].count += 1;
    });
    return Object.values(map)
      .sort((a,b) => a.month.localeCompare(b.month))
      .map(m => ({ month: new Date(m.month + '-01').toLocaleDateString('en-IN', { month:'short', year:'numeric' }), amount: m.amount, count: m.count }));
  }, []);

  const campaigns = useMemo(() => ['All', ...new Set(donationsData.map(d => d.campaign))], []);

  const filteredDonations = useMemo(() => {
    let filtered = donationsData.filter(d => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch = !q || d.donor_name.toLowerCase().includes(q) || d.donation_id.toLowerCase().includes(q);
      const matchesDonorType = filterDonorType === 'All' || d.donor_type === filterDonorType;
      const matchesCampaign = filterCampaign === 'All' || d.campaign === filterCampaign;
      return matchesSearch && matchesDonorType && matchesCampaign;
    });

    if (sortConfig.key) {
      filtered.sort((a,b) => {
        let A = a[sortConfig.key], B = b[sortConfig.key];
        if (sortConfig.key === 'date') { A = new Date(A); B = new Date(B); }
        if (A < B) return sortConfig.direction === 'asc' ? -1 : 1;
        if (A > B) return sortConfig.direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [searchTerm, filterDonorType, filterCampaign, sortConfig]);

  const exportToCSV = () => {
    const headers = ['donation_id','date','donor_name','donor_type','amount_inr','payment_method','campaign','notes'];
    const lines = [headers.join(',')].concat(filteredDonations.map(r => headers.map(h => `"${r[h]}"`).join(',')));
    const blob = new Blob([lines.join('\n')], { type:'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'jarurat_donations_export.csv'; a.click();
  };

  const handleSort = (key) => setSortConfig(cfg => ({ key, direction: cfg.key === key && cfg.direction === 'asc' ? 'desc' : 'asc' }));

  const formatCurrency = (amt) => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:0 }).format(amt);

  return (
    <div className="page">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            {/* <div className="logo-box">J</div> */}
            <div className="brand">
              <img src='https://jc.vercel.app/_app/immutable/assets/logo-transparent.BSvw7Cn6.webp' width={60} height={60} alt="Jarurat Care Logo" className="logo-img" />
              <span className="brand-title">Jarurat Care</span>
            </div>
          </div>
          <div>
            <button className="donate-btn" 
            onClick={() => window.open('https://www.jarurat.care/donate', '_blank')}>Donate Now</button>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="page-title">
          <h1>Donation Dashboard</h1>
          <p>Last updated: {new Date().toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}</p>
        </section>

        <section className="kpi-grid" aria-label="Key performance indicators">
          <div className="kpi-card" role="region" aria-label="Total donations">
            <div className="kpi-top">
              <div className="kpi-icon teal"><DollarSign /></div>
              <div></div>
            </div>
            <div className="kpi-label">Total Donations</div>
            <div className="kpi-value">{formatCurrency(kpis.totalDonations)}</div>
            <div className="kpi-sub">Year to date</div>
          </div>

          <div className="kpi-card" role="region" aria-label="Number of donors">
            <div className="kpi-top">
              <div className="kpi-icon coral"><Users /></div>
              <div></div>
            </div>
            <div className="kpi-label">Number of Donors</div>
            <div className="kpi-value">{kpis.uniqueDonors}</div>
            <div className="kpi-sub">Active supporters</div>
          </div>
        </section>

        <section className="grid-3" aria-label="Charts and filters">
          <div className="chart-card">
            <div className="chart-header">
              <div>
                <h2>Donation Trends</h2>
                <p>Monthly overview</p>
              </div>
              <div className="toggle-group" role="tablist" aria-label="Chart view toggle">
                <button className={`toggle-btn ${chartView === 'amount' ? 'active' : ''}`} onClick={() => setChartView('amount')}>Amount</button>
                <button className={`toggle-btn ${chartView === 'count' ? 'active' : ''}`} onClick={() => setChartView('count')}>Count</button>
              </div>
            </div>

            <div className="chart-body" role="img" aria-label="Monthly donations chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="month" stroke="#6b7280" style={{ fontSize: 12 }} />
                  <YAxis stroke="#6b7280" style={{ fontSize: 12 }} />
                  <Tooltip formatter={(value) => chartView === 'amount' ? formatCurrency(value) : value} />
                  <Line type="monotone" dataKey={chartView} stroke={chartView === 'amount' ? '#006B63' : '#0d9488'} strokeWidth={3} dot={{ r:4 }} activeDot={{ r:6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <aside className="filters-card" aria-label="Quick filters">
            <h3>Quick Filters</h3>

            <div className="form-field">
              <label className="label">Donor Type</label>
              <select className="select" value={filterDonorType} onChange={e => setFilterDonorType(e.target.value)}>
                <option>All</option>
                <option>Individual</option>
                <option>Corporate</option>
              </select>
            </div>

            <div className="form-field">
              <label className="label">Campaign</label>
              <select className="select" value={filterCampaign} onChange={e => setFilterCampaign(e.target.value)}>
                {campaigns.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            <div className="filter-stats">
              <div>Showing</div>
              <div className="big">{filteredDonations.length}</div>
              <div className="muted small">of {donationsData.length} donations</div>
            </div>
          </aside>
        </section>

        <section className="table-card" aria-label="Donations table">
          <div className="table-header">
            <div className="left">
              <h2 style={{ margin:0 }}>Recent Donations</h2>
            </div>

            <div style={{ display:'flex', gap:12, alignItems:'center' }}>
              <div className="search-box">
                <span className="search-icon"><Search /></span>
                <input
                  className="input search"
                  type="text"
                  placeholder="Search donations..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
              </div>

              <button className="btn-export" onClick={exportToCSV}>
                <Download /> Export
              </button>
            </div>
          </div>

          <div className="table-scroll">
            <table className="donations" role="table" aria-label="Donations table">
              <thead>
                <tr>
                  <th onClick={() => handleSort('donation_id')}>ID {sortConfig.key === 'donation_id' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => handleSort('date')}>Date {sortConfig.key === 'date' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th onClick={() => handleSort('donor_name')}>Donor {sortConfig.key === 'donor_name' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th>Type</th>
                  <th onClick={() => handleSort('amount_inr')}>Amount {sortConfig.key === 'amount_inr' ? (sortConfig.direction === 'asc' ? '↑' : '↓') : ''}</th>
                  <th>Payment</th>
                  <th>Campaign</th>
                  <th>Notes</th>
                </tr>
              </thead>

              <tbody>
                {filteredDonations.map(d => (
                  <tr key={d.donation_id}>
                    <td>{d.donation_id}</td>
                    <td>{new Date(d.date).toLocaleDateString('en-IN')}</td>
                    <td style={{ fontWeight:700 }}>{d.donor_name}</td>
                    <td>
                      <span className={`donor-tag ${d.donor_type === 'Corporate' ? 'tag-corporate' : 'tag-individual'}`}>
                        {d.donor_type}
                      </span>
                    </td>
                    <td style={{ fontWeight:700 }}>{formatCurrency(d.amount_inr)}</td>
                    <td>{d.payment_method}</td>
                    <td>{d.campaign}</td>
                    <td style={{ maxWidth:240, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{d.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredDonations.length === 0 && (
            <div className="empty-state">No donations found matching your filters.</div>
          )}
        </section>
      </main>
    </div>
  );
}
