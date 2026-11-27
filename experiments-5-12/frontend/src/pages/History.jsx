import { useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import Alert from '../components/Alert.jsx';

const LABELS = ['positive', 'neutral', 'negative'];

export default function History() {
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    api.get('/predictions', { params: { type: filter || undefined, limit: 100 } })
      .then((res) => { setRows(res.data); setError(''); })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }

  useEffect(load, [filter]);

  async function remove(id) {
    try {
      await api.delete(`/predictions/${id}`);              // Delete in CRUD
      setRows((r) => r.filter((x) => x.id !== id));
    } catch (err) { setError(errorMessage(err)); }
  }

  async function relabel(id, label) {
    try {
      const res = await api.patch(`/predictions/${id}`, { label });   // Update in CRUD
      setRows((r) => r.map((x) => (x.id === id ? res.data : x)));
    } catch (err) { setError(errorMessage(err)); }
  }

  return (
    <>
      <div className="page-head">
        <p className="kicker">MongoDB CRUD &middot; Saved predictions</p>
        <h1>History</h1>
      </div>

      <div className="row">
        {[['', 'All'], ['sentiment', 'Text'], ['image', 'Image']].map(([v, l]) => (
          <button key={l} className={`chip ${filter === v ? 'on' : ''}`} onClick={() => setFilter(v)}>{l}</button>
        ))}
        <span className="muted">{rows.length} records</span>
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {loading ? <Alert>Loading records...</Alert> : rows.length === 0 ? <Alert>No records yet.</Alert> : (
        <section className="panel">
          <table className="table">
            <thead><tr><th>Date</th><th>Type</th><th>Input</th><th>Label</th><th>Conf.</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="nowrap">{new Date(r.created_at + 'Z').toLocaleString()}</td>
                  <td>{r.type}{r.source === 'speech' ? ' (voice)' : ''}</td>
                  <td className="clip">{r.input}</td>
                  <td>
                    {r.type === 'sentiment' ? (
                      <select value={r.label} onChange={(e) => relabel(r.id, e.target.value)}>
                        {LABELS.map((l) => <option key={l}>{l}</option>)}
                      </select>
                    ) : <span className="tag">{r.label}</span>}
                    {r.corrected && <span className="muted"> edited</span>}
                  </td>
                  <td>{Math.round(r.confidence * 100)}%</td>
                  <td><button className="link" onClick={() => remove(r.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
