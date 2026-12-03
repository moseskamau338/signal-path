<script>
  const ICONS = {
    play: ['M7 4.5v15l12.5-7.5z', true], stop: ['M6 6h12v12H6z', true],
    check: ['M4.5 12.5l5 5L19.5 7'], arrow: ['M5 12h14M13 6l6 6-6 6'], back: ['M19 12H5M11 6l-6 6 6 6'],
    lock: ['M7 11V8a5 5 0 0110 0v3M5.5 11h13v9h-13z'],
    star: ['M12 2.8l2.8 6 6.5.8-4.8 4.5 1.3 6.5L12 17.4l-5.8 3.2 1.3-6.5L2.7 9.6l6.5-.8z', true],
    ear: ['M7 10a5 5 0 1110 0c0 3-3 3.5-3 6.5a3 3 0 01-6 0M10 10a2 2 0 114 0'],
  };
  let { name, size = 18, off = false } = $props();
  const [d, fill] = $derived(ICONS[name]);
</script>

<svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" class:off>
  <path {d} fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
</svg>
