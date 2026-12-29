/* Original pancake and plate drawings, generated as SVG at the real pixel size. */
(function (root) {
  const DEPTH = 11; // half height of the visible top face

  function random(seed) {
    return () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  }

  // burnt: "up" chars the face and the upper half of the side, "down" the lower half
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
    // drawn over the finished pancake; the seam between the halves follows the sides
    let char = "";
    if (burnt) {
      const mid = top + thick * 0.62;
      const seam = `C${w * 0.72},${mid + ry * 1.05} ${w * 0.28},${mid + ry * 1.05} 0,${mid}`;
      const half = burnt === "up"
        ? `M0,0 H${w} V${mid} ${seam} Z`
        : `M0,${bottom + ry * 2} H${w} V${mid} ${seam} Z`;
      let crumbs = "";
      for (let i = 0; i < w / 10; i++) { // paler cracks in the crust
        const x = w * 0.08 + rnd() * w * 0.84;
        const y = burnt === "up" ? top - ry * 0.6 + rnd() * (mid - top + ry) : mid + ry * 0.9 + rnd() * (bottom - mid);
        crumbs += `<ellipse cx="${x}" cy="${y}" rx="${1 + rnd() * 3}" ry="${0.5 + rnd()}" fill="#8a5a3a" opacity="${0.3 + rnd() * 0.4}"/>`;
      }
      char = `<clipPath id="${id}c"><path d="${side}"/></clipPath>
      <g clip-path="url(#${id}c)">
        <path d="${half}" fill="#2a1409" opacity=".92"/>
        ${crumbs}
      </g>`;
    }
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
