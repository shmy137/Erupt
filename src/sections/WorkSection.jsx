import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { galleryMedia } from "../data/galleryMedia";
import "./WorkSection.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LOAD_AHEAD_COUNT = Math.min(3, galleryMedia.length);
const SLIDES = [
  ...galleryMedia.slice(-LOAD_AHEAD_COUNT),
  ...galleryMedia.slice(0, -LOAD_AHEAD_COUNT),
];
const INITIAL_ACTIVE = LOAD_AHEAD_COUNT;
const AUTO_ADVANCE_MS = 2000;

const WORK_HEADING_LABEL = "A closer look at the work";
const WORK_HEADING_LINES = [
  ["A", "closer", "look"],
  ["at", "the", "work"],
];
const WORK_INTRO_TEXT =
  "Campaign posters, launch creatives, and ad films from the studio. Select any card to bring it forward, or press play on a film.";
const WORK_INTRO_WORDS = WORK_INTRO_TEXT.split(" ");

const wrap = (n, total) => {
  const half = total / 2;
  return ((((n + half) % total) + total) % total) - half;
};

const getCarouselSpacing = (width) => {
  if (width <= 420) return 138;
  if (width <= 760) return 152;
  return 175;
};

/**
 * Rendered ONLY after a user clicks a play button (or opens a video in the modal).
 * No <video> element exists in the carousel before that click, so no video file
 * is ever requested on page load. Shows a buffering indicator, error + Retry,
 * pauses when scrolled out of view or when the tab is hidden, and pauses on unmount.
 */
function VideoPlayer({ item, onStop, onExpand }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [buffering, setBuffering] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [needsManualStart, setNeedsManualStart] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch((error) => {
        setBuffering(false);
        if (error?.name === "NotAllowedError") setNeedsManualStart(true);
        else setHasError(true);
      });
    }

    return () => {
      video.pause();
    };
  }, [attempt]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.intersectionRatio < 0.25) {
            const video = videoRef.current;
            if (video && !video.paused) video.pause();
          }
        }
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(container);

    const handleVisibilityChange = () => {
      const video = videoRef.current;
      if (document.hidden && video && !video.paused) video.pause();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const handleRetry = () => {
    setHasError(false);
    setNeedsManualStart(false);
    setBuffering(true);
    setAttempt((n) => n + 1);
  };

  const handleManualStart = () => {
    const playPromise = videoRef.current?.play();
    setNeedsManualStart(false);
    setBuffering(true);
    playPromise?.catch(() => {
      setHasError(true);
      setBuffering(false);
    });
  };

  const label = item.alt;

  return (
    <div
      ref={containerRef}
      className="video-surface"
      onClick={(e) => e.stopPropagation()}
    >
      {!hasError && (
        <video
          key={attempt}
          ref={videoRef}
          className="video-surface__video"
          src={item.src}
          poster={item.thumbnail}
          controls
          autoPlay
          playsInline
          width={item.width}
          height={item.height}
          aria-label={item.alt}
          onLoadStart={() => setBuffering(true)}
          onWaiting={() => setBuffering(true)}
          onCanPlay={() => setBuffering(false)}
          onLoadedData={() => setBuffering(false)}
          onPlaying={() => {
            setBuffering(false);
            setHasError(false);
            setNeedsManualStart(false);
          }}
          onError={() => {
            setHasError(true);
            setBuffering(false);
          }}
        />
      )}

      {buffering && !hasError && (
        <div className="video-surface__buffer" role="status" aria-live="polite">
          <span className="video-surface__spinner" aria-hidden="true" />
          <span className="video-surface__sr-only">Loading video</span>
        </div>
      )}

      {needsManualStart && !hasError && (
        <button type="button" className="video-surface__start" onClick={handleManualStart}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" />
          </svg>
          Tap to play
        </button>
      )}

      {hasError && (
        <div className="video-surface__error" role="alert">
          <p className="video-surface__error-title">Couldn&apos;t load video</p>
          <button type="button" className="video-surface__retry" onClick={handleRetry}>
            Retry
          </button>
        </div>
      )}

      {onStop && (
        <button
          type="button"
          className="video-surface__icon-btn video-surface__icon-btn--stop"
          onClick={(e) => {
            e.stopPropagation();
            onStop();
          }}
          aria-label={`Stop video and show poster: ${label}`}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      )}

      {onExpand && (
        <button
          type="button"
          className="video-surface__icon-btn video-surface__icon-btn--expand"
          onClick={(e) => {
            e.stopPropagation();
            onExpand();
          }}
          aria-label={`Expand video: ${label}`}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
          </svg>
        </button>
      )}
    </div>
  );
}

function PreviewModal({ item, onClose }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const label = item.alt;
  const ratio = item.width / item.height;
  const stageStyle = {
    aspectRatio: `${item.width} / ${item.height}`,
    width: `min(92vw, ${(78 * ratio).toFixed(4)}vh, 1200px)`,
  };

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const focusable = dialog.querySelectorAll(
          'button, video[controls], [href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused && typeof previouslyFocused.focus === "function") {
        previouslyFocused.focus();
      }
    };
  }, [onClose]);

  return (
    <div
      ref={dialogRef}
      className="video-modal"
      role="dialog"
      aria-modal="true"
      aria-label={label}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="video-modal__content" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          type="button"
          className="video-close"
          onClick={onClose}
          aria-label="Close preview"
        >
          &times;
        </button>

        <div className="video-modal__stage" style={stageStyle}>
          {item.type === "video" ? (
            <VideoPlayer item={item} />
          ) : (
            <img
              className="video-modal__img"
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              decoding="async"
            />
          )}
        </div>
        <p className="video-modal__caption">{label}</p>
      </div>
    </div>
  );
}

export default function WorkSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);

  const [active, setActive] = useState(INITIAL_ACTIVE);
  const [playingId, setPlayingId] = useState(null);
  const [modalItem, setModalItem] = useState(null);
  const [inView, setInView] = useState(false);
  const [spacing, setSpacing] = useState(() =>
    typeof window === "undefined" ? 175 : getCarouselSpacing(window.innerWidth),
  );

  useEffect(() => {
    const updateSpacing = () => setSpacing(getCarouselSpacing(window.innerWidth));
    window.addEventListener("resize", updateSpacing);
    return () => window.removeEventListener("resize", updateSpacing);
  }, []);

  // Only auto-advance while the section is on screen.
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Keep the carousel moving while the Work section is visible. Pause only
  // while an opened video or modal needs the user's attention.
  const autoAdvanceOn = inView && !modalItem && !playingId;

  useEffect(() => {
    if (!autoAdvanceOn) return undefined;

    const t = setInterval(() => {
      setActive((a) => (a + 1) % SLIDES.length);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(t);
  }, [autoAdvanceOn]);

  const selectSlide = useCallback(
    (index) => {
      setActive(index);
      if (index !== active) setPlayingId(null);
    },
    [active],
  );

  const step = useCallback(
    (delta) => {
      setPlayingId(null);
      setActive((a) => (a + delta + SLIDES.length) % SLIDES.length);
    },
    [],
  );

  const openModal = useCallback((item) => {
    setPlayingId(null);
    setModalItem(item);
  }, []);

  const closeModal = useCallback(() => {
    setModalItem(null);
  }, []);

  const handleCarouselKeyDown = (e) => {
    if (modalItem) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  // Text choreography for the Selected work header (badge rise, masked word
  // reveal on the heading, word-stagger subcopy, handwritten notes settling in)
  // plus the existing card entrance. Targets .card__inner (not .card, which
  // uses inline 3D transforms for the coverflow). Animates only transform and
  // opacity. useGSAP reverts all tweens and ScrollTriggers on unmount.
  useGSAP(
    () => {
      const section = sectionRef.current;
      const stage = stageRef.current;
      if (!section || !stage) return undefined;

      const mm = gsap.matchMedia();
      const cardInners = gsap.utils.toArray("[data-carousel-card]", section);
      const copy = section.querySelector(".hero-copy");
      const badge = copy ? copy.querySelector(".badge") : null;
      const noteRight = copy ? copy.querySelector(".note-right") : null;
      const noteLeft = copy ? copy.querySelector(".note-left") : null;
      const headingWords = copy
        ? gsap.utils.toArray(".work-word", copy)
        : [];
      const introWords = copy
        ? gsap.utils.toArray(".work-copy-word", copy)
        : [];

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        if (copy) {
          const textTl = gsap.timeline({
            scrollTrigger: {
              trigger: copy,
              start: "top 86%",
              once: true,
            },
          });

          if (badge) {
            textTl.fromTo(
              badge,
              { opacity: 0, y: 14 },
              {
                opacity: 1,
                y: 0,
                duration: 0.5,
                ease: "power2.out",
                clearProps: "opacity,transform",
              },
              0,
            );
          }

          if (headingWords.length) {
            textTl.fromTo(
              headingWords,
              { yPercent: 118, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 0.95,
                ease: "power4.out",
                stagger: 0.07,
                clearProps: "opacity,transform",
              },
              0.08,
            );
          }

          if (introWords.length) {
            textTl.fromTo(
              introWords,
              { opacity: 0, y: 10 },
              {
                opacity: 1,
                y: 0,
                duration: 0.55,
                ease: "power2.out",
                stagger: 0.018,
                clearProps: "opacity,transform",
              },
              0.42,
            );
          }

          if (noteRight) {
            textTl.fromTo(
              noteRight,
              { opacity: 0, y: 12, rotation: -8 },
              {
                opacity: 1,
                y: 0,
                rotation: -8,
                duration: 0.65,
                ease: "power2.out",
                clearProps: "opacity,transform",
              },
              0.5,
            );
          }

          if (noteLeft) {
            textTl.fromTo(
              noteLeft,
              { opacity: 0, x: 8 },
              {
                opacity: 1,
                x: 0,
                duration: 0.5,
                ease: "power2.out",
                clearProps: "opacity,transform",
              },
              0.56,
            );
          }
        }

        gsap.fromTo(
          cardInners,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            delay: 0.3,
            ease: "power2.out",
            stagger: 0.05,
            clearProps: "opacity,transform",
            scrollTrigger: {
              trigger: stage,
              start: "top 88%",
              once: true,
            },
          },
        );
      });

      mm.add("(prefers-reduced-motion: reduce)", () => {
        const targets = [
          copy,
          badge,
          noteRight,
          noteLeft,
          ...headingWords,
          ...introWords,
          ...cardInners,
        ].filter(Boolean);
        gsap.set(targets, {
          clearProps: "opacity,transform",
        });
      });

      ScrollTrigger.refresh();

      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className="hero work-section"
      aria-labelledby="work-carousel-title"
    >
      <div className="hero-copy">
        <span className="badge">Selected work</span>

        <h2 id="work-carousel-title" aria-label={WORK_HEADING_LABEL}>
          <span className="work-heading-visual" aria-hidden="true">
            {WORK_HEADING_LINES.map((line) => (
              <span className="work-heading-row" key={line.join("-")}>
                {line.map((word, wordIndex) => (
                  <span key={word}>
                    <span className="work-word-mask">
                      <span className="work-word">{word}</span>
                    </span>
                    {wordIndex < line.length - 1 ? " " : null}
                  </span>
                ))}
              </span>
            ))}
          </span>
        </h2>

        <p aria-label={WORK_INTRO_TEXT}>
          <span aria-hidden="true">
            {WORK_INTRO_WORDS.map((word, i) => (
              <span key={`${word}-${i}`}>
                <span className="work-copy-word">{word}</span>
                {i < WORK_INTRO_WORDS.length - 1 ? " " : null}
              </span>
            ))}
          </span>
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

      <div
        className="work-carousel"
        role="group"
        aria-roledescription="carousel"
        aria-label="Selected work media carousel"
        onKeyDown={handleCarouselKeyDown}
      >
        <div className="stage" ref={stageRef}>
          {SLIDES.map((s, i) => {
            const offset = wrap(i - active, SLIDES.length);
            const abs = Math.abs(offset);
            const isCenter = offset === 0;
            const hidden = abs > 3.5;
            const label = s.alt;
            const isPlaying = isCenter && playingId === s.id;

            const style = {
              transform: `
                translateX(${offset * spacing}px)
                translateZ(${Math.pow(abs, 1.6) * 55}px)
                rotateY(${offset * -16}deg)
              `,
              opacity: hidden ? 0 : 1,
              zIndex: 10 - Math.round(abs),
            };

            return (
              <article
                key={s.id}
                className={`card ${isCenter ? "is-center" : ""} ${hidden ? "is-hidden" : ""}`}
                style={style}
                aria-hidden={hidden ? "true" : undefined}
                onClick={() => selectSlide(i)}
              >
                <div className="card__inner" data-carousel-card>
                  {isPlaying ? (
                    <VideoPlayer
                      item={s}
                      onStop={() => setPlayingId(null)}
                      onExpand={() => openModal(s)}
                    />
                  ) : s.type === "image" ? (
                    <button
                      type="button"
                      className="card__open"
                      tabIndex={hidden ? -1 : 0}
                      aria-label={`View full screen: ${label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setActive(i);
                        openModal(s);
                      }}
                    >
                      <img
                        src={s.src}
                        alt={s.alt}
                        width={s.width}
                        height={s.height}
                        draggable="false"
                        loading="lazy"
                        decoding="async"
                      />
                    </button>
                  ) : (
                    <>
                      <img
                        src={s.thumbnail}
                        alt={s.alt}
                        width={s.width}
                        height={s.height}
                        draggable="false"
                        loading="lazy"
                        decoding="async"
                      />
                      <button
                        type="button"
                        className="play"
                        tabIndex={isCenter ? 0 : -1}
                        aria-label={`Play video: ${label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setActive(i);
                          setPlayingId(s.id);
                        }}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                          <path d="M8 5.5v13a1 1 0 0 0 1.53.85l10-6.5a1 1 0 0 0 0-1.7l-10-6.5A1 1 0 0 0 8 5.5Z" />
                        </svg>
                      </button>
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="carousel-controls">
          <button
            type="button"
            className="carousel-arrow"
            onClick={() => step(-1)}
            aria-label="Previous slide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>

          <span className="carousel-count" aria-live="polite" aria-atomic="true">
            {String(galleryMedia.findIndex((item) => item.id === SLIDES[active]?.id) + 1).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")}
          </span>

          <button
            type="button"
            className="carousel-arrow"
            onClick={() => step(1)}
            aria-label="Next slide"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M9 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </div>

      {modalItem && <PreviewModal item={modalItem} onClose={closeModal} />}
    </section>
  );
}
