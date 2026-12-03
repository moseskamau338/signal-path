/* A checklist of tasks. onAll runs once, when the last one is ticked. */
export function makeTasks(labels, onAll) {
  const done = $state(labels.map(() => false));
  return { labels, done, mark(i) { if (done[i]) return; done[i] = true; if (done.every(Boolean)) onAll(); } };
}
