import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function Progress() {
  const [data, setData] = useState({ certs: [], topics: [], milestones: [] });
  const { api } = useAuth();

  useEffect(() => {
    Promise.all([
      api.get('/certifications'),
      api.get('/topics'),
      api.get('/milestones'),
    ]).then(([c, t, m]) => setData({ certs: c.data, topics: t.data, milestones: m.data }));
  }, []);

  const topicDone = data.topics.filter(t => t.done).length;
  const msDone = data.milestones.filter(m => m.done).length;
  const overall = data.topics.length ? Math.round((topicDone / data.topics.length) * 100) : 0;

  const easy = data.topics.filter(t => t.difficulty === 'easy');
  const medium = data.topics.filter(t => t.difficulty === 'medium');
  const hard = data.topics.filter(t => t.difficulty === 'hard');

  const diffData = {
    labels: ['Easy', 'Medium', 'Hard'],
    datasets: [
      { label: 'Done', data: [easy.filter(t=>t.done).length, medium.filter(t=>t.done).length, hard.filter(t=>t.done).length], backgroundColor: 'rgba(34,201,122,0.7)', borderRadius: 4 },
      { label: 'Remaining', data: [easy.filter(t=>!t.done).length, medium.filter(t=>!t.done).length, hard.filter(t=>!t.done).length], backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 4 },
    ]
  };

  const statuses = { not_started: 0, in_progress: 0, completed: 0, on_hold: 0 };
  data.certs.forEach(c => { if (statuses[c.status] !== undefined) statuses[c.status]++; });
  const statusData = {
    labels: ['Not started', 'In progress', 'Completed', 'On hold'],
    datasets: [{ data: Object.values(statuses), backgroundColor: ['rgba(255,255,255,0.1)', 'rgba(77,166,255,0.7)', 'rgba(34,201,122,0.7)', 'rgba(240,168,50,0.7)'], borderWidth: 0 }]
  };

  const chartOptions = {
    responsive: true,
    plugins: { legend: { labels: { color: '#9898a8', font: { size: 12 } } } },
    scales: { x: { ticks: { color: '#9898a8' }, grid: { color: 'rgba(255,255,255,0.04)' } }, y: { ticks: { color: '#9898a8' }, grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true } }
  };

  return (
    <main className="main-content">
      <h1 style={{ fontFamily: 'var(--font-head)', fontSize: 'clamp(22px,4vw,32px)', fontWeight: 700, marginBottom: '2rem' }}>Progress</h1>
      <div className="stats-grid">
        <div className="stat-card purple"><div className="stat-num">{data.certs.length}</div><div className="stat-label">Certifications</div></div>
        <div className="stat-card green"><div className="stat-num">{overall}%</div><div className="stat-label">Overall Progress</div></div>
        <div className="stat-card blue"><div className="stat-num">{topicDone}/{data.topics.length}</div><div className="stat-label">Topics Done</div></div>
        <div className="stat-card amber"><div className="stat-num">{msDone}/{data.milestones.length}</div><div className="stat-label">Milestones Hit</div></div>
        <div className="stat-card teal"><div className="stat-num">{data.certs.filter(c=>c.status==='completed').length}</div><div className="stat-label">Certs Earned</div></div>
      </div>

      <div className="progress-overview">
        <div className="progress-chart-card">
          <h3>Topics by Difficulty</h3>
          <Bar data={diffData} options={chartOptions} />
        </div>
        <div className="progress-chart-card">
          <h3>Certification Status</h3>
          <Doughnut data={statusData} options={{ responsive: true, plugins: { legend: { position: 'bottom', labels: { color: '#9898a8', font: { size: 12 } } } } }} />
        </div>
      </div>

      <div className="section-block">
        <div className="section-header"><h2 className="section-title">Certification Progress</h2></div>
        <div className="big-progress">
          {data.certs.map(c => {
            const ts = data.topics.filter(t => (t.certId?._id || t.certId) === c._id);
            const ms = data.milestones.filter(m => (m.certId?._id || m.certId) === c._id);
            const done = ts.filter(t => t.done).length;
            const pct = ts.length ? Math.round((done / ts.length) * 100) : 0;
            const color = c.color || { text: '#a099ff' };
            return (
              <div key={c._id} className="big-prog-item">
                <div className="big-prog-label">
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: color.text }}></span>
                    <strong style={{ color: 'var(--text)', fontWeight: 500 }}>{c.name}</strong>
                  </span>
                  <span style={{ fontWeight: 500, color: 'var(--text)' }}>{pct}%</span>
                </div>
                <div className="big-progress-bar"><div className="big-progress-fill" style={{ width: `${pct}%`, background: color.text }}></div></div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text3)', marginTop: '4px' }}>
                  <span>{done}/{ts.length} topics &middot; {ms.filter(m=>m.done).length}/{ms.length} milestones</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}

