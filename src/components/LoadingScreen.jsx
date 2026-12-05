import { useEffect, useRef, useState } from "react";
import logo from "../assets/logo 1.png";
import "./LoadingScreen.css";

const WORDS = [
  { text: "OBSERVATION", start: 0, duration: 1100 },
  { text: "AMBITION", start: 1100, duration: 1100 },
  { text: "DISCIPLINE", start: 2200, duration: 1100 },
  { text: "COURAGE", start: 3300, duration: 1200 },
];

const EXIT_START = 4500;
const TOTAL = 5000;

export default function LoadingScreen({ onComplete }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [percent, setPercent] = useState(0);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  // Lock page scroll while the preloader is visible
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // Timeline: word switches, fade-out, and completion
  useEffect(() => {
    const timers = [];

    WORDS.forEach((w, i) => {
      if (i === 0) return;
      timers.push(setTimeout(() => setWordIndex(i), w.start));
    });
    timers.push(setTimeout(() => setExiting(true), EXIT_START));
    timers.push(setTimeout(() => onCompleteRef.current?.(), TOTAL));

    return () => timers.forEach(clearTimeout);
  }, []);

  // Percentage counter synced to the 5s duration
  useEffect(() => {
    let raf;
    const t0 = performance.now();

    const tick = (now) => {
      const p = Math.min(Math.max((now - t0) / TOTAL, 0), 1);
      setPercent(Math.round(p * 100));
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const current = WORDS[wordIndex];
  const isLast = wordIndex === WORDS.length - 1;

  return (
    <div
      className={`ls-root${exiting ? " is-exiting" : ""}`}
      role="status"
      aria-label="Loading"
    >
      <div className="ls-group">
        <img className="ls-logo" src={logo} alt="Logo" draggable="false" />

        <div className="ls-word-mask" aria-live="off">
          <span
            key={wordIndex}
            className={`ls-word${isLast ? " ls-word--last" : ""}`}
            style={{ animationDuration: `${current.duration}ms` }}
          >
            {current.text}
          </span>
        </div>
      </div>

      <div className="ls-footer">
        <span>Loading...</span>
        <span className="ls-percent">{percent}%</span>
      </div>
    </div>
  );
}