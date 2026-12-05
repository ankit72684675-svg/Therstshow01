import { useCallback, useEffect, useRef, useState } from "react";
import "./Thoughts.css";

const HANDLE = "@therstshow";

// Profile links (left footer link). Add X / INSTAGRAM here when you have them.
const PROFILES = {
  YOUTUBE: "https://www.youtube.com/@therstshowpodcast",
  // X: "https://x.com/yourhandle",
  // INSTAGRAM: "https://www.instagram.com/yourhandle",
};

const ACTION = {
  YOUTUBE: "WATCH ON YOUTUBE",
  X: "READ ON X",
  INSTAGRAM: "VIEW ON INSTAGRAM",
  SUBSTACK: "READ ON SUBSTACK",
};

const CHIP_LABEL = {
  YOUTUBE: "YouTube",
  X: "X",
  INSTAGRAM: "Instagram",
  SUBSTACK: "Substack",
};

// To add an X / Instagram post, copy an object and change platform + text + url:
// { id: "x-1", platform: "X", title: "...", body: "...", date: "2026-12-05", url: "https://x.com/..." }
const POSTS = [
  {
    id: "GJdJULqcb5k",
    platform: "YOUTUBE",
    title: "Don't Buy Gold Before Checking These things",
    body: "How much actual gold do you get when you buy jewellery worth ₹1 lakh? Are Indian families paying 30–40% extra in taxes, making charges, and hidden costs? And what is the smartest way to buy gold for investment or personal use?",
    date: "2026-12-04",
    url: "https://www.youtube.com/watch?v=GJdJULqcb5k",
  },
  {
    id: "pyay6zggx4g",
    platform: "YOUTUBE",
    title: "Delimitation Bill Reality: How 2029 Elections Will Change",
    body: "What is the Delimitation Bill, and how could it change India's political future? Could the Lok Sabha expand from 543 seats to 800+? Could Uttar Pradesh go from 80 to 120 Lok Sabha seats?",
    date: "2026-12-02",
    url: "https://www.youtube.com/watch?v=pyay6zggx4g",
  },
  {
    id: "4ycqTaNFxQc",
    platform: "YOUTUBE",
    title: "Stop Treating Symptoms: The Real Thyroid & PCOS Truth",
    body: "Can emotional stress affect your physical health? Why do some women struggle with weight loss, PCOS/PCOD, thyroid and hormonal issues even after trying different diets and routines?",
    date: "2026-11-20",
    url: "https://www.youtube.com/watch?v=4ycqTaNFxQc",
  },
  {
    id: "H9WWWJyAbJ0",
    platform: "YOUTUBE",
    title: "SSB Interview Reality: Why Written Marks Won't Save You",
    body: "Why do so many NDA aspirants get rejected despite months of preparation? Is clearing the written exam enough to become an officer in the Indian Armed Forces?",
    date: "2026-11-15",
    url: "https://www.youtube.com/watch?v=H9WWWJyAbJ0",
  },
  {
    id: "CRsDs8TVaNY",
    platform: "YOUTUBE",
    title: "Gold, Land & Market Shifts: How to Invest for 2027",
    body: "Can ₹10 lakh really become the foundation of a multi-crore fortune? How do wealthy people use real estate, leverage, partnerships and market opportunities to build generational wealth?",
    date: "2026-11-04",
    url: "https://www.youtube.com/watch?v=CRsDs8TVaNY",
  },
  {
    id: "iuauwOYX5og",
    platform: "YOUTUBE",
    title: "Tarot Reader's BIG Warning for UP 2027! What Happens to Yogi & Akhilesh?",
    body: "Can Tarot cards predict political outcomes? Can the placement of things inside your home influence your environment? And how can astrology help people think about the challenges and decisions they face in life?",
    date: "2026-10-11",
    url: "https://www.youtube.com/watch?v=iuauwOYX5og",
  },
];

function getPitch(track) {
  const card = track?.querySelector(".rst-th__card");
  if (!card) return 0;
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  return card.offsetWidth + gap;
}

export default function Thoughts() {
  const [filter, setFilter] = useState("ALL");
  const [index, setIndex] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  const platforms = [...new Set(POSTS.map((p) => p.platform))];
  const items = filter === "ALL" ? POSTS : POSTS.filter((p) => p.platform === filter);

  const update = useCallback(() => {
    const t = trackRef.current;
    if (!t) return;
    const pitch = getPitch(t) || 1;
    setIndex(Math.min(Math.round(t.scrollLeft / pitch), Math.max(items.length - 1, 0)));
    setAtStart(t.scrollLeft <= 4);
    setAtEnd(t.scrollLeft + t.clientWidth >= t.scrollWidth - 4);
  }, [items.length]);

  // Track scroll position for counter, progress bar and arrow states
  useEffect(() => {
    const t = trackRef.current;
    if (!t) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    t.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(raf);
      t.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [update]);

  // Back to the first card whenever the filter changes
  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    update();
  }, [filter, update]);

  // Reveal on scroll
  useEffect(() => {
    const el = sectionRef.current;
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
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (dir) => {
    const t = trackRef.current;
    if (!t) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    t.scrollBy({ left: dir * getPitch(t), behavior: reduce ? "auto" : "smooth" });
  };

  const shown = atEnd ? items.length : index + 1;
  const progress = items.length ? (shown / items.length) * 100 : 0;

  return (
    <section
      id="live"
      className={`rst-th${visible ? " is-visible" : ""}`}
      ref={sectionRef}
    >
      <div className="rst-th__inner">
        <header className="rst-th__head">
          <div>
            <p className="rst-th__eyebrow">
              <span className="rst-th__num">03</span>
              <span className="rst-th__dot" aria-hidden="true" />
              <span className="rst-th__eyebrow-text">LIVE FROM {HANDLE.toUpperCase()}</span>
            </p>
            <h2 className="rst-th__title">
              Thoughts between <span>episodes.</span>
            </h2>
          </div>

          <div className="rst-th__chips" role="tablist" aria-label="Filter posts">
            {["ALL", ...platforms].map((p) => (
              <button
                key={p}
                type="button"
                role="tab"
                aria-selected={filter === p}
                className={`rst-th__chip${filter === p ? " is-active" : ""}`}
                onClick={() => setFilter(p)}
              >
                {p === "ALL" ? "All" : CHIP_LABEL[p] ?? p}
              </button>
            ))}
          </div>
        </header>

        <div className="rst-th__track" ref={trackRef}>
          {items.map((post, i) => (
            <article
              className="rst-th__card"
              key={post.id}
              style={{ "--i": i }}
            >
              <div className="rst-th__card-top">
                <span className="rst-th__author">{HANDLE}</span>
                <span className="rst-th__tag">{post.platform}</span>
              </div>

              <h3 className="rst-th__card-title">{post.title}</h3>
              <p className="rst-th__body">{post.body}</p>

              <p className="rst-th__date">{post.date}</p>

              <div className="rst-th__foot">
                {PROFILES[post.platform] ? (
                  <a
                    className="rst-th__feed"
                    href={PROFILES[post.platform]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LIVE FEED <span aria-hidden="true">↗</span>
                  </a>
                ) : (
                  <span className="rst-th__feed rst-th__feed--plain">
                    LIVE FEED <span aria-hidden="true">↗</span>
                  </span>
                )}

                <a
                  className="rst-th__read"
                  href={post.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {ACTION[post.platform] ?? "OPEN POST"} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </article>
          ))}
        </div>

        <div className="rst-th__controls">
          <div className="rst-th__progress" aria-hidden="true">
            <span style={{ width: `${progress}%` }} />
          </div>
          <span className="rst-th__count">
            {shown} / {items.length}
          </span>
          <button
            type="button"
            className="rst-th__arrow"
            aria-label="Previous"
            onClick={() => go(-1)}
            disabled={atStart}
          >
            ←
          </button>
          <button
            type="button"
            className="rst-th__arrow"
            aria-label="Next"
            onClick={() => go(1)}
            disabled={atEnd}
          >
            →
          </button>
        </div>
      </div>
    </section>
  );
}