import { useEffect, useRef, useState } from 'react';
import BrandSplash from './BrandSplash.jsx';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Popup() {
  const [introDone, setIntroDone] = useState(false);
  const [watched, setWatched] = useState([]);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [matchCount, setMatchCount] = useState(null);
  const [pageNote, setPageNote] = useState('');
  const touchedRef = useRef(false);

  useEffect(() => {
    chrome.storage.local.get({ watchedEmails: [] }).then((result) => {
      // Do not overwrite entries the user added before the first load finished.
      if (!touchedRef.current) setWatched(result.watchedEmails);
      setReady(true);
    });
  }, []);

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    (async () => {
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.id) throw new Error('No active tab');
        const res = await chrome.tabs.sendMessage(tab.id, { type: 'scan' });
        if (cancelled) return;
        setMatchCount(Array.isArray(res?.matches) ? res.matches.length : 0);
        setPageNote('');
      } catch {
        if (cancelled) return;
        setMatchCount(null);
        setPageNote('This page cannot be checked.');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [watched, ready]);

  function save(list) {
    touchedRef.current = true;
    setWatched(list);
    chrome.storage.local.set({ watchedEmails: list });
  }

  function addEmail(event) {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!EMAIL_RE.test(value)) {
      setError('Enter a valid email address.');
      return;
    }
    if (watched.includes(value)) {
      setError('That address is already on your watch list.');
      return;
    }
    save([...watched, value]);
    setEmail('');
    setError('');
  }

  function removeEmail(value) {
    save(watched.filter((entry) => entry !== value));
  }

  return (
    <>
      {!introDone && <BrandSplash appName="D.E.A.D@$$" onDone={() => setIntroDone(true)} />}
      <main className="w-80 bg-slate-950 p-4 text-slate-100">
      <header className="mb-4">
        <h1 className="text-lg font-bold tracking-tight text-rose-400">D.E.A.D@$$</h1>
        <p className="text-xs text-slate-400">Duplicate Email Alarm</p>
      </header>

      <section className="mb-4 rounded-xl border border-slate-800 bg-slate-900 p-3">
        {pageNote ? (
          <p className="text-sm text-slate-400">{pageNote}</p>
        ) : matchCount === null ? (
          <p className="text-sm text-slate-400">Checking this page…</p>
        ) : matchCount > 0 ? (
          <p className="text-sm font-medium text-rose-300">
            This page shows {matchCount} of your watched email{matchCount === 1 ? '' : 's'}.
          </p>
        ) : (
          <p className="text-sm text-emerald-300">No watched email found on this page.</p>
        )}
      </section>

      <form onSubmit={addEmail} className="mb-4">
        <label htmlFor="watch-email" className="mb-1 block text-xs font-medium text-slate-400">
          Add an email to watch
        </label>
        <div className="flex gap-2">
          <input
            id="watch-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-rose-400"
          />
          <button
            type="submit"
            className="rounded-lg bg-rose-500 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-400"
          >
            Watch
          </button>
        </div>
        {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
      </form>

      <section>
        <h2 className="mb-2 text-xs font-medium text-slate-400">
          Watched addresses ({watched.length})
        </h2>
        {watched.length === 0 ? (
          <p className="text-sm text-slate-500">No addresses yet. Add one above.</p>
        ) : (
          <ul className="space-y-2">
            {watched.map((entry) => (
              <li
                key={entry}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2"
              >
                <span className="truncate text-sm text-slate-200">{entry}</span>
                <button
                  type="button"
                  onClick={() => removeEmail(entry)}
                  className="shrink-0 text-xs text-slate-400 hover:text-rose-400"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p className="mt-4 text-[11px] leading-relaxed text-slate-500">
        All checks run in your browser. No data leaves your device.
      </p>
      </main>
    </>
  );
}
