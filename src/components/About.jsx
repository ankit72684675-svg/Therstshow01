import { useEffect, useRef, useState } from "react";
import "./About.css";

export default function About() {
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
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      id="about"
      className={`rst-about${visible ? " is-visible" : ""}`}
      ref={ref}
    >
      <div className="rst-about__inner">
        <p className="rst-about__eyebrow">
          <span className="rst-about__num">02</span>
          <span className="rst-about__label">WHY WE DO IT</span>
        </p>

        <div className="rst-about__content">
          <h2 className="rst-about__heading">
            We sit down with real people to uncover the <span className="rst-about__hl">real stories</span> and lessons that can change the way you think.
          </h2>

          <div className="rst-about__cols">
            <p>
              The RST Show is for curious people trying to build a meaningful life. People who believe their lives can be bigger than their circumstances, and who want more than just motivation: the real stories and lessons that change what is possible.
            </p>
            <p>
              We are building a platform for honest conversations, and opening it up to everyone. Because where you come from should not decide what you can achieve.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}