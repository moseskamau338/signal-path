// Views and levels are re-created whenever the route changes (see the {#key} block in App.svelte),
// so reading a prop once at start-up is intended. That warning is switched off here.
export default {
  compilerOptions: { warningFilter: (w) => w.code !== 'state_referenced_locally' },
};
