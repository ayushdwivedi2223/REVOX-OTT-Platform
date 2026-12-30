import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Play, Plus, Check, ChevronRight, Star, Sparkles, Users, Menu, ArrowLeft, SlidersHorizontal, Send, Volume2, Maximize, Subtitles, LogOut, UserRound, Bookmark, Shield, Download } from 'lucide-react';
import { api, apiUpload, getToken, getUser, setSession, clearSession } from './api';
import {
  saveOfflineVideo,
  getOfflineVideos,
  deleteOfflineVideo
} from './offlineStorage';
const fallback = [{ _id: '1', title: 'Dune: Part Two', genre: 'Sci-Fi · Adventure', year: 2024, rating: '8.8', duration: '2h 46m', image: 'https://image.tmdb.org/t/p/w780/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg', backdrop: 'https://image.tmdb.org/t/p/original/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg', description: 'The saga continues. Destiny awaits beyond the known universe.' }, { _id: '2', title: 'The Batman', genre: 'Action · Crime', year: 2022, rating: '7.8', duration: '2h 56m', image: 'https://image.tmdb.org/t/p/w780/74xTEgt7R36Fpooo50r9T25onhq.jpg', description: 'A masked vigilante investigates corruption in Gotham City.' }, { _id: '3', title: 'Oppenheimer', genre: 'Drama · History', year: 2023, rating: '8.6', duration: '3h 00m', image: 'https://image.tmdb.org/t/p/w780/ptpr0kGAckfQkJeJ8ZPnVKo1ysl.jpg', description: 'The story of J. Robert Oppenheimer.' }, { _id: '4', title: 'Interstellar', genre: 'Sci-Fi · Drama', year: 2014, rating: '8.7', duration: '2h 49m', image: 'https://image.tmdb.org/t/p/w780/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', description: 'Explorers travel beyond this galaxy to find humanity a future.' }];
function Brand() { return <div className="brand"><span>REVO</span><svg viewBox="0 0 42 42"><path d="M4 4h9l9 12 9-12h9L27 21l13 17h-10l-8-11-8 11H4l13-17z" /></svg></div> }
function OfflineVideoPlayer({ video }) {
  const [videoUrl, setVideoUrl] = useState('');

  useEffect(() => {
    if (!video?.offlineBlob) return;

    const url = URL.createObjectURL(video.offlineBlob);
    setVideoUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [video]);

  if (!videoUrl) return <p>Loading offline video...</p>;

  return (
    <video
      className="revox-video"
      src={videoUrl}
      controls
      playsInline
      autoPlay
    />
  );
}
function App() {
  const [user, setUser] = useState(getUser()), [page, setPageState] = useState('home'), [movies, setMovies] = useState(fallback), [watchlist, setWatchlist] = useState([]), [selected, setSelected] = useState(null), [query, setQuery] = useState(''), [filter, setFilter] = useState('All'), [industry, setIndustry] = useState('All'), [toast, setToast] = useState(''), [authMode, setAuthMode] = useState('login'), [auth, setAuth] = useState({ name: '', email: '', password: '' }), [aiPrompt, setAiPrompt] = useState(''), [aiResult, setAiResult] = useState(''), [finderMode, setFinderMode] = useState('scene'), [finderQuery, setFinderQuery] = useState(''), [finderImage, setFinderImage] = useState(null), [finderResult, setFinderResult] = useState(null), [loading, setLoading] = useState(false);
  const pageHistory = useRef([]);
  const navigateTo = (nextPage) => {
    if (nextPage === page) return;
    pageHistory.current.push(page);
    setPageState(nextPage);
  };
  const goBack = () => {
    const previousPage = pageHistory.current.pop();
    setPageState(previousPage || 'home');
  };
  const [profiles, setProfiles] = useState([]);
  const [offlineVideos, setOfflineVideos] = useState([]);
  const [offlineLoading, setOfflineLoading] = useState(false);
  const [activeProfile, setActiveProfile] = useState(null);
  const [showProfiles, setShowProfiles] = useState(false);
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [editingProfile, setEditingProfile] = useState(null);
  const [profileName, setProfileName] = useState('');
  const [profileAvatar, setProfileAvatar] = useState('A');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [introPlaying, setIntroPlaying] = useState(true);
  const [introFinished, setIntroFinished] = useState(false);
  const [continueWatching] = useState([]);
  const notify = m => { setToast(m); setTimeout(() => setToast(''), 2600) };
  const refreshOfflineVideos = async () => {
  try {
    const videos = await getOfflineVideos();
    setOfflineVideos(videos);
  } catch (err) {
    console.error('Offline library loading failed:', err);
  }
};

const downloadMovie = async (movie) => {
  // Use the title-specific URL when available; otherwise use the app's current demo video,
  // matching the existing demo player behaviour.
  const videoUrl = movie.video_url || '/Videos/revox-demo.mp4';

  if (!videoUrl) {
    notify('Offline video is not available for this title');
    return;
  }

  setOfflineLoading(true);

  try {
    const response = await fetch(videoUrl);

    if (!response.ok) {
      throw new Error('Video could not be downloaded');
    }

    const blob = await response.blob();

    if (!blob.type.startsWith('video/')) {
      throw new Error('Invalid video file');
    }

    await saveOfflineVideo({
      id: String(movie._id),
      title: movie.title,
      image: movie.image || '',
      year: movie.year || '',
      video: blob,
      downloadedAt: new Date().toISOString()
    });

    await refreshOfflineVideos();
    notify('Downloaded for offline viewing!');
  } catch (err) {
    notify(err.message);
  } finally {
    setOfflineLoading(false);
  }
};

const removeOfflineMovie = async (id) => {
  try {
    await deleteOfflineVideo(String(id));
    await refreshOfflineVideos();
    notify('Download removed');
  } catch (err) {
    notify(err.message);
  }
};
 const loadProfiles = async () => {
  try {
    const data = await api('/profiles/');

    const profileList = Array.isArray(data)
      ? data
      : Array.isArray(data?.profiles)
        ? data.profiles
        : [];

    setProfiles(profileList);

    if (profileList.length > 0) {
      setActiveProfile(
        profileList.find(p => p.is_default) || profileList[0]
      );
    } else {
      setActiveProfile(null);
    }

    return profileList;

  } catch (err) {
    console.error('Profile loading failed:', err);
    setProfiles([]);
    return [];
  }
};

const createProfile = async () => {
  if (!profileName.trim()) {
    notify('Please enter a profile name');
    return;
  }

  try {
    const data = await api('/profiles/', {
      method: 'POST',
      body: JSON.stringify({
        name: profileName.trim(),
        avatar: profileAvatar
      })
    });

    setProfiles(prev => [...prev, data]);
    setProfileName('');
    setProfileAvatar('A');
    setShowProfileForm(false);
    notify('Profile created successfully');
  } catch (err) {
    notify(err.message);
  }
};
const updateProfile = async () => {
  if (!profileName.trim() || !editingProfile) return;

  try {
    const updated = await api(`/profiles/${editingProfile._id}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: profileName.trim(),
        avatar: profileAvatar
      })
    });

    setProfiles(prev =>
      prev.map(p => p._id === updated._id ? updated : p)
    );

    if (activeProfile?._id === updated._id) {
      setActiveProfile(updated);
    }

    setEditingProfile(null);
    setProfileName('');
    setProfileAvatar('A');
    setShowProfileForm(false);

    notify('Profile updated successfully');
  } catch (err) {
    notify(err.message);
  }
};
const switchProfile = async (profile) => {
  setActiveProfile(profile);
  setShowProfiles(false);

  await loadWatchlist(profile._id);

  navigateTo('home');
  notify(`Switched to ${profile.name}`);
};

const deleteProfile = async (profile) => {
  if (profile.is_default) {
    notify('Default profile cannot be deleted');
    return;
  }

  if (!window.confirm(`Delete ${profile.name} profile?`)) return;

  try {
    await api(`/profiles/${profile._id}`, {
      method: 'DELETE'
    });

    const remaining = profiles.filter(
      p => p._id !== profile._id
    );

    setProfiles(remaining);

    if (activeProfile?._id === profile._id) {
      const nextProfile =
        remaining.find(p => p.is_default) || remaining[0];

      setActiveProfile(nextProfile);
    }

    notify('Profile deleted successfully');
  } catch (err) {
    notify(err.message);
  }
};
  const load = async () => {
  try {
    const data = await api('/movies');
    if (data.length) setMovies(data);
  } catch (err) {
    console.error('Movie loading failed:', err);
  }
};

const loadWatchlist = async (profileId) => {
  if (!getToken() || !profileId) {
    setWatchlist([]);
    return;
  }

  try {
    const data = await api(
      `/watchlist?profile_id=${encodeURIComponent(profileId)}`
    );
    setWatchlist(data.map(m => String(m._id)));
  } catch (err) {
    console.error('Watchlist loading failed:', err);
    setWatchlist([]);
  }
};
useEffect(() => {
  const initialize = async () => {
    await load();
    await refreshOfflineVideos();
    if (getToken()) {
      await loadProfiles();
      setPageState('profiles');
    } else {
      setPageState('profiles');
    }
  };
  initialize();
}, []);
useEffect(() => {
  const introTimer = window.setTimeout(() => {
    setIntroPlaying(false);
    setIntroFinished(true);
  }, 5600);
  return () => window.clearTimeout(introTimer);
}, []);
  const filtered = useMemo(() => movies.filter(m => (industry === 'All' || String(m.industry || 'International').toLowerCase() === industry.toLowerCase()) && (filter === 'All' || String(m.genre || '').toLowerCase().includes(filter.toLowerCase())) && (`${m.title} ${m.genre} ${m.language || ''} ${m.industry || ''}`.toLowerCase().includes(query.toLowerCase()))), [movies, filter, industry, query]);
  async function submitAuth(e) {
  e.preventDefault();
  setLoading(true);

  try {
    const d = await api(
      authMode === 'login' ? '/auth/login' : '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify(auth)
      }
    );

    setSession(d.access_token, d.user);
    setUser(d.user);

    await load();

    const data = await loadProfiles();

    if (data.length > 0) {
      const profile =
        data.find(p => p.is_default) || data[0];

      setActiveProfile(profile);
      await loadWatchlist(profile._id);
      setPageState('profiles');
    } else {
      setPageState('profiles');
    }

    notify('Welcome to REVOX');
  } catch (err) {
    notify(err.message);
  } finally {
    setLoading(false);
  }
}
 async function toggleSave(m) {
  if (!user) {
    navigateTo('auth');
    return;
  }

  if (!activeProfile) {
    notify('Please select a profile first');
    navigateTo('profiles');
    return;
  }

  const profileId = activeProfile._id;
  const movieId = String(m._id);

  try {
    if (watchlist.includes(movieId)) {
      await api(
        `/watchlist/${movieId}?profile_id=${encodeURIComponent(profileId)}`,
        { method: 'DELETE' }
      );

      setWatchlist(s => s.filter(x => x !== movieId));
      notify('Removed from My List');
    } else {
      await api(
        `/watchlist?profile_id=${encodeURIComponent(profileId)}`,
        {
          method: 'POST',
          body: JSON.stringify({ movie_id: movieId })
        }
      );

      setWatchlist(s => [...s, movieId]);
      notify('Added to My List');
    }
  } catch (e) {
    notify(e.message);
  }
} 
  async function runAI() { if (!user) { navigateTo('auth'); return } if (!aiPrompt.trim()) return; setLoading(true); try { const d = await api('/ai/recommend', { method: 'POST', body: JSON.stringify({ prompt: aiPrompt }) }); setAiResult(d.answer || 'No recommendations returned.') } catch (e) { setAiResult(e.message) } finally { setLoading(false) } }
  async function runSceneFinder(e) { e.preventDefault(); if (!user) { navigateTo('auth'); return } if (!finderQuery.trim() && !finderImage) { notify('Add a clue or upload a screenshot'); return } const form = new FormData(); form.append('mode', finderMode); form.append('query', finderQuery); if (finderImage) form.append('image', finderImage); setLoading(true); setFinderResult(null); try { const d = await apiUpload('/scene-finder/search', form); setFinderResult(d) } catch (err) { setFinderResult({ summary: err.message, matches: [] }) } finally { setLoading(false) } }
 async function logout() {
  clearSession();
  setUser(null);
  setWatchlist([]);
  setProfiles([]);
  setActiveProfile(null);
  setShowProfiles(false);
  navigateTo('home');
  notify('Signed out');
}
  const hero = movies[0] || fallback[0];
  const open = m => { setSelected(m); navigateTo('detail') };
  const Card = ({ m }) => <motion.article className="movie-card" layout whileHover={{ y: -7, scale: 1.035 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }}>
    <button className="poster" onClick={() => open(m)} aria-label={`More about ${m.title}`}>
      {m.image ? <img src={m.image} alt={`${m.title} poster`} loading="lazy" onError={e => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement.classList.add('poster-missing') }} /> : <span className="poster-placeholder">REVOX</span>}
      <span className="poster-overlay"><Play fill="white" /></span>
    </button>
    <div className="meta"><div><b>{m.title}</b><small>{m.year} · {m.genre}</small><small>★ {m.rating || '—'} · {m.duration || 'Feature'}</small></div><button className="save" onClick={() => toggleSave(m)} aria-label="Add to My List">{watchlist.includes(String(m._id)) ? <Check /> : <Plus />}</button></div>
    <div className="card-expanded"><p>{m.description || 'Discover this title on REVOX.'}</p><div className="card-expanded-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}><button className="primary" style={{ gridColumn: '1 / -1', width: '100%', justifyContent: 'center' }} onClick={() => {setSelected(m);navigateTo('player')}}><Play size={14} fill="currentColor"/> Watch Now</button><button className="secondary" style={{ justifyContent: 'center' }} disabled={offlineLoading} onClick={() => downloadMovie(m)}><Download size={14}/> {offlineLoading ? 'Saving...' : 'Download'}</button><button className="secondary" style={{ justifyContent: 'center' }} onClick={() => open(m)}>More Info</button></div></div>
  </motion.article>;
  const MovieRail = ({ title, items }) => <section className="rail-section"><div className="rail-heading"><div><span className="kicker">CURATED FOR YOUR NEXT WATCH</span><h2>{title}<span>.</span></h2></div><div className="rail-controls"><button aria-label={`Scroll ${title} left`} onClick={e => e.currentTarget.closest('.rail-section').querySelector('.movie-rail').scrollBy({left:-620,behavior:'smooth'})}>‹</button><button aria-label={`Scroll ${title} right`} onClick={e => e.currentTarget.closest('.rail-section').querySelector('.movie-rail').scrollBy({left:620,behavior:'smooth'})}>›</button></div></div><div className="movie-rail">{items.map(m => <Card key={m._id} m={m}/>)}</div></section>;

  return <div className={`shell ${page === 'profiles' ? 'profile-selection-shell' : ''}`}>{introPlaying && <div className="intro-screen"><div className="intro-particles"/><div className="intro-brand"><Brand/><span className="intro-line"/></div><p>BINGE BEYOND LIMITS.</p><small>AN UNIVERSE OF STORIES AWAITS</small></div>}{page !== 'profiles' && <header className="topbar">
    <button className="brand-btn" onClick={() => navigateTo('home')}>
      <Brand />
    </button>
    <button
    className="mobile-menu-toggle"
    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
    aria-label="Toggle navigation"
    >
    <Menu size={25} />
    </button>
    <nav className={mobileMenuOpen ? 'mobile-open' : ''}>
      {[
        ['Home', 'home'],
        ['Explore', 'explore'],
        ['My List', 'watchlist'],
        ['My Downloads', 'downloads'],
        ['My Space' , 'my-space'],
        ['Account' , 'account'],
        ['REVOX AI', 'ai'],
        ['Scene Finder', 'scene-finder'],
        ['Together', 'together']
      ].map(([t, p]) => (
        <button
          key={p}
          className={page === p ? 'active' : ''}
          onClick={() =>{
               setMobileMenuOpen(false);
                navigateTo(p)
          }}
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
            navigateTo('explore');
          }}
        />
      </label>

      {user ? (
    <button
    className="avatar"
    onClick={() => navigateTo('profiles')}
    >
    {(user.name || 'R')[0].toUpperCase()}
    </button>
    ) : (
        <button className="signin" onClick={() => navigateTo('auth')}>
          Sign in
        </button>
      )}
    </div>
  </header>}<AnimatePresence mode="wait"><motion.main key={page} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}>
    {page !== 'home' && page !== 'profiles' && <button
      type="button"
      className="global-back"
      onClick={goBack}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        margin: '18px 0 8px',
        padding: '10px 16px',
        border: '1px solid rgba(57,185,130,.35)',
        borderRadius: '999px',
        background: 'rgba(18,37,27,.82)',
        color: '#F4F7F5',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 600
      }}
    ><ArrowLeft size={17} /> Back</button>}
    {page === 'home' && <section className="home-dashboard">
      <div className="welcome-strip"><div><span className="kicker">WELCOME BACK{activeProfile?.name ? `, ${activeProfile.name.toUpperCase()}` : ''}</span><h1>Your next story<br/><em>starts here.</em></h1><p>Discover something extraordinary to watch tonight.</p>
      </div>
    <button
       className="profile-pill premium-pill"
        onClick={() => notify('REVOX Premium is coming soon!')}
    >
       <span className="premium-icon">✦</span>

        <span className="premium-text">
        <strong>Upgrade to Premium</strong>
         <small>COMING SOON</small>
       </span>

       <ChevronRight size={16} />
     </button>
      </div>
      <MovieRail title="Trending Now" items={movies.slice(0,8)}/>
      <MovieRail title="Discover Now" items={movies.slice(8,16).length ? movies.slice(8,16) : movies.slice(0,8)}/>
      <MovieRail title="Top Picks" items={movies.slice(16,24).length ? movies.slice(16,24) : movies.slice(0,8)}/>
      <MovieRail title="Popular Movies" items={movies.slice(0, movies.length)}/>
    </section>}
    {page === 'explore' && <section className="page"><span className="kicker">THE REVOX LIBRARY</span><h1>Explore<span>.</span></h1><div className="chips">{['All', 'Bollywood', 'Hollywood', 'South Indian'].map(c => <button className={industry === c ? 'chosen' : ''} onClick={() => setIndustry(c)}>{c}</button>)}</div><div className="chips">{['All', 'Action', 'Sci-Fi', 'Drama', 'Thriller', 'Adventure', 'Animation', 'Comedy', 'Mystery'].map(c => <button className={filter === c ? 'chosen' : ''} onClick={() => setFilter(c)}>{c}</button>)}</div><div className="grid">{filtered.map(m => <Card key={m._id} m={m} />)}</div>{!filtered.length && <p className="empty">No titles found. Try another category or search.</p>}</section>}
    {page === 'watchlist' && <section className="page"><span className="kicker">YOUR PERSONAL COLLECTION</span><h1>My List<span>.</span></h1>{!user && <p className="empty">Sign in to keep your watchlist synced to your account.</p>}<div className="grid">{movies.filter(m => watchlist.includes(String(m._id))).map(m => <Card key={m._id} m={m} />)}</div></section>}
    {page === 'downloads' && (
  <section className="page">
    <span className="kicker">WATCH ANYTIME, ANYWHERE</span>
    <h1>My Downloads<span>.</span></h1>

  {offlineVideos.length === 0 ? (
  <p className="empty">
    No downloads yet. Download a video to watch it offline.
  </p>
) : (
  <div className="downloads-grid">
    {offlineVideos.map(video => (
      <div className="movie-card" key={video.id}>
        <img src={video.image} alt={video.title} />
        <h3>{video.title}</h3>
        <p>{video.year}</p>

        <button
          className="primary"
          onClick={() => {
            setSelected({
              _id: video.id,
              title: video.title,
              image: video.image,
              year: video.year,
              offlineBlob: video.video
            });
            navigateTo('offline-player');
          }}
        >
          ▶ Play Offline
        </button>
        <button
         className="secondary"
          onClick={() => removeOfflineMovie(video.id)}
        >
         Remove Download
        </button>
      </div>
    ))}
  </div>
)}
</section>
)}
    {page === 'offline-player' && selected && (
  <section className="page">
    <div className="player">
      <Brand />
      <h2>{selected.title}</h2>

      <OfflineVideoPlayer video={selected} />

      <button
        className="primary"
        onClick={() => navigateTo('downloads')}
      >
        ← Back to My Downloads
      </button>
    </div>
  </section>
)}
    {page === 'detail' && selected && <section className="detail" style={{ backgroundImage: `linear-gradient(90deg,#080808 0%,#080808db 48%,#08080822),linear-gradient(0deg,#080808,transparent),url(${selected.image || selected.backdrop})` }}><div className="detail-copy"><span className="kicker">FEATURED TITLE</span><h1>{selected.title}</h1><p>{selected.description}</p><div className="facts"><span className="gold"><Star fill="currentColor" /> {selected.rating || '—'}</span><span>{selected.year}</span><span>{selected.genre}</span></div><div className="actions"><button className="primary" onClick={() => navigateTo('player')}><Play fill="white" /> Watch Now</button><button className="secondary" onClick={() => toggleSave(selected)}><Plus /> Add to My List</button></div></div></section>}
    {page === 'player' && (
  <section className="page">
    <div className="player">
      <Brand />

      <video
        className="revox-video"
        controls
        playsInline
        preload="metadata"
        controlsList="nodownload"
      >
        <source src="/Videos/revox-demo.mp4" type="video/mp4" />
        Your browser does not support HTML5 video.
      </video>

      <div className="video-actions">
        <button
         className="primary"
         disabled={offlineLoading}
         onClick={() => downloadMovie(selected)}
        >
        {offlineLoading ? 'Saving...' : '⬇ Download for Offline'}
        </button>
      </div>

      <small>REVOX CINEMA EXPERIENCE · DEMO PLAYER</small>
    </div>
  </section>
)}
    {page === 'ai' && <section className="ai"><div className="orb"><Sparkles /></div><span className="kicker">YOUR PERSONAL DISCOVERY ENGINE</span><h1>Meet REVOX <em>AI.</em></h1><p>Tell us your mood. We’ll find the story.</p><div className="prompt"><input value={aiPrompt} onChange={e => setAiPrompt(e.target.value)} onKeyDown={e => e.key === 'Enter' && runAI()} placeholder="I’m in the mood for a mind-bending sci-fi..." /><button onClick={runAI} disabled={loading}><Send /></button></div>{aiResult && <div className="ai-result">{aiResult}</div>}<small>Recommendations are generated by your connected Groq API.</small></section>}
    {page === 'scene-finder' && <section className="page finder-page"><span className="kicker">REVOX AI DISCOVERY</span><h1>AI Scene Finder<span>.</span></h1><p className="finder-intro">Remember the moment. Discover the movie. Describe a scene, share a screenshot, or search using a song or lyrics.</p><div className="finder-tabs"><button className={finderMode === 'scene' ? 'chosen' : ''} onClick={() => setFinderMode('scene')}>Scene / Screenshot</button><button className={finderMode === 'song' ? 'chosen' : ''} onClick={() => setFinderMode('song')}>Song / Lyrics</button></div><form className="finder-form" onSubmit={runSceneFinder}><label>{finderMode === 'scene' ? 'What do you remember about the scene?' : 'What do you remember about the song?'}</label><textarea value={finderQuery} onChange={e => setFinderQuery(e.target.value)} placeholder={finderMode === 'scene' ? 'Example: A man is standing in the rain outside a neon-lit street...' : 'Example: A romantic Hindi song with the words... or describe its tune / singer...'} rows="4" /><label className="upload-label">{finderMode === 'scene' ? 'Upload a screenshot (JPG, PNG, WEBP · max 8 MB)' : 'Optional: add a screenshot from the movie'}</label><input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => setFinderImage(e.target.files?.[0] || null)} />{finderImage && <small className="selected-file">Selected: {finderImage.name} <button type="button" onClick={() => setFinderImage(null)}>Remove</button></small>}<button className="primary finder-submit" disabled={loading}>{loading ? 'Searching the REVOX catalogue...' : 'Find my movie'} <Sparkles size={16} /></button></form>{finderResult && <div className="finder-results"><h2>Search results</h2><p>{finderResult.summary}</p>{finderResult.matches?.length ? <div className="grid">{finderResult.matches.map((m, i) => <article className="movie-card finder-card" key={m.movie_id || i}><div className="finder-poster">{m.poster ? <img src={m.poster} alt={m.title} /> : <span>REVOX</span>}</div><div className="meta"><div><b>{m.title}</b><small>{m.year || 'Year unknown'} · {m.genre}</small><small>{Math.round((m.confidence || 0) * 100)}% match · {m.reason}</small></div></div></article>)}</div> : <p className="empty">No confident match found. Try another clue or add more details.</p>}</div>}<small className="finder-note">Results are limited to titles in the REVOX catalogue. Song lyrics/descriptions are supported; direct audio-clip fingerprint recognition requires a separate licensed audio-recognition provider.</small></section>}
    {page === 'together' && <section className="ai"><div className="orb"><Users /></div><span className="kicker">BETTER TOGETHER</span><h1>Same screen.<br /><em>Shared moments.</em></h1><p>Watch Party room creation is included as a backend-ready MVP endpoint.</p><button className="primary" onClick={() => notify('Watch Party rooms are the next integration milestone.')}><Plus /> Create a party</button></section>}
    {page === 'profiles' && (
  <section className="page profile-selector-page">
    <span className="kicker">YOUR REVOX EXPERIENCE</span>

    <h1>Who's Watching<span>.</span></h1>

    <p className="profile-subtitle">Who's joining REVOX tonight? Choose your space.</p>
    {!user && <div className="profile-login-note"><p>Sign in or create an account to manage personal profiles and watchlists.</p><button className="primary" onClick={() => navigateTo('auth')}>Sign in / Join REVOX</button></div>}

    <div className="grid profile-grid">
      {profiles.map(profile => (
        <article className="profile-card" key={profile._id}>
          <button
            className="profile-select"
            onClick={() => switchProfile(profile)}
          >
            <div className="avatar big">
              {profile.avatar || profile.name?.[0] || 'R'}
            </div>

            <h2>{profile.name}</h2>

            {profile.is_default && (
              <small>Default Profile</small>
            )}

            {activeProfile?._id === profile._id && (
              <small className="active-profile">
                Currently Active
              </small>
            )}
          </button>

          <div className="profile-actions">
            <button
              className="secondary"
              onClick={() => {
                setEditingProfile(profile);
                setProfileName(profile.name);
                setProfileAvatar(profile.avatar || 'A');
                setShowProfileForm(true);
              }}
            >
              Edit
            </button>

            {!profile.is_default && (
              <button
                className="secondary"
                onClick={() => deleteProfile(profile)}
              >
                Delete
              </button>
            )}
          </div>
        </article>
      ))}

      {user && profiles.length < 5 && (
        <button
          className="profile-add"
          onClick={() => {
            setEditingProfile(null);
            setProfileName('');
            setProfileAvatar('A');
            setShowProfileForm(true);
          }}
        >
          <Plus size={35} />
          <span>Add Profile</span>
        </button>
      )}
    </div>

    {showProfileForm && (
      <div className="profile-form">
        <h2>
          {editingProfile ? 'Edit Profile' : 'Create Profile'}
        </h2>

        <input
          placeholder="Enter profile name"
          value={profileName}
          maxLength={20}
          onChange={e => setProfileName(e.target.value)}
        />

        <label>Choose Avatar</label>

        <div className="avatar-options">
          {['A', 'B', 'C', 'D', 'R'].map(letter => (
            <button
              key={letter}
              className={
                profileAvatar === letter ? 'chosen' : ''
              }
              onClick={() => setProfileAvatar(letter)}
            >
              {letter}
            </button>
          ))}
        </div>

        <div className="profile-actions">
          <button
            className="primary"
            onClick={editingProfile ? updateProfile : createProfile}
          >
            {editingProfile ? 'Save Changes' : 'Create Profile'}
          </button>

          <button
            className="secondary"
            onClick={() => {
              setShowProfileForm(false);
              setEditingProfile(null);
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    )}
  </section>
)}
    {page === 'my-space' && <section className="page my-space-page"><span className="kicker">YOUR PERSONAL REVOX HUB</span><h1>My Space<span>.</span></h1><div className="space-profile"><div className="avatar big">{activeProfile?.avatar || activeProfile?.name?.[0] || 'R'}</div><div><h2>{activeProfile?.name || user?.name || 'Guest'}</h2><p>{user?.email || 'Sign in to sync your personal entertainment space.'}</p><small>Active REVOX profile</small></div><button className="secondary" onClick={() => navigateTo('profiles')}>Switch Profile</button></div><div className="space-grid"><button onClick={() => navigateTo('watchlist')}><Bookmark/><b>My Watchlist</b><small>{watchlist.length} saved titles</small></button><button onClick={() => navigateTo('downloads')}><Play/><b>My Downloads</b><small>{offlineVideos.length} offline titles</small></button><button onClick={() => navigateTo('home')}><Star/><b>Continue Watching</b><small>Your recent viewing will appear here</small></button><button onClick={() => navigateTo('account')}><UserRound/><b>Account & Settings</b><small>Manage your REVOX account</small></button></div><div className="space-footer-actions"><button className="secondary" onClick={() => navigateTo('profiles')}>Manage Profiles</button><button className="secondary" onClick={logout}><LogOut size={15}/> Logout</button></div></section>}
    {page === 'account' && (
  <section className="page account-page">
    <span className="kicker">YOUR REVOX ACCOUNT</span>
    <h1>Account Settings<span>.</span></h1>

    <div className="account-card">
      <div className="avatar big">
        {(user?.name || 'R')[0].toUpperCase()}
      </div>

      <h2>{user?.name || 'REVOX User'}</h2>
      <p>{user?.email || 'Email not available'}</p>

      <div className="account-info">
        <p><strong>Active Profile:</strong> {activeProfile?.name || 'Not selected'}</p>
        <p><strong>Total Profiles:</strong> {profiles.length} / 5</p>
      </div>

      <button className="secondary" onClick={() => navigateTo('profiles')}>
        Manage Profiles
      </button>

      <button className="primary" onClick={logout}>
        <LogOut size={16} /> Logout
      </button>
    </div>
  </section>
)}
    {page === 'profile' && <section className="page"><span className="kicker">YOUR REVOX SPACE</span><h1>Profile<span>.</span></h1><div className="profile"><div className="avatar big">{(user?.name || 'R')[0].toUpperCase()}</div><div><h2>{user?.name}</h2><p>{user?.email}</p><small>{user?.role || 'member'}</small></div><button className="secondary" onClick={logout}>Sign out</button></div></section>}
    {page === 'auth' && <section className="auth"><Brand /><span className="kicker">BINGE BEYOND LIMITS.</span><h1>{authMode === 'login' ? 'Welcome back' : 'Create your account'}<span>.</span></h1><form onSubmit={submitAuth}>{authMode === 'register' && <input required placeholder="Full name" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} />}<input required type="email" placeholder="Email address" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} /><input required minLength="8" type="password" placeholder="Password (8+ characters)" value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} /><button className="primary" disabled={loading}>{loading ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Create account'}</button></form><p>{authMode === 'login' ? 'New to REVOX?' : 'Already a member?'} <button onClick={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}>{authMode === 'login' ? 'Create account' : 'Sign in'}</button></p></section>}
    {page === 'admin' && <section className="page"><span className="kicker">CONTROL ROOM</span><h1>Admin<span>.</span></h1><p>Admin access is protected by backend role checks. Use the seeded admin account configured in the README.</p><form className="admin-form" onSubmit={async e => { e.preventDefault(); const f = new FormData(e.currentTarget); try { await api('/movies', { method: 'POST', body: JSON.stringify(Object.fromEntries(f)) }); notify('Title added'); await load() } catch (err) { notify(err.message) } }}><input name="title" placeholder="Movie title" required /><input name="genre" placeholder="Genre" /><input name="year" type="number" placeholder="Year" /><input name="image" placeholder="Poster image URL" /><input name="description" placeholder="Description" /><button className="primary">Add title</button></form></section>}
  </motion.main></AnimatePresence>{page !== 'profiles' && <footer><Brand /><span>Binge Beyond Limits.</span><small>© 2026 REVOX. A world of stories.</small>{user?.role === 'admin' && <button onClick={() => navigateTo('admin')}><Shield size={14} /> Admin</button>}</footer>}{toast && <div className="toast">{toast}</div>}</div>
}
export default App;
