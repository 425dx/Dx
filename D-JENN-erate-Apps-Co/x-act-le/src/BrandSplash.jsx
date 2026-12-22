import { useCallback, useEffect, useRef, useState } from 'react';

// First screen: company logo or intro video from brand/, with the built-in mark as fallback.
export default function BrandSplash({ onDone }) {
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
        <span>X ACT LE</span>
      </div>
    </div>
  );
}
