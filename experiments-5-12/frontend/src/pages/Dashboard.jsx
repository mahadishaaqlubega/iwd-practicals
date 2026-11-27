import { useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import StatCard from '../components/StatCard.jsx';
import Alert from '../components/Alert.jsx';
import { LineChart, BarChart } from '../components/ChartPanel.jsx';

const pct = (v) => (v == null ? '--' : `${Math.round(v * 100)}%`);
const shortDay = (d) => new Date(d + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    // two requests in parallel: statistics for the charts, latest records for the table
    Promise.all([api.get('/stats'), api.get('/predictions', { params: { limit: 6 } })])
      .then(([s, p]) => { setStats(s.data); setRecent(p.data); })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  if (error) return <Alert type="error">{error}</Alert>;
  if (!stats) return <Alert>Loading dashboard...</Alert>;

  const m = stats.model;
  return (
    <>
      <div className="page-head">
        <p className="kicker">Experiment 7 &middot; Model performance dashboard</p>
        <h1>Dashboard</h1>
      </div>

      <section className="stats">
        <StatCard label="Total predictions" value={stats.total}
          note={`${stats.by_type.sentiment} text, ${stats.by_type.image} image`} />
        <StatCard label="Model accuracy" value={pct(m.accuracy)} note={`VADER on ${m.test_size} labelled sentences`} />
        <StatCard label="Macro F1 score" value={m.macro.f1.toFixed(2)} note="average over 3 classes" />
        <StatCard label="Average confidence" value={pct(stats.average_confidence)}
          note={stats.last_prediction ? `last run ${new Date(stats.last_prediction + 'Z').toLocaleString()}` : 'no runs yet'} />
      </section>

      <section className="grid-2">
        <div className="panel">
          <LineChart
            title="Predictions per day (last 7 days)"
            labels={stats.days.map(shortDay)}
            series={[
              { label: 'Predictions', data: stats.daily_counts },
              { label: 'Avg confidence', data: stats.daily_confidence, axis: 'y1' },
            ]}
          />
        </div>
        <div className="panel">
          <BarChart title="Sentiment label distribution" labels={stats.sentiment_labels} values={stats.sentiment_counts} />
        </div>
      </section>

      <section className="grid-2">
        <div className="panel">
          <h2>Per-class metrics</h2>
          <table className="table">
            <thead><tr><th>Class</th><th>Precision</th><th>Recall</th><th>F1</th></tr></thead>
            <tbody>
              {m.labels.map((l) => (
                <tr key={l}><td>{l}</td><td>{m.per_class[l].precision}</td><td>{m.per_class[l].recall}</td><td>{m.per_class[l].f1}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="panel">
          <h2>Confusion matrix</h2>
          <p className="muted">Rows are the true class, columns the predicted class.</p>
          <div className="matrix" style={{ gridTemplateColumns: `110px repeat(${m.labels.length}, 1fr)` }}>
            <span />
            {m.labels.map((l) => <span key={l} className="mh">{l}</span>)}
            {m.confusion_matrix.map((row, i) => (
              <div className="mrow" key={i} style={{ display: 'contents' }}>
                <span className="mh left">{m.labels[i]}</span>
                {row.map((v, j) => (
                  <span key={j} className={`cell ${i === j ? 'hit' : v ? 'miss' : ''}`}>{v}</span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="panel">
        <h2>Recent predictions</h2>
        {recent.length === 0 ? <Alert>No predictions yet. Try the Sentiment or Image page.</Alert> : (
          <table className="table">
            <thead><tr><th>Type</th><th>Input</th><th>Label</th><th>Confidence</th></tr></thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}><td>{r.type}</td><td className="clip">{r.input}</td><td><span className={`tag ${r.label.split(' ')[0]}`}>{r.label}</span></td><td>{pct(r.confidence)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
