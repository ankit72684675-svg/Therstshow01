import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import "./Globe.css";

/* ------------------------------------------------------------------ */
/*  Data                                                              */
/*  Episode titles below are placeholders. Replace with your content. */
/* ------------------------------------------------------------------ */

const HOME = "Washington DC";

const CITIES = [
  { name: "Mumbai", country: "India", lat: 19.076, lng: 72.8777, episodes: ["The harbour market"], next: "Street food in Colaba" },
  { name: "Los Angeles", country: "United States", lat: 34.0522, lng: -118.2437, episodes: ["Late-night diners"], next: "Studio lots and rooftops" },
  { name: "New York", country: "United States", lat: 40.7128, lng: -74.006, episodes: ["Subway stories"], next: "Brooklyn bakers" },
  { name: "London", country: "United Kingdom", lat: 51.5072, lng: -0.1276, episodes: ["River walks"], next: "Markets of Borough" },
  { name: "Dubai", country: "UAE", lat: 25.2048, lng: 55.2708, episodes: ["Desert skylines"], next: "Old Dubai souks" },
  { name: "New Delhi", country: "India", lat: 28.6139, lng: 77.209, episodes: ["Old city lanes"], next: "Monsoon cafés" },
  { name: "Bengaluru", country: "India", lat: 12.9716, lng: 77.5946, episodes: ["Garden city builders"], next: "Tech parks at dawn" },
  { name: "Boston", country: "United States", lat: 42.3601, lng: -71.0589, episodes: ["Harbour fishermen"], next: "Campus radio" },
  { name: "San Francisco", country: "United States", lat: 37.7749, lng: -122.4194, episodes: ["Fog and foundries"], next: "Bay ferry crews" },
  { name: "Amsterdam", country: "Netherlands", lat: 52.3676, lng: 4.9041, episodes: ["Canal houses"], next: "Bicycle workshops" },
  { name: "Hong Kong", country: "Hong Kong", lat: 22.3193, lng: 114.1694, episodes: ["Vertical neighbourhoods"], next: "Night markets" },
  { name: "Washington DC", country: "United States", lat: 38.9072, lng: -77.0369, episodes: ["Policy in the hallways", "Museum night"], next: "Monuments at sunrise" },
  { name: "Austin", country: "United States", lat: 30.2672, lng: -97.7431, episodes: ["Live music kitchens"], next: "Lake trail stories" },
  { name: "Dallas", country: "United States", lat: 32.7767, lng: -96.797, episodes: ["Ranch to skyline"], next: "Old stockyards" },
  { name: "Montana", country: "United States", lat: 46.8797, lng: -110.3626, episodes: ["Big sky ranchers"], next: "Winter road trip" },
  { name: "Vienna", country: "Austria", lat: 48.2082, lng: 16.3738, episodes: ["Coffee house regulars"], next: "Opera workshops" },
  { name: "Singapore", country: "Singapore", lat: 1.3521, lng: 103.8198, episodes: ["Hawker centre hours"], next: "Gardens by the bay" },
  { name: "Paris", country: "France", lat: 48.8566, lng: 2.3522, episodes: ["Bookshop evenings"], next: "Bakery apprentices" },
  { name: "Houston", country: "United States", lat: 29.7604, lng: -95.3698, episodes: ["Refinery towns"], next: "Space city voices" },
  { name: "Phoenix", country: "United States", lat: 33.4484, lng: -112.074, episodes: ["Desert heat"], next: "Cactus farms" },
  { name: "Abu Dhabi", country: "UAE", lat: 24.4539, lng: 54.3773, episodes: ["Mangrove boats"], next: "Island museums" },
  { name: "Seattle", country: "United States", lat: 47.6062, lng: -122.3321, episodes: ["Rain and coffee"], next: "Pike Place fish" },
  { name: "Greenville", country: "United States", lat: 34.8526, lng: -82.394, episodes: ["Textile mill memories"], next: "Falls Park" },
  { name: "Bhopal", country: "India", lat: 23.2599, lng: 77.4126, episodes: ["Lake city voices"], next: "Old Bhopal kitchens" },
];

/* ------------------------------------------------------------------ */
/*  Geometry                                                          */
/* ------------------------------------------------------------------ */

const SIZE = 640;
const CX = SIZE / 2;
const CY = SIZE / 2;
const RADIUS = 270;
const ARC_LIFT = 0.22;
const ARC_STEPS = 56;
const DEG = Math.PI / 180;

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

// lat/lng (degrees) -> unit vector, z pointing to the north pole
const toVec = (lat, lng) => {
  const la = lat * DEG;
  const ln = lng * DEG;
  return [Math.cos(la) * Math.cos(ln), Math.cos(la) * Math.sin(ln), Math.sin(la)];
};

// Orthographic view basis centred on (lat, lng)
const basisFor = (lat, lng) => {
  const la = lat * DEG;
  const ln = lng * DEG;
  return {
    v: [Math.cos(la) * Math.cos(ln), Math.cos(la) * Math.sin(ln), Math.sin(la)], // toward viewer
    e: [-Math.sin(ln), Math.cos(ln), 0], // screen right
    n: [-Math.sin(la) * Math.cos(ln), -Math.sin(la) * Math.sin(ln), Math.cos(la)], // screen up
  };
};

const project = (p, basis, scale = 1) => ({
  x: CX + RADIUS * scale * dot(p, basis.e),
  y: CY - RADIUS * scale * dot(p, basis.n),
  z: dot(p, basis.v),
});

// Build an SVG path, breaking it wherever the point is on the far side
const pathFromPoints = (items, basis) => {
  let d = "";
  let open = false;
  for (const { p, s } of items) {
    if (dot(p, basis.v) > 0.02) {
      const q = project(p, basis, s);
      d += `${open ? "L" : "M"}${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      open = true;
    } else {
      open = false;
    }
  }
  return d;
};

// Great-circle arc from a to b, lifted off the surface in the middle
const arcPath = (a, b, basis) => {
  const omega = Math.acos(clamp(dot(a, b), -1, 1));
  if (omega < 1e-6) return "";
  const s = Math.sin(omega);
  const items = [];
  for (let i = 0; i <= ARC_STEPS; i++) {
    const t = i / ARC_STEPS;
    const wa = Math.sin((1 - t) * omega) / s;
    const wb = Math.sin(t * omega) / s;
    const p = [0, 1, 2].map((k) => wa * a[k] + wb * b[k]);
    items.push({ p, s: 1 + ARC_LIFT * Math.sin(Math.PI * t) });
  }
  return pathFromPoints(items, basis);
};

// Evenly spread dots on a sphere (Fibonacci lattice)
const DOTS = (() => {
  const count = 900;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const pts = [];
  for (let i = 0; i < count; i++) {
    const z = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - z * z);
    const theta = golden * i;
    pts.push([Math.cos(theta) * r, Math.sin(theta) * r, z]);
  }
  return pts;
})();

// Latitude and longitude lines for a subtle grid
const GRID_LINES = [
  ...[-60, -30, 0, 30, 60].map((lat) =>
    Array.from({ length: 121 }, (_, i) => ({ p: toVec(lat, i * 3), s: 1 }))
  ),
  ...[0, 30, 60, 90, 120, 150].map((lng) =>
    Array.from({ length: 61 }, (_, i) => ({ p: toVec(-90 + i * 3, lng), s: 1 }))
  ),
];

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export default function Globe() {
  const home = CITIES.find((c) => c.name === HOME);
  const [center, setCenter] = useState({ lat: home.lat, lng: home.lng });
  const [active, setActive] = useState(HOME);
  const [hovered, setHovered] = useState(null);

  const centerRef = useRef(center);
  const frameRef = useRef(0);
  const dragRef = useRef(null);
  const movedRef = useRef(false);

  const basis = useMemo(() => basisFor(center.lat, center.lng), [center]);

  const update = useCallback((c) => {
    centerRef.current = c;
    setCenter(c);
  }, []);

  // Smoothly spin the globe so the chosen city sits in the middle
  const rotateTo = useCallback(
    (lat, lng) => {
      cancelAnimationFrame(frameRef.current);
      const from = centerRef.current;
      const dLng = ((lng - from.lng + 540) % 360) - 180; // shortest way round
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
      const duration = reduce ? 0 : 1100;
      const start = performance.now();

      const step = (now) => {
        const t = duration ? Math.min(1, (now - start) / duration) : 1;
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        update({ lat: from.lat + (lat - from.lat) * e, lng: from.lng + dLng * e });
        if (t < 1) frameRef.current = requestAnimationFrame(step);
      };
      frameRef.current = requestAnimationFrame(step);
    },
    [update]
  );

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const selectCity = (city) => {
    setActive(city.name);
    rotateTo(city.lat, city.lng);
  };

  /* Drag to spin */
  const handlePointerDown = (e) => {
    cancelAnimationFrame(frameRef.current);
    dragRef.current = { x: e.clientX, y: e.clientY, start: centerRef.current };
    movedRef.current = false;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) movedRef.current = true;
    update({
      lat: clamp(d.start.lat + dy * 0.3, -75, 75),
      lng: d.start.lng - dx * 0.3,
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  /* Derived geometry */
  const cityViews = useMemo(
    () =>
      CITIES.map((c) => {
        const p = toVec(c.lat, c.lng);
        return { ...c, p, ...project(p, basis) };
      }),
    [basis]
  );

  const activeCity = CITIES.find((c) => c.name === active);
  const activeView = cityViews.find((c) => c.name === active);
  const hoveredView = cityViews.find((c) => c.name === hovered);

  const dotPoints = useMemo(() => {
    const out = [];
    for (const p of DOTS) {
      if (dot(p, basis.v) > 0) out.push(project(p, basis));
    }
    return out;
  }, [basis]);

  const grid = useMemo(
    () => GRID_LINES.map((line) => pathFromPoints(line, basis)).join(""),
    [basis]
  );

  // Arcs from every other city to the active city
  const arcs = useMemo(() => {
    if (!activeCity) return [];
    const target = toVec(activeCity.lat, activeCity.lng);
    return cityViews
      .filter((c) => c.name !== active)
      .map((c) => ({ name: c.name, d: arcPath(c.p, target, basis) }))
      .filter((a) => a.d);
  }, [cityViews, active, activeCity, basis]);

  return (
    <section className="globe-section">
      <div className="globe-left">
        <p className="eyebrow">
          <span className="eyebrow-num">06</span>
          <span>Guest globe</span>
        </p>
        <h2 className="headline">
          Shot around the <span className="accent">world.</span>
        </h2>

        <div className="globe-wrap">
          <svg
            className="globe-svg"
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label="Globe showing filming locations"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          >
            <defs>
              <radialGradient id="globe-fill" cx="50%" cy="42%" r="60%">
                <stop offset="0%" stopColor="#1a1a18" />
                <stop offset="100%" stopColor="#070707" />
              </radialGradient>
            </defs>

            <circle cx={CX} cy={CY} r={RADIUS} fill="url(#globe-fill)" className="globe-rim" />
            <path d={grid} className="globe-grid" />

            {dotPoints.map((q, i) => (
              <circle key={i} cx={q.x} cy={q.y} r={1.4} className="globe-dot" />
            ))}

            {arcs.map((a) => (
              <path key={a.name} d={a.d} className="arc" />
            ))}

            {cityViews
              .filter((c) => c.z > 0)
              .map((c) => {
                const isActive = c.name === active;
                return (
                  <g
                    key={c.name}
                    className={`pin${isActive ? " is-active" : ""}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${c.name}, ${c.country}`}
                    onPointerEnter={() => setHovered(c.name)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => setHovered(c.name)}
                    onBlur={() => setHovered(null)}
                    onClick={() => {
                      if (!movedRef.current) selectCity(c);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        selectCity(c);
                      }
                    }}
                  >
                    <circle cx={c.x} cy={c.y} r={isActive ? 18 : 12} className="pin-glow" />
                    <circle cx={c.x} cy={c.y} r={isActive ? 6 : 4.5} className="pin-dot" />
                    <text x={c.x + 12} y={c.y + 4} className="pin-label">
                      {c.name.toUpperCase()}
                    </text>
                  </g>
                );
              })}
          </svg>

          {hoveredView && hoveredView.z > 0 && (
            <div
              className="tooltip"
              style={{
                left: `${(hoveredView.x / SIZE) * 100}%`,
                top: `${(hoveredView.y / SIZE) * 100}%`,
              }}
            >
              <p className="tooltip-title">{hoveredView.name}</p>
              <p className="tooltip-label">Episodes recorded</p>
              <ul>
                {hoveredView.episodes.map((ep) => (
                  <li key={ep}>{ep}</li>
                ))}
              </ul>
              <p className="tooltip-next">
                <span>Coming next: </span>
                {hoveredView.next}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="globe-right">
        <p className="intro">
          Drag to spin. Hover a city for the episodes recorded there and what’s coming next.
        </p>

        <div className="pills">
          {CITIES.map((c) => (
            <button
              key={c.name}
              type="button"
              className={`pill${c.name === active ? " is-active" : ""}`}
              aria-pressed={c.name === active}
              onClick={() => selectCity(c)}
              onMouseEnter={() => setHovered(c.name)}
              onMouseLeave={() => setHovered(null)}
            >
              {c.name}
            </button>
          ))}
        </div>

        {activeCity && (
          <>
            <p className="region">{activeCity.country}</p>
            <div className="active-card">
              <h3>{activeCity.name}</h3>
              <p className="active-label">Episodes recorded</p>
              <ul>
                {activeCity.episodes.map((ep) => (
                  <li key={ep}>{ep}</li>
                ))}
              </ul>
              <p className="active-next">
                <span>Coming next: </span>
                {activeCity.next}
              </p>
            </div>
          </>
        )}
      </div>
    </section>
  );
}