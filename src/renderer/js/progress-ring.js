const ProgressRing = (() => {
  const RADIUS = 120;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

  let ringEl = null;

  function init(svgCircleEl) {
    ringEl = svgCircleEl;
    ringEl.style.strokeDasharray = CIRCUMFERENCE;
    ringEl.style.strokeDashoffset = 0;
  }

  function update(remaining, total) {
    if (!ringEl) return;
    const progress = total > 0 ? remaining / total : 0;
    const offset = CIRCUMFERENCE * (1 - progress);
    ringEl.style.strokeDashoffset = offset;
  }

  function setColor(color) {
    if (!ringEl) return;
    ringEl.style.stroke = color;
  }

  return { init, update, setColor, CIRCUMFERENCE };
})();
