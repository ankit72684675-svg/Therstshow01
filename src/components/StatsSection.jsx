import { useEffect, useRef, useState } from "react";
import "./StatsSection.css";

// ✏️ Apne real numbers yahan badlo
const STATS = [
  { value: 24.6, decimals: 1, suffix: "K", label: "Subscribers", note: "YOUTUBE · @THERSTSHOWPODCAST" },
  { value: 3, decimals: 0, suffix: "K", label: "Followers", note: "INSTAGRAM · @THERSTSHOWPODCAST" },
  { value: 543, decimals: 0, suffix: "", label: "Episodes", note: "AND COUNTING" },
];

// ✏️ Apne episode titles yahan daalo
const EPISODES = [
  "Episode title one: replace with your real episode name",
  "Episode title two: how to build something extraordinary",
  "Episode title three: lessons from a founder who failed first",
  "Episode title four: the habits behind world-class athletes",
  "Episode title five: a scientist explains the future",
];

function CountUp({ value, decimals, suffix, start }) {
  const finalText = `${value.toFixed(decimals)}${suffix}`;
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!start) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setCurrent(value);
      return;
    }

    let raf;
    const t0 = performance.now();
    const DURATION = 1800;

    const tick = (now) => {
      const p = Math.min((now - t0) / DURATION, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setCurrent(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, value]);

  return (
    <span className="rst-stat__num">
      {/* invisible final value reserves the width so nothing shifts while counting */}
      <span className="rst-stat__ghost" aria-hidden="true">{finalText}</span>
      <span className="rst-stat__live" aria-label={finalText}>
        {current.toFixed(decimals)}
        {suffix}
      </span>
    </span>
  );
}

export default function StatsSection() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window)) {
      setVisible(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section className={`rst-stats${visible ? " is-visible" : ""}`} ref={ref}>
      <div className="rst-stats__grid">
        {STATS.map((s, i) => (
          <div className="rst-stat" key={s.label} style={{ "--i": i }}>
            <CountUp
              value={s.value}
              decimals={s.decimals}
              suffix={s.suffix}
              start={visible}
            />
            <p className="rst-stat__label">{s.label}</p>
            <p className="rst-stat__note">{s.note}</p>
          </div>
        ))}
      </div>

      <div className="rst-ticker" aria-label="Recent episodes">
        <div className="rst-ticker__track">
          {[0, 1].map((copy) => (
            <ul className="rst-ticker__list" key={copy} aria-hidden={copy === 1}>
              {EPISODES.map((title, i) => (
                <li key={`${copy}-${i}`}>
                  <span>{title}</span>
                  <i className="rst-ticker__dot" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}