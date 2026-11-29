const paths = {
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  left: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  play: '<path d="m8 5 12 7-12 7V5Z" fill="currentColor" stroke="none"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  ribbon: '<path d="M8 3h8v4l-4 3-4-3V3Zm4 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10Zm0 3v4m-2-2h4"/>',
  tree: '<path d="M12 22v-5m-6 0a4 4 0 0 1-1-7.8 3.8 3.8 0 0 1 3.3-5.1 4.4 4.4 0 0 1 7.4 0A3.8 3.8 0 0 1 19 9.2 4 4 0 0 1 18 17H6Z"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8m-4-5v5"/>',
  school: '<path d="M3 21h18M5 21V9l7-5 7 5v12M2.5 10.5 12 4l9.5 6.5M9.5 21v-5h5v5"/><circle cx="12" cy="10.5" r="1.5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  shield: '<path d="M12 2.5c2.6 2 5 3 8 3.5v5c0 4.7-3 8.1-8 10.5-5-2.4-8-5.8-8-10.5V6c3-.5 5.4-1.5 8-3.5Z"/><path d="m8.7 12 2.3 2.3 4.3-4.3"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  hand: '<path d="M7 13V7.5a1.5 1.5 0 0 1 3 0V11 4.5a1.5 1.5 0 0 1 3 0V11 6a1.5 1.5 0 0 1 3 0v5-3a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-13 3.5L3.2 14a1.6 1.6 0 0 1 2.5-2Z"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v2m1-16a3 3 0 1 1 0 6m2 3a5 5 0 0 1 3 4.6V20"/>',
  phone: '<path d="M7.5 3h2l1.2 5-2.2 1.6a13 13 0 0 0 5.9 5.9l1.6-2.2 5 1.2v2A4.5 4.5 0 0 1 16.5 21C9 20 4 15 3 7.5A4.5 4.5 0 0 1 7.5 3Z"/>',
  footsteps: '<ellipse cx="7" cy="14.5" rx="3" ry="4.5" transform="rotate(-18 7 14.5)"/><ellipse cx="16" cy="8" rx="3" ry="4.5" transform="rotate(21 16 8)"/><path d="m8.5 21 .2.7M14 14l-.2.7"/>',
  turn: '<path d="m8 5-5 5 5 5m-5-5h11a6 6 0 1 1 0 12"/>',
  voice: '<path d="M3.5 9h4L13 4v16l-5.5-5h-4V9Zm13 0a4.2 4.2 0 0 1 0 6m2.7-8a7 7 0 0 1 0 10"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
  gift: '<rect x="3" y="8" width="18" height="4.5" rx="1"/><path d="M5 12.5V21h14v-8.5M12 8v13m0-13C6 8 6 6 6 4.7a2.2 2.2 0 0 1 2.4-2.2C11 2.5 12 8 12 8s1-5.5 3.6-5.5A2.2 2.2 0 0 1 18 4.7C18 6 18 8 12 8Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  key: '<circle cx="8" cy="14.5" r="4.5"/><path d="m11.2 11.3 7-7L21 7l-2 2-1.6-1.6-1.7 1.8 1.5 1.5-2 2-1.6-1.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  sparkle: '<path d="M12 2.5c.7 5.6 3.9 8.8 9.5 9.5-5.6.7-8.8 3.9-9.5 9.5-.7-5.6-3.9-8.8-9.5-9.5 5.6-.7 8.8-3.9 9.5-9.5Z"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  cloud: '<path d="M6 18a4.5 4.5 0 1 1 .5-9 5.7 5.7 0 0 1 11 1.8A3.6 3.6 0 0 1 18 18H6Z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16.5 7.5-2.7 6.3-6.3 2.7 2.7-6.3 6.3-2.7Z"/>',
};

export function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" aria-hidden="true">${paths[name] || paths.arrow}</svg>`;
}
