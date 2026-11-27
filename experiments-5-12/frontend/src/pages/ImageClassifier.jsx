import { useEffect, useState } from 'react';
import api, { errorMessage } from '../services/api';
import Alert from '../components/Alert.jsx';
import FileUploader from '../components/FileUploader.jsx';

export default function ImageClassifier() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // create a local preview URL and free it when the file changes
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  async function upload() {
    const formData = new FormData();
    formData.append('image', file);          // the key must match request.files['image'] in Flask
    setLoading(true); setError(''); setResult(null);
    try {
      const res = await api.post('/classify', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <div className="page-head">
        <p className="kicker">Experiment 8 &middot; Image classification interface</p>
        <h1>Image classifier</h1>
      </div>

      <section className="grid-2">
        <div className="panel">
          <FileUploader onSelect={(f) => { setFile(f); setResult(null); setError(''); }} />
          {preview && (
            <div className="preview">
              <img src={preview} alt="Selected" />
              <p className="muted">{file.name} &middot; {(file.size / 1024).toFixed(0)} KB</p>
            </div>
          )}
          <button className="btn" disabled={!file || loading} onClick={upload}>
            {loading ? 'Classifying...' : 'Upload and classify'}
          </button>
          {error && <Alert type="error">{error}</Alert>}
        </div>

        <div className="panel">
          <h2>Prediction</h2>
          {!result && <Alert>Choose an image to see its class and confidence.</Alert>}
          {result && (
            <div className="result">
              <span className="big-tag image">{result.label}</span>
              <p className="score">confidence <b>{Math.round(result.confidence * 100)}%</b></p>
              <table className="table">
                <tbody>
                  <tr><td>Size</td><td>{result.width} x {result.height} px ({result.format})</td></tr>
                  <tr><td>Average colour (RGB)</td><td>
                    <span className="swatch" style={{ background: `rgb(${result.features.mean_rgb.join(',')})` }} />
                    {result.features.mean_rgb.join(', ')}</td></tr>
                  <tr><td>Brightness</td><td>{result.features.brightness}</td></tr>
                  <tr><td>Saturation</td><td>{result.features.saturation}</td></tr>
                </tbody>
              </table>
              <p className="muted">Baseline model: Pillow colour features. Saved to MongoDB with id {result.id}</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
