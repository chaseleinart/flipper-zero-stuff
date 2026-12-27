// Shared by the standalone signal explorers and starter.
const PulseMap = (() => {
  function bind(root, onChange) {
    function bindGroup(attribute, key) {
      const controls = [...root.querySelectorAll(`[data-${attribute}]`)];
      for (const button of controls) {
        button.addEventListener("click", () => {
          for (const control of controls) control.setAttribute("aria-pressed", control === button);
          onChange(key, button.getAttribute(`data-${attribute}`));
        });
      }
    }
    bindGroup("map-series", "series");
    bindGroup("map-mode", "mode");
  }

  function shows(series, letter) {
    return series === "both" || series === letter;
  }

  function guide({ctx, width, height}, line) {
    ctx.fillStyle = line;
    ctx.globalAlpha = .65;
    for (let x = 14; x < width - 10; x += 19) {
      for (let y = 14; y < height - 10; y += 19) ctx.fillRect(x, y, 1, 1);
    }
    ctx.globalAlpha = 1;
    return {cx: width / 2, cy: height / 2, outer: Math.min(width, height) / 2 - 35};
  }

  function mark(ctx, x, y, letter) {
    if (letter === "A") {
      ctx.fillRect(x - .75, y - .75, 1.5, 1.5);
      return;
    }
    ctx.fillRect(x, y, 1, 1);
    ctx.fillRect(x - 1, y - 1, 1, 1);
    ctx.fillRect(x - 1, y + 1, 1, 1);
    ctx.fillRect(x + 1, y - 1, 1, 1);
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  function draw(surface, series, span, {line, text}) {
    const {ctx, width} = surface;
    const {cx, cy, outer} = guide(surface, line);
    const inner = outer * .16;
    const turn = Math.PI * 2;
    const angleAt = time => time / span * turn - Math.PI / 2;
    const visible = series.map(({letter, color, timings}) => {
      const intervals = [];
      let start = 0;
      for (const pulse of timings) {
        if (start >= span) break;
        const duration = Math.abs(pulse);
        if (duration > 0) intervals.push({start, duration});
        start += duration;
      }
      return {letter, color, intervals};
    });
    let minimum = Infinity;
    let maximum = 0;
    for (const {intervals} of visible) {
      for (const {duration} of intervals) {
        minimum = Math.min(minimum, duration);
        maximum = Math.max(maximum, duration);
      }
    }
    if (!maximum) return;
    const low = Math.floor(Math.log10(minimum));
    const high = Math.max(low + 1, Math.ceil(Math.log10(maximum)));
    const radiusAt = duration => inner + (outer - inner) * (Math.log10(duration) - low) / (high - low);
    ctx.strokeStyle = line;
    for (let power = low; power <= high; power++) {
      ctx.beginPath();
      ctx.arc(cx, cy, radiusAt(10 ** power), 0, turn);
      ctx.stroke();
    }
    ctx.beginPath();
    for (let tick = 0; tick < 12; tick++) {
      const angle = angleAt(tick * span / 12);
      const begin = tick % 3 === 0 ? 0 : outer - 6;
      ctx.moveTo(cx + Math.cos(angle) * begin, cy + Math.sin(angle) * begin);
      ctx.lineTo(cx + Math.cos(angle) * (outer + 5), cy + Math.sin(angle) * (outer + 5));
    }
    ctx.stroke();
    for (const {letter, color, intervals} of visible) {
      const occupied = new Set();
      ctx.fillStyle = color;
      ctx.globalAlpha = letter === "A" ? .72 : .67;
      for (const {start, duration} of intervals) {
        const angle = angleAt(start);
        const radius = radiusAt(duration);
        const x = Math.round(cx + Math.cos(angle) * radius);
        const y = Math.round(cy + Math.sin(angle) * radius);
        const pixel = y * width + x;
        if (occupied.has(pixel)) continue;
        occupied.add(pixel);
        mark(ctx, x, y, letter);
      }
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = text;
    ctx.textAlign = "center";
    ctx.fillText("0 ms ↻", cx, cy - outer - 10);
    ctx.fillText(`${Number((span / 2000).toFixed(2))} ms`, cx, cy + outer + 19);
    ctx.textAlign = "left";
    ctx.fillText(`10^${low}–10^${high} µs`, 11, 20);
  }

  return {bind, shows, guide, mark, draw};
})();
