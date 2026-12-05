import { useEffect, useRef, useState } from "react";
import "./Episodes.css";

const CHANNEL_VIDEOS_URL = "https://www.youtube.com/@therstshowpodcast/videos";

// Real videos, in your order. Titles/dates are from the actual YouTube pages.
// Optional fields (shown only if you add them): tag, views, code
//   e.g. { ..., tag: "BUSINESS", views: "1.2M views", code: "RST01" }
const VIDEOS = [
  {
    id: "GJdJULqcb5k",
    heading: "Sheik Samsu Alam",
    subtitle: "Don't Buy Gold Before Checking These things",
    date: "Dec 4, 2026",
  },
  {
    id: "pyay6zggx4g",
    heading: "Delimitation Bill Reality",
    subtitle: "How 2029 Elections Will Change",
    date: "Dec 2, 2026",
  },
  {
    id: "4ycqTaNFxQc",
    heading: "Health Coach Rakhi",
    subtitle: "Stop Treating Symptoms: The Real Thyroid & PCOS Truth",
    date: "Nov 20, 2026",
  },
  {
    id: "H9WWWJyAbJ0",
    heading: "Mayank Dwivedi",
    subtitle: "SSB Interview Reality: Why Written Marks Won't Save You",
    date: "Nov 15, 2026",
  },
  {
    id: "CRsDs8TVaNY",
    heading: "Jasmiit Siingh",
    subtitle: "Gold, Land & Market Shifts: How to Invest for 2027",
    date: "Nov 4, 2026",
  },
  {
    id: "iuauwOYX5og",
    heading: "Sonal Kheria",
    subtitle: "Tarot Reader's BIG Warning for UP 2027! What Happens to Yogi & Akhilesh?",
    date: "Oct 11, 2026",
  },
];

function Thumb({ id, alt }) {
  const [src, setSrc] = useState(`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`);
  const fellBack = useRef(false);

  const fallback = () => {
    if (fellBack.current) return;
    fellBack.current = true;
    setSrc(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
  };

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      draggable="false"
      onError={fallback}
      onLoad={(e) => {
        // YouTube sometimes serves a tiny grey placeholder when maxres doesn't exist
        if (e.currentTarget.naturalWidth <= 120) fallback();
      }}
    />
  );
}

export default function Episodes() {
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
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="episodes"
      className={`rst-ep${visible ? " is-visible" : ""}`}
      ref={ref}
    >
      <div className="rst-ep__inner">
        <header className="rst-ep__head">
          <div className="rst-ep__head-left">
            <p className="rst-ep__eyebrow">
              <span className="rst-ep__num">01</span>
              <span className="rst-ep__eq" aria-hidden="true">
                <i /><i /><i /><i />
              </span>
              <span className="rst-ep__eyebrow-text">LATEST EPISODES · THE RST SHOW</span>
            </p>
            <h2 className="rst-ep__title">
              New this <span>week.</span>
            </h2>
          </div>

          <a
            className="rst-ep__all"
            href={CHANNEL_VIDEOS_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            All episodes
            <span className="rst-ep__all-arrow" aria-hidden="true">&rarr;</span>
          </a>
        </header>

        <div className="rst-ep__grid">
          {VIDEOS.map((v, i) => {
            const meta = [v.code, v.tag, v.views, v.date].filter(Boolean).join(" · ");
            return (
              <a
                key={v.id}
                className="rst-card"
                style={{ "--i": i }}
                href={`https://www.youtube.com/watch?v=${v.id}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${v.heading}: ${v.subtitle}`}
              >
                <div className="rst-card__thumb">
                  <Thumb id={v.id} alt={`${v.heading} - ${v.subtitle}`} />
                  {v.tag && <span className="rst-card__tag">{v.tag}</span>}
                  <span className="rst-card__play" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="12" height="12">
                      <path d="M8 5.5v13l11-6.5z" fill="#fff" />
                    </svg>
                  </span>
                </div>

                <p className="rst-card__meta">{meta}</p>
                <h3 className="rst-card__heading">{v.heading}</h3>
                <p className="rst-card__sub">{v.subtitle}</p>
                <span className="rst-card__open">
                  OPEN EPISODE <b aria-hidden="true">&rarr;</b>
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}