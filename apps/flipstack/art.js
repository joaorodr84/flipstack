/* Original pancake and plate drawings, generated as SVG at the real pixel size. */
(function (root) {
  const DEPTH = 11; // half height of the visible top face

  function random(seed) {
    return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  }

  // The burnt side, drawn over the finished pancake: the side darkens through
  // uneven bands from golden to dark brown, and a face that is up gets a scorched crust.
  function scorch(w, thick, rnd, up, id, side, face) {
    const ry = DEPTH, top = ry + 1, bottom = top + thick;
    const phase = [rnd() * 6.3, rnd() * 6.3, rnd() * 6.3];
    // a band from the burnt edge to a wavy line that follows the curve of the pancake
    const band = (y, wave, color, opacity) => {
      let d = up ? "M0,0" : `M0,${bottom + ry * 2}`;
      for (let i = 0; i <= 48; i++) {
        const t = i / 48, x = t * w;
        const wobble = Math.sin(x / 17 + phase[0]) + 0.7 * Math.sin(x / 7.3 + phase[1] + y) + 0.4 * Math.sin(x / 3.1 + phase[2]);
        d += ` L${x.toFixed(1)},${(y + ry * 3.2 * t * (1 - t) + wobble * wave).toFixed(1)}`;
      }
      return `<path d="${d} V${up ? 0 : bottom + ry * 2} Z" fill="${color}" opacity="${opacity}"/>`;
    };
    const at = (k) => up ? top + thick * k : bottom - thick * k; // k: how far the band reaches
    const spots = (n, y0, y1, rx, color, opacity) => {
      let out = "";
      for (let i = 0; i < n; i++) {
        const t = 0.06 + rnd() * 0.88;
        const y = y0 + rnd() * (y1 - y0) + ry * 3.2 * t * (1 - t);
        const r = rx * (0.4 + rnd());
        out += `<ellipse cx="${(t * w).toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.45).toFixed(1)}" fill="${color}" opacity="${(opacity * (0.5 + rnd() * 0.5)).toFixed(2)}"/>`;
      }
      return out;
    };
    let crust = "";
    if (up) {
      let marks = "";
      const spot = (color, opacity, size, flat) => {
        const a = rnd() * 6.3, q = Math.sqrt(rnd()) * 0.9;
        const x = w / 2 + Math.cos(a) * q * w * 0.44, y = top + Math.sin(a) * q * ry * 0.8;
        marks += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${size.toFixed(1)}" ry="${(size * flat).toFixed(1)}" fill="${color}" opacity="${opacity.toFixed(2)}"/>`;
      };
      for (let i = 0; i < w / 14; i++) spot("#3a1a0a", 0.25 + rnd() * 0.3, 6 + rnd() * 13, 0.22); // darkest patches
      for (let i = 0; i < w / 18; i++) spot("#c47a38", 0.15 + rnd() * 0.2, 5 + rnd() * 9, 0.2); // where it burnt less
      for (let i = 0; i < w / 6; i++) spot("#dba268", 0.2 + rnd() * 0.35, 0.6 + rnd() * 1.3, 0.5); // ash
      crust = `<path d="${face}" fill="url(#${id}b)"/>
        <clipPath id="${id}k"><path d="${face}"/></clipPath>
        <g clip-path="url(#${id}k)">${marks}
          <ellipse cx="${w * 0.4}" cy="${top - ry * 0.25}" rx="${w * 0.34}" ry="${ry * 0.6}" fill="url(#${id}g)"/>
        </g>`;
    }
    // the scorch fades in over many thin bands, so that no single edge shows;
    // it reaches deeper when up, where the pancake above shades it
    const reach = up ? 0.46 : 0.37, shades = ["#dd9440", "#d08234", "#c07028", "#ae5f20", "#9b501a", "#884317", "#773a15", "#6a3213"];
    const bands = shades.map((color, i) => band(at(reach - i * 0.028), 0.9, color, 0.5 + i * 0.05)).join("");
    return `<defs>
        <radialGradient id="${id}b" cx=".48" cy=".45" r=".56">
          <stop offset="0" stop-color="#6b3314"/><stop offset=".7" stop-color="#743917"/>
          <stop offset=".9" stop-color="#8f4a1d"/><stop offset="1" stop-color="#b0672b"/>
        </radialGradient>
        <radialGradient id="${id}g">
          <stop offset="0" stop-color="#ffcf9a" stop-opacity=".26"/><stop offset="1" stop-color="#ffcf9a" stop-opacity="0"/>
        </radialGradient>
        <clipPath id="${id}c"><path d="${side}"/></clipPath>
      </defs>
      <g clip-path="url(#${id}c)">
        ${bands}
        ${spots(w / 16, at(reach - 0.08), at(reach + 0.04), 1.8, "#6b3210", 0.6)}
        ${spots(w / 12, at(0.02), at(reach * 0.5), 2.2, "#3d1b0a", 0.6)}
        ${spots(w / 14, at(0.03), at(reach * 0.55), 1.5, "#c98545", 0.5)}
        <path d="${side}" fill="none" stroke="#b06a34" stroke-width="2.4" opacity=".45"/>
      </g>
      ${crust}`;
  }

  // burnt: "up" chars the face and the upper part of the side, "down" the lower part
  function pancake(w, thick, seed, burnt) {
    const rnd = random(seed * 7919 + 13);
    const r = w / 2, ry = DEPTH, top = ry + 1, bottom = top + thick;
    const bulge = Math.min(15, w * 0.07);
    const id = `p${seed}`;
    // the side: rounded ends, slightly uneven lower edge
    const side = `M${bulge},${top}
      C0,${top + thick * 0.12} 0,${bottom - thick * 0.15} ${bulge},${bottom}
      C${w * 0.25},${bottom + ry * 1.25} ${w * 0.42},${bottom + ry * 1.05} ${r},${bottom + ry * 1.12}
      C${w * 0.62},${bottom + ry * 1.02} ${w * 0.78},${bottom + ry * 1.3} ${w - bulge},${bottom}
      C${w},${bottom - thick * 0.15} ${w},${top + thick * 0.12} ${w - bulge},${top}
      C${w * 0.8},${top - ry * 1.3} ${w * 0.2},${top - ry * 1.3} ${bulge},${top} Z`;
    const face = `M${bulge},${top}
      C${w * 0.2},${top - ry * 1.3} ${w * 0.8},${top - ry * 1.3} ${w - bulge},${top}
      C${w * 0.78},${top + ry * 1.35} ${w * 0.22},${top + ry * 1.25} ${bulge},${top} Z`;
    let marks = "";
    for (let i = 0; i < w / 9; i++) { // air holes along the side
      const x = bulge + 6 + rnd() * (w - 2 * bulge - 12);
      const y = top + thick * (0.42 + rnd() * 0.45);
      marks += `<ellipse cx="${x}" cy="${y}" rx="${0.8 + rnd() * 2.2}" ry="${0.6 + rnd() * 1.1}" fill="#c98a3c" opacity="${0.35 + rnd() * 0.35}"/>`;
    }
    for (let i = 0; i < w / 14; i++) { // toasted freckles on the face
      const x = w * 0.14 + rnd() * w * 0.72;
      const y = top - ry * 0.5 + rnd() * ry;
      marks += `<ellipse cx="${x}" cy="${y}" rx="${2 + rnd() * 6}" ry="${0.8 + rnd() * 2}" fill="#8a4210" opacity="${0.18 + rnd() * 0.25}"/>`;
    }
    const char = burnt ? scorch(w, thick, rnd, burnt === "up", id, side, face) : "";
    const h = bottom + ry * 1.5;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <defs>
        <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#b96a1f"/><stop offset=".3" stop-color="#e8ac55"/>
          <stop offset=".55" stop-color="#fbd88f"/><stop offset=".78" stop-color="#eeb961"/>
          <stop offset="1" stop-color="#a95c18"/>
        </linearGradient>
        <linearGradient id="${id}e" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#5c2a05" stop-opacity=".55"/><stop offset=".12" stop-color="#5c2a05" stop-opacity="0"/>
          <stop offset=".85" stop-color="#5c2a05" stop-opacity="0"/><stop offset="1" stop-color="#5c2a05" stop-opacity=".65"/>
        </linearGradient>
        <radialGradient id="${id}f" cx=".45" cy=".4" r=".65">
          <stop offset="0" stop-color="#b9651c"/><stop offset=".6" stop-color="#cf8029"/>
          <stop offset=".86" stop-color="#e5a447"/><stop offset="1" stop-color="#f6cc7c"/>
        </radialGradient>
      </defs>
      <path d="${side}" fill="url(#${id}s)"/>
      <path d="${side}" fill="url(#${id}e)" stroke="#8a4a14" stroke-width="1"/>
      <path d="${face}" fill="url(#${id}f)"/>
      ${marks}
      ${char}
    </svg>`;
  }

  function plate() {
    return `<svg viewBox="0 0 360 70" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#e3e7ef"/><stop offset="1" stop-color="#aab1c2"/>
        </linearGradient>
        <radialGradient id="well" cx=".5" cy=".35" r=".6">
          <stop offset="0" stop-color="#cfd5e2"/><stop offset=".8" stop-color="#e9edf4"/><stop offset="1" stop-color="#ffffff"/>
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="43" rx="176" ry="25" fill="#000" opacity=".35"/>
      <ellipse cx="180" cy="37" rx="178" ry="28" fill="#98a0b4"/>
      <ellipse cx="180" cy="33" rx="178" ry="28" fill="url(#rim)"/>
      <ellipse cx="180" cy="32" rx="166" ry="23" fill="none" stroke="#3f6fb5" stroke-width="2.5" opacity=".75"/>
      <ellipse cx="180" cy="33" rx="148" ry="19" fill="url(#well)"/>
    </svg>`;
  }

  /* A slotted turner: the blade stretches, the neck and handle keep their shape. */
  function blade() {
    const slot = (x) => `<path d="M${x},9 h46 q5,0 3,4 l-5,7 q-2,3 -7,3 h-46 q-5,0 -3,-4 l5,-7 q2,-3 7,-3z" fill="#3b4256" opacity=".8"/>`;
    return `<svg viewBox="0 0 300 36" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id="steel" x1="0" y1="0" x2=".35" y2="1">
        <stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#cdd4e2"/>
        <stop offset=".55" stop-color="#f3f5fa"/><stop offset="1" stop-color="#8f98ad"/>
      </linearGradient></defs>
      <path d="M28,4 H284 Q300,6 300,14 V20 Q298,27 284,28 H6 Q-2,28 3,23 L20,7 Q23,4 28,4Z" fill="url(#steel)"/>
      <path d="M3,25 Q2,31 10,31 H284 Q298,30 300,20 Q298,27 284,28 H6Z" fill="#6d7690"/>
      <path d="M28,5.5 H284" stroke="#fff" stroke-width="1.5"/>
      ${slot(48)}${slot(122)}${slot(196)}
    </svg>`;
  }

  function handle() {
    return `<svg viewBox="0 0 116 40" width="116" height="40" aria-hidden="true">
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#d99a5c"/><stop offset=".45" stop-color="#a9632e"/><stop offset="1" stop-color="#5c2f12"/>
        </linearGradient>
        <linearGradient id="metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#b9c1d1"/><stop offset="1" stop-color="#6d7690"/>
        </linearGradient>
      </defs>
      <path d="M0,24 C14,24 18,11 36,11 L40,11 L40,20 L36,20 C24,20 20,33 0,33Z" fill="url(#metal)"/>
      <rect x="36" y="7" width="12" height="18" rx="3" fill="url(#metal)"/>
      <path d="M47,8 C62,12 78,4 100,5 C112,5 115,10 115,16 C115,23 111,27 100,27 C78,28 62,20 47,24Z" fill="url(#wood)" stroke="#4a230b" stroke-width="1.2"/>
      <path d="M54,13 C70,15 82,9 100,10 M56,19 C72,18 84,23 102,21" stroke="#5c2f12" stroke-width="1" fill="none" opacity=".5"/>
      <g fill="#e9c46a" stroke="#8a6414" stroke-width="1"><circle cx="64" cy="16" r="2.6"/><circle cx="86" cy="16" r="2.6"/></g>
      <circle cx="105" cy="16" r="3.6" fill="#2a1406"/>
    </svg>`;
  }

  root.Art = { pancake, plate, blade, handle, DEPTH };
})(this);
