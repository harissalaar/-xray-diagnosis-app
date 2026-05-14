import { useState, useCallback } from "react";

const API = "http://127.0.0.1:5000";

const styles = {
  "@import": "https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap",
};

function App() {
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [form, setForm] = useState({ username: "", password: "" });
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [records, setRecords] = useState([]);
  const [showRecords, setShowRecords] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleAuth = async () => {
    if (!form.username || !form.password) return setAuthError("Please fill all fields");
    setAuthLoading(true);
    setAuthError("");
    try {
      const res = await fetch(`${API}/${authMode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) setUser(data);
      else setAuthError(data.error || "Authentication failed");
    } catch {
      setAuthError("Cannot connect to server");
    }
    setAuthLoading(false);
  };

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const handleAnalyze = async () => {
    if (!image) return;
    setAnalyzing(true);
    const fd = new FormData();
    fd.append("file", image);
    fd.append("user_id", user.user_id);
    try {
      const res = await fetch(`${API}/predict`, { method: "POST", body: fd });
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ error: "Server connection failed" });
    }
    setAnalyzing(false);
  };

  const loadRecords = async () => {
    try {
      const res = await fetch(`${API}/records/${user.user_id}`);
      const data = await res.json();
      setRecords(data);
      setShowRecords(true);
    } catch {}
  };

  // ─── CSS ───────────────────────────────────────────────
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :root {
      --bg: #03070d;
      --surface: #080f18;
      --card: #0c1520;
      --border: #112233;
      --border2: #1a3344;
      --cyan: #00e5ff;
      --cyan2: #00b8d4;
      --green: #00e676;
      --red: #ff1744;
      --text: #e0f2fe;
      --muted: #3d6478;
      --muted2: #5a8599;
    }
    body { font-family: 'Outfit', sans-serif; background: var(--bg); color: var(--text); }
    button { font-family: 'Outfit', sans-serif; }
    input { font-family: 'Outfit', sans-serif; }

    .auth-wrap {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--bg);
      position: relative;
      overflow: hidden;
    }
    .auth-wrap::before {
      content: '';
      position: fixed;
      width: 800px; height: 800px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(0,229,255,0.04) 0%, transparent 70%);
      top: 50%; left: 50%;
      transform: translate(-50%, -50%);
      pointer-events: none;
    }
    .grid-bg {
      position: fixed; inset: 0;
      background-image: linear-gradient(rgba(0,229,255,0.025) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,229,255,0.025) 1px, transparent 1px);
      background-size: 48px 48px;
      pointer-events: none;
    }
    .auth-card {
      position: relative; z-index: 2;
      width: 420px;
      background: var(--card);
      border: 1px solid var(--border2);
      border-radius: 24px;
      padding: 44px 40px;
      box-shadow: 0 0 80px rgba(0,229,255,0.05), 0 32px 64px rgba(0,0,0,0.5);
    }
    .auth-card::before {
      content: '';
      position: absolute; top: 0; left: 40px; right: 40px; height: 1px;
      background: linear-gradient(90deg, transparent, var(--cyan), transparent);
      opacity: 0.5;
    }
    .brand {
      text-align: center;
      margin-bottom: 36px;
    }
    .brand-icon {
      width: 72px; height: 72px;
      margin: 0 auto 16px;
      background: rgba(0,229,255,0.06);
      border: 1px solid rgba(0,229,255,0.2);
      border-radius: 20px;
      display: flex; align-items: center; justify-content: center;
      font-size: 32px;
      box-shadow: 0 0 24px rgba(0,229,255,0.1);
    }
    .brand h1 {
      font-size: 26px; font-weight: 800; letter-spacing: -0.5px;
      color: var(--text);
    }
    .brand h1 em { font-style: normal; color: var(--cyan); }
    .brand p { font-size: 12px; color: var(--muted2); margin-top: 4px; letter-spacing: 2px; text-transform: uppercase; font-weight: 400; }

    .tab-row {
      display: flex; gap: 4px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px; padding: 4px;
      margin-bottom: 28px;
    }
    .tab-btn {
      flex: 1; padding: 10px; border: none; border-radius: 8px;
      font-size: 14px; font-weight: 600; cursor: pointer;
      transition: all 0.2s;
    }
    .tab-btn.on { background: var(--cyan); color: var(--bg); }
    .tab-btn.off { background: transparent; color: var(--muted2); }
    .tab-btn.off:hover { color: var(--text); }

    .field { margin-bottom: 18px; }
    .field label { display: block; font-size: 11px; font-weight: 600; color: var(--muted2); margin-bottom: 8px; letter-spacing: 1.5px; text-transform: uppercase; }
    .field input {
      width: 100%; padding: 13px 16px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 12px; color: var(--text); font-size: 14px; outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
    }
    .field input:focus { border-color: var(--cyan); box-shadow: 0 0 0 3px rgba(0,229,255,0.08); }
    .field input::placeholder { color: var(--muted); }

    .err { font-size: 13px; color: var(--red); text-align: center; margin-bottom: 14px; background: rgba(255,23,68,0.08); border: 1px solid rgba(255,23,68,0.2); border-radius: 8px; padding: 10px; }

    .submit-btn {
      width: 100%; padding: 14px; border: none; border-radius: 12px;
      background: var(--cyan); color: var(--bg);
      font-size: 15px; font-weight: 700; cursor: pointer;
      transition: all 0.2s; letter-spacing: 0.3px;
    }
    .submit-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(0,229,255,0.25); }
    .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

    /* ── MAIN APP ── */
    .app {
      min-height: 100vh;
      background: var(--bg);
      position: relative;
    }
    .app::before {
      content: '';
      position: fixed; inset: 0;
      background-image: linear-gradient(rgba(0,229,255,0.02) 1px, transparent 1px),
        linear-gradient(90deg, rgba(0,229,255,0.02) 1px, transparent 1px);
      background-size: 48px 48px;
      pointer-events: none;
    }

    .nav {
      position: sticky; top: 0; z-index: 50;
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 32px;
      background: rgba(3,7,13,0.85);
      backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--border);
    }
    .nav-brand { display: flex; align-items: center; gap: 10px; }
    .nav-brand span { font-size: 20px; }
    .nav-brand h2 { font-size: 18px; font-weight: 700; color: var(--text); }
    .nav-brand h2 em { font-style: normal; color: var(--cyan); }
    .nav-right { display: flex; align-items: center; gap: 10px; }
    .nav-user { font-size: 13px; color: var(--muted2); padding: 6px 12px; background: var(--card); border: 1px solid var(--border); border-radius: 8px; font-family: 'JetBrains Mono', monospace; }
    .nav-btn {
      padding: 7px 16px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; border: 1px solid; transition: all 0.2s;
    }
    .nav-btn.rec { background: rgba(0,229,255,0.08); border-color: rgba(0,229,255,0.3); color: var(--cyan); }
    .nav-btn.rec:hover { background: rgba(0,229,255,0.15); }
    .nav-btn.out { background: rgba(255,23,68,0.08); border-color: rgba(255,23,68,0.3); color: var(--red); }
    .nav-btn.out:hover { background: rgba(255,23,68,0.15); }

    .main { max-width: 1100px; margin: 0 auto; padding: 40px 24px; position: relative; z-index: 1; }

    .hero { margin-bottom: 36px; }
    .hero h1 { font-size: 32px; font-weight: 800; letter-spacing: -0.5px; }
    .hero h1 em { font-style: normal; color: var(--cyan); }
    .hero p { font-size: 14px; color: var(--muted2); margin-top: 6px; }

    .status-pill {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(0,230,118,0.08); border: 1px solid rgba(0,230,118,0.25);
      border-radius: 100px; padding: 6px 14px; font-size: 12px; color: var(--green);
      font-weight: 500; margin-bottom: 28px;
    }
    .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); animation: blink 2s ease infinite; }
    @keyframes blink { 0%,100% { opacity:1; } 50% { opacity:0.3; } }

    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }

    .panel {
      background: var(--card); border: 1px solid var(--border2);
      border-radius: 20px; padding: 28px; position: relative; overflow: hidden;
    }
    .panel::before {
      content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px;
      background: linear-gradient(90deg, transparent, rgba(0,229,255,0.3), transparent);
    }
    .panel-title {
      display: flex; align-items: center; gap: 10px; margin-bottom: 22px;
    }
    .panel-title .bar { width: 3px; height: 18px; border-radius: 2px; background: var(--cyan); }
    .panel-title h3 { font-size: 15px; font-weight: 600; color: var(--text); }

    .drop-zone {
      border: 1.5px dashed var(--border2); border-radius: 16px;
      min-height: 260px; display: flex; align-items: center; justify-content: center;
      cursor: pointer; transition: all 0.2s; position: relative; overflow: hidden;
      background: var(--surface);
    }
    .drop-zone.over { border-color: var(--cyan); background: rgba(0,229,255,0.04); }
    .drop-zone:hover { border-color: var(--cyan2); }
    .drop-zone input { position: absolute; inset: 0; opacity: 0; cursor: pointer; }
    .drop-inner { text-align: center; padding: 20px; pointer-events: none; }
    .drop-inner .icon { font-size: 52px; margin-bottom: 12px; }
    .drop-inner p { color: var(--cyan); font-weight: 600; font-size: 15px; }
    .drop-inner span { color: var(--muted2); font-size: 12px; margin-top: 4px; display: block; }
    .preview-img { width: 100%; height: 100%; object-fit: cover; border-radius: 14px; }

    .file-chip {
      display: flex; align-items: center; gap: 8px;
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 10px; padding: 10px 14px; margin-top: 14px;
      font-size: 12px; color: var(--muted2); font-family: 'JetBrains Mono', monospace;
    }

    .analyze-btn {
      width: 100%; margin-top: 16px; padding: 15px; border: none; border-radius: 14px;
      font-size: 15px; font-weight: 700; cursor: pointer; transition: all 0.25s;
      letter-spacing: 0.3px;
    }
    .analyze-btn.ready {
      background: linear-gradient(135deg, var(--cyan), #0091ea);
      color: var(--bg);
      box-shadow: 0 4px 20px rgba(0,229,255,0.2);
    }
    .analyze-btn.ready:hover { transform: translateY(-2px); box-shadow: 0 8px 30px rgba(0,229,255,0.3); }
    .analyze-btn.disabled { background: var(--surface); color: var(--muted); cursor: not-allowed; border: 1px solid var(--border); }

    /* Result panel */
    .result-empty {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      min-height: 320px; border: 1.5px dashed var(--border); border-radius: 16px;
      color: var(--muted);
    }
    .result-empty .icon { font-size: 48px; margin-bottom: 12px; opacity: 0.4; }
    .result-empty p { font-size: 13px; text-align: center; line-height: 1.7; }

    .spinner-wrap { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 320px; }
    .spinner { width: 56px; height: 56px; border: 3px solid var(--border2); border-top-color: var(--cyan); border-radius: 50%; animation: spin 0.8s linear infinite; margin-bottom: 16px; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .spinner-wrap p { color: var(--cyan2); font-size: 14px; font-weight: 500; }

    .result-box {
      border-radius: 16px; padding: 28px; text-align: center; margin-bottom: 16px;
      position: relative; overflow: hidden;
    }
    .result-box.pneumonia { background: linear-gradient(135deg, rgba(180,0,40,0.3), rgba(100,0,20,0.2)); border: 1px solid rgba(255,23,68,0.3); }
    .result-box.normal { background: linear-gradient(135deg, rgba(0,100,50,0.3), rgba(0,60,30,0.2)); border: 1px solid rgba(0,230,118,0.3); }
    .result-icon { font-size: 60px; margin-bottom: 12px; }
    .result-label { font-size: 32px; font-weight: 800; letter-spacing: -1px; color: #fff; }
    .confidence-chip {
      display: inline-block; margin-top: 12px;
      background: rgba(0,0,0,0.3); border-radius: 8px; padding: 8px 18px;
      font-size: 14px; color: #cbd5e1;
    }
    .confidence-chip strong { color: var(--cyan); font-family: 'JetBrains Mono', monospace; }

    .advice {
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 16px;
      font-size: 13px; color: var(--muted2); line-height: 1.7;
    }

    /* Modal */
    .modal-overlay {
      position: fixed; inset: 0; background: rgba(0,0,0,0.8);
      display: flex; align-items: center; justify-content: center; z-index: 100;
      backdrop-filter: blur(4px);
    }
    .modal {
      background: var(--card); border: 1px solid var(--border2);
      border-radius: 20px; padding: 32px; width: 520px; max-height: 75vh;
      overflow-y: auto;
    }
    .modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
    .modal-head h2 { font-size: 18px; font-weight: 700; }
    .modal-close { background: none; border: none; color: var(--muted2); font-size: 22px; cursor: pointer; line-height: 1; }
    .modal-close:hover { color: var(--text); }
    .record-item {
      display: flex; justify-content: space-between; align-items: center;
      border-radius: 12px; padding: 14px 16px; margin-bottom: 10px;
    }
    .record-item.p { background: rgba(180,0,40,0.15); border: 1px solid rgba(255,23,68,0.2); }
    .record-item.n { background: rgba(0,100,50,0.15); border: 1px solid rgba(0,230,118,0.2); }
    .record-label { font-weight: 700; font-size: 15px; }
    .record-date { font-size: 11px; color: var(--muted2); margin-top: 3px; font-family: 'JetBrains Mono', monospace; }
    .record-conf { font-family: 'JetBrains Mono', monospace; font-weight: 700; color: var(--cyan); font-size: 15px; }
    .empty-rec { text-align: center; color: var(--muted); padding: 40px 0; font-size: 14px; }
  `;

  // ─── AUTH SCREEN ───────────────────────────────────────
  if (!user) return (
    <>
      <style>{css}</style>
      <div className="auth-wrap">
        <div className="grid-bg" />
        <div className="auth-card">
          <div className="brand">
            <div className="brand-icon">🫁</div>
            <h1>X<em>Ray</em> AI</h1>
            <p>Pneumonia Detection System</p>
          </div>

          <div className="tab-row">
            {["login", "signup"].map(m => (
              <button key={m} className={`tab-btn ${authMode === m ? "on" : "off"}`}
                onClick={() => { setAuthMode(m); setAuthError(""); }}>
                {m === "login" ? "Sign In" : "Sign Up"}
              </button>
            ))}
          </div>

          <div className="field">
            <label>Username</label>
            <input value={form.username} placeholder="Enter your username"
              onChange={e => setForm({ ...form, username: e.target.value })}
              onKeyDown={e => e.key === "Enter" && handleAuth()} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} placeholder="Enter your password"
              onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === "Enter" && handleAuth()} />
          </div>

          {authError && <div className="err">⚠ {authError}</div>}

          <button className="submit-btn" onClick={handleAuth} disabled={authLoading}>
            {authLoading ? "Please wait..." : authMode === "login" ? "Sign In →" : "Create Account →"}
          </button>
        </div>
      </div>
    </>
  );

  // ─── MAIN APP ──────────────────────────────────────────
  return (
    <>
      <style>{css}</style>
      <div className="app">
        <nav className="nav">
          <div className="nav-brand">
            <span>🫁</span>
            <h2>X<em>Ray</em> AI</h2>
          </div>
          <div className="nav-right">
            <span className="nav-user">@{user.username}</span>
            <button className="nav-btn rec" onClick={loadRecords}>📋 Records</button>
            <button className="nav-btn out" onClick={() => setUser(null)}>Logout</button>
          </div>
        </nav>

        <div className="main">
          <div className="hero">
            <div className="status-pill"><span className="dot" />AI Model Active</div>
            <h1>Chest X-Ray <em>Analysis</em></h1>
            <p>Upload a chest X-Ray image and get instant AI-powered pneumonia detection</p>
          </div>

          <div className="grid">
            {/* LEFT — Upload */}
            <div className="panel">
              <div className="panel-title">
                <span className="bar" />
                <h3>Upload X-Ray Image</h3>
              </div>

              <div className={`drop-zone ${dragOver ? "over" : ""}`}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}>
                <input type="file" accept="image/*" onChange={e => handleFile(e.target.files[0])} />
                {preview
                  ? <img src={preview} alt="X-Ray" className="preview-img" />
                  : <div className="drop-inner">
                      <div className="icon">🩻</div>
                      <p>Drop X-Ray here or click to browse</p>
                      <span>Supports JPG, PNG, JPEG</span>
                    </div>
                }
              </div>

              {image && (
                <div className="file-chip">
                  📎 {image.name}
                </div>
              )}

              <button
                className={`analyze-btn ${image && !analyzing ? "ready" : "disabled"}`}
                onClick={handleAnalyze}
                disabled={!image || analyzing}>
                {analyzing ? "⏳ Analyzing..." : "🔬 Analyze X-Ray"}
              </button>
            </div>

            {/* RIGHT — Result */}
            <div className="panel">
              <div className="panel-title">
                <span className="bar" style={{ background: "#818cf8" }} />
                <h3>Diagnosis Results</h3>
              </div>

              {!result && !analyzing && (
                <div className="result-empty">
                  <div className="icon">📊</div>
                  <p>Upload an X-Ray image and<br />click Analyze to see results</p>
                </div>
              )}

              {analyzing && (
                <div className="spinner-wrap">
                  <div className="spinner" />
                  <p>Analyzing X-Ray with AI...</p>
                </div>
              )}

              {result && !analyzing && (
                <>
                  {result.error
                    ? <div className="advice" style={{ color: "#ff4d6d", borderColor: "rgba(255,77,109,0.3)" }}>❌ {result.error}</div>
                    : <>
                        <div className={`result-box ${result.result === "Pneumonia" ? "pneumonia" : "normal"}`}>
                          <div className="result-icon">{result.result === "Pneumonia" ? "⚠️" : "✅"}</div>
                          <div className="result-label">{result.result}</div>
                          <div className="confidence-chip">
                            Confidence: <strong>{(result.confidence * 100).toFixed(1)}%</strong>
                          </div>
                        </div>
                        <div className="advice">
                          {result.result === "Pneumonia"
                            ? "⚠️ Pneumonia indicators detected in this X-Ray. Please consult a qualified medical professional immediately for proper diagnosis and treatment."
                            : "✅ No pneumonia detected. The chest X-Ray appears normal. Always consult a doctor for professional medical advice."}
                        </div>
                      </>
                  }
                </>
              )}
            </div>
          </div>
        </div>

        {/* Records Modal */}
        {showRecords && (
          <div className="modal-overlay" onClick={() => setShowRecords(false)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
              <div className="modal-head">
                <h2>📋 My Records</h2>
                <button className="modal-close" onClick={() => setShowRecords(false)}>✕</button>
              </div>
              {records.length === 0
                ? <div className="empty-rec">No diagnosis records yet</div>
                : records.map((r, i) => (
                    <div key={i} className={`record-item ${r.result === "Pneumonia" ? "p" : "n"}`}>
                      <div>
                        <div className="record-label">{r.result === "Pneumonia" ? "⚠️" : "✅"} {r.result}</div>
                        <div className="record-date">{new Date(r.date).toLocaleString()}</div>
                      </div>
                      <div className="record-conf">{(r.confidence * 100).toFixed(1)}%</div>
                    </div>
                  ))
              }
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
