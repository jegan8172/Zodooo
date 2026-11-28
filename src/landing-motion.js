const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const easing = "cubic-bezier(.22, 1, .36, 1)";
const running = new Map();

function reveal(element, distance = 14, delay = 0) {
  if (!element || motionPreference.matches || !element.animate) return;
  running.get(element)?.cancel();
  const animation = element.animate(
    [
      { opacity: 0.35, translate: `0 ${distance}px` },
      { opacity: 1, translate: "0 0" },
    ],
    { duration: 400, delay, easing, fill: "backwards" },
  );
  running.set(element, animation);
  animation.onfinish = () => running.delete(element);
}

motionPreference.addEventListener("change", () => {
  if (motionPreference.matches) {
    running.forEach(animation => animation.cancel());
    running.clear();
  }
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    let stagger = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      reveal(entry.target, 14, Math.min(stagger++, 3) * 45);
    }
  }, { threshold: 0.08 });

  document.querySelectorAll(
    "main section h2, [data-service-track] article, [data-template-card], " +
    "#security h3, #book-demo form, main section[aria-label] > div > div, body > footer",
  ).forEach(element => observer.observe(element));
}

const total = document.querySelector("#customizer-total-days");
if (total) {
  new MutationObserver(() => reveal(total, 5)).observe(total, {
    childList: true, characterData: true, subtree: true,
  });
}

document.querySelectorAll("[data-template-card]").forEach(card => {
  card.addEventListener("click", () => reveal(card, 4));
});

const releaseGate = document.querySelector(".release-gate");
if (releaseGate) {
  const plane = releaseGate.querySelector("[data-gate-plane]");
  const tile = plane.querySelector("[data-gate-tile]");
  const colors = ["#82abff", "#63dabe", "#ffb275", "#b49bff", "#70d7f4", "#ef92c4"];
  let colorIndex = 0;
  let previousCell;
  releaseGate.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    const matrix = plane.getScreenCTM();
    if (!matrix) return;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    const cell = Math.floor(point.x) + "," + Math.floor(point.y);
    if (cell === previousCell) return;
    if (previousCell && !motionPreference.matches) {
      const trail = tile.cloneNode(false);
      trail.removeAttribute("data-gate-tile");
      plane.insertBefore(trail, tile);
      if (plane.childElementCount > 12) plane.firstElementChild.remove();
      trail.animate([{ opacity: 0.55 }, { opacity: 0 }], { duration: 550 }).onfinish = () => trail.remove();
    }
    previousCell = cell;
    tile.setAttribute("fill", colors[colorIndex++ % colors.length]);
    tile.setAttribute("x", Math.floor(point.x));
    tile.setAttribute("y", Math.floor(point.y));
    releaseGate.toggleAttribute("data-box-hover", true);
  });
  releaseGate.addEventListener("pointerleave", () => {
    previousCell = undefined;
    releaseGate.removeAttribute("data-box-hover");
  });
}

