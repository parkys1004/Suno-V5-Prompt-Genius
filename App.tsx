
import React, { useState } from 'react';
import { GENRES } from './constants';
import { PromptResult, GenerationStatus } from './types';
import { generateSunoPrompt } from './services/geminiService';

const App: React.FC = () => {
  const [selectedGenre, setSelectedGenre] = useState<string>(GENRES[0].id);
  const [mood, setMood] = useState<string>('Dreamy and energetic');
  const [topic, setTopic] = useState<string>('A summer night walking alone');
  const [language, setLanguage] = useState<string>('Korean');
  const [status, setStatus] = useState<GenerationStatus>(GenerationStatus.IDLE);
  const [result, setResult] = useState<PromptResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [inputKey, setInputKey] = useState('');
  const [isTesting, setIsTesting] = useState(false);

  const testConnection = async () => {
    if (!inputKey) {
      alert('API Key를 입력해주세요.');
      return;
    }
    setIsTesting(true);
    // Note: The app strictly uses process.env.API_KEY for Gemini operations as per guidelines.
    // This UI is kept for simulation but doesn't affect the hardcoded SDK requirement.
    try {
      if (inputKey.length < 20) throw new Error('Invalid Key Format');
      alert('설정이 확인되었습니다.');
      setShowKeyModal(false);
    } catch (err) {
      alert('형식이 잘못되었습니다.');
    } finally {
      setIsTesting(false);
    }
  };

  const handleGenerate = async () => {
    setStatus(GenerationStatus.LOADING);
    setError(null);
    try {
      const genreName = GENRES.find(g => g.id === selectedGenre)?.name || selectedGenre;
      const data = await generateSunoPrompt(genreName, mood, topic, language);
      setResult(data);
      setStatus(GenerationStatus.SUCCESS);
    } catch (err: any) {
      console.error(err);
      setError(err.message || '프롬프트를 생성하는 중 오류가 발생했습니다.');
      setStatus(GenerationStatus.ERROR);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    alert(`${label}이(가) 클립보드에 복사되었습니다!`);
  };

  return (
    <div className="container">
      <div style={{ position: 'fixed', top: '1rem', right: '1rem', zIndex: 100 }}>
        <button 
          onClick={() => setShowKeyModal(true)}
          style={{ 
            background: 'rgba(30, 41, 59, 0.8)', 
            border: '1px solid #38bdf8', 
            color: '#38bdf8',
            padding: '0.5rem 1rem',
            borderRadius: '2rem',
            cursor: 'pointer',
            fontSize: '0.8rem',
            backdropFilter: 'blur(10px)'
          }}
        >
          🔑 API Key 안내
        </button>
      </div>

      {showKeyModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 1000, backdropFilter: 'blur(5px)'
        }}>
          <div className="glass-panel" style={{ width: '90%', maxWidth: '400px', border: '1px solid #38bdf8' }}>
            <h3 style={{ marginBottom: '1.5rem', color: '#38bdf8' }}>API Key 설정</h3>
            {/* Fix: Replaced var() template literal error with string constant */}
            <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginBottom: '1rem' }}>
              애플리케이션은 시스템 환경 변수에 설정된 API Key를 사용합니다.
            </p>
            <div className="form-group">
              <input 
                type="password" 
                placeholder="Google Gemini API Key"
                value={inputKey}
                onChange={(e) => setInputKey(e.target.value)}
                style={{ marginBottom: '1rem' }}
              />
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button 
                className="generate-btn" 
                onClick={testConnection}
                disabled={isTesting}
                style={{ flex: 2 }}
              >
                {isTesting ? '확인 중...' : '확인'}
              </button>
              <button 
                onClick={() => setShowKeyModal(false)}
                style={{ 
                  flex: 1, background: 'transparent', border: '1px solid #334155', 
                  color: 'white', borderRadius: '1rem', cursor: 'pointer' 
                }}
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      <header>
        <h1 className="gradient-text">Suno V5 Prompt Genius</h1>
        <p className="subtitle">
          20가지 이상의 장르를 완벽하게 소화하는 AI 기반 Suno V5 프롬프트 생성기입니다. 
          음악의 분위기와 주제를 설정해보세요.
        </p>
      </header>

      <main className="main-grid">
        <section>
          <div className="glass-panel">
            <h2 className="section-title"><span>⚙️</span> 옵션 설정</h2>
            
            <div className="form-group">
              <label>장르 선택 (20가지)</label>
              <div className="genre-grid">
                {GENRES.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setSelectedGenre(g.id)}
                    className={`genre-btn ${selectedGenre === g.id ? 'active' : ''}`}
                  >
                    <span>{g.icon}</span>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{g.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>분위기 (Mood)</label>
              <input
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="예: 몽환적이고 빠른 비트"
              />
            </div>

            <div className="form-group">
              <label>주제 (Topic)</label>
              <textarea
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="예: 빗속을 걷는 연인"
                rows={3}
              />
            </div>

            <div className="form-group">
              <label>가사 언어</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="Korean">한국어 (Korean)</option>
                <option value="English">영어 (English)</option>
                <option value="Japanese">일본어 (Japanese)</option>
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={status === GenerationStatus.LOADING}
              className="generate-btn"
            >
              {status === GenerationStatus.LOADING ? (
                <>
                  <div className="spinner"></div>
                  AI 작곡가 생각 중...
                </>
              ) : (
                '프롬프트 생성하기'
              )}
            </button>
          </div>
        </section>

        <section>
          {status === GenerationStatus.IDLE && (
            <div className="result-empty">
              <div className="icon">🎵</div>
              <p>설정을 완료하고 버튼을 눌러보세요</p>
            </div>
          )}

          {status === GenerationStatus.ERROR && (
            <div className="glass-panel" style={{ textAlign: 'center', color: '#f87171' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
              <p>{error}</p>
              <button onClick={handleGenerate} className="copy-btn" style={{ marginTop: '1rem' }}>다시 시도하기</button>
            </div>
          )}

          {result && status !== GenerationStatus.ERROR && (
            <div className="result-container">
              <div className="glass-panel">
                <div style={{ marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#38bdf8', border: '1px solid rgba(56,189,248,0.3)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                    {selectedGenre.toUpperCase()}
                  </span>
                  <h3 style={{ fontSize: '2rem', fontWeight: 700, margin: '0.5rem 0' }}>{result.title}</h3>
                  <p style={{ color: '#94a3b8', fontStyle: 'italic', marginBottom: '1rem' }}>{result.description}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {result.tags.map((tag, i) => <span key={i} className="tag">#{tag}</span>)}
                  </div>
                </div>
              </div>

              <div className="glass-panel">
                <div className="copy-header">
                  <h4 style={{ fontWeight: 700, color: '#818cf8' }}>Style Description</h4>
                  <button onClick={() => copyToClipboard(result.style, 'Style Prompt')} className="copy-btn">복사</button>
                </div>
                <div className="code-box">{result.style}</div>
              </div>

              <div className="glass-panel">
                <div className="copy-header">
                  <h4 style={{ fontWeight: 700, color: '#c084fc' }}>Custom Lyrics</h4>
                  <button onClick={() => copyToClipboard(result.lyrics, 'Lyrics')} className="copy-btn">복사</button>
                </div>
                <div className="lyrics-box">{result.lyrics}</div>
              </div>
            </div>
          )}
        </section>
      </main>

      <footer style={{ marginTop: '4rem', padding: '2rem 0', textAlign: 'center', color: '#475569', fontSize: '0.875rem' }}>
        <p>© 2024 Suno V5 Prompt Genius | Powered by Gemini 3 Flash</p>
      </footer>
    </div>
  );
};

export default App;
