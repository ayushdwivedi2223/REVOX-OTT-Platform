import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Play, Plus, Check, ChevronRight, Star, Sparkles, Users, Menu, ArrowLeft, SlidersHorizontal, Send, Volume2, Maximize, Subtitles, LogOut, UserRound, Bookmark, Shield } from 'lucide-react';
import { api, apiUpload, getToken, getUser, setSession, clearSession } from './api';
const fallback = [{ _id: '1', title: 'Dune: Part Two', genre: 'Sci-Fi · Adventure', year: 2024, rating: '8.8', duration: '2h 46m', image: 'https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', backdrop: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg', description: 'The saga continues. Destiny awaits beyond the known universe.' }, { _id: '2', title: 'The Batman', genre: 'Action · Crime', year: 2022, rating: '7.8', duration: '2h 56m', image: 'https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg', description: 'A masked vigilante investigates corruption in Gotham City.' }, { _id: '3', title: 'Oppenheimer', genre: 'Drama · History', year: 2023, rating: '8.6', duration: '3h 00m', image: 'https://image.tmdb.org/t/p/w780/ptpr0kGAckfQkJeJ8ZPnVKo1ysl.jpg', description: 'The story of J. Robert Oppenheimer.' }, { _id: '4', title: 'Interstellar', genre: 'Sci-Fi · Drama', year: 2014, rating: '8.7', duration: '2h 49m', image: 'https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', description: 'Explorers travel beyond this galaxy to find humanity a future.' }];
function Brand() { return <div className="brand"><span>REVO</span><svg viewBox="0 0 42 42"><path d="M4 4h9l9 12 9-12h9L27 21l13 17h-10l-8-11-8 11H4l13-17z" /></svg></div> }
function App() {
  const [user, setUser] = useState(getUser()), [page, setPage] = useState('home'), [movies, setMovies] = useState(fallback), [watchlist, setWatchlist] = useState([]), [selected, setSelected] = useState(null), [query, setQuery] = useState(''), [filter, setFilter] = useState('All'), [industry, setIndustry] = useState('All'), [toast, setToast] = useState(''), [authMode, setAuthMode] = useState('login'), [auth, setAuth] = useState({ name: '', email: '', password: '' }), [aiPrompt, setAiPrompt] = useState(''), [aiResult, setAiResult] = useState(''), [finderMode, setFinderMode] = useState('scene'), [finderQuery, setFinderQuery] = useState(''), [finderImage, setFinderImage] = useState(null), [finderResult, setFinderResult] = useState(null), [loading, setLoading] = useState(false);
  const notify = m => { setToast(m); setTimeout(() => setToast(''), 2600) };
  const load = async () => { try { const data = await api('/movies'); if (data.length) setMovies(data) } catch { } if (getToken()) { try { const d = await api('/watchlist'); setWatchlist(d.map(x => String(x.movie_id))) } catch { } } };
  useEffect(() => { load() }, []);
  const filtered = useMemo(() => movies.filter(m => (industry === 'All' || String(m.industry || 'International').toLowerCase() === industry.toLowerCase()) && (filter === 'All' || String(m.genre || '').toLowerCase().includes(filter.toLowerCase())) && (`${m.title} ${m.genre} ${m.language || ''} ${m.industry || ''}`.toLowerCase().includes(query.toLowerCase()))), [movies, filter, industry, query]);
  async function submitAuth(e) { e.preventDefault(); setLoading(true); try { const d = await api(authMode === 'login' ? '/auth/login' : '/auth/register', { method: 'POST', body: JSON.stringify(auth) }); setSession(d.access_token, d.user); setUser(d.user); await load(); setPage('home'); notify('Welcome to REVOX') } catch (err) { notify(err.message) } finally { setLoading(false) } }
  async function toggleSave(m) { if (!user) { setPage('auth'); return } try { if (watchlist.includes(String(m._id))) { await api(`/watchlist/${m._id}`, { method: 'DELETE' }); setWatchlist(s => s.filter(x => x !== String(m._id))); notify('Removed from My List') } else { await api('/watchlist', { method: 'POST', body: JSON.stringify({ movie_id: String(m._id) }) }); setWatchlist(s => [...s, String(m._id)]); notify('Added to My List') } } catch (e) { notify(e.message) } }
  async function runAI() { if (!user) { setPage('auth'); return } if (!aiPrompt.trim()) return; setLoading(true); try { const d = await api('/ai/recommend', { method: 'POST', body: JSON.stringify({ prompt: aiPrompt }) }); setAiResult(d.answer || 'No recommendations returned.') } catch (e) { setAiResult(e.message) } finally { setLoading(false) } }
  async function runSceneFinder(e) { e.preventDefault(); if (!user) { setPage('auth'); return } if (!finderQuery.trim() && !finderImage) { notify('Add a clue or upload a screenshot'); return } const form = new FormData(); form.append('mode', finderMode); form.append('query', finderQuery); if (finderImage) form.append('image', finderImage); setLoading(true); setFinderResult(null); try { const d = await apiUpload('/scene-finder/search', form); setFinderResult(d) } catch (err) { setFinderResult({ summary: err.message, matches: [] }) } finally { setLoading(false) } }
  async function logout() { clearSession(); setUser(null); setWatchlist([]); setPage('home'); notify('Signed out') }
  const hero = movies[0] || fallback[0];
  const open = m => { setSelected(m); setPage('detail') };
  const Card = ({ m }) => <motion.article className="movie-card" whileHover={{ y: -5 }}><button className="poster" onClick={() => open(m)}>{m.image ? <img src={m.image} alt={`${m.title} poster`} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('poster-missing') }} /> : <span className="poster-placeholder">REVOX</span>}<span className="poster-overlay"><Play fill="white" /></span></button><div className="meta"><div><b>{m.title}</b><small>{m.year} · {m.genre}</small><small>{m.industry || 'International'} · {m.language || '—'}</small></div><button className="save" onClick={() => toggleSave(m)}>{watchlist.includes(String(m._id)) ? <Check /> : <Plus />}</button></div></motion.article>;

  return <div className="shell"><header className="topbar">
    <button className="brand-btn" onClick={() => setPage('home')}>
      <Brand />
    </button>

    <nav>
      {[
        ['Home', 'home'],
        ['Explore', 'explore'],
        ['My List', 'watchlist'],
        ['REVOX AI', 'ai'],
        ['Scene Finder', 'scene-finder'],
        ['Together', 'together']
      ].map(([t, p]) => (
        <button
          key={p}
          className={page === p ? 'active' : ''}
          onClick={() => setPage(p)}
        >
          {t}
        </button>
      ))}
    </nav>

    <div className="right">
      <label className="search">
        <Search size={16} />
        <input
          placeholder="Search titles"
          value={query}
          onChange={e => {
            setQuery(e.target.value);
            setPage('explore');
          }}
        />
      </label>

      {user ? (
        <>
          <button className="avatar" onClick={() => setPage('profile')}>
            {(user.name || 'R')[0].toUpperCase()}
          </button>
          <button className="logout" onClick={logout}>
            <LogOut size={16} />
          </button>
        </>
      ) : (
        <button className="signin" onClick={() => setPage('auth')}>
          Sign in
        </button>
      )}
    </div>
  </header><AnimatePresence mode="wait"><motion.main key={page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
    {page === 'home' && (
      <>
        <section
          className="hero"
          style={{
            backgroundImage: "linear-gradient(90deg, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.65) 45%, rgba(8,8,8,0.35) 100%), url('/images/revox-cinematic-bg.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat"
          }}
        >
          <div className="hero-copy">
            <h1>{hero.title}</h1>
            <p>{hero.description}</p>
            <div className="hero-actions">
  <button
    className="primary"
    onClick={() => {
      setSelected(hero);
      setPage('player');
    }}
  >
    <Play fill="white" /> Play
  </button>

  <button
    className="secondary"
    onClick={() => toggleSave(hero)}
  >
    <Plus /> Add to My List
  </button>
</div>
          </div>
          <img
            className="hero-poster"
            src={hero.image}
            alt={`${hero.title} poster`}
          />
        </section>
        <section className="page home-collections">
          <span className="kicker">EXPLORE THE UNIVERSE</span>
          <h2>Trending Now<span>.</span></h2>

          <div className="grid">
            {movies.slice(0, 8).map(m => (
              <Card key={m._id} m={m} />
            ))}
          </div>

          <h2>Discover More<span>.</span></h2>

          <div className="grid">
            {movies.slice(8, 16).map(m => (
              <Card key={m._id} m={m} />
            ))}
          </div>
        </section>
      </>
    )}
    {page === 'explore' && <section className="page"><span className="kicker">THE REVOX LIBRARY</span><h1>Explore<span>.</span></h1><div className="chips">{['All', 'Bollywood', 'Hollywood', 'South Indian'].map(c => <button className={industry === c ? 'chosen' : ''} onClick={() => setIndustry(c)}>{c}</button>)}</div><div className="chips">{['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure', 'Animation', 'Comedy', 'Mystery'].map(c => <button className={filter === c ? 'chosen' : ''} onClick={() => setFilter(c)}>{c}</button>)}</div><div className="grid">{filtered.map(m => <Card key={m._id} m={m} />)}</div>{!filtered.length && <p className="empty">No titles found. Try another category or search.</p>}</section>}
    {page === 'watchlist' && <section className="page"><span className="kicker">YOUR PERSONAL COLLECTION</span><h1>My List<span>.</span></h1>{!user && <p className="empty">Sign in to keep your watchlist synced to your account.</p>}<div className="grid">{movies.filter(m => watchlist.includes(String(m._id))).map(m => <Card key={m._id} m={m} />)}</div></section>}
    {page === 'detail' && selected && <section className="detail" style={{ backgroundImage: `linear-gradient(90deg,#080808 0%,#080808db 48%,#08080822),linear-gradient(0deg,#080808,transparent),url(${selected.image || selected.backdrop})` }}><button className="back" onClick={() => setPage('home')}><ArrowLeft /> Back</button><div className="detail-copy"><span className="kicker">FEATURED TITLE</span><h1>{selected.title}</h1><p>{selected.description}</p><div className="facts"><span className="gold"><Star fill="currentColor" /> {selected.rating || '—'}</span><span>{selected.year}</span><span>{selected.genre}</span></div><div className="actions"><button className="primary" onClick={() => setPage('player')}><Play fill="white" /> Play</button><button className="secondary" onClick={() => toggleSave(selected)}><Plus /> Add to My List</button></div></div></section>}
    {page === 'player' && <section className="page"><div className="player"><Brand /><button onClick={() => notify('Demo player: add a licensed HLS stream URL to the movie record.')}><Play fill="white" size={34} /></button><small>REVOX CINEMA EXPERIENCE · DEMO PLAYER</small></div><p className="empty">Playback is disabled until you add a video URL that you own or are licensed to distribute.</p></section>}
    {page === 'ai' && <section className="ai"><div className="orb"><Sparkles /></div><span className="kicker">YOUR PERSONAL DISCOVERY ENGINE</span><h1>Meet REVOX <em>AI.</em></h1><p>Tell us your mood. We’ll find the story.</p><div className="prompt"><input value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} onKeyDown={e => e.key === 'Enter' && runAI()} placeholder="I’m in the mood for a mind-bending sci-fi..." /><button onClick={runAI} disabled={loading}><Send /></button></div>{aiResult && <div className="ai-result">{aiResult}</div>}<small>Recommendations are generated by your connected Groq API.</small></section>}
    {page === 'scene-finder' && <section className="page finder-page"><span className="kicker">REVOX AI DISCOVERY</span><h1>AI Scene Finder<span>.</span></h1><p className="finder-intro">Remember the moment. Discover the movie. Describe a scene, share a screenshot, or search using a song or lyrics.</p><div className="finder-tabs"><button className={finderMode === 'scene' ? 'chosen' : ''} onClick={() => setFinderMode('scene')}>Scene / Screenshot</button><button className={finderMode === 'song' ? 'chosen' : ''} onClick={() => setFinderMode('song')}>Song / Lyrics</button></div><form className="finder-form" onSubmit={runSceneFinder}><label>{finderMode === 'scene' ? 'What do you remember about the scene?' : 'What do you remember about the song?'}</label><textarea value={finderQuery} onChange={e => setFinderQuery(e.target.value)} placeholder={finderMode === 'scene' ? 'Example: A man is standing in the rain outside a neon-lit street...' : 'Example: A romantic Hindi song with the words... or describe its tune / singer...'} rows="4" /><label className="upload-label">{finderMode === 'scene' ? 'Upload a screenshot (JPG, PNG, WEBP · max 8 MB)' : 'Optional: add a screenshot from the movie'}</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFinderImage(e.target.files?.[0] || null)} />{finderImage && <small className="selected-file">Selected: {finderImage.name} <button type="button" onClick={() => setFinderImage(null)}>Remove</button></small>}<button className="primary finder-submit" disabled={loading}>{loading ? 'Searching the REVOX catalogue...' : 'Find my movie'} <Sparkles size={16} /></button></form>{finderResult && <div className="finder-results"><h2>Search results</h2><p>{finderResult.summary}</p>{finderResult.matches?.length ? <div className="grid">{finderResult.matches.map((m, i) => <article className="movie-card finder-card" key={m.movie_id || i}><div className="finder-poster">{m.poster ? <img src={m.poster} alt={m.title} /> : <span>REVOX</span>}</div><div className="meta"><div><b>{m.title}</b><small>{m.year || 'Year unknown'} · {m.genre}</small><small>{Math.round((m.confidence || 0) * 100)}% match · {m.reason}</small></div></div></article>)}</div> : <p className="empty">No confident match found. Try another clue or add more details.</p>}</div>}<small className="finder-note">Results are limited to titles in the REVOX catalogue. Song lyrics/descriptions are supported; direct audio-clip fingerprint recognition requires a separate licensed audio-recognition provider.</small></section>}
    {page === 'together' && <section className="ai"><div className="orb"><Users /></div><span className="kicker">BETTER TOGETHER</span><h1>Same screen.<br /><em>Shared moments.</em></h1><p>Watch Party room creation is included as a backend-ready MVP endpoint.</p><button className="primary" onClick={() => notify('Watch Party rooms are the next integration milestone.')}><Plus /> Create a party</button></section>}
    {page === 'profile' && <section className="page"><span className="kicker">YOUR REVOX SPACE</span><h1>Profile<span>.</span></h1><div className="profile"><div className="avatar big">{(user?.name || 'R')[0].toUpperCase()}</div><div><h2>{user?.name}</h2><p>{user?.email}</p><small>{user?.role || 'member'}</small></div><button className="secondary" onClick={logout}>Sign out</button></div></section>}
    {page === 'auth' && <section className="auth"><Brand /><span className="kicker">BINGE BEYOND LIMITS.</span><h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}<span>.</span></h1><form onSubmit={submitAuth}>{authMode === 'register' && <input required placeholder="Full name" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} />}<input required type="email" placeholder="Email address" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} /><input required minLength="8" type="password" placeholder="Password (8+ characters)" value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} /><button className="primary" disabled={loading}>{loading ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Create account'}</button></form><p>{authMode === 'login' ? 'New to REVOX?' : 'Already a member?'} <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'Create account' : 'Sign in'}</button></p></section>}
    {page === 'admin' && <section className="page"><span className="kicker">CONTROL ROOM</span><h1>Admin<span>.</span></h1><p>Admin access is protected by backend role checks. Use the seeded admin account configured in the README.</p><form className="admin-form" onSubmit={async e => { e.preventDefault(); const f = new FormData(e.currentTarget); try { await api('/movies', { method: 'POST', body: JSON.stringify(Object.fromEntries(f)) }); notify('Title added'); await load() } catch (err) { notify(err.message) } }}><input name="title" placeholder="Movie title" required /><input name="genre" placeholder="Genre" /><input name="year" type="number" placeholder="Year" /><input name="image" placeholder="Poster image URL" /><input name="description" placeholder="Description" /><button className="primary">Add title</button></form></section>}
  </motion.main></AnimatePresence><footer><Brand /><span>Binge Beyond Limits.</span><small>© 2026 REVOX. A world of stories.</small>{user?.role === 'admin' && <button onClick={() => setPage('admin')}><Shield size={14} /> Admin</button>}</footer>{toast && <div className="toast">{toast}</div>}</div>
}
export default App;
