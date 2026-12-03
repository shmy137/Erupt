
import { useEffect, useState, useRef } from "react";
import "./App.css";
import doorVideo from "./assets/DOORGALLERYFINALOUT.mp4";

const NAV_LINKS = ["Brands", "Creators", "Pricing", "Use Cases", "Contact"];

const SLIDES = [
  { id: 1, img: "https://picsum.photos/seed/bl-food/400/560" },
  { id: 2, img: "https://picsum.photos/seed/bl-people/400/560" },
  { id: 3, img: "https://picsum.photos/seed/bl-cliff/400/560" },
  { id: 4, video: doorVideo },
  { id: 5, img: "https://picsum.photos/seed/bl-fruit/400/560" },
  { id: 6, img: "https://picsum.photos/seed/bl-woman/400/560" },
  { id: 7, img: "https://picsum.photos/seed/bl-road/400/560" },
  { id: 8, img: "https://picsum.photos/seed/bl-city/400/560" },
];

const wrap = (n, total) => {
  const half = total / 2;
  return ((((n + half) % total) + total) % total) - half;
};

export default function App() {
  const [active, setActive] = useState(3);
  const [videoOpen, setVideoOpen] = useState(false);

  const videoRef = useRef(null);
  const modalVideoRef = useRef(null);

  // Auto advance carousel
  useEffect(() => {
    if (videoOpen) return;

    const t = setInterval(() => {
      setActive((a) => (a + 1) % SLIDES.length);
    }, 3000);

    return () => clearInterval(t);
  }, [videoOpen]);

  // Play carousel video only when centered
  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    if (SLIDES[active]?.video && !videoOpen) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [active, videoOpen]);

  // Start modal video when opened
  useEffect(() => {
    if (videoOpen && modalVideoRef.current) {
      modalVideoRef.current.play().catch(() => {});
    }
  }, [videoOpen]);

  // Close popup with Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape") setVideoOpen(false);
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, []);

  return (
    <section className="hero">

      {/* NAVBAR */}
      <header className="nav">
        <a className="logo" href="#">
          <svg width="26" height="14" viewBox="0 0 26 14" fill="none">
            <path
              d="M1 13C5 2 12 1 14 7s6 6 11-6"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
          BrandLyft
        </a>

        <nav className="nav-links">
          {NAV_LINKS.map((l) => (
            <a key={l} href="#">{l}</a>
          ))}
        </nav>

        <div className="nav-actions">
          <button className="btn btn-ghost">Log in</button>
          <button className="btn btn-dark">Sign up</button>
        </div>
      </header>

      {/* HERO COPY */}
      <div className="hero-copy">
        <span className="badge">
          Join over 100,000 happy creators
        </span>

        <h1>
          Engage Audiences
          <br />
          with Stunning Videos
        </h1>

        <p>
          Boost Your Brand with High-Impact Short Videos from our expert content
          creators. Our team is ready to propel your business forward
        </p>

        <div className="note note-right">
          <span>Elevate<br />your brand</span>

          <svg width="70" height="50" viewBox="0 0 70 50" fill="none">
            <path
              d="M62 4C60 28 38 40 8 40M8 40l10-8M8 40l11 7"
              stroke="#222"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <svg
          className="note-left"
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
        >
          <path
            d="M3 4l7 5M3 12l8 2M12 3l-1 7"
            stroke="#222"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* 3D CAROUSEL */}
      <div className="stage">
        {SLIDES.map((s, i) => {
          const offset = wrap(i - active, SLIDES.length);
          const abs = Math.abs(offset);
          const isCenter = offset === 0;
          const hidden = abs > 3.5;

          const style = {
            transform: `
              translateX(${offset * 175}px)
              translateZ(${Math.pow(abs, 1.6) * 55}px)
              rotateY(${offset * -16}deg)
            `,
            opacity: hidden ? 0 : 1,
            zIndex: 10 - Math.round(abs),
          };

          return (
            <article
              key={s.id}
              className={`card ${isCenter ? "is-center" : ""}`}
              style={style}
              onClick={() => setActive(i)}
            >
              {s.video ? (
                isCenter ? (
                  <div
                    className="carousel-video-wrapper"
                    onClick={(e) => {
                      e.stopPropagation();
                      setVideoOpen(true);
                    }}
                  >
                    <video
                      ref={videoRef}
                      src={s.video}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      className="carousel-video"
                    />

                    <button className="video-expand" aria-label="Expand video">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                      >
                        <path d="M15 3h6v6M21 3l-7 7M9 21H3v-6M3 21l7-7" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="video-placeholder" />
                )
              ) : (
                <img
                  src={s.img}
                  alt=""
                  draggable="false"
                  loading="lazy"
                />
              )}
            </article>
          );
        })}
      </div>

      {/* VIDEO POPUP */}
      {videoOpen && (
        <div
          className="video-modal"
          onClick={() => setVideoOpen(false)}
        >
          <button
            className="video-close"
            onClick={() => setVideoOpen(false)}
            aria-label="Close video"
          >
            &times;
          </button>

          <video
            ref={modalVideoRef}
            src={doorVideo}
            autoPlay
            controls
            playsInline
            preload="auto"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* CTA */}
      <div className="cta">
        <button className="btn btn-cta">Get Started</button>
        <span className="cta-note">It's free</span>
      </div>

    </section>
  );
}
