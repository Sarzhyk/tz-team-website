
const $=id=>document.getElementById(id),form=$('form');let lang='pl',leadEstimate=null;

const brandHome=$('brandHome');
brandHome.addEventListener('contextmenu',e=>e.preventDefault());
brandHome.addEventListener('dragstart',e=>e.preventDefault());
brandHome.addEventListener('click',()=>$('top').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'}));

const tr=(pl,ua)=>lang==='ua'?ua:pl;
const nf=new Intl.NumberFormat('pl-PL',{maximumFractionDigits:2});
const icon=n=>'<svg class="ico" aria-hidden="true"><use href="#'+n+'"/></svg>';
const readNumber=x=>{const raw=x.value.trim().replace(',','.');if(!raw)return 0;return /^\d+(?:\.\d*)?$|^\.\d+$/.test(raw)?Number(raw):NaN};
const val=(id,min,max)=>{const n=readNumber($(id));return Number.isFinite(n)?Math.max(min,Math.min(max,n)):min};
function updateNumberHints(){
 form.querySelectorAll('[data-numeric]').forEach(x=>{
  const n=readNumber(x),max=Number(x.dataset.max),integer=x.dataset.step==='1';
  let hint='';
  if(!Number.isFinite(n))hint=tr('Wpisz liczbę.','Введіть число.');
  else if(n>max)hint=tr('Maks. '+max+'.','Макс. '+max+'.');
  else if(integer&&!Number.isInteger(n))hint=tr('Wpisz liczbę całkowitą.','Введіть ціле число.');
  $(x.id+'-hint').textContent=hint;x.setAttribute('aria-invalid',String(Boolean(hint)));
 });
}

// Public rates: snapshot of the approved PWA PRICE_2026 catalog. Amounts are in grosze.
const publicPrices=[{"id":"price2026-putty-01","category":"putty","subgroup":"price-prep","pl":"Przygotowanie ścian (usuwanie tapet, wypełnianie otworów, usuwanie ubytków itp.)","uk":"Підготовка стін (зняття шпалер, зароблення отворів, усунення дефектів тощо)","unit":"m²","cents":2500,"kind":"work","art":"plaster","cat":"cat-walls","icon":"plaster","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-putty-02","category":"putty","subgroup":"price-finish","pl":"Szpachlowanie wstępne","uk":"Стартова шпаклівка","unit":"m²","cents":3500,"kind":"work","art":"plaster","cat":"cat-walls","icon":"plaster","oldOnly":false,"priceMode":"range","baseTile":false,"maxCents":5000},{"id":"price2026-putty-03","category":"putty","subgroup":"price-finish","pl":"Szpachlowanie końcowe","uk":"Фінішна шпаклівка","unit":"m²","cents":4500,"kind":"work","art":"plaster","cat":"cat-walls","icon":"plaster","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-putty-04","category":"putty","subgroup":"price-finish","pl":"Gładź wysokiej jakości pod oświetlenie boczne","uk":"Фінішне шпаклювання високої якості під бокове освітлення","unit":"m²","cents":8000,"kind":"work","art":"plaster","priceMode":"from","cat":"cat-walls","icon":"plaster","oldOnly":false,"baseTile":false},{"id":"price2026-putty-05","category":"putty","subgroup":"price-prep","pl":"Zeskrobywanie i usuwanie starych powłok","uk":"Зішкрібання та видалення старих покриттів","unit":"m²","cents":2500,"kind":"work","art":"hammer","cat":"cat-walls","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-painting-01","category":"painting","subgroup":"price-finish","pl":"Malowanie ścian i sufitów (2 warstwy)","uk":"Фарбування стін та стелі (2 шари)","unit":"m²","cents":3200,"kind":"work","art":"roller","cat":"cat-walls","icon":"paint","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-painting-02","category":"painting","subgroup":"price-finish","pl":"Odcięcie kolorów na ścianie","uk":"Розділення кольорів на стіні","unit":"mb","cents":2000,"kind":"work","art":"roller","cat":"cat-walls","icon":"paint","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-painting-03","category":"painting","subgroup":"price-prep","pl":"Usuwanie starej farby","uk":"Видалення старої фарби","unit":"m²","cents":2000,"kind":"work","art":"hammer","cat":"cat-walls","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-painting-04","category":"painting","subgroup":"price-prep","pl":"Gruntowanie","uk":"Ґрунтування","unit":"m²","cents":1000,"kind":"work","art":"roller","cat":"cat-walls","icon":"paint","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-tile-01","category":"tile","subgroup":"price-install","pl":"Płytki 30×30 / 30×60 / 40×40","uk":"Плитка 30×30 / 30×60 / 40×40","unit":"m²","cents":18000,"kind":"work","art":"tile","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":true},{"id":"price2026-tile-02","category":"tile","subgroup":"price-install","pl":"Płytki 60×60","uk":"Плитка 60×60","unit":"m²","cents":19000,"kind":"work","art":"tile","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":true},{"id":"price2026-tile-03","category":"tile","subgroup":"price-install","pl":"Płytki 120×60","uk":"Плитка 120×60","unit":"m²","cents":20000,"kind":"work","art":"tile","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":true},{"id":"price2026-tile-04","category":"tile","subgroup":"price-install","pl":"Mozaika 10×10 / 20×20","uk":"Мозаїка 10×10 / 20×20","unit":"m²","cents":28000,"kind":"work","art":"tile","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":true},{"id":"price2026-tile-05","category":"tile","subgroup":"price-install","pl":"Płytki wielkoformatowe 120×120 i większe","uk":"Великоформатна плитка 120×120 і більше","unit":"m²","cents":25000,"kind":"work","art":"tile","priceMode":"from","cat":"cat-floor","icon":"grid","oldOnly":false,"baseTile":true},{"id":"price2026-tile-06","category":"tile","subgroup":"price-finish","pl":"Cięcie i szlifowanie pod kątem 45°","uk":"Запил та шліфування під кутом 45°","unit":"mb","cents":16000,"kind":"work","art":"tilecut","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-tile-07","category":"tile","subgroup":"price-finish","pl":"Precyzyjne cięcie płytek","uk":"Точне різання плитки","unit":"mb","cents":5000,"kind":"work","art":"tilecut","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-tile-08","category":"tile","subgroup":"price-finish","pl":"Wiercenie otworu w płytce","uk":"Свердління отвору в плитці","unit":"szt.","cents":5000,"kind":"work","art":"drill","cat":"cat-floor","icon":"mount-drill","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-tile-09","category":"tile","subgroup":"price-finish","pl":"Dobór i dopasowanie wzoru oraz żyłkowania","uk":"Підбір та суміщення малюнка і прожилок","unit":"kpl","cents":0,"kind":"work","art":"tile","priceMode":"percent","percent":25,"cat":"cat-floor","icon":"grid","oldOnly":false,"baseTile":false},{"id":"price2026-tile-10","category":"tile","subgroup":"price-demo","pl":"Demontaż płytek","uk":"Демонтаж плитки","unit":"m²","cents":4000,"kind":"work","art":"hammer","cat":"cat-floor","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-tile-11","category":"tile","subgroup":"price-finish","pl":"Szlifowanie krawędzi płytek","uk":"Шліфування країв плитки","unit":"mb","cents":4000,"kind":"work","art":"tilecut","cat":"cat-floor","icon":"grid","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-01","category":"drywall","subgroup":"price-install","pl":"Montaż sufitu na profilach","uk":"Монтаж стелі на профілях","unit":"m²","cents":15000,"kind":"work","art":"ceiling","cat":"cat-walls","icon":"ceiling","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-02","category":"drywall","subgroup":"price-install","pl":"Wielopoziomowy sufit podwieszany","uk":"Багаторівнева підвісна стеля","unit":"m²","cents":0,"kind":"work","art":"ceiling","priceMode":"individual","cat":"cat-walls","icon":"ceiling","oldOnly":false,"baseTile":false},{"id":"price2026-drywall-03","category":"drywall","subgroup":"price-install","pl":"Montaż płyt GK na klej (1 warstwa)","uk":"Монтаж гіпсокартону на клей (1 шар)","unit":"m²","cents":9000,"kind":"work","art":"boardwall","cat":"cat-walls","icon":"wall","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-04","category":"drywall","subgroup":"price-install","pl":"Zabudowa ścian płytami GK na profilach","uk":"Обшивка стін гіпсокартоном на профілях","unit":"m²","cents":13000,"kind":"work","art":"boardwall","cat":"cat-walls","icon":"wall","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-05","category":"drywall","subgroup":"price-install","pl":"Płyty GK + wełna mineralna","uk":"Гіпсокартон + мінеральна вата","unit":"m²","cents":16000,"kind":"work","art":"boardwall","cat":"cat-walls","icon":"wall","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-06","category":"drywall","subgroup":"price-install","pl":"Ścianka działowa z płyt GK","uk":"Перегородка з гіпсокартону","unit":"m²","cents":10000,"kind":"work","art":"boardwall","priceMode":"from","cat":"cat-walls","icon":"wall","oldOnly":false,"baseTile":false},{"id":"price2026-drywall-07","category":"drywall","subgroup":"price-install","pl":"Wnęka pod oświetlenie LED","uk":"Ніша під LED-підсвічування","unit":"mb","cents":12000,"kind":"work","art":"lamp","cat":"cat-walls","icon":"lamp","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-08","category":"drywall","subgroup":"price-finish","pl":"Szpachlowanie i spoinowanie płyt GK","uk":"Шпаклювання та обробка швів гіпсокартону","unit":"m²","cents":4000,"kind":"work","art":"plaster","cat":"cat-walls","icon":"plaster","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-09","category":"drywall","subgroup":"price-finish","pl":"Montaż narożników / profili","uk":"Монтаж кутників / профілів","unit":"mb","cents":4500,"kind":"work","art":"trim","cat":"cat-walls","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-10","category":"drywall","subgroup":"price-demo","pl":"Demontaż sufitu z płyt GK","uk":"Демонтаж гіпсокартонної стелі","unit":"m²","cents":4000,"kind":"work","art":"hammer","cat":"cat-walls","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-11","category":"drywall","subgroup":"price-demo","pl":"Demontaż płyt GK ze ścian klejonych (wraz z klejem)","uk":"Демонтаж стін із гіпсокартону на клею (разом із клеєм)","unit":"m²","cents":5000,"kind":"work","art":"hammer","cat":"cat-walls","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-drywall-12","category":"drywall","subgroup":"price-demo","pl":"Demontaż ścian z płyt GK na profilach","uk":"Демонтаж стін із гіпсокартону на профілях","unit":"m²","cents":4000,"kind":"work","art":"hammer","cat":"cat-walls","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-01","category":"electric","subgroup":"price-install","pl":"Montaż gniazdka","uk":"Монтаж розетки","unit":"szt.","cents":4500,"kind":"work","art":"socket","cat":"cat-mount","icon":"lamp","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-02","category":"electric","subgroup":"price-install","pl":"Montaż włącznika","uk":"Монтаж вимикача","unit":"szt.","cents":4500,"kind":"work","art":"switch","cat":"cat-mount","icon":"lamp","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-03","category":"electric","subgroup":"price-install","pl":"Montaż standardowej lampy","uk":"Монтаж звичайного світильника","unit":"szt.","cents":7000,"kind":"work","art":"lamp","cat":"cat-mount","icon":"lamp","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-04","category":"electric","subgroup":"price-install","pl":"Montaż dużej lampy","uk":"Монтаж великого світильника","unit":"szt.","cents":12000,"kind":"work","art":"lamp","priceMode":"from","cat":"cat-mount","icon":"lamp","oldOnly":false,"baseTile":false},{"id":"price2026-electric-05","category":"electric","subgroup":"price-install","pl":"Prowadzenie kabla z bruzdowaniem","uk":"Прокладання кабелю зі штробленням","unit":"mb","cents":5500,"kind":"work","art":"wire","cat":"cat-mount","icon":"lamp","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-06","category":"electric","subgroup":"price-install","pl":"Montaż rozdzielnicy elektrycznej","uk":"Монтаж електрощитка","unit":"szt.","cents":100000,"kind":"work","art":"board","priceMode":"from","cat":"cat-mount","icon":"lamp","oldOnly":false,"baseTile":false},{"id":"price2026-electric-07","category":"electric","subgroup":"price-demo","pl":"Demontaż włącznika","uk":"Демонтаж вимикача","unit":"szt.","cents":1000,"kind":"work","art":"switch","cat":"cat-mount","icon":"lamp","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-08","category":"electric","subgroup":"price-demo","pl":"Demontaż gniazdka","uk":"Демонтаж розетки","unit":"szt.","cents":1000,"kind":"work","art":"socket","cat":"cat-mount","icon":"lamp","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-09","category":"electric","subgroup":"price-demo","pl":"Demontaż lampy","uk":"Демонтаж світильника","unit":"szt.","cents":1500,"kind":"work","art":"lamp","cat":"cat-mount","icon":"lamp","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-10","category":"electric","subgroup":"price-demo","pl":"Demontaż kabla i uzupełnienie bruzdy","uk":"Демонтаж кабелю та зароблення штроби","unit":"mb","cents":3500,"kind":"work","art":"wire","cat":"cat-mount","icon":"lamp","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-electric-11","category":"electric","subgroup":"price-demo","pl":"Demontaż rozdzielnicy elektrycznej","uk":"Демонтаж електрощитка","unit":"szt.","cents":30000,"kind":"work","art":"board","cat":"cat-mount","icon":"lamp","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-doorinstall-01","category":"doorinstall","subgroup":"price-install","pl":"Montaż drzwi wejściowych","uk":"Монтаж вхідних дверей","unit":"szt.","cents":90000,"kind":"work","art":"door","priceMode":"range","maxCents":100000,"cat":"cat-mount","icon":"mount-drill","oldOnly":false,"baseTile":false},{"id":"price2026-doorinstall-02","category":"doorinstall","subgroup":"price-install","pl":"Montaż drzwi wewnętrznych","uk":"Монтаж міжкімнатних дверей","unit":"szt.","cents":45000,"kind":"work","art":"door","priceMode":"range","maxCents":50000,"cat":"cat-mount","icon":"mount-drill","oldOnly":false,"baseTile":false},{"id":"price2026-doorinstall-03","category":"doorinstall","subgroup":"price-install","pl":"Montaż drzwi ukrytych z wykończeniem","uk":"Монтаж прихованих дверей з обробкою","unit":"szt.","cents":150000,"kind":"work","art":"door","cat":"cat-mount","icon":"mount-drill","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-doorinstall-04","category":"doorinstall","subgroup":"price-demo","pl":"Demontaż drzwi wejściowych","uk":"Демонтаж вхідних дверей","unit":"szt.","cents":10000,"kind":"work","art":"door","cat":"cat-mount","icon":"mount-drill","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-doorinstall-05","category":"doorinstall","subgroup":"price-demo","pl":"Demontaż drzwi wewnętrznych","uk":"Демонтаж міжкімнатних дверей","unit":"szt.","cents":6000,"kind":"work","art":"door","cat":"cat-mount","icon":"mount-drill","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-doorinstall-06","category":"doorinstall","subgroup":"price-demo","pl":"Demontaż drzwi ukrytych","uk":"Демонтаж прихованих дверей","unit":"szt.","cents":20000,"kind":"work","art":"door","cat":"cat-mount","icon":"mount-drill","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-floor-01","category":"floor","subgroup":"price-install","pl":"Układanie paneli laminowanych","uk":"Укладання ламінату","unit":"m²","cents":5000,"kind":"work","art":"floor","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-floor-02","category":"floor","subgroup":"price-install","pl":"Układanie podłogi winylowej bez kleju","uk":"Укладання вінілової підлоги без клею","unit":"m²","cents":6000,"kind":"work","art":"vinyl","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-floor-03","category":"floor","subgroup":"price-install","pl":"Układanie podłogi winylowej na klej","uk":"Укладання вінілової підлоги на клей","unit":"m²","cents":8000,"kind":"work","art":"vinyl","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-floor-04","category":"floor","subgroup":"price-install","pl":"Układanie parkietu","uk":"Укладання паркету","unit":"m²","cents":7000,"kind":"work","art":"floor","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-floor-05","category":"floor","subgroup":"price-install","pl":"Układanie parkietu we wzór","uk":"Укладання паркету з візерунком","unit":"m²","cents":11000,"kind":"work","art":"herringbone","priceMode":"from","cat":"cat-floor","icon":"floor","oldOnly":false,"baseTile":false},{"id":"price2026-floor-06","category":"floor","subgroup":"price-install","pl":"Układanie płytek w jodełkę","uk":"Укладання плитки «ялинкою»","unit":"m²","cents":22000,"kind":"work","art":"herringbone","priceMode":"range","maxCents":30000,"cat":"cat-floor","icon":"floor","oldOnly":false,"baseTile":true},{"id":"price2026-floor-07","category":"floor","subgroup":"price-demo","pl":"Demontaż pokrycia podłogowego","uk":"Демонтаж підлогового покриття","unit":"m²","cents":2500,"kind":"work","art":"hammer","cat":"cat-floor","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-furniture-01","category":"furniture","subgroup":"price-install","pl":"Montaż krzesła","uk":"Монтаж стільця","unit":"szt.","cents":3000,"kind":"work","art":"chair","cat":"cat-mount","icon":"furniture","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-furniture-02","category":"furniture","subgroup":"price-install","pl":"Montaż stołu / komody","uk":"Монтаж столу / комода","unit":"szt.","cents":10000,"kind":"work","art":"table","priceMode":"from","cat":"cat-mount","icon":"furniture","oldOnly":false,"baseTile":false},{"id":"price2026-furniture-03","category":"furniture","subgroup":"price-install","pl":"Montaż łóżka / sofy / regału","uk":"Монтаж ліжка / дивана / стелажа","unit":"szt.","cents":15000,"kind":"work","art":"sofa","priceMode":"from","cat":"cat-mount","icon":"furniture","oldOnly":false,"baseTile":false},{"id":"price2026-furniture-04","category":"furniture","subgroup":"price-install","pl":"Montaż szafy","uk":"Монтаж шафи","unit":"szt.","cents":20000,"kind":"work","art":"cabinet","priceMode":"from","cat":"cat-mount","icon":"furniture","oldOnly":false,"baseTile":false},{"id":"price2026-furniture-05","category":"furniture","subgroup":"price-install","pl":"Montaż dużej lub skomplikowanej szafy","uk":"Монтаж великої або складної шафи","unit":"kpl","cents":35000,"kind":"work","art":"cabinet","priceMode":"from","cat":"cat-mount","icon":"furniture","oldOnly":false,"baseTile":false},{"id":"price2026-furniture-06","category":"furniture","subgroup":"price-install","pl":"Montaż mebli (standardowy)","uk":"Монтаж меблів (стандартний)","unit":"kpl","cents":10000,"kind":"work","art":"cabinet","priceMode":"from","cat":"cat-mount","icon":"furniture","oldOnly":false,"baseTile":false},{"id":"price2026-furniture-07","category":"furniture","subgroup":"price-install","pl":"Montaż kuchni (bez wycinania otworów i podłączania AGD)","uk":"Монтаж кухні (без вирізання отворів та підключення побутової техніки)","unit":"kpl","cents":180000,"kind":"work","art":"kitchen","priceMode":"from","cat":"cat-mount","icon":"furniture","oldOnly":false,"baseTile":false},{"id":"price2026-furniture-08","category":"furniture","subgroup":"price-install","pl":"Montaż karnisza","uk":"Монтаж карниза","unit":"szt.","cents":12000,"kind":"work","art":"curtain","cat":"cat-mount","icon":"mount-drill","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-furniture-09","category":"furniture","subgroup":"price-install","pl":"Karnisz ukryty z wykonaniem wnęki","uk":"Прихований карниз із виготовленням ніші","unit":"szt.","cents":25000,"kind":"work","art":"curtain","priceMode":"from","cat":"cat-mount","icon":"mount-drill","oldOnly":false,"baseTile":false},{"id":"price2026-skirting-01","category":"skirting","subgroup":"price-install","pl":"Standardowa listwa przypodłogowa z tworzywa","uk":"Звичайний пластиковий плінтус","unit":"mb","cents":3000,"kind":"work","art":"trim","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-skirting-02","category":"skirting","subgroup":"price-install","pl":"Listwa przypodłogowa z litego drewna","uk":"Дерев’яний плінтус із масиву","unit":"mb","cents":5500,"kind":"work","art":"trim","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-skirting-03","category":"skirting","subgroup":"price-install","pl":"Ukryta listwa przypodłogowa","uk":"Прихований плінтус","unit":"mb","cents":20000,"kind":"work","art":"trim","priceMode":"from","cat":"cat-floor","icon":"floor","oldOnly":false,"baseTile":false},{"id":"price2026-skirting-04","category":"skirting","subgroup":"price-demo","pl":"Demontaż listwy przypodłogowej","uk":"Демонтаж плінтуса","unit":"mb","cents":1000,"kind":"work","art":"hammer","cat":"cat-floor","icon":"hammer","oldOnly":true,"priceMode":"fixed","baseTile":false},{"id":"price2026-screed-01","category":"screed","subgroup":"price-install","pl":"Wylewka samopoziomująca","uk":"Самовирівнювальна стяжка","unit":"m²","cents":5000,"kind":"work","art":"level","cat":"cat-floor","icon":"floor","oldOnly":false,"priceMode":"fixed","baseTile":false},{"id":"price2026-screed-02","category":"screed","subgroup":"price-demo","pl":"Demontaż starej wylewki","uk":"Демонтаж старої стяжки","unit":"m²","cents":5000,"kind":"work","art":"hammer","priceMode":"from","cat":"cat-floor","icon":"hammer","oldOnly":true,"baseTile":false},{"id":"inquiry-hydro","category":"sanitary","pl":"Hydroizolacja","uk":"Гідроізоляція","unit":"m²","oldOnly":false,"art":"drop","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"drop","baseTile":false},{"id":"inquiry-bath","category":"sanitary","pl":"Montaż wanny","uk":"Монтаж ванни","unit":"szt.","oldOnly":false,"art":"bath","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"bath","baseTile":false},{"id":"inquiry-shower","category":"sanitary","pl":"Montaż kabiny prysznicowej","uk":"Монтаж душової кабіни","unit":"szt.","oldOnly":false,"art":"shower","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"shower","baseTile":false},{"id":"inquiry-wc","category":"sanitary","pl":"Montaż WC","uk":"Монтаж унітаза","unit":"szt.","oldOnly":false,"art":"wc","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"wc","baseTile":false},{"id":"inquiry-tap","category":"sanitary","pl":"Montaż baterii","uk":"Монтаж змішувача","unit":"szt.","oldOnly":false,"art":"tap","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"tap","baseTile":false},{"id":"inquiry-sink","category":"sanitary","pl":"Montaż umywalki","uk":"Монтаж умивальника","unit":"szt.","oldOnly":false,"art":"sink","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"sink","baseTile":false},{"id":"inquiry-silicone","category":"sanitary","pl":"Wymiana silikonu","uk":"Заміна силікону","unit":"mb","oldOnly":true,"art":"drop","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"drop","baseTile":false},{"id":"inquiry-regrout","category":"sanitary","pl":"Renowacja fug","uk":"Оновлення плиткових швів","unit":"m²","oldOnly":true,"art":"grid","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"grid","baseTile":false},{"id":"inquiry-sanitary-demo","category":"sanitary","pl":"Demontaż sanitariatów","uk":"Демонтаж сантехніки","unit":"szt.","oldOnly":true,"art":"hammer","cents":0,"priceMode":"individual","cat":"cat-bath","icon":"hammer","baseTile":false},{"id":"inquiry-threshold","category":"floor","pl":"Montaż progów i listew przejściowych","uk":"Монтаж порогів і перехідних планок","unit":"szt.","oldOnly":false,"art":"floor","cents":0,"priceMode":"individual","cat":"cat-floor","icon":"floor","baseTile":false},{"id":"inquiry-wallpaper","category":"wall-extra","pl":"Tapetowanie","uk":"Поклейка шпалер","unit":"m²","oldOnly":false,"art":"wall","cents":0,"priceMode":"individual","cat":"cat-walls","icon":"wall","baseTile":false},{"id":"inquiry-shelf","category":"mount-extra","pl":"Montaż półki","uk":"Монтаж полиці","unit":"szt.","oldOnly":false,"art":"furniture","cents":0,"priceMode":"individual","cat":"cat-mount","icon":"furniture","baseTile":false},{"id":"inquiry-mirror","category":"mount-extra","pl":"Montaż lustra","uk":"Монтаж дзеркала","unit":"szt.","oldOnly":false,"art":"furniture","cents":0,"priceMode":"individual","cat":"cat-mount","icon":"furniture","baseTile":false},{"id":"inquiry-tile-format","category":"tile","pl":"Układanie płytek – inny format","uk":"Укладання плитки — інший формат","unit":"m²","oldOnly":false,"art":"grid","cents":0,"priceMode":"individual","cat":"cat-floor","icon":"grid","baseTile":true}];
const categoryIds=["cat-floor","cat-walls","cat-mount","cat-bath"];
const publicGroups=["tile","sanitary","floor","skirting","screed","putty","painting","drywall","wall-extra","electric","doorinstall","furniture","mount-extra"];
const propertyLabels={new:{pl:'Stan deweloperski — wykończenie od podstaw',ua:'Новобудова — оздоблення з нуля'},old:{pl:'Remont istniejącego wnętrza / rynek wtórny',ua:'Ремонт готового житла / вторинне житло'}};
const unitUA={"m²":"м²","mb":"пог. м","szt.":"шт.","kpl":"компл."};
// Preserve the approved fixed, ranged and minimum rates; no invented upper bound.
const amountText=(lo,hi,language=lang)=>hi===null?(language==='ua'?'від ':'od ')+nf.format(lo/100)+' zł':hi===lo?nf.format(lo/100)+' zł':nf.format(lo/100)+' – '+nf.format(hi/100)+' zł';
const totals=rows=>{const priced=rows.filter(x=>x.lo!==null);return {count:priced.length,pending:rows.length-priced.length,lo:priced.reduce((n,x)=>n+x.lo,0),hi:priced.some(x=>x.hi===null)?null:priced.reduce((n,x)=>n+x.hi,0)}};
function priceRows(entries,quantities,property){
 const rows=[];let tileLo=0,tileHi=0,tileCount=0;
 const make=(x,n,lo,hi)=>({cat:x.cat,id:x.id,icon:x.icon,pl:x.pl+(x.priceMode==='percent'?' · +'+x.percent+'%':' · '+n+' '+x.unit),ua:x.uk+(x.priceMode==='percent'?' · +'+x.percent+'%':' · '+n+' '+(unitUA[x.unit]||x.unit)),lo,hi});
 for(const x of entries){
  if(x.oldOnly&&property!=='old'||x.priceMode==='percent')continue;
  const n=quantities[x.id]||0;if(!(n>0))continue;
  const lo=x.priceMode==='individual'?null:Math.round(x.cents*n);
  const hi=lo===null||x.priceMode==='from'?null:x.priceMode==='range'?Math.round(x.maxCents*n):lo;
  rows.push(make(x,n,lo,hi));
  if(x.baseTile&&lo!==null){tileCount++;tileLo+=lo;tileHi=tileHi===null||hi===null?null:tileHi+hi;}
 }
 for(const x of entries){if(x.priceMode!=='percent'||!quantities[x.id]||(x.oldOnly&&property!=='old'))continue;rows.push(make(x,1,tileCount?Math.round(tileLo*x.percent/100):null,tileCount&&tileHi!==null?Math.round(tileHi*x.percent/100):null));}
 return rows;
}

const quickLabels={bath:{pl:'Łazienka',ua:'Ванна кімната'},room:{pl:'Pokój',ua:'Кімната'},kitchen:{pl:'Kuchnia',ua:'Кухня'},tile:{pl:'Układanie płytek',ua:'Укладання плитки'},walls:{pl:'Ściany',ua:'Стіни'}};
const publicPriceById=new Map(publicPrices.map(x=>[x.id,x]));
const freshTemplate=()=>({applied:{},blocked:[],signature:'',kind:'',geometry:null});
let templateState=freshTemplate();
let roomDrafts=[],activeRoomId='1',roomSerial=1;
const roundQty=n=>Math.round(n*100)/100;
function buildTemplateQuantities(kind,area,property,geometry=null){
 if(!Object.prototype.hasOwnProperty.call(quickLabels,kind)||!Number.isFinite(area)||area<1||area>500)return {};
 const old=property==='old',q={},add=(id,n)=>{if(n>0)q[id]=roundQty((q[id]||0)+n)};
 const exact=geometry&&Math.abs(geometry.floor-area)<.011;
 const perimeter=exact?geometry.perimeter:4*Math.sqrt(area);
 const height=2.5,openings=kind==='bath'?2:4;
 const walls=Math.max(0,perimeter*height-openings),paintArea=area+walls;
 const paint=n=>{add('price2026-painting-04',n);add('price2026-painting-01',n)};
 const finish=n=>{if(old)add('price2026-putty-01',n);add('price2026-putty-03',n);paint(n)};
 if(kind==='tile'){add('price2026-tile-01',area);if(old)add('price2026-tile-10',area);return q;}
 if(kind==='bath'){
  add('price2026-tile-01',area+walls);if(old)add('price2026-tile-10',area+walls);
  paint(area);add('price2026-tile-08',4);add('inquiry-hydro',area+Math.min(walls,6));
  add('inquiry-wc',1);add('inquiry-sink',1);add('inquiry-tap',1);add('inquiry-shower',1);
  if(old)add('inquiry-sanitary-demo',3);
 }else if(kind==='kitchen'){
  add('price2026-tile-01',area);if(old)add('price2026-tile-10',area);finish(paintArea);
 }else if(kind==='room'){
  add('price2026-floor-01',area);if(old)add('price2026-floor-07',area);
  add('price2026-skirting-01',Math.max(0,perimeter-.9));finish(paintArea);
 }else if(kind==='walls'){finish(area);}
 return q;
}
function templateQuantity(id){const x=$(id);return x?readNumber(x):NaN;}
function syncTemplate(property){
 const kind=$('quickRoom').value,area=readNumber($('quickArea')),valid=Object.prototype.hasOwnProperty.call(quickLabels,kind)&&Number.isFinite(area)&&area>=1&&area<=500;
 // Manual changes take ownership of that row; subsequent resizing never overwrites them.
 for(const [id,entry] of Object.entries(templateState.applied)){
  if(!publicPriceById.has(id)||!Number.isFinite(templateQuantity(id))||Math.abs(templateQuantity(id)-entry.total)>.001){
   delete templateState.applied[id];if(!templateState.blocked.includes(id))templateState.blocked.push(id);
  }
 }
 if(kind!==templateState.kind){templateState.blocked=[];templateState.kind=kind;templateState.geometry=null;if(!kind)$('quickArea').value='';}
 if(templateState.geometry&&Math.abs(templateState.geometry.floor-area)>.011)templateState.geometry=null;
 const signature=JSON.stringify([kind,valid?area:null,property,templateState.geometry]);
 if(signature!==templateState.signature){
  // Remove just the current template contribution, preserving work already added manually or from prior rooms.
  for(const [id,entry] of Object.entries(templateState.applied)){
   const x=$(id),base=roundQty(Math.max(0,templateQuantity(id)-entry.amount));x.value=base>0?String(base):'';
  }
  templateState.applied={};
  const q=valid?buildTemplateQuantities(kind,area,property,templateState.geometry):{};
  for(const [id,n] of Object.entries(q)){
   const p=publicPriceById.get(id),x=$(id),base=templateQuantity(id);
   if(!p||!x||p.oldOnly&&property!=='old'||templateState.blocked.includes(id)||!Number.isFinite(base)||base<0)continue;
   const total=roundQty(base+n);x.value=String(total);templateState.applied[id]={amount:n,total};
  }
  templateState.signature=signature;
 }
 renderTemplate(property,kind,area,valid);
}
function activeQuantities(){
 return Object.fromEntries(publicPrices.map(p=>{const x=$(p.id);return [p.id,p.priceMode==='percent'?Number(x.checked):readNumber(x)];}));
}
function snapshotRoom(){
 return {id:activeRoomId,kind:$('quickRoom').value,area:$('quickArea').value,template:JSON.parse(JSON.stringify(templateState)),values:Object.fromEntries(publicPrices.map(p=>{const x=$(p.id);return [p.id,p.priceMode==='percent'?Boolean(x.checked):x.value];})),measure:Object.fromEntries([...areaFields,...areaFormatFields].map(id=>[id,$(id).value]))};
}
function roomHasWork(d){return Object.entries(d.values||{}).some(([id,v])=>publicPriceById.has(id)&&(v===true||Number(String(v).replace(',','.'))>0));}
function loadRoom(d){
 activeRoomId=d.id;templateState={...freshTemplate(),...d.template};
 $('quickRoom').value=d.kind||'';$('quickArea').value=d.area||'';
 for(const p of publicPrices){const x=$(p.id),v=d.values?.[p.id];if(p.priceMode==='percent')x.checked=v===true;else x.value=typeof v==='string'?v:'';}
 $('areaForm').reset();for(const id of [...areaFields,...areaFormatFields])if(typeof d.measure?.[id]==='string')$(id).value=d.measure[id];
}
function switchRoom(id){
 if(id===activeRoomId)return;
 if(publicPrices.some(p=>!$(p.id).disabled&&$(p.id).getAttribute('aria-invalid')==='true')||$('quickArea').getAttribute('aria-invalid')==='true'){setCatalogOpen(true);return;}
 const current=snapshotRoom(),target=roomDrafts.find(d=>d.id===id);
 roomDrafts=roomDrafts.filter(d=>d.id!==id);if(roomHasWork(current))roomDrafts.push(current);
 loadRoom(target||{id:String(++roomSerial),kind:'',area:'',template:freshTemplate(),values:{}});
 setCatalogOpen(false);calculate();saveCalc();
}
function deleteRoom(id){
 if(id===activeRoomId){
  const target=roomDrafts.shift();loadRoom(target||{id:String(++roomSerial),kind:'',area:'',template:freshTemplate(),values:{}});
 }else roomDrafts=roomDrafts.filter(d=>d.id!==id);
 calculate();saveCalc();
}
function roomNamePL(id){const d=roomDrafts.find(r=>r.id===id)||{kind:$('quickRoom').value};return quickLabels[d.kind]?.pl||'Inne prace';}
function roomName(d){return quickLabels[d.kind]?.[lang]||tr('Inne prace','Інші роботи');}
function draftQuantities(d){
 return Object.fromEntries(publicPrices.map(p=>{const v=d.values?.[p.id];return [p.id,p.priceMode==='percent'?Number(v===true):Number(String(v||'').replace(',','.'))||0];}));
}
function syncSavedRoom(d,property){
 const t=d.template;if(!t||!quickLabels[d.kind])return;
 const area=Number(String(d.area).replace(',','.')),signature=JSON.stringify([d.kind,area>=1&&area<=500?area:null,property,t.geometry]);
 if(t.signature===signature)return;
 for(const [id,e] of Object.entries(t.applied||{})){const n=Number(String(d.values[id]||'').replace(',','.'));if(Math.abs(n-e.total)<.001){const base=roundQty(Math.max(0,n-e.amount));d.values[id]=base?String(base):'';}}
 t.applied={};
 for(const [id,n] of Object.entries(buildTemplateQuantities(d.kind,area,property,t.geometry))){if(t.blocked?.includes(id))continue;const base=Number(String(d.values[id]||'').replace(',','.'))||0,total=roundQty(base+n);d.values[id]=String(total);t.applied[id]={amount:n,total};}
 t.signature=signature;
}
function renderRoomChips(property){
 const host=$('roomChips'),current=snapshotRoom(),all=[...roomDrafts,current].filter(roomHasWork).sort((a,b)=>Number(a.id)-Number(b.id));
 const key=JSON.stringify([lang,activeRoomId,roomDrafts.length,all.map(d=>[d.id,d.kind,d.area])]);if(host.dataset.renderKey===key)return;host.dataset.renderKey=key;host.hidden=all.length<2&&!roomDrafts.length;host.replaceChildren();
 for(const d of all){const group=document.createElement('div');group.className='room-chip';group.classList.toggle('current',d.id===activeRoomId);
  const b=document.createElement('button');b.type='button';b.textContent=roomName(d)+(d.area?' · '+nf.format(Number(String(d.area).replace(',','.')))+' m²':'');b.setAttribute('aria-pressed',String(d.id===activeRoomId));b.onclick=()=>{switchRoom(d.id);setCatalogOpen(true);};
  const remove=document.createElement('button');remove.type='button';remove.className='room-remove';remove.textContent='×';remove.setAttribute('aria-label',tr('Usuń pomieszczenie','Видалити приміщення')+' '+roomName(d));remove.onclick=()=>{if(window.confirm(tr('Usunąć to pomieszczenie?','Видалити це приміщення?')))deleteRoom(d.id);};group.append(b,remove);host.append(group);
 }
}
function rateLabel(p){
 const unit=lang==='ua'?(unitUA[p.unit]||p.unit):p.unit;
 if(p.priceMode==='individual')return tr('Wycena indywidualna','Індивідуальна ціна');
 if(p.priceMode==='percent')return '+'+p.percent+'%';
 return amountText(p.cents,p.priceMode==='from'?null:p.priceMode==='range'?p.maxCents:p.cents)+'/'+unit;
}
function renderSelectedWorks(rows,property){
 const host=$('selectedWorks'),byId=new Map(rows.map(r=>[r.id,r])),selected=publicPrices.filter(p=>{const x=$(p.id);return !x.disabled&&(p.priceMode==='percent'?x.checked:(x.value.trim()!==''&&(readNumber(x)>0||x.getAttribute('aria-invalid')==='true')||document.activeElement?.dataset?.workEdit===p.id));});
 const wanted=new Set(selected.map(p=>p.id));for(const el of [...host.children])if(!wanted.has(el.dataset.work))el.remove();
 for(const p of selected){
  const source=$(p.id),r=byId.get(p.id);let el=[...host.children].find(e=>e.dataset.work===p.id);
  if(!el){
   el=document.createElement('div');el.className='selected-work';el.dataset.work=p.id;
   const label=document.createElement('div');label.className='selected-copy';const name=document.createElement('strong'),rate=document.createElement('small');name.className='selected-name';rate.className='selected-rate';label.append(name,rate);
   const qty=document.createElement('div');qty.className='selected-quantity';
   if(p.priceMode!=='percent'){
    const input=document.createElement('input');input.type='text';input.inputMode=p.unit==='szt.'||p.unit==='kpl'?'numeric':'decimal';input.autocomplete='off';input.enterKeyHint='done';input.maxLength=12;input.dataset.workEdit=p.id;input.value=source.value;
    input.addEventListener('input',e=>{e.stopPropagation();source.value=input.value;calculate();queueCalcSave();});
    input.addEventListener('change',e=>e.stopPropagation());
    input.addEventListener('blur',()=>{if(readNumber(source)===0){source.value='';if(typeof shopState!=='undefined'&&shopState)shopState.open.delete(p.id);}calculate();saveCalc();});
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();input.blur();}});
    const unit=document.createElement('span');unit.className='selected-unit';qty.append(input,unit);
   }else{const unit=document.createElement('span');unit.className='selected-percent';unit.textContent='+'+p.percent+'%';qty.append(unit);}
   const remove=document.createElement('button');remove.type='button';remove.className='selected-remove';remove.textContent='×';remove.onclick=()=>{if(source.type==='checkbox')source.checked=false;else source.value='';if(typeof shopState!=='undefined'&&shopState)shopState.open.delete(p.id);calculate();saveCalc();};
   const cost=document.createElement('small');cost.className='selected-cost';el.append(label,qty,remove,cost);host.append(el);
  }
  el.querySelector('.selected-name').textContent=lang==='ua'?p.uk:p.pl;el.querySelector('.selected-rate').textContent=rateLabel(p);
  const input=el.querySelector('input');if(input){if(document.activeElement!==input)input.value=source.value;input.setAttribute('aria-label',(lang==='ua'?p.uk:p.pl)+' · '+tr('Ilość','Кількість'));input.setAttribute('aria-invalid',source.getAttribute('aria-invalid')||'false');el.querySelector('.selected-unit').textContent=lang==='ua'?(unitUA[p.unit]||p.unit):p.unit;}
  el.querySelector('.selected-remove').setAttribute('aria-label',tr('Usuń','Видалити')+' '+(lang==='ua'?p.uk:p.pl));
  el.querySelector('.selected-cost').textContent=source.getAttribute('aria-invalid')==='true'?tr('Sprawdź ilość','Перевірте кількість'):!r?'':r.lo===null?tr('Do wyceny','Уточнюється'):amountText(r.lo,r.hi);
 }
 $('selectedEmpty').hidden=selected.length>0;$('selectedEmpty').textContent=tr('Dodaj pierwszą pracę z cennika.','Додайте першу роботу з прайсу.');
 $('selectedTitle').textContent=tr('Wybrane prace','Вибрані роботи')+' ('+selected.length+')';
 $('addWork').textContent=tr('+ Dodaj pracę','+ Додати роботу');
 $('catalogToggleLabel').textContent=tr('Edytuj prace','Редагувати роботи')+(rows.length?' ('+rows.length+')':'');$('roomSubtotal').hidden=!roomDrafts.length;$('roomSubtotal').textContent=tr('To pomieszczenie: ','Поточне приміщення: ')+workTotalText(rows);
 renderRoomChips(property);
 if($('workCatalog').open)renderWorkCatalog();
}
const workGroups=[
 ['painting','Malowanie','Фарбування'],['putty','Szpachlowanie','Шпаклювання'],['drywall','Zabudowy GK','Гіпсокартон'],['wall-extra','Inne prace ścienne','Інші роботи зі стінами'],
 ['tile','Płytki','Плитка'],['floor','Podłogi','Підлоги'],['skirting','Listwy','Плінтуси'],['screed','Wylewki','Стяжка'],
 ['sanitary','Hydraulika i łazienka','Сантехніка та ванна'],['electric','Elektryka','Електрика'],['doorinstall','Drzwi','Двері'],['furniture','Meble','Меблі'],['mount-extra','Inne montaże','Інший монтаж']
];
const workFilters=[
 ['all','Wszystkie','Усі',[]],['walls','Ściany','Стіни',['painting','putty','drywall','wall-extra']],['floor','Podłogi i płytki','Підлоги й плитка',['tile','floor','skirting','screed']],['bath','Łazienka','Ванна',['sanitary']],['electric','Elektryka','Електрика',['electric']],['mount','Montaż','Монтаж',['doorinstall','furniture','mount-extra']]
];
let workFilterId='all',workPending=new Map(),workTab='selected',workExpanded=new Set(),workLastRoom='';
function workNormalize(s){return String(s).toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/[’'ʼ]/g,'');}
function workMatches(p,query,filterId,property){
 const filter=workFilters.find(f=>f[0]===filterId)||workFilters[0],group=workGroups.find(g=>g[0]===p.category);
 if(p.oldOnly&&property!=='old'||filter[0]!=='all'&&!filter[3].includes(p.category))return false;
 const hay=workNormalize([p.pl,p.uk,group?.[1],group?.[2]].join(' '));
 return workNormalize(query).trim().split(/\s+/).every(q=>hay.includes(q));
}
function workChosen(p){const x=$(p.id);return p.priceMode==='percent'?x.checked:readNumber(x)>0;}
function workDraftQuantity(value,max,integer){
 const raw=String(value??'').trim().replace(',','.');
 if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw))return null;
 const n=Number(raw);return Number.isFinite(n)&&n>0&&n<=max&&(!integer||Number.isInteger(n))?n:null;
}
function workDraftValue(p,value){const x=$(p.id);return p.priceMode==='percent'?1:workDraftQuantity(value,Number(x.dataset.max),x.dataset.step==='1');}
function workPreview(){
 const property=form.querySelector('[name=property]:checked')?.value||'new',q=Object.fromEntries(publicPrices.map(p=>{const x=$(p.id);return [p.id,x.disabled||x.getAttribute('aria-invalid')==='true'?0:p.priceMode==='percent'?Number(x.checked):readNumber(x)];}));
 let invalid=publicPrices.some(p=>!$(p.id).disabled&&$(p.id).getAttribute('aria-invalid')==='true');
 for(const [id,value] of workPending){const p=publicPriceById.get(id),n=workDraftValue(p,value);if(n===null){invalid=true;continue;}q[id]=n;}
 const active=priceRows(publicPrices,q,property),all=[...roomDrafts.flatMap(d=>priceRows(publicPrices,draftQuantities(d),property)),...active];
 return {active,all,invalid};
}
function workTotalText(rows){const r=totals(rows);return r.count?amountText(r.lo,r.pending?null:r.hi):r.pending?tr('Do wyceny','Уточнюється'):'0 zł';}
function workSuggestion(p,property){
 const kind=$('quickRoom').value,area=readNumber($('quickArea'));
 if(p.unit!=='m²'||!Number.isFinite(area)||area<1||area>500)return null;
 const q=buildTemplateQuantities(kind,area,property,templateState.geometry);
 if(q[p.id]>0)return q[p.id];
 if(kind==='walls'&&['painting','putty','wall-extra'].includes(p.category))return area;
 if(kind==='tile'&&p.category==='tile')return area;
 return null;
}
function updateWorkFooter(){
 const preview=workPreview(),r=totals(preview.active),all=totals(preview.all);
 $('workPendingCount').textContent=tr('To pomieszczenie','Поточне приміщення')+' · '+preview.active.length;
 $('workRoomAmount').textContent=workTotalText(preview.active);
 $('workAllAmount').hidden=!roomDrafts.length;
 $('workAllAmount').textContent=tr('Cały remont: ','Увесь ремонт: ')+workTotalText(preview.all);
 $('workPendingNotice').hidden=!r.pending&&!preview.invalid;
 $('workPendingNotice').textContent=preview.invalid?tr('Wpisz prawidłowe ilości.','Вкажіть коректну кількість.'):tr('Pozycje do wyceny: ','Робіт потребують уточнення: ')+r.pending;
 $('workApply').textContent=tr('Gotowe','Готово');$('workApply').disabled=preview.invalid;
 $('workSelectedTab').textContent=tr('Wybrane','Вибрані')+' ('+preview.active.length+')';
 $('workAddTab').textContent=tr('+ Dodaj prace','+ Додати роботи');
 for(const el of $('workResults').querySelectorAll('[data-draft-row]')){
  const p=publicPriceById.get(el.dataset.draftRow);if(!workPending.has(p.id))continue;
  const n=workDraftValue(p,workPending.get(p.id)),row=preview.active.find(x=>x.id===p.id),inp=el.querySelector('input');
  if(inp)inp.setAttribute('aria-invalid',String(n===null&&inp.value.trim()!==''));
  el.querySelector('.work-draft-cost').textContent=n===null?tr('Wpisz ilość','Введіть кількість'):row?.lo===null?tr('Do wyceny','Уточнюється'):row?amountText(row.lo,row.hi):'—';
 }
}
function commitWorkDrafts(){
 if(workPreview().invalid)return false;
 for(const [id,value] of workPending){const p=publicPriceById.get(id),x=$(id);if(p.priceMode==='percent')x.checked=true;else x.value=String(workDraftValue(p,value));}
 workPending.clear();calculate();saveCalc();return true;
}
function setWorkTab(tab){
 if(tab==='selected'&&workPending.size&&!commitWorkDrafts()){updateWorkFooter();return;}
 workTab=tab;renderWorkCatalog();
}
function renderWorkCatalog(){
 const property=form.querySelector('[name=property]:checked')?.value||'new',search=$('workSearch'),list=$('workResults'),query=search.value.trim();
 $('workCatalogTitle').textContent=tr('Twoje prace','Ваші роботи');$('workClose').setAttribute('aria-label',tr('Zamknij','Закрити'));
 $('workSelectedTab').setAttribute('aria-pressed',String(workTab==='selected'));$('workAddTab').setAttribute('aria-pressed',String(workTab==='add'));
 $('workSelectedView').hidden=workTab!=='selected';$('workCatalogView').hidden=workTab!=='add';
 const current=snapshotRoom(),all=[...roomDrafts,current].sort((a,b)=>Number(a.id)-Number(b.id)),roomSelect=$('workRoomSelect');
 const roomOptions=all.map((d,i)=>[d.id,(i+1)+'. '+roomName(d)+(d.area?' · '+d.area+' m²':'')]);
 const roomKey=JSON.stringify(roomOptions);if(roomSelect.dataset.key!==roomKey){roomSelect.dataset.key=roomKey;roomSelect.replaceChildren(...roomOptions.map(([id,name])=>{const o=document.createElement('option');o.value=id;o.textContent=name;return o;}));}
 roomSelect.value=activeRoomId;roomSelect.setAttribute('aria-label',tr('Pomieszczenie','Приміщення'));$('workRoomText').textContent=tr('Pomieszczenie','Приміщення');$('workRoomLabel').hidden=all.length<2;
 roomSelect.disabled=workPending.size>0;
 $('workOpenAdd').textContent=tr('+ Dodaj prace','+ Додати роботи');
 if(workTab==='selected'){updateWorkFooter();return;}
 search.placeholder=tr('Szukaj pracy','Знайти роботу');search.setAttribute('aria-label',search.placeholder);
 $('workClearSearch').hidden=!search.value;$('workClearSearch').setAttribute('aria-label',tr('Wyczyść wyszukiwanie','Очистити пошук'));
 const filterHost=$('workFilters');filterHost.setAttribute('aria-label',tr('Kategorie prac','Категорії робіт'));
 const groups=workFilters.slice(1),items=publicPrices.filter(p=>workMatches(p,query,'all',property));
 const fk=JSON.stringify([lang,property,query,workFilterId]);if(filterHost.dataset.key!==fk){
  filterHost.dataset.key=fk;filterHost.replaceChildren(...[['all','Kategorie','Категорії',[]],...groups].map(f=>{const b=document.createElement('button');b.type='button';b.className='work-filter';b.textContent=tr(f[1],f[2]);b.dataset.filter=f[0];b.setAttribute('aria-pressed',String(f[0]===workFilterId));b.onclick=()=>{workFilterId=f[0];list.scrollTop=0;renderWorkCatalog();};return b;}));
 }
 $('workResultCount').textContent=tr('Pozycji: ','Робіт: ')+items.filter(p=>workFilterId==='all'||workMatches(p,query,workFilterId,property)).length;
 $('workHint').textContent=tr('Wybierz pracę i wpisz ilość.','Виберіть роботу та введіть кількість.');
 const key=JSON.stringify([lang,property,query,workFilterId,[...workExpanded],items.map(p=>[p.id,workChosen(p),workPending.has(p.id)])]);
 if(list.dataset.key!==key){
  const top=list.scrollTop;list.dataset.key=key;list.replaceChildren();
  for(const [id,pl,ua,cats] of groups){
   if(workFilterId!=='all'&&id!==workFilterId)continue;
   const entries=items.filter(p=>cats.includes(p.category));if(!entries.length)continue;
   const section=document.createElement('section');section.className='work-group';
   const open=Boolean(query)||workFilterId!=='all'||workExpanded.has(id);
   const head=document.createElement('button');head.type='button';head.className='work-group-toggle';head.setAttribute('aria-expanded',String(open));
   const name=document.createElement('span');name.textContent=tr(pl,ua);const count=document.createElement('small');count.textContent=entries.length+' · '+(open?'−':'+');head.append(name,count);
   head.onclick=()=>{if(workFilterId!=='all'){workFilterId='all';workExpanded.delete(id);}else if(workExpanded.has(id))workExpanded.delete(id);else workExpanded.add(id);renderWorkCatalog();};section.append(head);
   if(open)for(const p of entries){
    const chosen=workChosen(p),pending=workPending.has(p.id),row=document.createElement('div');row.className='work-catalog-row';row.dataset.draftRow=p.id;
    const b=document.createElement('button');b.type='button';b.className='work-option';b.disabled=chosen;b.dataset.catalogWork=p.id;b.setAttribute('aria-pressed',String(chosen||pending));
    if(chosen)b.classList.add('already-added');if(pending)b.classList.add('pending-add');
    const copy=document.createElement('span');copy.className='work-option-copy';const n=document.createElement('strong'),r=document.createElement('small');n.textContent=lang==='ua'?p.uk:p.pl;r.textContent=rateLabel(p);
    if(chosen){const status=document.createElement('span');status.className='work-added-label';status.textContent=tr('Już dodano','Вже додано');r.append(' · ',status);}
    copy.append(n,r);const add=document.createElement('span');add.className='work-option-add';add.textContent=chosen||pending?'✓':'+';add.setAttribute('aria-hidden','true');b.append(copy,add);
    b.onclick=()=>{if(workPending.has(p.id))workPending.delete(p.id);else workPending.set(p.id,p.priceMode==='percent'?true:'');renderWorkCatalog();const inp=list.querySelector('[data-draft-input="'+p.id+'"]');if(inp)inp.focus({preventScroll:true});};row.append(b);
    if(pending){
     const editor=document.createElement('div');editor.className='work-draft-editor';
     if(p.priceMode!=='percent'){
      const label=document.createElement('label');label.className='work-draft-quantity';const text=document.createElement('span');text.textContent=tr('Ilość','Кількість');
      const inp=document.createElement('input');inp.type='text';inp.inputMode=$(p.id).dataset.step==='1'?'numeric':'decimal';inp.maxLength=12;inp.autocomplete='off';inp.placeholder='0';inp.value=String(workPending.get(p.id));inp.dataset.draftInput=p.id;inp.setAttribute('aria-label',(lang==='ua'?p.uk:p.pl)+' · '+tr('Ilość','Кількість'));
      const unit=document.createElement('small');unit.textContent=lang==='ua'?(unitUA[p.unit]||p.unit):p.unit;label.append(text,inp,unit);editor.append(label);
      inp.oninput=()=>{workPending.set(p.id,inp.value);updateWorkFooter();};inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();inp.blur();}};
      const suggested=workSuggestion(p,property);if(suggested!==null){const use=document.createElement('button');use.type='button';use.className='work-use-area';use.textContent=tr('Użyj powierzchni: ','Використати площу: ')+nf.format(suggested)+' m²';use.onclick=()=>{inp.value=String(suggested);workPending.set(p.id,inp.value);updateWorkFooter();};editor.append(use);}
     }
     const cost=document.createElement('strong');cost.className='work-draft-cost';editor.append(cost);const confirm=document.createElement('button');confirm.type='button';confirm.className='work-confirm-row';confirm.textContent=tr('Dodaj do wyceny','Додати до кошторису');confirm.onclick=()=>{const value=workDraftValue(p,workPending.get(p.id));if(value===null){editor.querySelector('input')?.focus();return;}const source=$(p.id);if(p.priceMode==='percent')source.checked=true;else source.value=String(value);workPending.delete(p.id);calculate();saveCalc();};editor.append(confirm);row.append(editor);
    }section.append(row);
   }list.append(section);
  }
  if(!list.children.length){const p=document.createElement('p');p.className='work-no-results';p.textContent=tr('Nie znaleziono prac. Zmień kategorię lub nazwę.','Робіт не знайдено. Змініть категорію або назву.');list.append(p);}
  list.scrollTop=top;
 }
 updateWorkFooter();
}
function showWorkCatalog(tab='selected'){
 if($('kalkulator').classList.contains('shop-calculator')){ $('shopCatalog').scrollIntoView({block:'nearest'});return; }
 const d=$('workCatalog');if(!d.open){workPending.clear();workFilterId=({bath:'bath',walls:'walls',tile:'floor',room:'walls',kitchen:'floor'})[$('quickRoom').value]||'all';workExpanded.clear();$('workSearch').value='';$('workResults').scrollTop=0;workTab=tab;d.showModal();$('catalogToggle').setAttribute('aria-expanded','true');$('workClose').focus({preventScroll:true});}else setWorkTab(tab);
 renderWorkCatalog();
}
function closeWorkCatalog(discard=false){
 if(discard&&workPending.size&&!window.confirm(tr('Odrzucić niedodane prace? Zapisane zmiany pozostaną.','Скасувати недодані роботи? Збережені зміни залишаться.')))return;
 if(!discard&&!commitWorkDrafts())return;
 workPending.clear();$('workCatalog').close();$('catalogToggle').setAttribute('aria-expanded','false');$('catalogToggle').focus({preventScroll:true});
}
function renderTemplate(property,kind,area,valid){
 const known=Object.prototype.hasOwnProperty.call(quickLabels,kind);
 form.querySelector('.quick-area-group').hidden=!known;
 document.querySelectorAll('[data-quick-room]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.quickRoom===kind)));
 $('quickAreaLabel').textContent=kind==='tile'?tr('Powierzchnia płytek','Площа плитки'):kind==='walls'?tr('Powierzchnia ścian','Площа стін'):tr('Powierzchnia podłogi','Площа підлоги');
 $('quickArea').setAttribute('aria-invalid',String(known&&$('quickArea').value.trim()!==''&&!valid));
 $('quickClear').disabled=!$('quickArea').value;
 const slider=$('quickAreaSlider');slider.max=String(Math.min(500,Math.max(100,Number.isFinite(area)?Math.ceil(area):100)));slider.value=String(valid?area:0);slider.style.setProperty('--range-progress',(Number(slider.value)/Number(slider.max)*100)+'%');$('quickSliderMax').textContent=slider.max+' m²';slider.setAttribute('aria-valuetext',valid?nf.format(area)+' m²':tr('Nie wybrano','Не вибрано'));
 $('quickHelp').textContent=known&&$('quickArea').value.trim()&&!valid?tr('Wpisz powierzchnię od 1 do 500 m².','Введіть площу від 1 до 500 м².'):'';
 $('quickScope').hidden=true;$('templateNext').hidden=!valid&&!publicPrices.some(p=>{const x=$(p.id);return !x.disabled&&(p.priceMode==='percent'?x.checked:readNumber(x)>0);});
 const areaGroup=form.querySelector('.quick-area-group'),areaButton=$('areaOpen');
 const areaHost=known?areaGroup.querySelector('.quick-area-head'):$('catalogAreaHost');if(areaButton.parentElement!==areaHost)areaHost.append(areaButton);
 areaButton.classList.toggle('inline-area-helper',known);
 $('areaHelperText').textContent=tr('Oblicz powierzchnię','Розрахувати площу');
 $('templateNext').textContent=tr('+ Dodaj pomieszczenie','+ Додати приміщення');
 $('templateScopeLabel').textContent=tr('Automatycznie dodane prace','Автоматично додані роботи');
 const q=Object.fromEntries(Object.entries(templateState.applied).map(([id,e])=>[id,e.amount]));
 const rows=priceRows(publicPrices,q,property);
 $('templateCount').textContent=rows.length?' · '+rows.length:'';
 const geometry=kind==='tile'||kind==='walls'?'':tr('Wysokość 2,5 m; otwory przyjęte orientacyjnie. ','Висота 2,5 м; площа прорізів приблизна. ')+(templateState.geometry?tr('Obwód z podanych wymiarów. ','Периметр із введених розмірів. '):tr('Obwód szacowany z powierzchni podłogi. ','Периметр орієнтовний за площею підлоги. '));
 const scope=kind==='bath'?tr('Przyjęto prysznic, WC, umywalkę i baterię; hydraulika i przygotowanie podłoża wymagają ustalenia. ','Передбачено душ, унітаз, умивальник і змішувач; розведення труб та підготовку основи потрібно уточнити. '):kind==='kitchen'?tr('Bez zabudowy kuchni, AGD, fartucha i instalacji. ','Без кухонних меблів, техніки, фартуха та інженерних мереж. '):kind==='room'?tr('Przyjęto panele laminowane i listwy. Bez instalacji i mebli. ','Передбачено ламінат і плінтуси. Без інженерних мереж і меблів. '):kind==='tile'?tr('Przyjęto standardowy format płytek 30×30–40×40. Bez przygotowania podłoża. ','Передбачено стандартний формат плитки 30×30–40×40. Без підготовки основи. '):'';
 $('quickScopeExcluded').textContent=geometry+scope+tr('Kliknij pozycję, aby ją zmienić. Bez materiałów.','Натисніть на роботу, щоб змінити її. Без матеріалів.');
 $('catalogAssumptions').textContent=valid?geometry+scope+tr('Bez materiałów.','Без матеріалів.'):'';
 $('catalogAssumptions').hidden=!valid;
 $('catalogToggleLabel').textContent=tr('Edytuj prace','Редагувати роботи');
 $('templateCatalogHeading').textContent=tr('Wybierz prace','Оберіть роботи');
}
function setupUnifiedUI(){
 const section=$('kalkulator');section.classList.add('unified-calculator');form.querySelector('.calc-mode-switch').hidden=true;
 const fields=form.querySelector('.quick-fields'),property=form.querySelector('.property-type'),heading=form.querySelector('.calc-choice-heading'),result=section.querySelector('.result');
 const roomGrid=form.querySelector('.quick-room-grid');
 const b=document.createElement('button');b.type='button';b.className='quick-room-card';b.dataset.quickRoom='walls';b.setAttribute('aria-pressed','false');b.innerHTML=icon('wall')+'<span data-pl="Ściany" data-ua="Стіни">Ściany</span>';roomGrid.append(b);
 b.addEventListener('click',()=>animateQuickLayout(()=>chooseRoomTemplate('walls')));
 const custom=document.createElement('button');custom.type='button';custom.className='quick-room-card';custom.innerHTML=icon('mount-drill')+'<span data-pl="Inne prace" data-ua="Інші роботи">Inne prace</span>';roomGrid.append(custom);
 custom.addEventListener('click',()=>showWorkCatalog('add'));

 property.after(fields);fields.after(result);
 const panel=document.createElement('div');panel.id='catalogPanel';panel.className='catalog-panel';panel.hidden=true;form.append(panel);
 const areaHost=document.createElement('div');areaHost.id='catalogAreaHost';panel.append(areaHost);areaHost.append($('areaOpen'));
 const areaHelper=document.createElement('span');areaHelper.id='areaHelperText';areaHelper.className='compact-area-label';$('areaOpen').append(areaHelper);
 const assumptions=document.createElement('p');assumptions.id='catalogAssumptions';assumptions.className='catalog-assumptions';assumptions.hidden=true;panel.append(assumptions);
 panel.append(heading);const legacy=document.createElement('div');legacy.id='legacyPriceFields';legacy.hidden=true;panel.append(legacy);for(const id of categoryIds)legacy.append($(id));
 const selectedTitle=document.createElement('strong');selectedTitle.id='selectedTitle';heading.querySelector('.v12-intro').replaceWith(selectedTitle);
 const roomHeading=document.createElement('div');roomHeading.className='room-heading';const roomLabel=$('quickRoomLabel');roomLabel.before(roomHeading);roomHeading.append(roomLabel,$('resetAll'));
 const dummy=document.createElement('span');dummy.id='templateCatalogHeading';dummy.hidden=true;heading.append(dummy);
 const selected=document.createElement('div');selected.id='selectedWorks';panel.append(selected);
 const empty=document.createElement('p');empty.id='selectedEmpty';empty.className='selected-empty';panel.append(empty);
 const add=document.createElement('button');add.type='button';add.id='addWork';add.className='selected-add';add.onclick=()=>setWorkTab('add');panel.append(add);
 const roomChips=document.createElement('div');roomChips.id='roomChips';roomChips.hidden=true;fields.prepend(roomChips);
 const dialog=document.createElement('div');dialog.id='workCatalog';dialog.hidden=true;dialog.className='unified-work-inline';Object.defineProperty(dialog,'open',{get:()=>!dialog.hidden});dialog.showModal=()=>{dialog.hidden=false};dialog.close=()=>{dialog.hidden=true;dialog.dispatchEvent(new Event('close'))};dialog.setAttribute('aria-labelledby','workCatalogTitle');dialog.innerHTML='<div class="work-sheet"><div class="work-sheet-grip" aria-hidden="true"></div><div class="work-sheet-head"><h3 id="workCatalogTitle"></h3><button id="workClose" type="button" class="work-sheet-close" autofocus>×</button></div><label id="workRoomLabel"><span id="workRoomText"></span><select id="workRoomSelect"></select></label><div class="work-tabs"><button id="workSelectedTab" type="button"></button><button id="workAddTab" type="button"></button></div><div id="workSelectedView" class="work-view"><div id="workSelectedScroll" class="work-results"></div><button id="workOpenAdd" type="button" class="selected-add"></button></div><div id="workCatalogView" class="work-view" hidden><div class="work-search-wrap"><svg class="work-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="workSearch" type="search" autocomplete="off"><button type="button" id="workClearSearch" hidden>×</button></div><div id="workFilters" class="work-filters" role="group"></div><div class="work-result-head"><small id="workResultCount"></small><small id="workHint"></small></div><div id="workResults" class="work-results"></div></div><div class="work-sheet-footer"><div class="work-footer-copy"><small id="workPendingCount"></small><strong id="workRoomAmount" aria-live="polite"></strong><small id="workAllAmount" hidden></small><small id="workPendingNotice" hidden></small></div><button id="workApply" type="button"></button></div></div>';
 result.before(dialog);$('workSelectedScroll').append(areaHost,assumptions,heading,selected,empty);add.hidden=true;
 $('workClose').onclick=()=>closeWorkCatalog(true);$('workApply').onclick=()=>closeWorkCatalog(false);$('workSelectedTab').onclick=()=>setWorkTab('selected');$('workAddTab').onclick=()=>setWorkTab('add');$('workOpenAdd').onclick=()=>setWorkTab('add');
 $('workRoomSelect').onchange=()=>{switchRoom($('workRoomSelect').value);renderWorkCatalog();};
 $('workSearch').addEventListener('input',()=>{$('workResults').scrollTop=0;renderWorkCatalog();});$('workClearSearch').onclick=()=>{$('workSearch').value='';$('workResults').scrollTop=0;renderWorkCatalog();$('workSearch').focus();};
 dialog.addEventListener('cancel',e=>{e.preventDefault();closeWorkCatalog(true);});dialog.addEventListener('close',()=>{$('catalogToggle').setAttribute('aria-expanded','false');workPending.clear();});

 const controls=document.createElement('div');controls.className='compact-controls';result.querySelector('.calc-contact-actions').before(controls);
 const toggle=document.createElement('button');toggle.type='button';toggle.id='catalogToggle';toggle.className='catalog-toggle';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','workCatalog');toggle.removeAttribute('aria-haspopup');toggle.innerHTML=icon('grid')+'<span id="catalogToggleLabel"></span>'+icon('chevron');controls.append(toggle);const roomSubtotal=document.createElement('small');roomSubtotal.id='roomSubtotal';roomSubtotal.hidden=true;controls.before(roomSubtotal);
 toggle.addEventListener('click',()=>{if($('workCatalog').open)closeWorkCatalog(false);else showWorkCatalog($('selectedWorks').children.length?'selected':'add');});
 $('estimateCount').hidden=true;$('copyEstimate').classList.add('compact-copy');
 
 const next=document.createElement('button');next.type='button';next.id='templateNext';next.className='template-next';next.hidden=true;controls.append(next);
 next.addEventListener('click',()=>{switchRoom('new');roomGrid.scrollIntoView({block:'nearest',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});});
 const summary=$('quickScope').querySelector('summary>span');summary.innerHTML='<span id="templateScopeLabel"></span><small id="templateCount"></small>';
 setCalcMode('detail',{persist:false,recalculate:false});
}
function setCatalogOpen(open){if($('kalkulator').classList.contains('shop-calculator'))return;$('catalogPanel').hidden=true;if(open&&!$('workCatalog').open)showWorkCatalog('selected');if(!open)openCategory(null);}
function setCalcMode(mode,{persist=true,recalculate=true}={}){
 form.dataset.calcMode='detail';
 $('kalkulator').dataset.estimateMode=form.dataset.calcMode;
 $('quickMode').setAttribute('aria-pressed',String(form.dataset.calcMode==='quick'));
 $('detailMode').setAttribute('aria-pressed',String(form.dataset.calcMode==='detail'));
 if(recalculate)calculate();
 if(persist)saveCalc();
}


function calculate(){
 const property=form.querySelector('[name=property]:checked')?.value||'new';
 form.querySelectorAll('[data-renovation-only]').forEach(el=>{el.hidden=property!=='old';el.querySelectorAll('input').forEach(x=>x.disabled=el.hidden)});
 syncTemplate(property);
 updateNumberHints();
 const invalidTemplate=Boolean($('quickRoom').value&&$('quickArea').value.trim()&&$('quickArea').getAttribute('aria-invalid')==='true');
 const invalid=invalidTemplate||publicPrices.some(x=>{const el=$(x.id);return !el.disabled&&el.getAttribute('aria-invalid')==='true'});
 const quantities=Object.fromEntries(publicPrices.map(x=>{const el=$(x.id);return [x.id,el.disabled||el.getAttribute('aria-invalid')==='true'?0:x.priceMode==='percent'?Number(el.checked):readNumber(el)]}));
 const activeRows=priceRows(publicPrices,quantities,property);for(const d of roomDrafts)syncSavedRoom(d,property);
 const rows=[...roomDrafts.flatMap(d=>priceRows(publicPrices,draftQuantities(d),property).map(r=>({...r,roomId:d.id,roomName:roomName(d)}))),...activeRows.map(r=>({...r,roomId:activeRoomId,roomName:roomName({kind:$('quickRoom').value})}))],raw=totals(rows);
 renderSelectedWorks(activeRows,property);
 renderShop(activeRows,property);
 if(shopState){$('selectedTitle').textContent=roomDrafts.length?tr('Prace w tym pomieszczeniu','Роботи в цьому приміщенні')+' ('+activeRows.length+')':tr('Wybrane prace','Вибрані роботи')+' ('+rows.length+')';$('shopBasket').hidden=!$('selectedWorks').children.length&&!roomDrafts.length;}
 const pendingLabel=tr('Do wyceny','Уточнюється');
 const total=invalid?'—':raw.count?amountText(raw.lo,raw.pending?null:raw.hi):rows.length?pendingLabel:'—';
 const roundedTotal=invalid?'—':raw.count?amountText(Math.round(raw.lo/100)*100,raw.pending||raw.hi===null?null:Math.round(raw.hi/100)*100):rows.length?pendingLabel:'—';
 for(const id of publicGroups){const n=publicPrices.filter(x=>x.category===id&&quantities[x.id]>0).length;$('prices-'+id+'-count').textContent=n?String(n):'';}
 categoryIds.forEach(id=>{const rr=rows.filter(x=>x.cat===id),t=totals(rr);$(id+'Status').textContent=t.count?amountText(t.lo,t.hi)+(t.pending?' + …':''):rr.length?pendingLabel:'';});
 $('amount').textContent=roundedTotal;$('modalAmount').textContent=total;
 $('emptyEstimate').textContent=invalid?tr('Popraw nieprawidłowe ilości przed wysłaniem.','Виправте некоректні кількості перед надсиланням.'):raw.pending?tr('Bez materiałów · '+raw.pending+' poz. nie wliczono (wycena indywidualna).','Без матеріалів · не враховано робіт: '+raw.pending+' (індивідуальна ціна).'):rows.length?tr('Bez materiałów · cena orientacyjna.','Без матеріалів · ціна орієнтовна.'):'';
 $('details').disabled=!rows.length||invalid;$('send').disabled=!rows.length||invalid;$('send').setAttribute('aria-disabled',String(!rows.length||invalid));
 $('messengerEstimate').disabled=!rows.length||invalid;$('messengerEstimate').setAttribute('aria-disabled',String(!rows.length||invalid));

 $('modalSummary').textContent=propertyLabels[property][lang]+'\n'+tr('Cennik robocizny TZ TEAM · bez materiałów','Прайс робіт TZ TEAM · без матеріалів')+(raw.pending?'\n'+tr('Pozycje do indywidualnej wyceny: ','Позиції для індивідуального розрахунку: ')+raw.pending:'');
 $('items').innerHTML=rows.map(x=>'<div class="detail">'+icon(x.icon)+'<span>'+(roomDrafts.length?x.roomName+' · ':'')+x[lang]+'</span><strong>'+(x.lo===null?pendingLabel:amountText(x.lo,x.hi))+'</strong><button type="button" class="remove-estimate" data-remove-work="'+x.id+'" data-room-id="'+x.roomId+'" aria-label="'+tr('Usuń pozycję','Видалити роботу')+'">×</button></div>').join('');
 const msg=['Dzień dobry, proszę o wycenę remontu.','Rodzaj inwestycji: '+propertyLabels[property].pl,...rows.map(x=>(roomDrafts.length?roomNamePL(x.roomId)+' · ':'')+x.pl+': '+(x.lo===null?'Do indywidualnej wyceny':amountText(x.lo,x.hi,'pl'))),...(raw.count?['Orientacyjny koszt robocizny: '+amountText(raw.lo,raw.hi,'pl')]:[]),...(raw.pending?['Pozycje do indywidualnej wyceny nie są wliczone w sumę.']:[]),'Bez kosztów materiałów.'].join('\n');
 if(invalid&&!invalidTemplate&&$('workCatalog').open)updateWorkFooter();
 leadEstimate=rows.length&&!invalid?{total,msg,rows:rows.map(x=>({...x})),scope:propertyLabels[property][lang]+' · '+categoryIds.filter(id=>rows.some(x=>x.cat===id)).map(id=>$(id).querySelector('.v12-name').textContent.trim()).join(' · ')}:null;
 renderEstimateExtras();
 if($('leadDialog').open)refreshLead();
}
document.querySelectorAll('[data-reset]').forEach(btn=>btn.addEventListener('click',()=>{const group=$(btn.dataset.reset);group.querySelectorAll('input').forEach(x=>{if(x.hasAttribute('data-numeric'))x.value='';else x.checked=x.defaultChecked});calculate();}));
function refreshLead(){
 $('leadAmount').textContent=leadEstimate?leadEstimate.total:'—';
 $('leadScope').textContent=leadEstimate?leadEstimate.scope:'';
}
function leadMessage(){
 if(!leadEstimate)return '';
 return ['Zapytanie o remont — TZ TEAM','Imię: '+$('leadName').value.trim(),'Telefon: '+$('leadPhone').value.trim(),'Miejscowość: '+$('leadCity').value.trim(),...($('leadNotes').value.trim()?['Uwagi: '+$('leadNotes').value.trim()]:[]),'',leadEstimate.msg,...(campaignLine()?['',campaignLine()]:[])].join('\n');
}
function validateLead(){
 if(!leadEstimate)return false;
 const p=$('leadPhone'),digits=p.value.replace(/\D/g,'');
 p.setCustomValidity(digits.length>=7&&digits.length<=15?'':tr('Wpisz prawidłowy numer telefonu.','Введіть коректний номер телефону.'));
 for(const id of ['leadName','leadCity'])$(id).setCustomValidity($(id).value.trim()?'':tr('Uzupełnij pole.','Заповніть поле.'));
 return $('leadForm').reportValidity();
}
async function copyEstimate(){if(!leadEstimate)return false;const message=leadEstimate.msg;try{await navigator.clipboard.writeText(message);return true}catch(e){const t=document.createElement('textarea');t.value=message;const host=$('modal').open?$('modal'):document.body;host.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}t.remove();return ok}}
function copyFeedback(ok){const status=tr(ok?'Skopiowano wycenę. Wklej ją do wiadomości.':'Nie udało się skopiować.',''+(ok?'Розрахунок скопійовано. Вставте його в повідомлення.':'Не вдалося скопіювати.'));$('copyStatus').textContent=status;$('modalCopyStatus').textContent=status}
function renderEstimateExtras(){if(typeof detailUXReady!=='undefined'&&detailUXReady){if(form.dataset.calcMode==='detail')updateDetailUX();else updateFloatingDetail();}const visible=Boolean(leadEstimate);$('copyEstimate').hidden=true;$('modalCopy').hidden=!visible;$('estimateCount').textContent=visible&&leadEstimate.rows.length?tr('Pozycje: ','Робіт: ')+leadEstimate.rows.length:'';$('copyStatus').textContent='';$('modalCopyStatus').textContent=''}
for(const id of ['copyEstimate','modalCopy'])$(id).addEventListener('click',async()=>copyFeedback(await copyEstimate()));
$('messengerEstimate').addEventListener('click',()=>{if(!leadEstimate)return;const copying=copyEstimate();window.open('https://m.me/61592581974934','_blank','noopener,noreferrer');copying.then(copyFeedback);});
$('items').addEventListener('click',e=>{const b=e.target.closest('[data-remove-work]');if(!b)return;const id=b.dataset.removeWork,room=roomDrafts.find(d=>d.id===b.dataset.roomId);if(room){room.values[id]=publicPriceById.get(id).priceMode==='percent'?false:'';delete room.template.applied[id];if(!room.template.blocked.includes(id))room.template.blocked.push(id);}else{const x=$(id);if(x.type==='checkbox')x.checked=false;else x.value='';if(shopState)shopState.open.delete(id);}calculate();saveCalc();if(!leadEstimate)$('modal').close()});
$('send').addEventListener('click',()=>{if(!leadEstimate)return;refreshLead();$('leadStatus').textContent='';$('leadDialog').showModal();$('leadTitle').focus({preventScroll:true});$('leadDialog').scrollTop=0});
$('leadClose').addEventListener('click',()=>$('leadDialog').close());
$('leadForm').addEventListener('input',e=>{if(e.target.setCustomValidity)e.target.setCustomValidity('');$('leadStatus').textContent=''});

const leadFiles=$('leadFiles'),leadEndpoint=document.querySelector('meta[name="tz-lead-endpoint"]').content.trim(),leadSitekey=document.querySelector('meta[name="tz-turnstile-sitekey"]').content.trim();
const leadOnline=Boolean(leadEndpoint&&leadSitekey);
$('leadForm').querySelector('.lead-attachments').hidden=!leadOnline;
let leadWidget=null,leadToken='',leadChallengeLoading=false;
function refreshFiles(){
 const files=[...leadFiles.files],size=files.reduce((n,f)=>n+f.size,0);
 const valid=files.length<=5&&size<=10000000&&files.every(f=>/\.(jpe?g|png|webp|pdf)$/i.test(f.name)&&f.size>0);
 leadFiles.setCustomValidity(valid?'':tr('Wybierz maksymalnie 5 plików JPG, PNG, WebP lub PDF (łącznie do 10 MB).','Виберіть до 5 файлів JPG, PNG, WebP або PDF (разом до 10 МБ).'));
 $('leadFileList').textContent=files.map(f=>f.name+' · '+Math.max(1,Math.round(f.size/1024))+' KB').join('\n');$('leadFilesClear').hidden=!files.length;
}
leadFiles.addEventListener('change',()=>{refreshFiles();if(!leadFiles.checkValidity())leadFiles.reportValidity();});
$('leadFilesClear').onclick=()=>{leadFiles.value='';refreshFiles();};
function refreshLeadDelivery(){
 refreshFiles();
 if(leadOnline){
  $('leadAttachHint').textContent=tr('Załączniki zostaną wysłane wraz z zapytaniem.','Вкладення будуть надіслані разом із заявкою.');
  $('leadDeliveryInfo').textContent=tr('Dane i załączniki zostaną przekazane firmie w celu przygotowania wyceny.','Дані та вкладення будуть передані компанії для підготовки кошторису.');
  $('leadForm').querySelector('button[type="submit"] span').textContent=tr('Wyślij zapytanie','Надіслати заявку');
 }
}
function prepareLeadChallenge(){
 if(!leadOnline||leadChallengeLoading||leadWidget!==null)return;
 $('leadChallenge').hidden=false;leadChallengeLoading=true;
 const render=()=>{leadChallengeLoading=false;leadWidget=window.turnstile.render('#leadChallenge',{sitekey:leadSitekey,action:'estimate',theme:'dark',callback:t=>{leadToken=t;},'expired-callback':()=>{leadToken='';},'error-callback':()=>{leadToken='';}});};
 if(window.turnstile){render();return;}
 const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.onload=render;script.onerror=()=>{leadChallengeLoading=false;leadToken='';script.remove();$('leadStatus').textContent=tr('Nie udało się załadować weryfikacji. Spróbuj ponownie.','Не вдалося завантажити перевірку. Спробуйте ще раз.');};document.head.append(script);
}
$('send').addEventListener('click',()=>{if(leadEstimate){refreshLeadDelivery();prepareLeadChallenge();}});
$('leadForm').addEventListener('submit',async e=>{
 e.preventDefault();refreshFiles();if(!validateLead())return;const files=[...leadFiles.files],body=leadMessage();
 if(!leadOnline){
  const text=body+(files.length?'\n\nPlanowane załączniki (dodaj ręcznie):\n'+files.map(f=>f.name).join('\n'):'');
  trackSite('EmailInquiryOpened','email_inquiry_opened',true);
  $('leadStatus').textContent=files.length?tr('Otwieramy pocztę. Dodaj wybrane pliki ręcznie do wiadomości przed wysłaniem.','Відкриваємо пошту. Прикріпіть вибрані файли вручну перед надсиланням.'):tr('Potwierdź wysłanie w swojej poczcie.','Підтвердьте надсилання у своїй пошті.');
  location.href='mailto:tzteam.pl@gmail.com?subject='+encodeURIComponent('Zapytanie o remont — TZ TEAM')+'&body='+encodeURIComponent(text);return;
 }
 if(!leadToken){prepareLeadChallenge();$('leadStatus').textContent=tr('Dokończ weryfikację i spróbuj ponownie.','Завершіть перевірку та спробуйте ще раз.');return;}
 const payload=new FormData();payload.append('message',body);payload.append('token',leadToken);for(const f of files)payload.append('files',f,f.name);
 const submit=$('leadForm').querySelector('button[type="submit"]');submit.disabled=true;$('leadStatus').textContent=tr('Wysyłanie…','Надсилання…');
 try{const result=await fetch(leadEndpoint,{method:'POST',body:payload});const data=await result.json();if(!result.ok||data.ok!==true)throw Error('send');$('leadStatus').textContent=tr('Zapytanie zostało przyjęte do wysłania.','Заявку прийнято до надсилання.');$('leadForm').reset();refreshFiles();}
 catch(e){$('leadStatus').textContent=tr('Nie udało się wysłać zapytania. Spróbuj ponownie.','Не вдалося надіслати заявку. Спробуйте ще раз.');}
 finally{submit.disabled=false;leadToken='';if(leadWidget!==null&&window.turnstile)window.turnstile.reset(leadWidget);}
});



function closeLangMenu(){ $('langMenu').hidden=true;$('langTrigger').setAttribute('aria-expanded','false'); }
function setLang(l){l=l==='ua'?'ua':'pl';try{localStorage.setItem('tz-lang',l)}catch(e){}lang=l;document.documentElement.lang=l==='ua'?'uk':'pl';document.querySelectorAll('[data-pl][data-ua]').forEach(e=>e.textContent=e.dataset[l]||e.dataset.pl);for(const key of ['pl','ua'])$(key).setAttribute('aria-pressed',String(key===l));$('langCurrent').textContent=l==='ua'?'UKR':'PL';for(const id of ['langSwitch','langTrigger','langMenu'])$(id).setAttribute('aria-label',tr('Wybierz język','Обрати мову'));closeLangMenu();document.title=tr('TZ TEAM — Remonty i wykończenia wnętrz | Warszawa','TZ TEAM — Ремонт та оздоблення | Варшава');calculate();refreshLeadDelivery();if($('photoDialog').open)renderPhoto(photoCurrent);if($('areaDialog').open)previewArea();updateProcessButton();}
$('langTrigger').onclick=()=>{const open=$('langMenu').hidden;$('langMenu').hidden=!open;$('langTrigger').setAttribute('aria-expanded',String(open));};
for(const key of ['pl','ua'])$(key).onclick=()=>{setLang(key);$('langTrigger').focus();};
document.addEventListener('click',e=>{if(!$('langSwitch').contains(e.target))closeLangMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('langMenu').hidden){closeLangMenu();$('langTrigger').focus();}});
$('quickMode').addEventListener('click',()=>setCalcMode('quick'));
$('detailMode').addEventListener('click',()=>setCalcMode('detail'));
$('quickClear').addEventListener('click',()=>{$('quickArea').value='';calculate();saveCalc();$('quickArea').blur()});
let quickHeightAnimation=null;
function animateQuickLayout(change){
 const wrap=$('kalkulator').querySelector('.calc-wrap');
 if(!wrap||!wrap.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches){change();return;}
 const start=wrap.getBoundingClientRect().height;
 if(quickHeightAnimation){quickHeightAnimation.cancel();quickHeightAnimation=null;}
 change();
 const end=wrap.getBoundingClientRect().height;
 if(Math.abs(end-start)<1)return;
 const animation=wrap.animate([{height:start+'px',overflow:'clip'},{height:end+'px',overflow:'clip'}],{duration:220,easing:'cubic-bezier(.2,.75,.25,1)'});
 quickHeightAnimation=animation;
 animation.onfinish=animation.oncancel=()=>{if(quickHeightAnimation===animation)quickHeightAnimation=null};
}
function chooseRoomTemplate(kind){const old=$('quickRoom').value,next=old===kind?'':kind;if(old!==next)$('quickArea').value='';$('quickRoom').value=next;$('quickRoom').dispatchEvent(new Event('input',{bubbles:true}));saveCalc();}
 document.querySelectorAll('[data-quick-room]').forEach(b=>b.addEventListener('click',()=>animateQuickLayout(()=>chooseRoomTemplate(b.dataset.quickRoom))));
$('quickAreaSlider').addEventListener('input',e=>{$('quickArea').value=Number(e.target.value)>0?e.target.value:'';calculate();queueCalcSave();});

form.addEventListener('input',calculate);
form.addEventListener('change',e=>{const x=e.target;if(x.hasAttribute('data-numeric')&&x.value.trim()!==''&&Number.isFinite(readNumber(x))){const n=readNumber(x);if(n>=+x.dataset.min&&n<=+x.dataset.max&&(x.dataset.step!=='1'||Number.isInteger(n)))x.value=String(n)}calculate()});
form.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.hasAttribute('data-numeric')){e.preventDefault();e.target.blur()}});

form.addEventListener('submit',e=>e.preventDefault());
$('details').onclick=()=>$('modal').showModal(); $('close').onclick=()=>$('modal').close(); $('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=e.target.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()}});

// Native horizontal portfolio carousel, grouped photo viewer.
const projectData=[{"p":"Jasna łazienka ze złotymi akcentami","u":"Світла ванна із золотистими акцентами","dp":"Płytki imitujące marmur, ciepła faktura drewna i złota armatura tworzą eleganckie, spójne wnętrze.","du":"Плитка під мармур, тепла текстура дерева та золотиста сантехніка створюють елегантний, цілісний інтер’єр.","photos":["./assets/portfolio-white-detail-1.svg","./assets/portfolio-white-detail-2.svg","./assets/portfolio-white-detail-3.svg","./assets/tz-process-loop.mp4"],"preview":false,"facebookUrl":""},{"p":"Łazienka w czerni i drewnie","u":"Ванна кімната в чорних тонах і дереві","dp":"Nowoczesna łazienka z płytkami imitującymi czarny marmur ze złotymi żyłkami i ciepłą strukturą drewna. Całość uzupełniają kontrastowa ceramika sanitarna, podwieszane meble i dekoracyjne oświetlenie.","du":"Сучасна ванна кімната з плиткою під чорний мармур із золотистими прожилками та теплою текстурою дерева. Інтер’єр доповнюють контрастна сантехніка, підвісні меблі та декоративне освітлення.","photos":["./assets/portfolio-7112.jpg","./assets/portfolio-7113.jpg"],"preview":false,"facebookUrl":""},{"p":"Łazienka z ciemnym kamieniem","u":"Ванна кімната з темним каменем","dp":"Elegancka łazienka z płytkami imitującymi ciemny kamień, jasną podłogą i przeszkloną kabiną prysznicową. Drewniane akcenty, czarna ceramika i podświetlane lustro tworzą spójne wnętrze.","du":"Елегантна ванна кімната з плиткою під темний камінь, світлою підлогою та скляною душовою кабіною. Деревні акценти, чорна сантехніка та підсвічування дзеркала створюють цілісний інтер’єр.","photos":["./assets/portfolio-7625.jpg","./assets/portfolio-7626.jpg"],"preview":false,"facebookUrl":""}];
const track=$('projectTrack'),projectCards=[...track.querySelectorAll('.project-card')];
const processVideo=$('processVideo'),processAlt=$('processAlt'),processToggle=$('processToggle'),processCard=$('processCard');
const processReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
let processVisible=false,processPausedByUser=false,processFallback=false;
function updateProcessButton(){
 processToggle.setAttribute('aria-label',tr('Powiększ film','Збільшити відео'));
 processToggle.innerHTML='<svg class="ico" aria-hidden="true"><use href="#portfolio-expand"/></svg>';
}
function pauseProcess(){processVideo.pause();processAlt.pause()}
function playProcess(){
 if(!processVideo.getAttribute('src')){processVideo.preload='auto';processVideo.src=processVideo.dataset.src;}
 for(const video of [processVideo]){
  video.muted=true;video.defaultMuted=true;video.defaultPlaybackRate=processFallback?1.15:1;video.playbackRate=processFallback?1.15:1;
  video.play().catch(()=>{if(video===processVideo&&!video.error){updateProcessButton();processToggle.classList.add('needs-play')}});
 }
}
function syncProcessPlayback(){
 if(processVisible&&!document.hidden&&!processReduced.matches&&!processPausedByUser&&!$('photoDialog').open)playProcess();
 else pauseProcess();
}
processVideo.addEventListener('error',()=>{
 if(processFallback){processToggle.classList.add('needs-play');return;}
 processFallback=true;
 processVideo.parentElement.classList.remove('is-fallback');
 processAlt.hidden=true;
 processVideo.src=processVideo.dataset.fallback;
 if(processVisible&&!document.hidden&&!processPausedByUser&&!processReduced.matches&&!$('photoDialog').open)playProcess();
});
processVideo.addEventListener('loadedmetadata',()=>{processVideo.playbackRate=processFallback?1.15:1});
processAlt.addEventListener('loadedmetadata',()=>{processAlt.playbackRate=1.15;if(Number.isFinite(processAlt.duration)&&processAlt.duration>1)processAlt.currentTime=processAlt.duration*.5});
processVideo.addEventListener('play',()=>{processToggle.classList.remove('needs-play');updateProcessButton()});
processVideo.addEventListener('pause',updateProcessButton);
processToggle.addEventListener('click',pauseProcess);
if('IntersectionObserver' in window){const processObserver=new IntersectionObserver(entries=>{for(const entry of entries){processVisible=entry.isIntersecting&&entry.intersectionRatio>=.15;syncProcessPlayback()}},{threshold:[0,.15]});processObserver.observe(processVideo.parentElement);const preloadObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){if(!processVideo.getAttribute('src')){processVideo.preload='metadata';processVideo.src=processVideo.dataset.src;}preloadObserver.disconnect()}},{rootMargin:'250px'});preloadObserver.observe(processCard)}else{processVisible=true;syncProcessPlayback()}
document.addEventListener('visibilitychange',syncProcessPlayback);
processReduced.addEventListener?.('change',syncProcessPlayback);

let projectCurrent=0,photoProject=0,photoCurrent=0;
function moveGallery(delta){
 const next=photoCurrent+delta,count=projectData[photoProject].photos.length;
 if(next>=count){photoProject=(photoProject+1)%projectData.length;renderPhoto(0);}
 else if(next<0){photoProject=(photoProject-1+projectData.length)%projectData.length;renderPhoto(projectData[photoProject].photos.length-1);}
 else renderPhoto(next);
}
function movePhotoProject(delta){photoProject=(photoProject+delta+projectData.length)%projectData.length;renderPhoto(0);}
function currentProject(){
 const max=Math.max(0,track.scrollWidth-track.clientWidth);
 if(max>2&&track.scrollLeft>=max-2)return projectCards.length-1;
 const start=track.getBoundingClientRect().left;
 let best=0,distance=Infinity;
 for(let i=0;i<projectCards.length;i++){const d=Math.abs(projectCards[i].getBoundingClientRect().left-start);if(d<distance){best=i;distance=d;}}
 return best;
}
let renderedProject=-1,projectScrollFrame=0;
function syncProjects(){
 projectCurrent=currentProject();if(renderedProject===projectCurrent)return;renderedProject=projectCurrent;
 projectCards.forEach((card,index)=>card.classList.toggle('is-current',index===projectCurrent));
 $('projectIndexCurrent').textContent=projectCurrent+1;$('projectIndexTotal').textContent=projectCards.length;
 $('projectPrev').disabled=projectCurrent===0;$('projectNext').disabled=projectCurrent===projectCards.length-1;
}
function queueProjectSync(){if(projectScrollFrame)return;projectScrollFrame=requestAnimationFrame(()=>{projectScrollFrame=0;syncProjects();});}
function moveProject(delta){
 const max=Math.max(0,track.scrollWidth-track.clientWidth),start=track.getBoundingClientRect().left;
 const stops=[...new Set(projectCards.map(card=>Math.round(Math.max(0,Math.min(max,track.scrollLeft+card.getBoundingClientRect().left-start)))))].sort((a,b)=>a-b);
 const left=delta>0?(stops.find(x=>x>track.scrollLeft+2)??max):([...stops].reverse().find(x=>x<track.scrollLeft-2)??0);
 track.scrollTo({left,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
}
track.addEventListener('scroll',queueProjectSync,{passive:true});
window.addEventListener('resize',queueProjectSync,{passive:true});
queueProjectSync();
const reviewTrack=document.querySelector('#opinie .review-track');
if(reviewTrack){
 const reviewCards=[...reviewTrack.querySelectorAll('.review-card')];
 const reviewMobile=window.matchMedia('(max-width:760px)');
 let reviewFrame=0,reviewCurrent=-2;
 function syncReviews(){
  reviewFrame=0;
  let active=-1;
  if(reviewMobile.matches&&reviewCards.length){
   const max=Math.max(0,reviewTrack.scrollWidth-reviewTrack.clientWidth);
   if(max>2&&reviewTrack.scrollLeft>=max-2)active=reviewCards.length-1;
   else{
    const start=reviewTrack.getBoundingClientRect().left;
    let best=Infinity;
    reviewCards.forEach((card,index)=>{const d=Math.abs(card.getBoundingClientRect().left-start);if(d<best){best=d;active=index}});
   }
  }
  if(active===reviewCurrent)return;
  reviewCurrent=active;
  reviewCards.forEach((card,index)=>card.classList.toggle('is-current',index===active));
 }
 function queueReviews(){if(!reviewFrame)reviewFrame=requestAnimationFrame(syncReviews)}
 reviewTrack.addEventListener('scroll',queueReviews,{passive:true});
 window.addEventListener('resize',queueReviews,{passive:true});
 queueReviews();
}




$('projectPrev').onclick=()=>moveProject(-1);$('projectNext').onclick=()=>moveProject(1);
track.addEventListener('keydown',e=>{if(e.target===track&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();moveProject(e.key==='ArrowRight'?1:-1)}});
function renderPhoto(index){
 const p=projectData[photoProject],count=p.photos.length;photoCurrent=(index+count)%count;
 const image=$('photoLarge'),movie=$('photoMovie'),src=typeof p.photos[photoCurrent]==='string'?p.photos[photoCurrent]:'./assets/work-'+p.photos[photoCurrent]+'.webp';
 const isMovie=/\.mp4$/i.test(src);
 image.hidden=isMovie;movie.hidden=!isMovie;
 if(isMovie){if(movie.dataset.entry!==src){movie.dataset.entry=src;movie.src=processFallback?processVideo.dataset.fallback:src;movie.muted=true;movie.play().catch(()=>{});}}
 else{movie.pause();delete movie.dataset.entry;movie.removeAttribute('src');movie.load();image.referrerPolicy='no-referrer';if(image.getAttribute('src')!==src)image.src=src;image.alt=tr(p.p,p.u);}
 $('photoTitle').textContent=tr(p.p,p.u);$('photoDescription').textContent=tr(p.dp,p.du);if(p.preview)$('photoDescription').textContent+=' · '+tr('Zdjęcie poglądowe: Max Vakhtbovych / Pexels.','Демонстраційне фото: Max Vakhtbovych / Pexels.');
 $('photoProjectCount').textContent=(p.preview?tr('Inspiracja ','Ідея '):tr('Realizacja ','Робота '))+(photoProject+1)+' / '+projectData.length;
 $('photoIndex').textContent=(isMovie?tr('Film ','Відео '):tr('Zdjęcie ','Фото '))+(photoCurrent+1)+' / '+count;
 const dots=$('photoDots');
 if(dots.childElementCount!==count){
  dots.replaceChildren(...p.photos.map((_,i)=>{
   const b=document.createElement('button');b.type='button';b.className='photo-dot';b.onclick=()=>renderPhoto(i);return b;
  }));
 }
 [...dots.children].forEach((b,i)=>{
  b.setAttribute('aria-label',(/\.mp4$/i.test(p.photos[i])?tr('Film ','Відео '):tr('Zdjęcie ','Фото '))+(i+1)+' / '+count);
  if(i===photoCurrent)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current');
 });
 $('photoPrev').disabled=count<2&&projectData.length<2;$('photoNext').disabled=count<2&&projectData.length<2;
 const fb=$('photoFacebook');fb.hidden=true;fb.removeAttribute('href');const source=$('photoSource');source.hidden=!p.preview;if(p.preview){source.href=p.source;source.setAttribute('aria-label',tr('Źródło zdjęcia: Pexels','Джерело фото: Pexels'));return;}else source.removeAttribute('href');
 const projectFacebookUrl=p.facebookUrl||'https://www.facebook.com/share/1Gb2gmWPMG/?mibextid=wwXIfr';
 $('photoFacebookTitle').textContent='Facebook';
 fb.setAttribute('aria-label',p.facebookUrl?tr('Zobacz post na Facebooku','Переглянути допис у Facebook'):tr('Profil TZ TEAM na Facebooku','Сторінка TZ TEAM у Facebook'));fb.title=fb.getAttribute('aria-label');
 $('photoFacebookMeta').textContent=p.facebookUrl?'TZ TEAM · Facebook':tr('Profil firmy','Профіль компанії');
 try{const link=new URL(projectFacebookUrl);if(link.protocol==='https:'&&['facebook.com','www.facebook.com','m.facebook.com','fb.watch'].includes(link.hostname)){fb.href=link.href;fb.hidden=false}}catch(e){}
 $('photoPrev').setAttribute('aria-label',photoCurrent===0?tr('Poprzednia realizacja — ostatnie zdjęcie','Попередня робота — останнє фото'):tr('Poprzednie zdjęcie','Попереднє фото'));
 $('photoNext').setAttribute('aria-label',photoCurrent===count-1?tr('Następna realizacja — pierwsze zdjęcie','Наступна робота — перше фото'):tr('Następne zdjęcie','Наступне фото'));
}
document.querySelectorAll('#realizacje [data-project]').forEach(btn=>btn.addEventListener('click',()=>{photoProject=Number(btn.dataset.project);$('photoDialog').showModal();pauseProcess();renderPhoto(Number(btn.dataset.photo||0));$('photoClose').focus({preventScroll:true})}));
$('photoMovie').addEventListener('error',()=>{const movie=$('photoMovie'),fallback=processVideo.dataset.fallback;if(!movie.hidden&&movie.getAttribute('src')&&movie.getAttribute('src')!==fallback){movie.src=fallback;movie.play().catch(()=>{})}});
$('photoDialog').addEventListener('close',()=>{const movie=$('photoMovie');movie.pause();delete movie.dataset.entry;movie.removeAttribute('src');movie.load();syncProcessPlayback()});
$('photoClose').onclick=()=>$('photoDialog').close();$('photoPrev').onclick=()=>moveGallery(-1);$('photoNext').onclick=()=>moveGallery(1);
$('photoProjectPrev').onclick=()=>movePhotoProject(-1);$('photoProjectNext').onclick=()=>movePhotoProject(1);
$('photoDialog').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();moveGallery(e.key==='ArrowRight'?1:-1)}});
$('photoDialog').addEventListener('click',e=>{if(e.target===$('photoDialog')){const rect=e.target.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)e.target.close()}});
let swipeStart=null;
document.querySelector('#photoDialog .photo-stage').addEventListener('touchstart',e=>{if(e.target.closest('.photo-overlay')||e.target.closest('video')){swipeStart=null;return;}if(e.touches.length===1)swipeStart={x:e.touches[0].clientX,y:e.touches[0].clientY};else swipeStart=null},{passive:true});
document.querySelector('#photoDialog .photo-stage').addEventListener('touchcancel',()=>{swipeStart=null},{passive:true});
document.querySelector('#photoDialog .photo-stage').addEventListener('touchend',e=>{if(!swipeStart)return;const dx=e.changedTouches[0].clientX-swipeStart.x,dy=e.changedTouches[0].clientY-swipeStart.y;swipeStart=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)moveGallery(dx<0?1:-1)},{passive:true});

// Exactly one category expanded; closing does not reset input values.
function openCategory(id){
 categoryIds.forEach(key=>{$(key).open=key===id});
}
categoryIds.forEach(id=>{
 const category=$(id),summary=category.querySelector('summary');
 summary.addEventListener('click',e=>{
  e.preventDefault();
  openCategory(category.open?null:id);
 });
});
// The informational service labels never navigate. The calculator CTA scrolls
// only on deliberate activation, without leaving a fragment in the address.
document.querySelectorAll('.hero .cta a[href="#kalkulator"]').forEach(link=>{
 link.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  $('kalkulator').scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
 });
});

// Optional room geometry helper. Only applies values after confirmation.
function roomAreas(l,w,h,o=0){
 if(![l,w,h,o].every(Number.isFinite)||l<=0||w<=0||h<=0||o<0)return null;
 const gross=2*(l+w)*h, floor=Math.round(l*w*100)/100,walls=Math.round((gross-o)*100)/100;
 if(o>gross||floor<=0||floor>100||walls<0||walls>400)return null;
 return {floor,walls};
}
const areaFields=['areaLength','areaWidth','areaHeight','areaOpenings','areaDoorWidth'];
const areaFormatFields=['areaFloorFormat','areaWallFormat','areaCeilingWork','areaPerimeterWork'];
const areaFormatIds=publicPrices.filter(x=>x.category==='tile'&&x.baseTile).map(x=>x.id);
function tileAreaQuantities(a,floorFormat,wallFormat,allowed){
 const quantities={};
 if(!a)return quantities;
 for(const [id,area] of [[floorFormat,a.floor],[wallFormat,a.walls],[$('areaCeilingWork').value,a.floor],[$('areaPerimeterWork').value,Math.max(0,2*(areaNumber('areaLength')+areaNumber('areaWidth'))-(Number($('areaDoorWidth').value.replace(',','.'))||0))]])if(publicPriceById.has(id)&&area>0)quantities[id]=Math.round(((quantities[id]||0)+area)*100)/100;
 return quantities;
}
function areaNumber(id){const v=$(id).value.trim().replace(',','.');return v===''?((id==='areaOpenings'||id==='areaDoorWidth')?0:NaN):/^\d+(?:\.\d*)?$|^\.\d+$/.test(v)?Number(v):NaN}
function previewArea(){
 const quick=Object.prototype.hasOwnProperty.call(quickLabels,$('quickRoom').value),tileQuick=quick&&$('quickRoom').value==='tile',wallQuick=quick&&$('quickRoom').value==='walls';
 $('areaDialog').dataset.mode=wallQuick?'walls':quick?'quick':'detail';
 $('areaFloorLabel').textContent=tileQuick?tr('Powierzchnia okładziny','Площа облицювання'):tr('Podłoga','Підлога');
 $('areaExplain').textContent=tileQuick?tr('Podaj dwa wymiary prostokątnej powierzchni pod płytki (ściana lub podłoga).','Вкажіть два розміри прямокутної поверхні під плитку (стіна або підлога).'):quick?tr('Podaj długość i szerokość prostokątnego pomieszczenia. Wynik zostanie wpisany do szybkiej wyceny.','Вкажіть довжину і ширину прямокутного приміщення. Площа підставиться у швидкий розрахунок.'):tr('Dla prostokątnego pomieszczenia. Odlicz opcjonalnie powierzchnię drzwi i okien w strefie płytek.','Для прямокутної кімнати. За потреби відніміть площу дверей та вікон у зоні плитки.');
 $('areaApplyLabel').textContent=quick?tr('Zastosuj powierzchnię','Застосувати площу'):tr('Zastosuj do wybranych prac','Застосувати до вибраних робіт');
 const values=areaFields.map(areaNumber);
 if(wallQuick){const a=roomAreas(...values),valid=Boolean(a&&a.walls>=1&&a.walls<=500);$('areaExplain').textContent=tr('Podaj długość, szerokość, wysokość i opcjonalnie powierzchnię otworów.','Вкажіть довжину, ширину, висоту та за потреби площу прорізів.');$('areaFloor').textContent=a?nf.format(a.floor)+' m²':'—';$('areaWalls').textContent=a?nf.format(a.walls)+' m²':'—';$('areaApply').disabled=!valid;$('areaError').textContent=!valid&&['areaLength','areaWidth','areaHeight'].every(id=>$(id).value.trim())?tr('Sprawdź wymiary.','Перевірте розміри.'):'';return valid?a:null;}
 if(quick){
  const [l,w]=values,floor=Math.round(l*w*100)/100,valid=Number.isFinite(l)&&Number.isFinite(w)&&l>0&&w>0&&floor>=1&&floor<=500;
  $('areaFloor').textContent=valid?nf.format(floor)+' m²':'—';$('areaWalls').textContent='—';$('areaApply').disabled=!valid;
  $('areaError').textContent=!valid&&$('areaLength').value.trim()&&$('areaWidth').value.trim()?tr('Podaj prawidłowe wymiary. Powierzchnia: 1–500 m².','Вкажіть коректні розміри. Площа: 1–500 м².'):'';
  return valid?{floor,perimeter:2*(l+w)}:null;
 }
 const a=roomAreas(...values);const perimeter=2*(values[0]+values[1]);const door=values[4];const validPerimeter=Number.isFinite(door)&&door>=0&&door<=perimeter;$('areaPerimeter').textContent=a&&validPerimeter?nf.format(perimeter-door)+' mb':'—';
 $('areaFloor').textContent=a?a.floor+' m²':'—';$('areaWalls').textContent=a?a.walls+' m²':'—';$('areaApply').disabled=!a||!validPerimeter||!Object.keys(tileAreaQuantities(a,...areaFormatFields.map(id=>$(id).value),areaFormatIds)).length;
 $('areaError').textContent=(!a||!validPerimeter)&&['areaLength','areaWidth','areaHeight'].every(id=>$(id).value.trim())?tr('Sprawdź wymiary i otwory. Limity: podłoga 100 m², ściany 400 m².','Перевірте розміри та прорізи. Межі: підлога 100 м², стіни 400 м².'):'';
 return a;
}
$('areaOpen').onclick=()=>{previewArea();$('areaDialog').showModal()};
$('areaClose').onclick=()=>$('areaDialog').close();
$('areaForm').addEventListener('input',previewArea);
$('areaForm').addEventListener('change',previewArea);
$('areaForm').addEventListener('submit',e=>{e.preventDefault();const a=previewArea();if(!a||$('areaApply').disabled)return;if(Object.prototype.hasOwnProperty.call(quickLabels,$('quickRoom').value)){templateState.kind=$('quickRoom').value;templateState.geometry=$('quickRoom').value==='walls'?null:a;$('quickArea').value=String($('quickRoom').value==='walls'?a.walls:a.floor);calculate();saveCalc();$('areaDialog').close();return;}const quantities=tileAreaQuantities(a,...areaFormatFields.map(id=>$(id).value),areaFormatIds);if(!Object.keys(quantities).length)return;const changed=Object.keys(quantities).some(id=>val(id,0,2000)>0&&Math.abs(val(id,0,2000)-quantities[id])>0.001);if(changed&&!window.confirm(tr('Zastąpić wcześniej wpisane ilości wybranych prac? Pozostałe prace pozostaną bez zmian.','Замінити раніше введені кількості вибраних робіт? Інші роботи залишаться без змін.')))return;for(const [id,n] of Object.entries(quantities))$(id).value=String(n);const first=publicPriceById.get(Object.keys(quantities)[0]);openCategory(first.cat);$('prices-'+first.category).open=true;calculate();saveCalc();$('areaDialog').close()});
const calcKey='tzteam-calculator-real-prices-v2';
function calcInputs(){return [...form.querySelectorAll('input[data-numeric],input[type=radio],input[type=checkbox],#quickArea')]}
function isCalcDirty(){return roomDrafts.length>0||$('quickRoom').value!==''||$('quickArea').value.trim()!==''||calcInputs().some(x=>x.hasAttribute('data-numeric')?x.value.trim()!=='':x.type==='checkbox'&&x.checked)||areaFields.some(id=>$(id).value.trim()!=='')||areaFormatFields.some(id=>$(id).value!=='none')}
function syncReset(){const detailDirty=roomDrafts.length>0||$('quickRoom').value!==''||$('quickArea').value.trim()!==''||publicPrices.some(x=>{const el=$(x.id);return el.type==='checkbox'?el.checked:el.value.trim()!==''})||areaFields.some(id=>$(id).value.trim()!=='')||areaFormatFields.some(id=>$(id).value!=='none');$('resetAll').disabled=!detailDirty;$('resetAll').hidden=!detailDirty;}
let calcSaveTimer=null,lastSavedCalc;
function queueCalcSave(){
 syncReset();
 clearTimeout(calcSaveTimer);calcSaveTimer=setTimeout(saveCalc,180);
}
function saveCalc(){
 clearTimeout(calcSaveTimer);calcSaveTimer=null;
 const dirty=isCalcDirty();
 const values=calcInputs().map(x=>(x.hasAttribute('data-numeric')||x.id==='quickArea')?{id:x.id,value:x.value}:{id:x.id,name:x.name,value:x.value,checked:x.checked});
 [...areaFields,...areaFormatFields].forEach(id=>values.push({id,value:$(id).value}));
 const serialized=(dirty||form.querySelector('[name=property]:checked')?.value==='old')?JSON.stringify({version:6,mode:'unified',room:$('quickRoom').value,values,template:templateState,roomDrafts,activeRoomId,roomSerial}):null;
 let savedOk=true;try{if(serialized!==lastSavedCalc){if(serialized!==null)localStorage.setItem(calcKey,serialized);else localStorage.removeItem(calcKey);lastSavedCalc=serialized}}catch(e){savedOk=false}
 syncReset();$('calcSaved').textContent=dirty&&savedOk?tr('Zapisano na tym urządzeniu','Збережено на цьому пристрої'):'';
}
function restoreCalc(){
 try{const saved=JSON.parse(localStorage.getItem(calcKey)||'[]'),values=Array.isArray(saved)?saved:[3,4,5,6].includes(saved?.version)?saved.values:null;if(!Array.isArray(values))return;if(!Array.isArray(saved)){if(Object.prototype.hasOwnProperty.call(quickLabels,saved.room)&&(saved.version>=4||saved.room!=='bath'||values.some(v=>v.id==='quickArea'&&String(v.value||'').trim())))$('quickRoom').value=saved.room;setCalcMode(saved.mode,{persist:false,recalculate:false});}calcInputs().forEach(x=>{const v=values.find(y=>y&&((x.id&&y.id===x.id)||(!x.id&&y.name===x.name&&y.value===x.value)));if(!v)return;if(x.hasAttribute('data-numeric')||x.id==='quickArea'){if(typeof v.value==='string'&&v.value.length<=20)x.value=v.value}else if(typeof v.checked==='boolean')x.checked=v.checked});areaFields.forEach(id=>{const v=values.find(y=>y&&y.id===id);if(v&&typeof v.value==='string'&&v.value.length<=20)$(id).value=v.value});areaFormatFields.forEach(id=>{const v=values.find(y=>y&&y.id===id);if(v&&[...$(id).options].some(o=>o.value===v.value)&&!(saved.version===3&&v.value==='price2026-tile-01'&&!areaFields.some(key=>$(key).value.trim())))$(id).value=v.value});if(saved.version>=5&&saved.template&&typeof saved.template.applied==='object'&&Array.isArray(saved.template.blocked)){templateState={...freshTemplate(),...saved.template};if(saved.version===6){roomDrafts=Array.isArray(saved.roomDrafts)?saved.roomDrafts.filter(d=>d&&d.values&&d.template&&/^\d+$/.test(d.id)):[];activeRoomId=String(saved.activeRoomId||'1');roomSerial=Math.max(Number(saved.roomSerial)||1,Number(activeRoomId)||1,...roomDrafts.map(d=>Number(d.id)||1));}else if(saved.room==='walls'){const previous=templateState.applied['price2026-painting-01']?.amount||templateQuantity('price2026-painting-01');if(previous>=1&&previous<=500){$('quickArea').value=String(previous);templateState.geometry=null;templateState.signature=JSON.stringify(['walls',previous,form.querySelector('[name=property]:checked')?.value||'new',null]);}}}else if(saved.mode==='detail'){$('quickRoom').value='';$('quickArea').value='';}else if(saved.mode==='quick'){templateState.kind=$('quickRoom').value;templateState.blocked=publicPrices.filter(p=>templateQuantity(p.id)>0).map(p=>p.id);}}catch(e){}
}
form.addEventListener('input',queueCalcSave);form.addEventListener('change',saveCalc);
$('areaForm').addEventListener('input',queueCalcSave);$('areaForm').addEventListener('change',saveCalc);
window.addEventListener('pagehide',saveCalc);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveCalc()});
document.querySelectorAll('[data-reset]').forEach(btn=>btn.addEventListener('click',saveCalc));
$('resetAll').onclick=()=>{if(!isCalcDirty()||!window.confirm(tr('Wyczyścić wszystkie wybrane prace i wymiary?','Очистити всі роботи та введені розміри?')))return;const mode=form.dataset.calcMode,property=form.querySelector('[name=property]:checked')?.value||'new';roomDrafts=[];activeRoomId='1';roomSerial=1;templateState=freshTemplate();if($('workCatalog').open)$('workCatalog').close();setCatalogOpen(false);form.reset();form.querySelectorAll('[name=property]').forEach(x=>x.checked=x.value===property);$('quickRoom').value='';$('areaForm').reset();openCategory(null);form.querySelectorAll('.price-group').forEach(x=>x.open=false);setCalcMode(mode,{persist:false});saveCalc()};

/* Catalog-first calculator: the existing price inputs remain the single source of truth. */
let shopState=null;
function setupShopUI(){
 const section=$('kalkulator'),fields=form.querySelector('.quick-fields'),property=form.querySelector('.property-type'),result=section.querySelector('.result');
 // Resolve every reference while it is attached to the document. append(null) creates visible text.
 const areaHost=$('catalogAreaHost'),selectedTitle=$('selectedTitle'),assumptions=$('catalogAssumptions'),selected=$('selectedWorks'),empty=$('selectedEmpty'),roomChips=$('roomChips'),next=$('templateNext'),reset=$('resetAll');
 if([fields,property,result,areaHost,selectedTitle,assumptions,selected,empty,roomChips,next,reset].some(n=>!n))throw new Error('Calculator layout is incomplete');
 section.classList.add('shop-calculator','guided-calculator');
 const roomTools=document.createElement('div');roomTools.id='shopRoomTools';
 const picker=document.createElement('select');picker.id='shopRoomPicker';picker.hidden=true;picker.onchange=()=>switchRoom(picker.value);
 const roomDelete=document.createElement('button');roomDelete.id='shopRoomDelete';roomDelete.type='button';roomDelete.hidden=true;roomDelete.textContent='×';roomDelete.onclick=()=>{if(window.confirm(tr('Usunąć to pomieszczenie?','Видалити це приміщення?')))deleteRoom(activeRoomId);};
 roomTools.append(picker,roomDelete,roomChips);
 const top=document.createElement('div');top.id='shopTop';
 const quick=document.createElement('section');quick.id='shopQuick';
 const label=document.createElement('h3');label.id='shopQuickTitle';
 quick.append(label,fields);
 fields.querySelector('.quick-room-card:not([data-quick-room])')?.remove();
 const manual=document.createElement('details');manual.id='shopCatalog';
 manual.innerHTML='<summary><span id="shopManualTitle"></span><span class="shop-chevron" aria-hidden="true">+</span></summary><div class="shop-manual-body"><input id="shopSearch" type="search" autocomplete="off"><div id="shopFilters" role="group"></div><label class="shop-pick-label" for="shopWorkPicker" id="shopWorkLabel"></label><select id="shopWorkPicker"></select><div id="shopRows"></div></div>';
 const basket=document.createElement('details');basket.id='shopBasket';
 const summary=document.createElement('summary');summary.append(selectedTitle);const hint=document.createElement('small');hint.id='shopBasketHint';summary.append(hint);basket.append(summary,assumptions,selected,empty);
 const actions=document.createElement('div');actions.id='shopActions';actions.append(next,reset);
 // Attach containers before any subsequent ID lookups.
 property.after(top,roomTools,quick,manual,basket,actions);
 quick.append(areaHost);
 const expl=document.createElement('p');expl.id='shopQuickHint';quick.append(expl);
 shopState={filter:'walls',key:'',open:new Set(),room:activeRoomId,pick:''};
 $('shopWorkPicker').onchange=()=>{
  shopState.pick=$('shopWorkPicker').value;shopState.key='';calculate();
  const row=$('shopRows').querySelector('.shop-row');const p=publicPriceById.get(shopState.pick);
  if(p&&!workChosen(p)&&p.priceMode!=='percent'){shopState.open.add(p.id);calculate();row?.querySelector('input')?.focus({preventScroll:true});}
 };
 $('shopSearch').addEventListener('input',e=>{e.stopPropagation();shopState.pick='';calculate();});
 next.addEventListener('click',()=>{manual.open=false;basket.open=false;},{capture:true});
 reset.addEventListener('click',()=>{if(!isCalcDirty()){shopState.open.clear();shopState.filter='walls';shopState.pick='';shopState.key='';$('shopSearch').value='';manual.open=false;basket.open=false;calculate();}});
}
function shopCommit(p,value){
 const x=$(p.id);if(p.priceMode==='percent')x.checked=Boolean(value);else x.value=value;
 x.dispatchEvent(new Event('input',{bubbles:true}));saveCalc();
}
function renderShop(activeRows,property){
 if(!shopState)return;
 if(shopState.room!==activeRoomId){shopState.room=activeRoomId;shopState.pick='';shopState.open.clear();}
 const search=$('shopSearch'),query=search.value.trim(),host=$('shopRows'),filters=$('shopFilters'),picker=$('shopWorkPicker');
 const kind=$('quickRoom').value;
 $('shopQuickTitle').textContent=tr('Co chcesz wyremontować?','Що потрібно відремонтувати?');
 $('shopManualTitle').textContent=tr('Wybierz konkretne prace','Обрати окремі роботи');
 $('shopQuickHint').textContent=kind?tr('Typowy zakres prac. Możesz zmienić ilości i usunąć pozycje poniżej.','Типовий набір робіт. Кількість і склад можна змінити нижче.')+($('catalogAssumptions').textContent?' '+$('catalogAssumptions').textContent:''):'';
 $('shopQuickHint').hidden=!kind;
 $('shopWorkLabel').textContent=tr('Rodzaj pracy','Вид роботи');
 search.placeholder=tr('Szukaj pracy…','Знайти роботу…');search.setAttribute('aria-label',search.placeholder);
 filters.setAttribute('aria-label',tr('Kategorie prac','Категорії робіт'));
 const filterKey=JSON.stringify([lang,shopState.filter,Boolean(query)]);
 if(filters.dataset.key!==filterKey){
  filters.dataset.key=filterKey;filters.replaceChildren(...workFilters.slice(1).map(f=>{
   const btn=document.createElement('button');btn.type='button';btn.textContent=tr(f[1],f[2]);btn.setAttribute('aria-pressed',String(!query&&shopState.filter===f[0]));
   btn.onclick=()=>{shopState.filter=f[0];shopState.pick='';search.value='';calculate();};return btn;
  }));
 }
 const matches=publicPrices.filter(p=>workMatches(p,query,query?'all':shopState.filter,property));
 if(!matches.some(p=>p.id===shopState.pick))shopState.pick='';
 const optionKey=JSON.stringify([lang,property,query,shopState.filter,matches.map(p=>[p.id,workChosen(p)])]);
 if(picker.dataset.key!==optionKey){
  picker.dataset.key=optionKey;const first=document.createElement('option');first.value='';first.textContent=matches.length?tr('Wybierz pracę…','Оберіть роботу…'):tr('Brak wyników','Нічого не знайдено');
  picker.replaceChildren(first,...matches.map(p=>{const o=document.createElement('option');o.value=p.id;o.textContent=tr(p.pl,p.uk)+(workChosen(p)?' ✓':'')+' · '+rateLabel(p);return o;}));
 }
 picker.value=shopState.pick;
 const p=publicPriceById.get(shopState.pick),key=JSON.stringify([lang,property,activeRoomId,shopState.pick]);
 if(shopState.key!==key){
  shopState.key=key;host.replaceChildren();
  if(p){
   const row=document.createElement('div');row.className='shop-row';row.dataset.work=p.id;
   const info=document.createElement('div');info.className='shop-copy';const name=document.createElement('strong'),rate=document.createElement('small');name.textContent=tr(p.pl,p.uk);rate.textContent=rateLabel(p);info.append(name,rate);
   const toggle=document.createElement('button');toggle.type='button';toggle.className='shop-toggle';row.append(info,toggle);
   const editor=document.createElement('div');editor.className='shop-editor';
   if(p.priceMode!=='percent'){
    const input=document.createElement('input');input.type='text';input.inputMode=$(p.id).dataset.step==='1'?'numeric':'decimal';input.autocomplete='off';input.enterKeyHint='done';input.maxLength=12;input.placeholder='0';input.setAttribute('aria-label',tr(p.pl,p.uk)+' · '+tr('Ilość','Кількість'));
    input.addEventListener('input',e=>{e.stopPropagation();shopCommit(p,input.value);});
    input.addEventListener('change',e=>e.stopPropagation());
    input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();input.blur();}});
    const unit=document.createElement('small');unit.textContent=lang==='ua'?(unitUA[p.unit]||p.unit):p.unit;editor.append(input,unit);
   }
   const cost=document.createElement('strong');cost.className='shop-cost';editor.append(cost);row.append(editor);
   toggle.onclick=()=>{const x=$(p.id);if(p.priceMode==='percent')shopCommit(p,!x.checked);else if(workChosen(p)||x.value.trim()!==''){shopState.open.delete(p.id);shopCommit(p,'');}else editor.querySelector('input')?.focus();};
   host.append(row);
  }
 }
 if(p){
  const row=host.querySelector('.shop-row'),x=$(p.id),r=activeRows.find(r=>r.id===p.id),invalid=x.getAttribute('aria-invalid')==='true',chosen=workChosen(p);
  const toggle=row.querySelector('.shop-toggle'),editor=row.querySelector('.shop-editor'),input=editor.querySelector('input');
  toggle.textContent=chosen||invalid?'×':'+';toggle.setAttribute('aria-label',tr(chosen||invalid?'Usuń ':'Dodaj ',chosen||invalid?'Видалити ':'Додати ')+tr(p.pl,p.uk));
  editor.hidden=p.priceMode==='percent'&&!chosen;row.classList.toggle('is-selected',chosen);
  if(input){if(document.activeElement!==input)input.value=x.value;input.setAttribute('aria-invalid',String(invalid));}
  row.querySelector('.shop-cost').textContent=invalid?tr('Sprawdź ilość','Перевірте кількість'):!r?'—':r.lo===null?tr('Do wyceny','Уточнюється'):amountText(r.lo,r.hi);
 }
 const roomPicker=$('shopRoomPicker'),roomList=[...roomDrafts,snapshotRoom()].sort((a,b)=>Number(a.id)-Number(b.id)),roomKey=JSON.stringify([lang,roomList.map(d=>[d.id,d.kind,d.area])]);
 roomPicker.hidden=roomList.length<2;$('shopRoomDelete').hidden=roomList.length<2;$('shopRoomTools').hidden=roomList.length<2;
 $('shopRoomDelete').setAttribute('aria-label',tr('Usuń bieżące pomieszczenie','Видалити поточне приміщення'));
 roomPicker.setAttribute('aria-label',tr('Pomieszczenie','Приміщення'));
 if(roomPicker.dataset.key!==roomKey){roomPicker.dataset.key=roomKey;roomPicker.replaceChildren(...roomList.map((d,i)=>{const o=document.createElement('option');o.value=d.id;o.textContent=(i+1)+'. '+roomName(d)+(d.area&&Number.isFinite(Number(d.area.replace(',','.')))?' · '+nf.format(Number(d.area.replace(',','.')))+' m²':'');return o;}));}roomPicker.value=activeRoomId;
 $('resetAll').textContent=tr('Wyczyść','Скинути');$('shopBasketHint').textContent=tr('Edytuj ›','Редагувати ›');
}

setupUnifiedUI();setupShopUI();restoreCalc();calculate();saveCalc();


 // Service-area information, with direct navigation to existing sections.
 $('locationOpen').onclick=()=>{$('locationDialog').showModal()};
 $('locationClose').onclick=()=>$('locationDialog').close();
 function locationNavigate(id){
  $('locationDialog').close();
  const target=$(id),reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({behavior:reduced?'auto':'smooth',block:'start'});
 }
 $('locationCalc').onclick=()=>locationNavigate('kalkulator');
 $('locationContact').onclick=()=>locationNavigate('kontakt');
 $('locationDialog').addEventListener('click',e=>{
  if(e.target!==$('locationDialog'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close();
 });


 // Unified consent and measurement. No provider scripts load until permitted AND configured.
 const metaValue=name=>document.querySelector('meta[name="'+name+'"]').content.trim();
 const metaId=metaValue('tz-meta-pixel'),gaId=metaValue('tz-ga4'),adsId=metaValue('tz-google-ads');
 const consentKey='tz-privacy-v2',sourceKey='tz-campaign-v1';
 let analytics=false,marketing=false,pixelStarted=false,googleStarted=false,gaStarted=false,adsStarted=false,consentBannerTimer=null;
 const tracked={meta:new Set(),ga:new Set()};
 let lastGoogleConsent='',lastGaMarketing=null;
 const validGa=/^G-[A-Z0-9]+$/.test(gaId),validAds=/^AW-\d+$/.test(adsId);
 const denied={ad_storage:'denied',analytics_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
 window.dataLayer=window.dataLayer||[];
 function gtag(){window.dataLayer.push(arguments)}
 gtag('consent','default',denied);
 gtag('set','ads_data_redaction',true);
 function storedChoice(){
  try{const v=JSON.parse(localStorage.getItem(consentKey)||'null');return v&&typeof v.analytics==='boolean'&&typeof v.marketing==='boolean'&&Number.isFinite(v.at)&&Date.now()>=v.at&&Date.now()-v.at<180*86400000?v:null}catch(e){return null}
 }
 function campaignSource(){
  if(!marketing)return {};
  const q=new URLSearchParams(location.search),out={};
  for(const k of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term']){
   const v=q.get(k);if(v&&/^[a-zA-Z0-9_ .-]{1,120}$/.test(v))out[k]=v;
  }
  try{if(Object.keys(out).length)sessionStorage.setItem(sourceKey,JSON.stringify(out));else return JSON.parse(sessionStorage.getItem(sourceKey)||'{}')}catch(e){}
  return out;
 }
 function campaignLine(){const a=campaignSource();return Object.keys(a).length?'Źródło kampanii: '+Object.entries(a).map(([k,v])=>k+'='+v).join('; '):''}
 function startPixel(){
  if(!marketing||pixelStarted||!/^\d{5,25}$/.test(metaId))return;
  if(!window.fbq){
   const f=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)};
   f.push=f;f.loaded=true;f.version='2.0';f.queue=[];window.fbq=f;window._fbq=f;
   const script=document.createElement('script');script.async=true;script.src='https://connect.facebook.net/en_US/fbevents.js';document.head.appendChild(script);
  }
  pixelStarted=true;
  window.fbq('consent','grant');window.fbq('set','autoConfig',false,metaId);window.fbq('init',metaId);window.fbq('track','PageView');
 }
 function updateGoogleConsent(){
  const state={analytics_storage:analytics?'granted':'denied',ad_storage:marketing?'granted':'denied',ad_user_data:marketing?'granted':'denied',ad_personalization:marketing?'granted':'denied'};
  const key=JSON.stringify(state);if(key!==lastGoogleConsent){gtag('consent','update',state);lastGoogleConsent=key}
 }
 function startGoogle(){
  const ga=analytics&&validGa,ads=marketing&&validAds;
  if(!ga&&!ads)return;
  updateGoogleConsent();
  if(!googleStarted){
   googleStarted=true;gtag('js',new Date());
   const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(ga?gaId:adsId);document.head.appendChild(script);
  }
  if(ga&&!gaStarted){gaStarted=true;lastGaMarketing=marketing;gtag('config',gaId,{send_page_view:false,allow_google_signals:marketing,allow_ad_personalization_signals:marketing});gtag('event','page_view',{send_to:gaId})}
  if(ga&&gaStarted&&lastGaMarketing!==marketing){lastGaMarketing=marketing;gtag('config',gaId,{update:true,send_page_view:false,allow_google_signals:marketing,allow_ad_personalization_signals:marketing})}
  if(ads&&!adsStarted){adsStarted=true;gtag('config',adsId,{send_page_view:false})}
 }
 function trackSite(metaName,gaName,custom=false,params={}){
  if(marketing&&pixelStarted&&typeof window.fbq==='function')window.fbq(custom?'trackCustom':'track',metaName,params);
  if(analytics&&gaStarted)gtag('event',gaName,{...params,send_to:gaId});
 }
 function deleteCookies(test){
  const names=document.cookie.split(';').map(x=>x.trim().split('=')[0]).filter(test);
  const host=location.hostname;
  for(const n of names){
   document.cookie=n+'=; Max-Age=0; path=/';
   document.cookie=n+'=; Max-Age=0; path=/; domain='+host;
   if(host==='www.tzteam.pl'||host==='tzteam.pl')document.cookie=n+'=; Max-Age=0; path=/; domain=.tzteam.pl';
  }
 }
 function clearMarketing(){
  try{sessionStorage.removeItem(sourceKey)}catch(e){}
  if(pixelStarted&&window.fbq)window.fbq('consent','revoke');
  deleteCookies(n=>/^_fb[pc]$|^_gcl(?:_|$)|^_gac_/.test(n));
 }
 function chooseConsent(a,m){
  if(consentBannerTimer!==null){clearTimeout(consentBannerTimer);consentBannerTimer=null}
  const revoke=(analytics&&!a)||(marketing&&!m),loaded=googleStarted||pixelStarted;
  analytics=a;marketing=m;
  let saved=false;try{localStorage.setItem(consentKey,JSON.stringify({analytics:a,marketing:m,at:Date.now()}));saved=true}catch(e){}
  $('cookieBanner').hidden=true;if($('privacyDialog').open)$('privacyDialog').close();
  if(!marketing)clearMarketing();
  if(!analytics)deleteCookies(n=>/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(n));
  if(revoke&&googleStarted){
   updateGoogleConsent();
   if(gaStarted&&!a)window['ga-disable-'+gaId]=true;
  }
  if(revoke&&loaded&&saved){location.reload();return}
  if(gaStarted&&a)window['ga-disable-'+gaId]=false;
  if(pixelStarted&&m&&window.fbq)window.fbq('consent','grant');
  if(marketing){campaignSource();startPixel()}
  startGoogle();
 }
 function setupPrivacy(){
  const choice=storedChoice();analytics=choice?.analytics===true;marketing=choice?.marketing===true;
  $('cookieBanner').hidden=true;
  if(!marketing)clearMarketing();
  if(!analytics)deleteCookies(n=>/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(n));
  if(!choice)consentBannerTimer=setTimeout(()=>{consentBannerTimer=null;$('cookieBanner').hidden=false},3000);
  if(marketing){campaignSource();startPixel()}startGoogle();
 }
 $('cookieAccept').onclick=$('privacyAccept').onclick=()=>chooseConsent(true,true);
 $('cookieReject').onclick=$('privacyReject').onclick=()=>chooseConsent(false,false);
 $('privacySave').onclick=()=>chooseConsent($('consentAnalytics').checked,$('consentMarketing').checked);
 $('cookieMore').onclick=$('privacyOpen').onclick=()=>{$('consentAnalytics').checked=analytics;$('consentMarketing').checked=marketing;$('privacyDialog').showModal()};
 $('privacyClose').onclick=()=>$('privacyDialog').close();
 function trackOnce(metaName,gaName){
  if(marketing&&pixelStarted&&!tracked.meta.has(metaName)){tracked.meta.add(metaName);window.fbq('trackCustom',metaName)}
  if(analytics&&gaStarted&&!tracked.ga.has(gaName)){tracked.ga.add(gaName);gtag('event',gaName,{send_to:gaId})}
 }
 function trackCalculatorStart(){trackOnce('CalculatorStart','calculator_start')}
 function trackCalculator(){
  trackCalculatorStart();
  if(leadEstimate)trackOnce('EstimateCompleted','estimate_completed');
 }
 form.addEventListener('input',trackCalculator);
 form.addEventListener('change',trackCalculator);
 $('areaForm').addEventListener('submit',trackCalculator);
 $('resetAll').addEventListener('click',()=>{if(!leadEstimate){tracked.meta.clear();tracked.ga.clear()}});
 document.querySelectorAll('[data-calc-target],a[href="#kalkulator"],#locationCalc').forEach(el=>el.addEventListener('click',trackCalculatorStart));
 document.querySelectorAll('.project-detail,.project-cover').forEach(el=>el.addEventListener('click',()=>trackSite('ViewContent','portfolio_view',false,{content_category:'portfolio'})));
 document.querySelectorAll('#kontakt a,.review-link,#locationContact').forEach(el=>el.addEventListener('click',()=>trackSite('Contact','contact_click')));
 $('send').addEventListener('click',()=>{if(leadEstimate)trackSite('EstimateInquiryOpened','estimate_inquiry_opened',true)});
 // Email intent is emitted by the validated original submit handler.
 // Actual Lead / generate_lead / Google Ads conversion require confirmed receipt and real conversion label.
 setupPrivacy();


 // Detail UX: explicit quantity reuse, category summaries and contextual sticky estimate.
 const detailBar=document.createElement('button');
 detailBar.type='button';detailBar.id='detailFloatingTotal';detailBar.hidden=true;
 detailBar.innerHTML='<span><small id="detailFloatingLabel"></small><strong id="detailFloatingAmount"></strong></span><span id="detailFloatingAction"></span>';
 $('kalkulator').append(detailBar);
 detailBar.addEventListener('click',()=>{if(leadEstimate) $('details').scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
 let reuseSource=null;
 const reuse=document.createElement('div');reuse.className='detail-reuse';reuse.hidden=true;
 const reuseText=document.createElement('span'),reuseCancel=document.createElement('button');reuseCancel.type='button';reuse.append(reuseText,reuseCancel);
 form.querySelector('.property-type').after(reuse);
 reuseCancel.addEventListener('click',()=>{reuseSource=null;updateDetailUX()});
 for(const x of publicPrices){
  const input=$(x.id);if(!input||input.type==='checkbox')continue;
  const field=input.closest('.price-field');if(!field)continue;
  const wrap=document.createElement('span');wrap.className='detail-quantity';input.before(wrap);wrap.append(input);
  const unit=document.createElement('small');unit.className='detail-quantity-unit';unit.textContent=x.unit;wrap.append(unit);
  if(x.unit==='m²'){
   const btn=document.createElement('button');btn.type='button';btn.className='detail-reuse-btn';btn.hidden=true;field.append(btn);
   btn.addEventListener('click',e=>{e.preventDefault();if(reuseSource&&reuseSource!==input&&readNumber(reuseSource)>0&&input.value.trim()===''){input.value=String(readNumber(reuseSource));input.dispatchEvent(new Event('input',{bubbles:true}));saveCalc()}else{reuseSource=reuseSource===input?null:input;updateDetailUX()}});
  }
 }
 function updateFloatingDetail(){
  const calc=$('kalkulator').getBoundingClientRect(),result=$('details').getBoundingClientRect(),height=window.innerHeight;
  const keyboard=window.visualViewport&&window.visualViewport.height<height*.75;
  const show=Boolean(leadEstimate&&!keyboard&&calc.top<height*.65&&calc.bottom>100&&result.top>height*.8&&($('shopCatalog').open||$('shopBasket').open)&&!['modal','leadDialog','areaDialog'].some(id=>$(id).open));
  detailBar.hidden=!show;document.documentElement.classList.toggle('detail-floating-visible',show);
 }
 function updateDetailUX(){
  const detail=false;
  if(reuseSource&&(!detail||reuseSource.disabled||!Number.isFinite(readNumber(reuseSource))||readNumber(reuseSource)<=0||reuseSource.getAttribute('aria-invalid')==='true'))reuseSource=null;
  reuse.hidden=!reuseSource||!detail;
  if(reuseSource){reuseText.textContent=tr('Użyj powierzchni: ','Підставити площу: ')+nf.format(readNumber(reuseSource))+' m²';reuseCancel.textContent=tr('Anuluj','Скасувати')}
  for(const x of publicPrices){
   const input=$(x.id),field=input.closest('.price-field');if(!field)continue;
   const filled=!input.disabled&&(input.type==='checkbox'?input.checked:input.value.trim()!==''&&readNumber(input)>0);
   field.classList.toggle('has-quantity',filled);
   const unit=field.querySelector('.detail-quantity-unit');if(unit)unit.textContent=lang==='ua'?(unitUA[x.unit]||x.unit):x.unit;
   const btn=field.querySelector('.detail-reuse-btn');if(btn){const target=Boolean(reuseSource&&reuseSource!==input&&input.value.trim()===''&&!input.disabled);btn.hidden=!detail||!(target||(filled&&input.getAttribute('aria-invalid')!=='true'));btn.textContent=target?tr('Wstaw ','Підставити ')+nf.format(readNumber(reuseSource))+' m²':reuseSource===input?tr('Anuluj','Скасувати'):tr('Użyj tej powierzchni','Використати площу');}
  }
  for(const id of categoryIds){const el=$(id),count=publicPrices.filter(x=>x.cat===id&&!$(x.id).disabled&&($(x.id).type==='checkbox'?$(x.id).checked:readNumber($(x.id))>0)).length;el.classList.toggle('has-works',count>0);let badge=el.querySelector('.detail-category-count');if(!badge){badge=document.createElement('small');badge.className='detail-category-count';el.querySelector('.v12-name').append(badge)}badge.textContent=count?tr('Pozycje: ','Робіт: ')+count:'';const clear=el.querySelector('[data-reset]');if(clear)clear.hidden=![...el.querySelectorAll('input')].some(i=>!i.disabled&&(i.type==='checkbox'?i.checked:i.value.trim()!==''));}
  $('detailFloatingLabel').textContent=tr('Szacunkowy koszt · ','Орієнтовна вартість · ')+(leadEstimate?.rows.length||0)+tr(' poz.',' робіт');
  $('detailFloatingAmount').textContent=leadEstimate?.total||'—';$('detailFloatingAction').textContent=tr('Zobacz wycenę ›','До підсумку ›');
  updateFloatingDetail();
 }
 window.addEventListener('scroll',updateFloatingDetail,{passive:true});window.addEventListener('resize',updateFloatingDetail);window.visualViewport?.addEventListener('resize',updateFloatingDetail);
 for(const id of ['modal','leadDialog','areaDialog']){const dialog=$(id);dialog.addEventListener('close',updateFloatingDetail);new MutationObserver(updateFloatingDetail).observe(dialog,{attributes:true,attributeFilter:['open']})}

 var detailUXReady=true;
 // Polish on first visit; preserve the visitor's explicit language choice.
 let initialLanguage='pl';
 try{if(localStorage.getItem('tz-lang')==='ua')initialLanguage='ua';}catch(e){}
 setLang(initialLanguage);
