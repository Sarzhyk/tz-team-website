import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
// Use the same projects, media order and descriptions as the existing gallery.
const projects = JSON.parse(readFileSync('../site.js', 'utf8').match(/^const projectData=(.*);$/m)[1])
const icons = {
  arrow: 'M2 12h20m-8-8 8 8-8 8',
  up: 'M4 20 20 4M6 4h14v14',
  down: 'M12 2v20m-8-8 8 8 8-8',
  close: 'M4 4l16 16M4 20 20 4',
  plus: 'M3 12h18M12 3v18',
  chevron: 'M5 9l7 7 7-7',
  phone:
    'M4 3 7 2q1-.3 1.5.7l2 4.3q.3.8-.3 1.5L8.5 10q2 3.9 5.5 5.5l1.8-1.8q.6-.6 1.4-.2l4 1.9q1 .5.8 1.6l-.7 3q-.5 2-3.5 1.4Q5 18.5 2.5 6.3 2 4 4 3Z',
  compare: 'M9 12H1m4-4-4 4 4 4m10-4h8m-4-4 4 4-4 4M12 1v22',
  menu: 'M1 8h22M1 16h22',
  play: 'M6 3v18l14-9Z',
  pin: 'M19.5 10c0 5-7.5 12-7.5 12S4.5 15 4.5 10a7.5 7.5 0 0 1 15 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
}
const icon = (name) =>
  `<svg class="i ${name}" aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[name]}"/></svg>`
const num = (i) => '0' + (i + 1)
for (const uk of [false, true]) {
  const t = (p, u) => (uk ? u : p)
  const language = t('pl', 'uk')
  const title =
    t('Remonty i wykończenia wnętrz w Warszawie', 'Ремонт та оздоблення квартир у Варшаві') + ' — TZ TEAM'
  const summary = t(
    'Kompleksowe remonty mieszkań w Warszawie i okolicach. Poznaj zakres prac, obejrzyj realizacje TZ TEAM i oblicz orientacyjny koszt remontu.',
    'Комплексний ремонт квартир у Варшаві й околицях. Перегляньте роботи TZ TEAM та розрахуйте орієнтовну вартість ремонту.',
  )
  const region = t('Warszawa i okolice', 'Варшава та околиці')
  const close = t('Zamknij', 'Закрити')
  const nav = [
    ['uslugi', t('Usługi', 'Послуги')],
    ['realizacje', t('Realizacje', 'Роботи')],
    ['o-nas', t('O nas', 'Про нас')],
    ['kalkulator', t('Kalkulator', 'Калькулятор')],
    ['kontakt', t('Kontakt', 'Контакти')],
  ]
  const links = nav.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')
  const phone = `<a class="tel" href="tel:+48732778433">${icon('phone')}+48 732 778 433</a>`
  const logo =
    '<a class="logo" href="#top"><img src="/assets/logo-refined.svg" width="512" height="375" alt="TZ TEAM"></a>'
  const rooms = [
    ['living', t('Salon', 'Вітальня')],
    ['kitchen', t('Kuchnia', 'Кухня')],
    ['bath', t('Łazienka', 'Ванна')],
  ]
  const services = [
    [
      t('Ściany i sufity', 'Стіни та стелі'),
      t(
        'Przygotowanie podłoża, gładzie, malowanie i tapetowanie. Zabudowy z płyt gipsowo-kartonowych oraz sufity podwieszane z wnękami na oświetlenie.',
        'Підготовка поверхонь, шпаклювання, фарбування та наклеювання шпалер. Гіпсокартонні конструкції й підвісні стелі з нішами для освітлення.',
      ),
    ],
    [
      t('Podłogi i płytki', 'Підлоги та плитка'),
      t(
        'Wyrównanie podłoża, układanie parkietu w jodełkę, paneli i podłóg winylowych. Docinanie płytek, dopasowanie wzoru i montaż listew.',
        'Вирівнювання основи, укладання паркету ялинкою, ламінату й вінілової підлоги. Підрізання плитки, підбір малюнка та монтаж плінтусів.',
      ),
    ],
    [
      t('Łazienki', 'Ванні кімнати'),
      t(
        'Demontaż starej armatury, hydroizolacja i układanie płytek. Montaż wanny, kabiny prysznicowej, umywalki i baterii.',
        'Демонтаж старої сантехніки, гідроізоляція та укладання плитки. Встановлення ванни, душової кабіни, умивальника та змішувачів.',
      ),
    ],
    [
      t('Montaż i oświetlenie', 'Монтаж та освітлення'),
      t(
        'Montaż drzwi, mebli, luster i karniszy. Prowadzenie przewodów, osadzanie gniazdek, włączników i montaż lamp.',
        'Монтаж дверей, меблів, дзеркал і карнизів. Прокладання кабелів, встановлення розеток, вимикачів та світильників.',
      ),
    ],
  ]
  const visual = t('Wizualizacja', 'Візуалізація')
  const controls = (prev, next) =>
    `<button class="round prev" aria-label="${prev}">${icon('arrow')}</button><button class="round next" aria-label="${next}">${icon('arrow')}</button>`
  const picture = (id, alt, first = false) =>
    `<picture><source media="(max-width: 760px)" srcset="/concept/images/${id}-s.webp"><img src="/concept/images/${id}.webp" alt="${alt}" ${first ? 'fetchpriority="high"' : 'loading="lazy"'} width="1672" height="941"></picture>`
  const plan = readFileSync('plan.svg', 'utf8')
  const html = `<!doctype html>
<html lang="${language}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#161716">
<title>${title}</title>
<meta name="description" content="${summary}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${summary}">
<meta property="og:type" content="website">
<meta property="og:image" content="/concept/images/living.webp">
<meta property="og:locale" content="${t('pl_PL', 'uk_UA')}">
<link rel="alternate" hreflang="pl" href="/concept/">
<link rel="alternate" hreflang="uk" href="/concept/uk/">
<link rel="icon" href="/assets/favicon.svg">
<link rel="preload" as="font" href="/concept/fonts/manrope.woff" type="font/woff" crossorigin>
<link rel="preload" as="font" href="/concept/fonts/garamond.woff" type="font/woff" crossorigin>
<link rel="stylesheet" href="/concept/main.css">
<script defer src="/concept/main.js"></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'HomeAndConstructionBusiness', name: 'TZ TEAM', telephone: '+48732778433', email: 'tzteam.pl@gmail.com', areaServed: region, url: 'https://tzteam.pl/', description: summary })}</script>
</head>
<body id="top">
<a class="skip" href="#uslugi">${t('Przejdź do usług', 'До послуг')}</a>
<header>
 ${logo}
 <nav>${links}</nav>
 <div class="actions">
  <details class="lang">
   <summary aria-label="${t('PL — Wybierz język', 'UA — Вибрати мову')}">${t('PL', 'UA')}${icon('chevron')}</summary>
   <div><a lang="pl" href="/concept/" hreflang="pl">Polski</a><a lang="uk" href="/concept/uk/" hreflang="uk">Українська</a></div>
  </details>
  ${phone}
  <button id="openMenu" aria-label="${t('Menu', 'Меню')}" aria-haspopup="dialog">${icon('menu')}</button>
 </div>
</header>
<dialog id="menu" aria-label="${t('Menu', 'Меню')}">
 <div>${logo}<button class="closeDialog" aria-label="${close}">${icon('close')}</button></div>
 <nav>${links}</nav>${phone}
</dialog>
<main>
<section class="hero" aria-labelledby="title">
 <div class="scene" aria-hidden="true">
 ${rooms.map(([id, name], i) => `<div class="shot${i ? '' : ' active'}" data-name="${name}" ${i ? 'hidden' : ''}>${i ? '<template>' : ''}${picture(id, '', !i)}${i ? '</template>' : ''}</div>`).join('')}
 </div>
 <div class="intro">
  <a href="#o-nas" class="eyebrow">${region}</a>
  <h1 id="title">${t('Remonty i<br>wykończenia<br><em>wnętrz</em>', 'Ремонт та<br>оздоблення<br><em>квартир</em>')}</h1>
  <div class="cta">
   <a class="primary" href="#kalkulator">${t('Wyceń remont', 'Оцінити ремонт')}${icon('up')}</a>
   <a class="textLink" href="#realizacje">${t('Nasze realizacje', 'Наші роботи')}${icon('down')}</a>
  </div>
 </div>
 <div id="pins" aria-live="polite"></div>
 <div class="roomNav">
  <div class="cycle">
   ${controls(t('Poprzednie wnętrze', 'Попередня кімната'), t('Następne wnętrze', 'Наступна кімната'))}
   <div class="counter" aria-hidden="true"><span id="number">01</span><i></i>03</div>
  </div>
  <a class="scroll" href="#uslugi" aria-label="${t('Przewiń do usług', 'Прокрутити до послуг')}">${icon('down')}</a>
  <div class="rooms">
   <div class="legend"><span>${visual}</span><strong id="roomName" aria-live="polite">${rooms[0][1]}</strong></div>
   <div role="group" aria-label="${t('Wybierz pomieszczenie', 'Вибрати кімнату')}" class="plan">${plan}
    ${rooms.map(([, name], i) => `<button aria-label="${name}" aria-pressed="${i === 0}" title="${name}"></button>`).join('')}
   </div>
  </div>
 </div>
</section>
<section class="services block" id="uslugi">
 <div>
  <span class="eyebrow">TZ TEAM</span>
  <h2>${t('Zakres <em>prac</em>', 'Наші <em>послуги</em>')}</h2>
  ${services.map(([name, body], i) => `<details class="service" name="service" ${!i ? 'open' : ''}><summary><small>${num(i)}</small>${name}${icon('plus')}</summary><p>${body}</p></details>`).join('')}
 </div>
 <figure>
  <div class="compareView">
   ${picture('living', t('Salon po wykończeniu', 'Вітальня після ремонту'))}
   ${picture('raw', t('Stan deweloperski', 'Стан від забудовника'))}
   <div class="labels"><span>${t('Przed', 'До')}</span><span>${t('Po', 'Після')}</span></div>
   <input type="range" min="0" max="100" value="42" aria-label="${t('Porównaj stan przed remontem i po nim', 'Порівняти стан до й після ремонту')}">
   <div class="handle">${icon('compare')}</div>
  </div>
  <figcaption>${t('Przesuń, żeby porównać', 'Посуньте, щоб порівняти')}<span>${visual}</span></figcaption>
 </figure>
</section>
<section class="block work" id="realizacje">
 <span class="eyebrow">${region}</span>
 <h2>${t('Nasze <em>realizacje</em>', 'Наші <em>роботи</em>')}</h2>
 <div class="projects">
  ${projects
    .map(
      ({ p, u, dp, du, photos }, i) => `<article>
  <button class="project" aria-haspopup="dialog">
   <span class="cover"><img loading="lazy" src="/concept/images/project-${i}.webp" alt="">${i === 0 ? '<span class="movie">' + icon('play') + t('Film', 'Відео') + '</span>' : ''}</span>
   <span class="caption"><small>${num(i)}</small><span>${t(p, u)}</span>${icon('up')}</span>
  </button>
  <p hidden>${t(dp, du)}</p>
  <template>${photos.map((s, n) => (s.endsWith('.mp4') ? `<video controls playsinline preload="none" aria-label="${t('Etapy remontu', 'Етапи ремонту')}"><source src="${s.slice(1)}"><source src="/assets/tz-renovation.mp4"></video>` : `<img src="${s.slice(1)}" alt="${t(p, u)} · ${n + 1}">`)).join('')}</template>
  </article>`,
    )
    .join('')}
 </div>
</section>
<section id="kalkulator" class="block calc">
 <div>
  <span class="eyebrow">${t('Kalkulator remontu', 'Калькулятор ремонту')}</span>
  <h2>${t('Ile kosztuje <em>remont?</em>', 'Скільки коштує <em>ремонт?</em>')}</h2>
  <p>${t('Wybierz pomieszczenie, podaj metraż i zaznacz zakres prac. Sprawdź orientacyjny koszt robocizny.', 'Оберіть кімнату, зазначте площу та види робіт, щоб розрахувати орієнтовну вартість роботи майстрів.')}</p>
  <a class="primary" href="/index.html#kalkulator">${t('Oblicz koszt remontu', 'Розрахувати вартість')}${icon('up')}</a>
 </div>
 <div class="drawing" aria-hidden="true">${plan}</div>
</section>
<section class="block about" id="o-nas">
 <div>
  <span class="eyebrow">${t('O nas', 'Про нас')}</span>
  <h2>TZ TEAM</h2>
  <a class="textLink" href="https://www.facebook.com/share/1Gb2gmWPMG/?mibextid=wwXIfr">${t('Opinie na Facebooku', 'Відгуки у Facebook')}${icon('up')}</a>
 </div>
 <div>
  <p>${t('Remontujemy i wykańczamy mieszkania w Warszawie i okolicach. Dbamy o staranne wykonanie, jasne ustalenia i przejrzystą wycenę.', 'Виконуємо ремонт та оздоблення квартир у Варшаві й околицях. Дбаємо про якість робіт, чіткі домовленості та прозорий кошторис.')}</p>
  <details><summary>${icon('pin')}${region}${icon('plus')}</summary>
   <p>Warszawa, Piaseczno, Pruszków, Marki, Ząbki, Łomianki, Józefów, Otwock, Legionowo, Grodzisk Mazowiecki, Nadarzyn.</p>
   <a class="textLink" href="#kontakt">${t('Zapytaj o dojazd', 'Запитати про виїзд')}${icon('down')}</a>
  </details>
 </div>
</section>
<section class="block contact" id="kontakt">
 <div><span class="eyebrow">${t('Kontakt', 'Контакти')}</span>
 <h2>${t('Porozmawiajmy<br>o Twoim <em>remoncie</em>', 'Поговорімо про<br>ваш <em>ремонт</em>')}</h2></div>
 <div>
  ${phone}
  <a href="mailto:tzteam.pl@gmail.com">tzteam.pl@gmail.com${icon('up')}</a>
  <a href="https://m.me/61592581974934">Messenger${icon('up')}</a>
 </div>
</section>
</main>
<footer>${logo}<span>© 2026 TZ TEAM</span><button id="privacyButton">${t('Prywatność', 'Конфіденційність')}</button><a class="round" href="#top" aria-label="${t('Do góry', 'Нагору')}">${icon('down')}</a></footer>
<dialog id="privacy" aria-labelledby="privacyTitle"><button class="closeDialog" aria-label="${close}">${icon('close')}</button>
<h3 id="privacyTitle">${t('Prywatność', 'Конфіденційність')}</h3><p>${t('Ta strona nie korzysta z narzędzi analitycznych ani reklamowych. Przy przejściu do kalkulatora zapisujemy język w Twojej przeglądarce. Ustawienia plików cookies kalkulatora znajdziesz na jego stronie.', 'Ця сторінка не використовує аналітику чи рекламу. Під час переходу до калькулятора ми зберігаємо вибір мови у вашому браузері. Налаштування cookies калькулятора доступні на його сторінці.')}</p>
<a href="mailto:tzteam.pl@gmail.com">tzteam.pl@gmail.com</a></dialog>
<dialog id="gallery" aria-labelledby="projectTitle">
 <button class="closeDialog round" aria-label="${close}">${icon('close')}</button>
 <div class="stage"></div>
 <div class="notes"><span class="eyebrow">TZ TEAM</span>
  <h3 id="projectTitle"></h3><p></p>
  <div class="cycle">${controls(t('Wstecz', 'Назад'), t('Dalej', 'Далі'))}<span class="position" aria-live="polite"></span></div>
  <a href="#kontakt" class="textLink">${t('Zapytaj o remont', 'Запитати про ремонт')}${icon('up')}</a>
 </div>
</dialog>
</body>
</html>`
  writeFileSync(uk ? 'uk/index.html' : 'index.html', html)
}
