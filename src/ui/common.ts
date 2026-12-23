const glyphs = {
  sword: '<path d="m14.5 17.5 3 3m-7-7 3 3m-9 4 3-3m-5 5 2-2m3 0-3-3M5 19l11-11 5-5-1 6-10 10M13 11l-2-2-7-5 1 5 4 4"/>',
  crest: '<path d="M12 2 22 12 12 22 2 12Z"/><path d="M12 6v11m-3-5h6m-4 5h2"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
  map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15"/>',
  book: '<path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2.7 7M4 5v6h6"/>',
  skull: '<path d="M8 21h8v-4c3-1 4-3 4-6a8 8 0 0 0-16 0c0 3 1 5 4 6v4Zm3 0v-3m2 3v-3"/><circle cx="8.5" cy="11.5" r="1"/><circle cx="15.5" cy="11.5" r="1"/>',
  helm: '<path d="M6 17 4 12V8l8-5 8 5v4l-2 5-6 4-6-4Zm6-14v12m-8-4 8 4 8-4m-12 5 4 3 4-3"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="m12 7 3 5-3 5-3-5Z"/>',
  heart: '<path d="M20.8 8.6c0 4.2-8.8 9.7-8.8 9.7s-8.8-5.5-8.8-9.7a4.5 4.5 0 0 1 8.8-1 4.5 4.5 0 0 1 8.8 1Z"/>',
  drop: '<path d="M12 3c3 4 6 7.5 6 11a6 6 0 0 1-12 0c0-3.5 3-7 6-11Z"/>',
  spark: '<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2Z"/>',
  shield: '<path d="M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  lightning: '<path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>',
  eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3m-3-7-2 2M7 17l-2 2M5 5l2 2m10 10 2 2"/>',
  person: '<circle cx="12" cy="7" r="3"/><path d="M5 20v-2a7 7 0 0 1 14 0v2"/>',
  bag: '<rect x="5" y="7" width="14" height="14" rx="2"/><path d="M9 7V5a3 3 0 0 1 6 0v2m-7 6h8v4H8z"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  chevron: '<path d="m9 5 7 7-7 7"/>',
  shop: '<path d="M3 10 5 4h14l2 6m-18 0v1a2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0 2.25 2.25 0 0 0 4.5 0v-1Zm2 3v7h14v-7m-9 7v-4h4v4"/>',
  fire: '<path d="M12 22c4 0 7-3 7-7 0-3-2-6-4-7 0 3-1 4-2 5 0-5-2-8-4-10 0 5-4 8-4 12 0 4 3 7 7 7Z"/>',
  pin: '<path d="M19 10c0 5-7 10-7 10S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  flask: '<path d="M9 3h6m-5 0v6l-5 7a3 3 0 0 0 2 5h10a3 3 0 0 0 2-5l-5-7V3M7 15h10"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  exit: '<path d="M10 4H4v16h6m-1-8h12m-4-4 4 4-4 4"/>',
  ring: '<circle cx="12" cy="14" r="6"/><path d="m8 6 4-4 4 4-4 3Z"/>',
  boots: '<path d="M7 3h6v10l6 3a3 3 0 0 1-1 5H5v-6l2-4V3Z"/>',
  armor: '<path d="m8 4-5 3v5l4 2v7h10v-7l4-2V7l-5-3-4 3-4-3Z"/>',
} as const

export type Icon = keyof typeof glyphs

export function icon(name: Icon, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`
}

export function escapeText(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}

export function bar(label: string, value: number, max: number, style: string, symbol: Icon) {
  return `<div class="meter ${style}">
    <div class="meter-label"><span>${icon(symbol)}${label}</span><b>${value}<span> / ${max}</span></b></div>
    <div class="track" role="progressbar" aria-label="${label}" aria-valuenow="${value}" aria-valuemin="0" aria-valuemax="${max}">
      <div style="width:${value / max * 100}%"></div>
    </div>
  </div>`
}

export function button(action: string, label: string, options: { id?: string | number; symbol?: Icon; style?: string; disabled?: boolean } = {}) {
  const { id, symbol, style = '', disabled } = options
  const attributes = id === undefined ? '' : ` data-id="${id}"`
  return `<button type="button" class="button ${style}" data-action="${action}"${attributes}${disabled ? ' disabled' : ''}>
    ${symbol ? icon(symbol) : ''}<span>${label}</span></button>`
}

export function artwork(name: string) {
  return `${import.meta.env.BASE_URL}art/${name}.jpg`
}

export function pageTitle(heading: string, detail: string, symbol: Icon) {
  return `<div class="page-title"><div class="tile-icon">${icon(symbol)}</div><div>
    <h1 tabindex="-1">${heading}</h1><p>${detail}</p>
  </div></div>`
}
