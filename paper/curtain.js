// The curtains open on the game (Oscar, 2026-11-29: "when the game starts can we have like thick red curtains open to
// 'reveal' the game"). They hang closed over the page from its first paint (index.html) while the world is built; this
// module runs after paper.js has built it, waits for the first pictures to be drawn, and draws the drapes apart to the
// sides, gathering their folds as they go; then the pelmet lifts away and the curtain is taken off the page.
const el = document.getElementById('curtain');
if (el) {
  const open = () => { if (el.classList.contains('open')) return; el.classList.add('open'); setTimeout(() => el.remove(), 3000); };
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(open, 450)));
}
