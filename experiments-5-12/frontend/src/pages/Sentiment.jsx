import { useEffect, useRef, useState } from 'react';
import api, { errorMessage } from '../services/api';
import Alert from '../components/Alert.jsx';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function Sentiment() {
  const [text, setText] = useState('');
  const [source, setSource] = useState('typed');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef(null);

  // Experiment 9: set up browser speech recognition once, if the browser supports it
  useEffect(() => {
    if (!SpeechRecognition) return;
    const rec = new SpeechRecognition();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.onresult = (event) => {
      const said = Array.from(event.results).map((r) => r[0].transcript).join('');
      setText(said);
      setSource('speech');
    };
    rec.onerror = (e) => {
      const reasons = {
        'not-allowed': 'Microphone access was blocked. Allow the microphone for this site and try again.',
        'no-speech': 'No speech was heard. Click Speak and talk a little closer to the microphone.',
        'network': 'Speech recognition needs an internet connection.',
      };
      setError(reasons[e.error] || `Speech error: ${e.error}`);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognition.current = rec;
  }, []);

  function toggleMic() {
    if (!recognition.current) return;
    if (listening) { recognition.current.stop(); return; }
    setError('');
    recognition.current.start();
    setListening(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) { setError('Type or say something first.'); return; }
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await api.post('/sentiment', { text, source });
      setResult(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  const bar = (v) => ({ width: `${Math.round(v * 100)}%` });

  return (
    <>
      <div className="page-head">
        <p className="kicker">Experiments 5, 6 and 9 &middot; Sentiment API with speech input</p>
        <h1>Sentiment analysis</h1>
      </div>

      <section className="grid-2">
        <form className="panel" onSubmit={handleSubmit}>
          <label className="label" htmlFor="text">Text to analyse</label>
          <textarea id="text" rows="6" value={text} maxLength={1000}
            onChange={(e) => { setText(e.target.value); setSource('typed'); }}
            placeholder="e.g. The application is easy to use" />
          <div className="row between">
            <span className="muted">{text.length}/1000 &middot; source: {source}</span>
            {SpeechRecognition
              ? <button type="button" className={`btn ghost ${listening ? 'live' : ''}`} onClick={toggleMic}>
                  {listening ? 'Stop listening' : 'Speak'}
                </button>
              : <span className="muted">Speech input not supported in this browser</span>}
          </div>
          <button className="btn" type="submit" disabled={loading}>{loading ? 'Analysing...' : 'Analyse'}</button>
          {error && <Alert type="error">{error}</Alert>}
        </form>

        <div className="panel">
          <h2>Result</h2>
          {!result && !loading && <Alert>The prediction will appear here.</Alert>}
          {loading && <Alert>Sending text to Flask...</Alert>}
          {result && (
            <div className="result">
              <span className={`big-tag ${result.label}`}>{result.label}</span>
              <p className="score">compound score <b>{result.score}</b> &middot; confidence <b>{Math.round(result.confidence * 100)}%</b></p>
              {['pos', 'neu', 'neg'].map((k) => (
                <div className="meter" key={k}>
                  <span>{{ pos: 'positive', neu: 'neutral', neg: 'negative' }[k]}</span>
                  <div className="track"><div className={`fill ${k}`} style={bar(result.detail[k])} /></div>
                  <b>{result.detail[k]}</b>
                </div>
              ))}
              <p className="muted">Saved to MongoDB with id {result.id}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
