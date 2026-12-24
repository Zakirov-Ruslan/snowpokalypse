const CREDITS_LINES = [
  'СНЕГОПАД ПРЕДСТАВЛЯЕТ',
  '',
  'В ГЛАВНЫХ РОЛЯХ',
  'Кнопка «Не нажимать»',
  'Дед Мороз',
  'Его верные олени',
  'Снег (сломанный)',
  'Конфетти',
  'Гирлянды и мишура',
  'Эмодзи-шторм',
  'Мандарины',
  '',
  'В РОЛИ ЗРИТЕЛЯ',
  'Ты',
  '',
  'ОСОБАЯ БЛАГОДАРНОСТЬ',
  'Твоему тимлиду',
  'и последнему коммиту',
  '',
  'СНЯТО НА КАМЕРУ СМАРТФОНА',
  'БЕЗ СПЕЦЭФФЕКТОВ... ПОЧТИ',
  '',
  'С НОВЫМ ГОДОМ!',
  '🎄 🎅 🎁 ❄️',
];

export default function Credits() {
  return (
    <div className="chaos-credits" aria-hidden="true">
      <div className="chaos-credits__roll">
        {CREDITS_LINES.map((line, index) => (
          <p key={index} className={line && line === line.toUpperCase() ? 'is-heading' : ''}>
            {line || '\u00A0'}
          </p>
        ))}
      </div>
    </div>
  );
}
