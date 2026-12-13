import {
  app,
  state,
  active,
  save,
  changeType,
  remove,
  reset,
  surface,
  toggle,
  resize,
  override,
} from "./state";
import {
  estimate,
  prices,
  price,
  selected,
  geometry,
  number,
  totalLabel,
  defaults,
  validQuantity,
  matches,
  unit,
  format,
  amount,
  rate,
  surfaceOn,
} from "./cost";
import panel from "./panel.html";
import css from "./style.css";
import { names, kits } from "./labels";
import { icon } from "./icons";
window.TZCalculator = {
  mount(host, callbacks) {
    host.closest("#kalkulator").querySelector(".c19-title p").hidden = true;
    host.innerHTML =
      '<div class="c20-contact"><button id="write" class="c20-primary"></button><button id="chat" class="c20-messenger">Messenger</button></div>';
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<style>" + css + "</style>" + panel;
    const $ = (s) => root.querySelector(s) || host.querySelector(s);
    const t = (pl, ua) => (app.lang === "ua" ? ua : pl);
    const name = (k) => t(...names[k]);
    const esc = (v) =>
      String(v ?? "").replace(/[&<>"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
    const btn = (action, text, on) =>
      '<button data-act="' +
      action +
      '" ' +
      (on == null ? "" : 'aria-pressed="' + on + '"') +
      ">" +
      text +
      "</button>";
    const kitchenSink = (r, id) =>
      r.kind === "kitchen" && id === "inquiry-sink";
    const sinkLabel = () => t("Montaż zlewu", "Монтаж мийки");
    const rowLabel = (r, row) =>
      kitchenSink(r, row.id)
        ? sinkLabel() +
          " · " +
          r.overrides[row.id] +
          " " +
          unit(price(row.id), app.lang)
        : row[app.lang];
    const manual = () => app.mode === "manual";
    const modal = $("dialog"),
      body = $("#body"),
      range = $("[type=range]"),
      area = $("#area");
    let display, toastTimer, category, query, mode, paintFrame;
    let failed = false;
    const observer = new IntersectionObserver(
      async (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        try {
          const { scene } = await import("./view.mjs");
          display = scene($("#stage"), (s) => {
            const button = $('[data-act="surface ' + s + '"]');
            if (button) button.click();
          });
        } catch (err) {
          failed = true;
          console.error(err);
        }
        refresh();
      },
      { rootMargin: "400px" },
    );
    observer.observe(host);
    function notify(msg) {
      $("output").hidden = false;
      $("output").textContent = msg;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => ($("output").hidden = true), 3300);
    }
    function snapshot() {
      const e = estimate(state());
      return [e, e.rooms.find((x) => x.room.id === state().active)];
    }
    function persist() {
      if (!save()) notify(t("Zapis niedostępny", "Збереження недоступне"));
    }
    let equipment = false;
    function render() {
      persist();
      const r = active(),
        s = state(),
        m = manual();

      $("#modes").innerHTML =
        btn("mode room", t("Pomieszczenia", "Приміщення"), !m) +
        btn("mode manual", t("Rodzaje prac", "Види робіт"), m);
      $("#property").innerHTML =
        btn(
          "prop new",
          t("Stan deweloperski", "Новобудова"),
          s.property === "new",
        ) +
        btn(
          "prop old",
          t("Rynek wtórny", "Вторинне житло"),
          s.property === "old",
        );
      $("#rooms").hidden = m || s.rooms.length === 1;
      $("#rooms").innerHTML =
        "<div>" +
        (!m
          ? s.rooms
              .map((x, i) =>
                btn("room " + x.id, i + 1 + ". " + name(x.kind), x === r),
              )
              .join("")
          : "") +
        "</div>" +
        btn("rooms", "•••");
      const current = $("#rooms [aria-pressed=true]");
      if (current)
        current.parentElement.scrollLeft =
          current.offsetLeft - current.parentElement.offsetLeft;
      $("[data-act=rooms]").ariaLabel = t(
        "Zarządzaj pomieszczeniami",
        "Керування приміщеннями",
      );
      $("#kinds").hidden = m || equipment;
      $("#fixtures").hidden = !m && !equipment;
      $("#kinds").innerHTML = Object.keys(defaults)
        .map((k) => btn("type " + k, icon(k) + name(k), r.kind === k))
        .join("");
      $("#measure").hidden = m;
      const title =
        r.kind === "walls"
          ? t("Powierzchnia ścian", "Площа стін")
          : t("Powierzchnia", "Площа");
      $("#size").innerHTML = title + icon("size");
      $("#size").ariaLabel = t("Oblicz z wymiarów", "Розрахувати за розмірами");
      area.ariaLabel = title;
      area.value = r.area;
      range.setAttribute("aria-label", title);
      panelKey = null;
      $("#tools").innerHTML =
        (m
          ? ""
          : btn(
              "equipment",
              equipment
                ? icon("down") + name(r.kind)
                : (["walls", "floor", "tile"].includes(r.kind)
                    ? t("Wykończenie", "Оздоблення")
                    : t("Wyposażenie", "Обладнання")) + icon("next"),
            )) +
        btn("catalog", "") +
        (m ? "" : btn("add", icon("plus")));
      const add = $("[data-act=add]");
      if (add) add.ariaLabel = t("Dodaj pomieszczenie", "Додати приміщення");
      $("#write").innerHTML =
        '<svg class="c19-icon"><use href="#mail"/></svg>' +
        t("Napisz", "Написати");

      for (const [id, k, label] of [
        ["expand", "expand", t("Pełny ekran", "На весь екран")],
        ["resetView", "reset", t("Przywróć widok", "Початковий вигляд")],
      ]) {
        $("#" + id).innerHTML = icon(k);
        $("#" + id).ariaLabel = label;
      }
      $("#close").ariaLabel = t("Zamknij", "Закрити");
      refresh();
    }
    let panelKey;
    function refresh() {
      const [e, { room: r, q, rows }] = snapshot();
      const n = number(r.area);
      area.setAttribute("aria-invalid", !(n >= 1 && n <= 500));
      range.max =
        n > 50 || (root.activeElement === range && range.max === "500")
          ? 500
          : 50;
      range.value = n || 1;
      range.style.setProperty(
        "--value",
        (100 * (range.value - 1)) / (range.max - 1) + "%",
      );
      const key = JSON.stringify([
        r.kind,
        app.lang,
        rows.length,
        r.variant,
        r.surfaceOff,
        Object.keys(q)
          .filter((k) => q[k] > 0)
          .map((k) => [k, q[k] >= 2]),
      ]);
      if (key !== panelKey) {
        panelKey = key;
        const list = kits[r.kind || "manual"].split(" ");
        $("#fixtures").innerHTML = list
          .map((k) =>
            btn(
              "toggle " + k,
              icon(k) +
                "<span>" +
                (k === "bath"
                  ? t("Wanna", "Ванна")
                  : k === "sink" && r.kind === "kitchen"
                    ? t("Zlew", "Мийка")
                    : name(k)) +
                "</span><i>" +
                icon("check") +
                "</i>",
              selected(r, q, k),
            ),
          )
          .join("");
        const surfaces = ["walls"].includes(r.kind)
          ? ["wall"]
          : ["tile", "floor"].includes(r.kind)
            ? ["floor"]
            : manual()
              ? []
              : ["floor", "wall"];
        $("#surfaces").innerHTML = surfaces
          .map((k) => btn("surface " + k, name(k), surfaceOn(r, k, q)))
          .join("");
        $("#tools [data-act=catalog]").innerHTML =
          t("Zakres prac", "Обсяг робіт") + " · " + rows.length + icon("next");
      }
      total(e);
      cancelAnimationFrame(paintFrame);
      paintFrame = requestAnimationFrame(() => {
        const p = display?.(r, q);
        if (p) host.dataset.ready = "true";
        $("#caption").textContent =
          (r.kind ? name(r.kind) : t("Prace", "Роботи")) +
          " / " +
          String(state().rooms.indexOf(r) + 1).padStart(2, "0");

        $("#hint").textContent = failed
          ? t("3D wymaga WebGL 2", "Для 3D потрібен WebGL 2")
          : !p
            ? ""
            : p.schematic || manual()
              ? t("Widok poglądowy", "Схематично")
              : p.sample
                ? t("Próbka", "Зразок")
                : n
                  ? format(n) + " m²"
                  : "";
      });
    }
    function total(e) {
      const note = e.invalid
        ? t("Sprawdź dane", "Перевірте дані")
        : e.summary.pending
          ? t("Do wyceny", "За запитом") + " · " + e.summary.pending
          : t("Bez materiałów", "Без матеріалів");
      $("#total").innerHTML =
        "<div><small>" +
        t("Koszt prac", "Вартість робіт") +
        " " +
        icon("info") +
        "</small><b>" +
        esc(totalLabel(e, app.lang)) +
        "</b></div><span>" +
        note +
        icon("next") +
        "</span>";
    }
    area.oninput = () => {
      resize(area.value);
      persist();
      refresh();
    };
    area.onkeydown = (e) => {
      if (e.key === "Enter") area.blur();
    };
    range.oninput = () => {
      area.value = range.value;
      area.oninput();
    };

    function expand(value) {
      host.classList.toggle("expanded", value);
      document.documentElement.style.overflow = value ? "hidden" : "";
      $("#expand").ariaLabel = value
        ? t("Zamknij", "Закрити")
        : t("Pełny ekran", "На весь екран");
    }
    $("#expand").onclick = () => expand(!host.classList.contains("expanded"));
    root.onkeydown = (e) => {
      if (e.key === "Escape" && !modal.open) expand(false);
    };
    function open(title, content) {
      $("h2").textContent = title;
      body.innerHTML = content;
      body.scrollTop = 0;
      if (!modal.open) modal.showModal();
    }
    $("#close").onclick = () => modal.close();
    modal.onclick = (e) => {
      const b = modal.getBoundingClientRect();
      if (
        e.target === modal &&
        (e.clientX < b.left ||
          e.clientX > b.right ||
          e.clientY < b.top ||
          e.clientY > b.bottom)
      )
        modal.close();
    };
    function picker(add = false) {
      const r = active(),
        s = state();
      if (manual())
        return open(
          t("Tryb obliczeń", "Режим розрахунку"),
          btn("mode room", icon("room") + t("Pomieszczenia", "Приміщення")),
        );
      open(
        add
          ? t("Dodaj pomieszczenie", "Додати приміщення")
          : t("Pomieszczenia", "Приміщення"),
        (!add
          ? s.rooms
              .map(
                (x, i) =>
                  '<div class="row entry">' +
                  btn(
                    "room " + x.id,
                    i + 1 + ". " + name(x.kind) + " · " + esc(x.area) + " m²",
                    x === r,
                  ) +
                  (s.rooms.length > 1
                    ? btn("remove " + x.id, icon("bin") + t("Usuń", "Видалити"))
                    : "") +
                  "</div>",
              )
              .join("") +
            "<h3>" +
            t("Zmień rodzaj", "Змінити тип") +
            "</h3>"
          : "") +
          '<div class="options">' +
          Object.keys(defaults)
            .map((k) =>
              btn(
                (add ? "new " : "type ") + k,
                icon(k) + name(k),
                !add && r.kind === k,
              ),
            )
            .join("") +
          "</div>" +
          (!add
            ? btn(
                "mode manual",
                icon("list") + t("Osobne prace", "Окремі роботи"),
              )
            : ""),
      );
    }
    $("#size").onclick = () => {
      const r = active();
      open(
        t("Wymiary", "Розміри"),
        '<form><div class="row">' +
          [
            t("Długość", "Довжина"),
            r.kind === "walls"
              ? t("Wysokość", "Висота")
              : t("Szerokość", "Ширина"),
          ]
            .map(
              (x, i) =>
                "<label>" +
                x +
                ' (m)<input inputmode="decimal" maxlength="12" value="' +
                esc((r.draft || r.dimensions)?.[i]) +
                '" required></label>',
            )
            .join("") +
          '</div><p role="status"></p><button class="primary">' +
          t("Zastosuj", "Застосувати") +
          "</button></form>",
      );
      const form = $("form");
      const read = () =>
        Array.from(form.querySelectorAll("input"), (x) => x.value);
      form.oninput = () => {
        r.draft = read();
        persist();
      };
      form.onsubmit = (e) => {
        e.preventDefault();
        const [x, y] = read().map(number),
          a = Math.round(x * y * 100) / 100,
          full = ["room", "bath", "kitchen"].includes(r.kind),
          g = geometry(x, y);
        if (!(x > 0 && y > 0 && a >= 1 && a <= 500) || (full && !g)) {
          $("form p").textContent = t(
            "Sprawdź wymiary (1–500 m²)",
            "Перевірте розміри (1–500 м²)",
          );
          return;
        }
        resize(String(a), full ? g : null);
        r.dimensions = read();
        delete r.draft;
        modal.close();
        render();
      };
    };
    function catalog(edit = false) {
      mode = edit;
      category = "all";
      query = "";
      open(
        t("Zakres prac", "Обсяг робіт"),
        '<div id="filters"></div><input id="search" type="search" placeholder="' +
          t("Szukaj pracy…", "Знайти роботу…") +
          '"><div id="results"></div><button class="primary" data-act="done"></button>',
      );
      $("#search").oninput = (e) => {
        query = e.target.value;
        category = "all";
        mode = false;
        results();
      };
      results();
    }
    function results() {
      const [, { q, room }] = snapshot();
      $("#filters").innerHTML =
        btn("filter chosen", t("Wybrane", "Вибрані"), mode) +
        ["all", "walls", "floor", "tile", "bath", "electric", "mount"]
          .map((k) =>
            btn(
              "filter " + k,
              k === "all" ? t("Wszystkie", "Усі") : name(k),
              !mode && category === k,
            ),
          )
          .join("");
      const list = prices.filter(
        (p) =>
          matches(
            kitchenSink(room, p.id)
              ? { ...p, pl: p.pl + " zlew", uk: p.uk + " мийка" }
              : p,
            query,
            category,
            state().property,
          ) &&
          (!mode || q[p.id] || p.id in room.overrides),
      );
      $("#results").innerHTML =
        list
          .map((p) => {
            const id = p.id,
              v = room.overrides[id] ?? q[id] ?? "";
            const title = esc(
              kitchenSink(room, id) ? sinkLabel() : t(p.pl, p.uk),
            );
            return (
              '<div class="entry"><div>' +
              title +
              "<small>" +
              rate(p, app.lang) +
              '</small></div><div class="qty">' +
              (p.priceMode === "percent"
                ? btn("percent " + id, icon(q[id] ? "check" : "plus"), !!q[id])
                : '<input aria-label="' +
                  title +
                  '" aria-invalid="' +
                  (v !== "" && !validQuantity(p, v)) +
                  '" data-id="' +
                  id +
                  '" inputmode="' +
                  (p.integer ? "numeric" : "decimal") +
                  '" maxlength="12" placeholder="0" value="' +
                  esc(v) +
                  '">') +
              btn("restore " + id, icon("reset")) +
              "</div></div>"
            );
          })
          .join("") || "<p>" + t("Brak pozycji", "Немає позицій") + "</p>";
      $("#results").scrollTop = 0;
      updateCatalog();
    }
    function updateCatalog() {
      const [e] = snapshot();
      const done = $("[data-act=done]");
      done.textContent =
        t("Gotowe", "Готово") + " · " + totalLabel(e, app.lang);
      for (const b of body.querySelectorAll('[data-act^="restore"]'))
        b.ariaLabel = t(
          "Przywróć domyślną ilość",
          "Відновити типову кількість",
        );
    }
    body.oninput = (e) => {
      const id = e.target.dataset.id;
      if (!id) return;
      override(id, e.target.value || "0");
      e.target.setAttribute(
        "aria-invalid",
        !validQuantity(price(id), active().overrides[id]),
      );
      persist();
      refresh();
      updateCatalog();
    };

    function message() {
      const [e] = snapshot();
      const l = app.lang;
      return [
        t(
          "Dzień dobry, proszę o wycenę remontu.",
          "Добрий день! Прошу розрахувати вартість ремонту.",
        ),
        state().property === "old"
          ? t("Rynek wtórny", "Вторинне житло")
          : t("Stan deweloperski", "Новобудова"),
        ...e.rooms.flatMap(({ room: r, rows }) => [
          r.kind
            ? name(r.kind) + " · " + r.area + " m²"
            : t("Osobne prace", "Окремі роботи"),
          ...rows.map((row) => rowLabel(r, row) + " — " + amount(row, l)),
        ]),
        t(
          "Koszt orientacyjny bez materiałów i pozycji do wyceny",
          "Орієнтовно без матеріалів і позицій за запитом",
        ) +
          " · " +
          totalLabel(e, l),
      ].join("\n");
    }
    $("#total").onclick = () => {
      const [e] = snapshot();
      open(
        t("Kosztorys", "Кошторис"),
        e.rooms
          .map(
            ({ room: r, rows, invalid }, i) =>
              "<h3>" +
              (i + 1) +
              ". " +
              (r.kind
                ? name(r.kind) + " · " + esc(r.area) + " m²"
                : t("Osobne prace", "Окремі роботи")) +
              "</h3>" +
              (invalid
                ? "<p>" + t("Sprawdź dane", "Перевірте дані") + "</p>"
                : rows
                    .map(
                      (row) =>
                        '<div class="entry"><div>' +
                        esc(rowLabel(r, row)) +
                        "</div><span>" +
                        amount(row, app.lang) +
                        "</span></div>",
                    )
                    .join("")) +
              btn(
                "edit " + r.id,
                t("Edytuj zakres", "Обсяг робіт") + icon("next"),
              ),
          )
          .join("") +
          "<h3>" +
          totalLabel(e, app.lang) +
          "</h3><p>" +
          t(
            "Szacunek bez materiałów i pozycji do wyceny. Wysokość 2,5 m, otwory 2 m² w łazience, 4 m² w pokoju i kuchni. Bez wymiarów zakładamy kwadrat. Model pokazuje po jednym przykładzie wyposażenia.",
            "Орієнтовно без матеріалів і позицій за запитом. Висота 2,5 м, прорізи 2 м² у ванній, 4 м² у кімнаті й кухні. Без розмірів беремо квадрат. На моделі показано по одному зразку обладнання.",
          ) +
          "</p>" +
          btn("clear", t("Wyczyść kosztorys", "Очистити кошторис")),
      );
    };
    function ready() {
      const [e] = snapshot();
      if (e.invalid || e.incomplete) {
        notify(t("Sprawdź dane", "Перевірте дані"));
        return false;
      }
      return true;
    }
    $("#write").onclick = () => {
      if (!ready()) return;
      const [e] = snapshot();
      callbacks.onInquiry({
        msg: message(),
        total: totalLabel(e, app.lang),
        scope: $('#property [aria-pressed="true"]').textContent,
        rows: e.rows,
      });
    };
    async function copy(msg) {
      try {
        await navigator.clipboard.writeText(msg);
        notify(t("Skopiowano tekst", "Текст скопійовано"));
      } catch {
        open(
          t("Kopiuj tekst", "Копіювати текст"),
          '<textarea rows="9">' + esc(msg) + "</textarea>",
        );
        $("textarea").select();
      }
    }
    $("#chat").onclick = () => {
      if (ready()) {
        copy(message());
        window.open(
          "https://m.me/61592581974934",
          "_blank",
          "noopener,noreferrer",
        );
      }
    };
    root.addEventListener("click", (e) => {
      const action = e.target.closest("[data-act]")?.dataset.act;
      if (!action) return;
      const [a, k] = action.split(" "),
        s = state(),
        r = active();
      switch (a) {
        case "add":
          return picker(true);
        case "rooms":
          return picker();
        case "equipment":
          equipment = !equipment;
          break;
        case "room":
          s.active = k;
          break;
        case "remove":
          if (!confirm(t("Usunąć pomieszczenie?", "Видалити приміщення?")))
            return;
          remove(k);
          break;
        case "type":
        case "new":
          equipment = false;
          changeType(k, a === "new");
          break;
        case "mode":
          equipment = false;
          app.mode = k;
          break;
        case "prop":
          s.property = k;
          break;
        case "toggle":
          toggle(k);
          persist();
          refresh();
          return;
        case "surface":
          surface(k);
          persist();
          refresh();
          return;
        case "catalog":
          return catalog(!manual());
        case "edit":
          if (k) {
            s.active = k;
            render();
          }
          return catalog(true);
        case "filter":
          mode = k === "chosen";
          category = mode ? "all" : k;
          query = "";
          $("#search").value = "";
          return results();
        case "restore":
        case "percent": {
          const top = $("#results").scrollTop;
          if (a === "restore") override(k, null);
          else r.overrides[k] = snapshot()[1].q[k] ? "0" : "1";
          persist();
          refresh();
          results();
          $("#results").scrollTop = top;
          return;
        }
        case "clear":
          if (!confirm(t("Wyczyścić kosztorys?", "Очистити кошторис?"))) return;
          reset();
          break;
      }
      modal.close();
      render();
    });

    return {
      setLanguage(lang) {
        app.lang = lang;
        render();
      },
    };
  },
};
