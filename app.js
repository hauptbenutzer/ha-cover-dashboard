/* Shutter dashboard — draft UI, mock data only. */
(function () {
  "use strict";

  var ICON_OPEN = "▲";
  var ICON_STOP = "■";
  var ICON_CLOSE = "▼";

  /* ---------- helpers ---------- */

  function allCovers() {
    var list = [];
    HOME.floors.forEach(function (f) {
      f.rooms.forEach(function (r) {
        r.covers.forEach(function (c) {
          list.push(c);
        });
      });
    });
    return list;
  }

  function stateLabel(pos) {
    if (pos >= 100) return "Open";
    if (pos <= 0) return "Closed";
    return pos + "% open";
  }

  function roomAverage(room) {
    var sum = room.covers.reduce(function (a, c) {
      return a + c.position;
    }, 0);
    return Math.round(sum / room.covers.length);
  }

  /* ---------- rendering ---------- */

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  function renderCover(cover) {
    var row = el("div", "cover");
    row.dataset.id = cover.id;

    var glyph = el("div", "cover__glyph");
    var info = el("div", "cover__info");
    var name = el("div", "cover__name");
    name.textContent = cover.name;
    var state = el("div", "cover__state");
    info.appendChild(name);
    info.appendChild(state);

    var controls = el("div", "cover__controls");
    controls.appendChild(makeBtn(ICON_OPEN, "Open", function () {
      setPosition(cover, 100);
    }));
    controls.appendChild(makeBtn(ICON_STOP, "Stop", function () {
      flash(state, "Stopped");
    }));
    controls.appendChild(makeBtn(ICON_CLOSE, "Close", function () {
      setPosition(cover, 0);
    }));

    var sliderWrap = el("div", "cover__slider-wrap");
    var slider = document.createElement("input");
    slider.type = "range";
    slider.className = "slider";
    slider.min = "0";
    slider.max = "100";
    slider.step = "1";
    slider.value = String(cover.position);
    slider.setAttribute("aria-label", cover.name + " position");
    slider.addEventListener("input", function () {
      setPosition(cover, Number(slider.value), { silent: true });
    });
    sliderWrap.appendChild(slider);

    row.appendChild(glyph);
    row.appendChild(info);
    row.appendChild(controls);
    row.appendChild(sliderWrap);

    // store refs for cheap updates
    row._refs = { glyph: glyph, state: state, slider: slider };
    paintCover(cover, row);
    return row;
  }

  function paintCover(cover, row) {
    var refs = row._refs;
    // glyph: shade fills from top as it closes (100 open => 0% shade)
    refs.glyph.style.setProperty("--shade", 100 - cover.position + "%");
    refs.state.textContent = stateLabel(cover.position);
    refs.slider.style.setProperty("--pct", cover.position + "%");
    if (refs.slider.value !== String(cover.position)) {
      refs.slider.value = String(cover.position);
    }
  }

  function makeBtn(icon, label, onClick) {
    var b = el("button", "qbtn", icon);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.addEventListener("click", onClick);
    return b;
  }

  function renderRoom(room) {
    var card = el("div", "room");
    card.dataset.id = room.id;

    var header = el("div", "room__header");
    var titleWrap = el("div");
    var h = el("h3", "room__name");
    h.textContent = room.name;
    var meta = el("p", "room__meta");
    titleWrap.appendChild(h);
    titleWrap.appendChild(meta);

    var quick = el("div", "room__quick");
    quick.appendChild(makeBtn(ICON_OPEN, "Open " + room.name, function () {
      room.covers.forEach(function (c) {
        setPosition(c, 100);
      });
      refreshRoomMeta(room, card);
    }));
    quick.appendChild(makeBtn(ICON_CLOSE, "Close " + room.name, function () {
      room.covers.forEach(function (c) {
        setPosition(c, 0);
      });
      refreshRoomMeta(room, card);
    }));

    header.appendChild(titleWrap);
    header.appendChild(quick);
    card.appendChild(header);

    room.covers.forEach(function (cover) {
      card.appendChild(renderCover(cover));
    });

    card._meta = meta;
    refreshRoomMeta(room, card);
    return card;
  }

  function refreshRoomMeta(room, card) {
    var n = room.covers.length;
    card._meta.textContent =
      n + " shutter" + (n === 1 ? "" : "s") + " · " + roomAverage(room) + "% avg";
  }

  function renderFloor(floor) {
    var section = el("section", "floor");
    section.dataset.id = floor.id;

    var header = el("button", "floor__header");
    header.type = "button";
    var chevron = el("span", "floor__chevron", "▾");
    var name = el("h2", "floor__name");
    name.textContent = floor.name;
    var count = el("span", "floor__count");
    var coverCount = floor.rooms.reduce(function (a, r) {
      return a + r.covers.length;
    }, 0);
    count.textContent = coverCount + " shutters";

    header.appendChild(chevron);
    header.appendChild(name);
    header.appendChild(count);
    header.addEventListener("click", function () {
      section.classList.toggle("is-collapsed");
    });

    var body = el("div", "floor__body");
    floor.rooms.forEach(function (room) {
      body.appendChild(renderRoom(room));
    });

    section.appendChild(header);
    section.appendChild(body);
    return section;
  }

  /* ---------- state changes ---------- */

  var coverRows = {}; // id -> row element

  function setPosition(cover, pos, opts) {
    opts = opts || {};
    pos = Math.max(0, Math.min(100, Math.round(pos)));
    cover.position = pos;
    var row = coverRows[cover.id];
    if (row) paintCover(cover, row);
    updateSummary();
  }

  function flash(node, text) {
    var prev = node.textContent;
    node.textContent = text;
    setTimeout(function () {
      node.textContent = prev;
    }, 900);
  }

  function houseAction(action) {
    allCovers().forEach(function (c) {
      if (action === "open") setPosition(c, 100);
      else if (action === "close") setPosition(c, 0);
    });
    // refresh every room's meta line
    document.querySelectorAll(".room").forEach(function (card) {
      var room = findRoom(card.dataset.id);
      if (room) refreshRoomMeta(room, card);
    });
  }

  function findRoom(id) {
    var found = null;
    HOME.floors.forEach(function (f) {
      f.rooms.forEach(function (r) {
        if (r.id === id) found = r;
      });
    });
    return found;
  }

  function updateSummary() {
    var covers = allCovers();
    var open = covers.filter(function (c) {
      return c.position >= 100;
    }).length;
    var closed = covers.filter(function (c) {
      return c.position <= 0;
    }).length;
    var partial = covers.length - open - closed;
    var parts = [covers.length + " shutters"];
    if (open) parts.push(open + " open");
    if (partial) parts.push(partial + " partial");
    if (closed) parts.push(closed + " closed");
    document.getElementById("summary").textContent = parts.join(" · ");
  }

  /* ---------- theme ---------- */

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem("shutter-theme");
    } catch (e) {}
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    else {
      var dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    }
    document.getElementById("theme-toggle").addEventListener("click", function () {
      var cur = document.documentElement.getAttribute("data-theme");
      var next = cur === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("shutter-theme", next);
      } catch (e) {}
    });
  }

  /* ---------- boot ---------- */

  function init() {
    initTheme();

    var app = document.getElementById("app");
    HOME.floors.forEach(function (floor) {
      app.appendChild(renderFloor(floor));
    });

    // index rows for fast updates
    document.querySelectorAll(".cover").forEach(function (row) {
      coverRows[row.dataset.id] = row;
    });

    document.querySelectorAll("[data-house-action]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        houseAction(btn.getAttribute("data-house-action"));
      });
    });

    updateSummary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
