const $ = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const uk = document.documentElement.lang === 'uk'
const t = (pl, ua) => (uk ? ua : pl)
const menu = $('#menu'),
  language = $('.lang')
const header = $('header')
// Keep navigation close once the room controls have scrolled out of view.
const hero = $('.hero')
function positionHeader() {
  const y = window.scrollY
  const compact = y > 140
  const visible = compact && y >= hero.offsetHeight - 74
  if (visible !== header.classList.contains('peek')) language.open = false
  header.classList.toggle('compact', compact)
  header.classList.toggle('peek', visible)
}
window.addEventListener('scroll', positionHeader, { passive: true })
window.addEventListener('resize', positionHeader)
positionHeader()
for (const link of all('.lang a')) {
  link.onclick = () => {
    const section = all('main section').find(
      (item) => item.getBoundingClientRect().bottom > innerHeight * 0.3,
    )
    link.hash = section?.id || ''
  }
}
$('#openMenu').onclick = () => menu.showModal()
$('#privacyButton').onclick = () => $('#privacy').showModal()
for (const dialog of all('dialog')) {
  dialog.addEventListener('click', (e) => {
    if (e.target.closest('.closeDialog,a')) dialog.close()
    const rect = dialog.getBoundingClientRect()
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)
      dialog.close()
  })
}
$('#kalkulator .primary').onclick = () => {
  try {
    localStorage.setItem('tz-lang', uk ? 'ua' : 'pl')
  } catch {}
}
function swipe(surface, move) {
  let start
  surface.addEventListener(
    'touchstart',
    (e) => {
      start = e.touches.length === 1 && !e.target.closest('video,button,a') ? e.touches[0] : null
    },
    { passive: true },
  )
  surface.addEventListener('touchcancel', () => {
    start = null
  })
  surface.addEventListener(
    'touchend',
    (e) => {
      if (!start) return
      const dx = e.changedTouches[0].clientX - start.clientX
      const dy = e.changedTouches[0].clientY - start.clientY
      if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) move(dx < 0 ? 1 : -1)
      start = null
    },
    { passive: true },
  )
}
const shots = all('.shot'),
  plan = $('.plan'),
  switches = all('.plan button'),
  pins = $('#pins')
let room = 0,
  requested = 0
// Positions are relative to the uncropped image. Mobile crops start at x=612.
const points = [
  [
    [
      966,
      326,
      t('Oświetlenie', 'Освітлення'),
      t(
        'Przed zamknięciem sufitu warto ustalić miejsce wyprowadzenia przewodu i wysokość zawieszenia lampy.',
        'До монтажу стелі варто визначити місце виведення кабелю й висоту підвісу світильника.',
      ),
    ],
    [
      1214,
      433,
      t('Ściana za sofą', 'Стіна за диваном'),
      t(
        'Boczne światło uwydatnia każdą nierówność. Przed montażem okładziny warto sprawdzić płaszczyznę ściany.',
        'Бічне світло підкреслює кожну нерівність. Перед монтажем оздоблення варто перевірити площину стіни.',
      ),
    ],
  ],
  [
    [
      1192,
      287,
      t('Światło nad wyspą', 'Світло над островом'),
      t(
        'Położenie lamp najlepiej ustalić na podstawie wymiarów blatu, zanim powstanie sufit.',
        'Розташування світильників краще визначити за розмірами стільниці ще до монтажу стелі.',
      ),
    ],
    [
      943,
      465,
      t('Płyty nad blatem', 'Плити над стільницею'),
      t(
        'Rozłożenie płyt przed cięciem pozwala dopasować żyłkowanie i zaplanować otwory pod gniazda.',
        'Розкладка плит до різання дає змогу узгодити прожилки й розмітити отвори для розеток.',
      ),
    ],
  ],
  [
    [
      1062,
      282,
      t('Lustro z podświetleniem', 'Дзеркало з підсвічуванням'),
      t(
        'Miejsce przyłącza zależy od wymiarów lustra. Ustal je przed wykończeniem ściany.',
        'Місце підключення залежить від розмірів дзеркала. Визначте його до оздоблення стіни.',
      ),
    ],
    [
      1414,
      525,
      t('Strefa prysznica', 'Душова зона'),
      t(
        'Przed ułożeniem płytek trzeba zaplanować spadek do odpływu i wykonać hydroizolację.',
        'До укладання плитки слід спланувати ухил до зливу й виконати гідроізоляцію.',
      ),
    ],
  ],
]
function dismiss() {
  $('.tip')?.remove()
  $('.pin[aria-controls]')?.removeAttribute('aria-controls')
  $('.pin[aria-expanded=true]')?.setAttribute('aria-expanded', 'false')
}
function detail(btn, title, text) {
  const expanded = btn.getAttribute('aria-expanded') === 'true'
  dismiss()
  if (expanded) return
  btn.setAttribute('aria-expanded', 'true')
  const tip = document.createElement('div')
  tip.className = 'tip'
  tip.id = 'detail'
  btn.setAttribute('aria-controls', 'detail')
  tip.innerHTML = '<strong></strong><p></p>'
  pins.append(tip)
  tip.firstChild.textContent = title
  tip.lastChild.textContent = text
  tip.style.left =
    Math.max(14, Math.min(pins.clientWidth - tip.offsetWidth - 14, btn.offsetLeft - tip.offsetWidth / 2)) +
    'px'
  tip.style.top =
    (btn.offsetTop + tip.offsetHeight + 104 > pins.clientHeight
      ? btn.offsetTop - tip.offsetHeight - 32
      : btn.offsetTop + 32) + 'px'
}
function placePins() {
  const { clientWidth: w, clientHeight: h, offsetTop: y0 } = $('.scene')
  const small = matchMedia('(max-width:760px)').matches
  const landscape = matchMedia('(min-width:901px)').matches
  const iw = small ? 1060 : 1672
  const scale = Math.max(w / iw, h / 941)
  const x0 = (w - iw * scale) * (landscape ? 0.52 : 0.51)
  const minY = $('.cta').getBoundingClientRect().bottom - pins.getBoundingClientRect().top
  dismiss()
  pins.replaceChildren()
  for (const [x, y, title, text] of points[room]) {
    const left = x0 + (x - (small ? 612 : 0)) * scale
    const top = y0 + (h - 941 * scale) / 2 + y * scale
    if (
      left < 25 ||
      left > w - 25 ||
      top < 132 ||
      top > pins.clientHeight - 100 ||
      (!landscape && top < minY + 25)
    )
      continue
    const btn = document.createElement('button')
    btn.className = 'pin'
    btn.setAttribute('aria-label', title)
    btn.setAttribute('aria-expanded', 'false')
    btn.style.cssText = 'left:' + left + 'px;top:' + top + 'px'
    btn.append($('.service .plus').cloneNode(true))
    btn.onclick = () => detail(btn, title, text)
    pins.append(btn)
  }
}
async function show(index) {
  const target = (index + shots.length) % shots.length
  requested = target
  const shot = shots[target],
    template = shot.querySelector('template')
  if (template) template.replaceWith(template.content)
  shot.hidden = false
  if (room !== target) {
    const img = shot.querySelector('img')
    img.loading = 'eager'
    try {
      await img.decode()
    } catch {
      if (!img.naturalWidth) {
        if (requested === target) requested = room
        return
      }
    }
    if (requested !== target) return
  }
  room = target
  shots.forEach((item, i) => {
    item.classList.toggle('active', i === room)
    switches[i].setAttribute('aria-pressed', i === room)
  })
  plan.dataset.room = room
  $('#number').textContent = '0' + (room + 1)
  $('.counter').style.setProperty('--step', room * 100 + '%')
  $('#roomName').textContent = shot.dataset.name
  placePins()
}
switches.forEach((btn, i) => (btn.onclick = () => show(i)))
$('.roomNav .prev').onclick = () => show(requested - 1)
$('.roomNav .next').onclick = () => show(requested + 1)
swipe(hero, (delta) => show(requested + delta))
show(0)
new ResizeObserver(placePins).observe($('.scene'))
document.addEventListener('click', (e) => {
  if (!e.target.closest('.lang')) language.open = false
  if (!e.target.closest('#pins')) dismiss()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    dismiss()
    if (language.open) {
      language.open = false
      $('.lang summary').focus()
    }
  }
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.target.matches('input,video')) return
  const delta = e.key === 'ArrowLeft' ? -1 : 1
  if (gallery.open) moveMedia(delta)
  else if (
    !document.querySelector('dialog[open]') &&
    $('.hero').getBoundingClientRect().bottom > innerHeight * 0.6
  )
    show(requested + delta)
})
const slider = $('.compareView input')
slider.oninput = () => {
  slider.parentElement.style.setProperty('--split', slider.value + '%')
  slider.setAttribute(
    'aria-valuetext',
    slider.value + '% ' + t('przed', 'до') + ', ' + (100 - slider.value) + '% ' + t('po', 'після'),
  )
}
slider.oninput()
const articles = all('article'),
  gallery = $('#gallery'),
  stage = $('.stage')
let project = 0,
  frame = 0
const media = () => articles[project].querySelector('template').content.children
function renderMedia() {
  const asset = media()[frame].cloneNode(true)
  stage.replaceChildren(asset)
  if (gallery.scrollTop > 0) gallery.scrollTop = 0
  if (asset.tagName === 'VIDEO') asset.play().catch(() => {})
  $('#projectTitle').textContent = articles[project].querySelector('.caption span').textContent
  $('.notes p').textContent = articles[project].querySelector('p').textContent
  $('.position').textContent = frame + 1 + ' / ' + media().length
}
function moveMedia(delta) {
  frame += delta
  if (frame < 0 || frame >= media().length) {
    project = (project + delta + articles.length) % articles.length
    frame = delta > 0 ? 0 : media().length - 1
  }
  renderMedia()
}
all('.project').forEach(
  (button, i) =>
    (button.onclick = (e) => {
      project = i
      frame = e.target.closest('.movie') ? media().length - 1 : 0
      gallery.showModal()
      renderMedia()
      gallery.scrollTop = 0
    }),
)
gallery.onclose = () => stage.replaceChildren()
$('#gallery .prev').onclick = () => moveMedia(-1)
$('#gallery .next').onclick = () => moveMedia(1)
swipe(stage, moveMedia)
