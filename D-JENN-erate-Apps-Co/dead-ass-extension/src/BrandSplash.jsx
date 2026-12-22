import { useCallback, useEffect, useRef, useState } from 'react';
import './brand-splash.css';

// D*JENNerate APPS.Co default splash (shared template).
// First screen of the app: brand/intro.mp4, then brand/logo.png, then the built-in "DJ" mark.
// Do not edit the copy inside an app; edit this template and run: node tools/build-all.mjs
export default function BrandSplash({ appName, onDone }) {
  const [stage, setStage] = useState('video');
  const [leaving, setLeaving] = useState(false);
  const finished = useRef(false);
  const timer = useRef(null);

  const finish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    setLeaving(true);
    window.setTimeout(onDone, 420);
  }, [onDone]);

  useEffect(() => {
    const ms = stage === 'video' ? 12000 : stage === 'image' ? 2400 : 2000;
    timer.current = window.setTimeout(finish, ms);
    return () => window.clearTimeout(timer.current);
  }, [stage, finish]);

  function fallback(next) {
    if (!finished.current) setStage(next);
  }

  return (
    <div
      className={`brand-splash${leaving ? ' brand-splash--leaving' : ''}`}
      onClick={finish}
      role="presentation"
    >
      {stage === 'video' && (
        <video
          className="brand-splash__media"
          src="brand/intro.mp4"
          autoPlay
          muted
          playsInline
          onEnded={finish}
          onError={() => fallback('image')}
        />
      )}
      {stage === 'image' && (
        <img
          className="brand-splash__media"
          src="brand/logo.png"
          alt=""
          onError={() => fallback('mark')}
        />
      )}
      {stage === 'mark' && <div className="brand-splash__mark">DJ</div>}
      <div className="brand-splash__text">
        <strong>D*JENNerate APPS.Co</strong>
        <span>{appName}</span>
      </div>
    </div>
  );
}
