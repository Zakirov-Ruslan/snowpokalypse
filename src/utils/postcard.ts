const POSTCARD_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600" viewBox="0 0 900 600">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0b1026"/>
      <stop offset="1" stop-color="#1b2450"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="42%" r="50%">
      <stop offset="0" stop-color="#f4c430" stop-opacity="0.35"/>
      <stop offset="1" stop-color="#f4c430" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="900" height="600" fill="url(#sky)"/>
  <circle cx="450" cy="260" r="260" fill="url(#glow)"/>
  <g fill="#ffffff" opacity="0.85">
    <circle cx="90" cy="80" r="4"/><circle cx="180" cy="150" r="3"/><circle cx="300" cy="60" r="5"/>
    <circle cx="420" cy="110" r="3"/><circle cx="540" cy="70" r="4"/><circle cx="680" cy="130" r="5"/>
    <circle cx="790" cy="70" r="3"/><circle cx="830" cy="200" r="4"/><circle cx="120" cy="260" r="3"/>
    <circle cx="760" cy="330" r="4"/><circle cx="60" cy="400" r="5"/><circle cx="840" cy="460" r="3"/>
  </g>
  <g transform="translate(360 170)">
    <polygon points="90,0 170,140 10,140" fill="#16a34a" stroke="#f8fafc" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="90,70 200,250 -20,250" fill="#15803d" stroke="#f8fafc" stroke-width="4" stroke-linejoin="round"/>
    <rect x="70" y="250" width="40" height="55" rx="6" fill="#78350f" stroke="#f8fafc" stroke-width="4"/>
    <circle cx="90" cy="8" r="12" fill="#facc15" stroke="#f8fafc" stroke-width="3"/>
    <circle cx="65" cy="160" r="9" fill="#ef4444"/>
    <circle cx="120" cy="190" r="9" fill="#38bdf8"/>
    <circle cx="55" cy="220" r="9" fill="#facc15"/>
    <circle cx="125" cy="125" r="8" fill="#f472b6"/>
  </g>
  <text x="450" y="80" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="46" font-weight="800" fill="#f8fafc">С Новым годом!</text>
  <text x="450" y="525" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="26" fill="#e2e8f0">Кнопка «Не нажимать» передаёт привет 🎅</text>
  <text x="450" y="565" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#94a3b8">Секретный режим Деда Мороза · snowpocalypse</text>
</svg>`;

export function downloadPostcard(): void {
  const blob = new Blob([POSTCARD_SVG], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = 'snowpocalypse-postcard.svg';
  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
