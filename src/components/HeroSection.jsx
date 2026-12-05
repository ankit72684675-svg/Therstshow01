import { useEffect, useState } from "react";
import logo from "../assets/logo 1.png"; // change if your hero logo file has a different name
import "./HeroSection.css";

const WORDS = ["founders.", "athletes.", "scientists.", "investors.", "leaders."];
const INTERVAL = 2000;

export default function HeroSection() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % WORDS.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="rst-hero" id="home">
      <img className="rst-hero__watermark" src={logo} alt="" aria-hidden="true" draggable="false" />

      <div className="rst-hero__inner">
        <div className="rst-hero__top">
          <p className="rst-hero__eyebrow">
            <span className="rst-hero__dot" />
            THE RST SHOW · CONVERSATIONS THAT INSPIRE
          </p>

          <h1 className="rst-hero__title">
            <span className="rst-hero__line">
              <span className="rst-hero__line-inner" style={{ "--d": "0.15s" }}>
                Learn from the
              </span>
            </span>
            <span className="rst-hero__line">
              <span className="rst-hero__line-inner" style={{ "--d": "0.3s" }}>
                world&rsquo;s best
              </span>
            </span>
            <span className="rst-hero__line rst-hero__line--accent">
              <span className="rst-hero__line-inner" style={{ "--d": "0.45s" }}>
                <span className="rst-hero__words" aria-live="off">
                  {/* invisible sizer keeps the width of the longest word */}
                  <span className="rst-hero__sizer" aria-hidden="true">scientists.</span>
                  {WORDS.map((word, i) => (
                    <span
                      key={word}
                      className={`rst-hero__word${i === index ? " is-active" : ""}`}
                      aria-hidden={i !== index}
                    >
                      {word}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          </h1>
        </div>

        <div className="rst-hero__bottom">
          <p className="rst-hero__desc">
            Discover how extraordinary people think, overcome challenges, and achieve
            success. Real conversations, powerful stories, and lessons that inspire
            growth &mdash; only on THE RST SHOW.
          </p>

          <div className="rst-hero__actions">
            <a className="rst-btn rst-btn--dark" href="#episodes">
              <span className="rst-btn__play" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="14" height="14">
                  <path d="M8 5.5v13l11-6.5z" fill="#000" />
                </svg>
              </span>
              <span className="rst-btn__text">
                <small>LATEST EPISODE</small>
                <strong>Watch Now</strong>
              </span>
              <span className="rst-eq" aria-hidden="true">
                <i /><i /><i /><i />
              </span>
            </a>

            <a className="rst-btn rst-btn--yellow" href="#episodes">
              All episodes
              <span className="rst-btn__arrow" aria-hidden="true">&rarr;</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}