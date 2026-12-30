import { useLayoutEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./EruptHero.css";

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

const services = [
  { name: ["Branding", "& Design"] },
  { name: ["Social Media", "Campaigns"] },
  { name: ["Performance", "Marketing"] },
  { name: ["Influencer", "Collaborations"] },
  { name: ["Movie", "Marketing"] },
  { name: ["SaaS", "Products"] },
];

const connections = [
  [0, 1],
  [1, 2],
  [2, 3],
  [4, 5],
  [5, 0],
];

const CHEVRON_RATIO = 867 / 837;
const WORD_RATIO = 1878 / 837;

const nodeTargets = [
  { x: 0.49, y: 0.02 },
  { x: 0.88, y: 0.79 },
  { x: 0.63, y: 0.79 },
  { x: 0.48, y: 0.35 },
  { x: 0.24, y: 0.79 },
  { x: 0, y: 0.79 },
];

function getLogoLayout({ width, height }) {
  let chevronHeight = Math.min(height * 0.44, 360);
  let chevronWidth = chevronHeight * CHEVRON_RATIO;
  let gap = chevronHeight * 0.16;
  let wordHeight = chevronHeight * 0.5;
  let wordWidth = wordHeight * WORD_RATIO;
  let totalWidth = chevronWidth + gap + wordWidth;
  const maxWidth = width * 0.84;

  if (totalWidth > maxWidth) {
    const scale = maxWidth / totalWidth;
    chevronHeight *= scale;
    chevronWidth *= scale;
    gap *= scale;
    wordHeight *= scale;
    wordWidth *= scale;
    totalWidth = maxWidth;
  }

  const left = width / 2 - totalWidth / 2;
  const centerY = height / 2;

  return {
    chevron: {
      left,
      top: centerY - chevronHeight / 2,
      width: chevronWidth,
      height: chevronHeight,
    },
    word: {
      left: left + chevronWidth + gap,
      top: centerY - wordHeight / 2,
      width: wordWidth,
      height: wordHeight,
    },
    shift: (wordWidth + gap) / 2,
  };
}

function getChevronPoints({ chevron }) {
  const { left, top, width, height } = chevron;
  return nodeTargets.map((point) => ({
    x: left + point.x * width,
    y: top + point.y * height,
  }));
}

function createScatteredPoints(count) {
  const points = [];

  for (let i = 0; i < count; i += 1) {
    let point = { x: 0.5, y: 0.5 };

    for (let attempt = 0; attempt < 80; attempt += 1) {
      point = { x: Math.random(), y: Math.random() };

      const clear = points.every(
        (other) =>
          Math.hypot((point.x - other.x) * 1.4, point.y - other.y) > 0.23,
      );

      if (clear) break;
    }

    points.push(point);
  }

  return points;
}

function getViewport() {
  if (typeof window === "undefined") return { width: 1440, height: 900 };
  return { width: window.innerWidth, height: window.innerHeight };
}

function EruptHEro() {
  const sectionRef = useRef(null);
  const svgRef = useRef(null);
  const nodeRefs = useRef([]);
  const lineRefs = useRef([]);
  const headingRef = useRef(null);
  const scrollRef = useRef(null);
  const logoRef = useRef(null);
  const wordmarkRef = useRef(null);
  const lockedRef = useRef(0);
  const positionsRef = useRef([]);
  const targetOffsetsRef = useRef([]);
  const currentOffsetsRef = useRef([]);
  const pointerRef = useRef(null);
  const rawPointerRef = useRef(null);
  const pressedRef = useRef(false);
  const touchRef = useRef(false);

  const [viewport, setViewport] = useState(getViewport);
  const scattered = useMemo(() => createScatteredPoints(services.length), []);

  const { initialPoints, finalPoints } = useMemo(() => {
    const { width, height } = viewport;
    const padX = Math.min(110, Math.max(64, width * 0.09));
    const padTop = Math.min(110, Math.max(70, height * 0.1));
    const padBottom = Math.min(130, Math.max(90, height * 0.12));

    const initial = scattered.map((point) => ({
      x: padX + point.x * (width - padX * 2),
      y: padTop + point.y * (height - padTop - padBottom),
    }));

    const radiusY = Math.min(height * 0.36, 300);
    const radiusX = Math.min(width * 0.31, 560);
    const final = services.map((_, i) => {
      const angle = ((-90 + i * 60) * Math.PI) / 180;

      return {
        x: width / 2 + Math.cos(angle) * radiusX,
        y: height / 2 + Math.sin(angle) * radiusY,
      };
    });

    return { initialPoints: initial, finalPoints: final };
  }, [viewport, scattered]);

  const logoLayout = useMemo(() => getLogoLayout(viewport), [viewport]);

  useLayoutEffect(() => {
    const coarsePointer = window.matchMedia("(pointer: coarse)");

    const handleResize = () => {
      const next = getViewport();

      setViewport((current) => {
        if (current.width === next.width && current.height === next.height)
          return current;
        // Mobile browsers resize the viewport when the URL bar hides during a
        // scroll. Rebuilding the pinned hero mid-scroll snaps the page back to
        // the top, so ignore height-only changes on touch or once scrolled.
        if (
          next.width === current.width &&
          (coarsePointer.matches || window.scrollY > 8)
        ) {
          return current;
        }
        return next;
      });
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useLayoutEffect(() => {
    const positions = initialPoints.map((point) => ({ ...point }));
    positionsRef.current = positions;
    targetOffsetsRef.current = positions.map(() => ({ x: 0, y: 0 }));
    currentOffsetsRef.current = positions.map(() => ({ x: 0, y: 0 }));

    const logoNodeTargets = getChevronPoints({
      chevron: {
        ...logoLayout.chevron,
        left: logoLayout.chevron.left + logoLayout.shift,
      },
    });

    const lines = lineRefs.current.filter(Boolean);
    const dots = gsap.utils.toArray(".node-dot");
    const labels = gsap.utils.toArray(".node-label");

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.set(lines, { opacity: 0 });
      gsap.set(headingRef.current, { opacity: 0, y: 45 });
      gsap.set(logoRef.current, {
        opacity: 0,
        scale: 0.92,
        x: logoLayout.shift,
      });
      gsap.set(wordmarkRef.current, {
        opacity: 0,
        clipPath: "inset(0% 100% 0% 0%)",
        x: -(logoLayout.word.left - logoLayout.chevron.left),
      });

      const coarse = window.matchMedia("(pointer: coarse)").matches;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: coarse ? "+=2000" : "+=1200",
          scrub: coarse ? 2 : 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            lockedRef.current = +(self.progress > 0.5);
          },
        },
      });

      positions.forEach((point, i) => {
        tl.to(
          point,
          {
            x: finalPoints[i].x,
            y: finalPoints[i].y,
            duration: 0.7,
            ease: "power2.inOut",
          },
          0,
        );
      });

      lines.forEach((line) => {
        tl.to(line, { opacity: 0.85, duration: 0.5, ease: "power2.out" }, 0.25);
      });

      tl.set(headingRef.current, { opacity: 0, y: 45 }, 0);
      tl.to(
        headingRef.current,
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
        0.12,
      );

      tl.to(scrollRef.current, { opacity: 0, duration: 0.3 }, 0.5);

      tl.to(
        headingRef.current,
        { opacity: 0, y: -30, duration: 0.22, ease: "power2.in" },
        0.95,
      );
      tl.to(labels, { opacity: 0, duration: 0.25, ease: "power2.in" }, 1);

      positions.forEach((point, i) => {
        tl.to(
          point,
          {
            x: logoNodeTargets[i].x,
            y: logoNodeTargets[i].y,
            duration: 0.6,
            ease: "power2.inOut",
          },
          1.05,
        );
      });

      tl.to(dots, { opacity: 0, duration: 0.3 }, 1.05);
      tl.to(lines[4], { opacity: 0.85, duration: 0.35 }, 1.1);

      tl.to(
        logoRef.current,
        { opacity: 1, scale: 1, duration: 0.35, ease: "power2.out" },
        1.6,
      );

      tl.to(lines, { opacity: 0, duration: 0.35, ease: "power2.in" }, 1.6);
      tl.to(
        logoRef.current,
        { x: 0, duration: 0.65, ease: "power3.inOut" },
        1.95,
      );

      tl.to(
        wordmarkRef.current,
        { opacity: 1, duration: 0.15, ease: "none" },
        1.95,
      );
      tl.to(
        wordmarkRef.current,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          x: 0,
          duration: 0.85,
          ease: "power3.inOut",
        },
        1.95,
      );

      const particles = gsap.utils.toArray(".hero-particle");
      if (particles.length) {
        const tweens = particles.map((particle, i) =>
          gsap.to(particle, {
            y: i % 2 === 0 ? -18 : 18,
            x: i % 2 === 0 ? 8 : -8,
            duration: 2 + (i % 3),
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          }),
        );

        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            tweens.forEach((tween) => {
              if (self.isActive) tween.resume();
              else tween.pause();
            });
          },
        });
      }

      ScrollTrigger.refresh();
    });

    mm.add("(prefers-reduced-motion: reduce)", () => {
      gsap.set(lines, { opacity: 0 });
      gsap.set(headingRef.current, { opacity: 1, y: 0 });
      gsap.set(logoRef.current, { opacity: 0 });
      gsap.set(wordmarkRef.current, { opacity: 0 });

      positions.forEach((point, i) => {
        const node = nodeRefs.current[i];
        if (node) {
          node.setAttribute("transform", `translate(${point.x}, ${point.y})`);
        }
      });

      connections.forEach(([from, to], index) => {
        const line = lineRefs.current[index];
        if (!line) return;
        line.setAttribute("x1", positions[from].x);
        line.setAttribute("y1", positions[from].y);
        line.setAttribute("x2", positions[to].x);
        line.setAttribute("y2", positions[to].y);
      });
    });

    let cancelled = false;
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        // Only re-measure while we are still at the top; refreshing a pinned
        // trigger after the user has scrolled can throw the page around.
        if (!cancelled && window.scrollY < 8) ScrollTrigger.refresh();
      });
    }

    return () => {
      cancelled = true;
      mm.revert();
    };
  }, [initialPoints, finalPoints, logoLayout]);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return undefined;
    }

    const tick = () => {
      const base = positionsRef.current;
      const targets = targetOffsetsRef.current;
      const offsets = currentOffsetsRef.current;
      const touch = touchRef.current;
      let pointer = pointerRef.current;
      const rawPointer = rawPointerRef.current;

      if (touch && pointer && rawPointer) {
        pointer = {
          x: pointer.x + (rawPointer.x - pointer.x) * 0.12,
          y: pointer.y + (rawPointer.y - pointer.y) * 0.12,
        };
        pointerRef.current = pointer;
      }

      const radius = pressedRef.current
        ? (touch ? 130 : 150)
        : (touch ? 100 : 110);
      const push = pressedRef.current ? (touch ? 28 : 42) : touch ? 20 : 28;
      const ease = touch ? 0.055 : 0.18;
      const count = base.length;

      for (let i = 0; i < count; i += 1) {
        let target = { x: 0, y: 0 };

        if (pointer && !lockedRef.current) {
          const dx = base[i].x - pointer.x;
          const dy = base[i].y - pointer.y;
          const distance = Math.hypot(dx, dy);

          if (distance > 0 && distance < radius) {
            const strength = (1 - distance / radius) * push;
            target = {
              x: (dx / distance) * strength,
              y: (dy / distance) * strength,
            };
          }
        }

        targets[i].x = target.x;
        targets[i].y = target.y;
        offsets[i].x += (target.x - offsets[i].x) * ease;
        offsets[i].y += (target.y - offsets[i].y) * ease;

        const node = nodeRefs.current[i];
        if (node) {
          node.setAttribute(
            "transform",
            `translate(${base[i].x + offsets[i].x}, ${base[i].y + offsets[i].y})`,
          );
        }
      }

      connections.forEach(([from, to], i) => {
        const line = lineRefs.current[i];
        if (!line) return;

        line.setAttribute("x1", base[from].x + offsets[from].x);
        line.setAttribute("y1", base[from].y + offsets[from].y);
        line.setAttribute("x2", base[to].x + offsets[to].x);
        line.setAttribute("y2", base[to].y + offsets[to].y);
      });
    };

    let active = false;
    let visible = false;

    const start = () => {
      if (active) return;
      active = true;
      gsap.ticker.add(tick);
    };

    const stop = () => {
      if (!active) return;
      active = false;
      gsap.ticker.remove(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !document.hidden) start();
        else stop();
      },
      { rootMargin: "80px" },
    );
    observer.observe(section);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (visible) start();
    };
    document.addEventListener("visibilitychange", onVisibility);

    start();

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      stop();
    };
  }, []);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const svg = svgRef.current;
    if (!section || !svg) return undefined;

    touchRef.current = window.matchMedia("(pointer: coarse)").matches;

    const updatePointer = (event) => {
      const rect = svg.getBoundingClientRect();
      const next = {
        x: (event.clientX - rect.left) * (viewport.width / rect.width),
        y: (event.clientY - rect.top) * (viewport.height / rect.height),
      };

      touchRef.current = event.pointerType === "touch";
      rawPointerRef.current = next;

      if (!touchRef.current || !pointerRef.current) {
        pointerRef.current = next;
      }
    };

    const handleDown = (event) => {
      pressedRef.current = true;
      updatePointer(event);
    };

    const handleUp = () => {
      pressedRef.current = false;
    };

    const handleLeave = () => {
      pointerRef.current = null;
      rawPointerRef.current = null;
      pressedRef.current = false;
    };

    section.addEventListener("pointermove", updatePointer);
    section.addEventListener("pointerdown", handleDown);
    section.addEventListener("pointerleave", handleLeave);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);

    return () => {
      section.removeEventListener("pointermove", updatePointer);
      section.removeEventListener("pointerdown", handleDown);
      section.removeEventListener("pointerleave", handleLeave);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [viewport]);

  const particles = Array.from({ length: 24 });

  return (
    <section className="hytz-hero" ref={sectionRef}>
      <div className="hero-particles">
        {particles.map((_, i) => (
          <span
            key={i}
            className="hero-particle"
            style={{
              left: `${(i * 37 + 11) % 96}%`,
              top: `${(i * 53 + 7) % 94}%`,
              width: `${3 + (i % 3)}px`,
              height: `${3 + (i % 3)}px`,
            }}
          />
        ))}
      </div>

      <svg
        ref={svgRef}
        className="hero-constellation"
        viewBox={`0 0 ${viewport.width} ${viewport.height}`}
        preserveAspectRatio="xMidYMid meet"
        aria-hidden="true"
      >
        {connections.map(([from, to], i) => (
          <line
            key={`line-${from}-${to}`}
            ref={(el) => (lineRefs.current[i] = el)}
            className="constellation-line"
            x1="0"
            y1="0"
            x2="0"
            y2="0"
          />
        ))}

        {services.map((service, i) => (
          <g
            key={service.name.join("-")}
            ref={(el) => (nodeRefs.current[i] = el)}
            className="constellation-node"
          >
            <circle r="7" className="node-dot" />

            <text className="node-label" textAnchor="middle" y={35}>
              <tspan x="0" dy="0">
                {service.name[0]}
              </tspan>
              <tspan x="0" dy="19">
                {service.name[1]}
              </tspan>
            </text>
          </g>
        ))}
      </svg>

      <div className="hero-content">
        <h1 ref={headingRef} style={{ opacity: 0 }}>
          Make them look. <span>Make them remember</span>
        </h1>
      </div>

      <img
        ref={logoRef}
        className="hero-logo"
        src="/assets/erupt-logo.png"
        alt="Erupt logo"
        draggable={false}
        style={{
          left: logoLayout.chevron.left,
          top: logoLayout.chevron.top,
          width: logoLayout.chevron.width,
          height: logoLayout.chevron.height,
        }}
      />

      <img
        ref={wordmarkRef}
        className="hero-wordmark"
        src="/images/LOGO-13.png"
        alt="LOGO-13"
        draggable={false}
        style={{
          left: logoLayout.word.left,
          top: logoLayout.word.top,
          width: logoLayout.word.width,
          height: logoLayout.word.height,
        }}
      />

      <div className="hero-scroll" ref={scrollRef}>
        <span>Scroll</span>
        <i />
      </div>
    </section>
  );
}

export default EruptHEro;
