/* Theme picker. This file loads in <head> as a plain script, so the saved theme
   sets data-theme on <html> before the first paint. Without this file, the site
   follows prefers-color-scheme through CSS alone, and the picker stays hidden. */
(function () {
  "use strict";

  var KEY = "arisu-theme";
  var THEMES = ["light", "dark", "matcha", "ramune", "yuzu", "midnight"];
  var root = document.documentElement;
  var current = "";
  var fadeTimer = 0;

  // Storage can throw (private mode, blocked site data), so every access is guarded.
  function load() {
    try {
      var value = window.localStorage.getItem(KEY);
      return THEMES.indexOf(value) === -1 ? "" : value;
    } catch (error) {
      return "";
    }
  }

  function save(name) {
    try {
      if (name) {
        window.localStorage.setItem(KEY, name);
      } else {
        window.localStorage.removeItem(KEY);
      }
    } catch (error) {
      // The choice still holds until the page closes.
    }
  }

  function apply(name) {
    if (name) {
      root.setAttribute("data-theme", name);
    } else {
      root.removeAttribute("data-theme");
    }
  }

  function mark() {
    var buttons = document.querySelectorAll("[data-theme-pick]");
    var active = current || "auto";
    for (var i = 0; i < buttons.length; i += 1) {
      var on = buttons[i].getAttribute("data-theme-pick") === active;
      buttons[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  // The class lets CSS glide the colors for a moment, then it goes away.
  function choose(name) {
    current = THEMES.indexOf(name) === -1 ? "" : name;
    root.classList.add("theme-fading");
    window.clearTimeout(fadeTimer);
    fadeTimer = window.setTimeout(function () {
      root.classList.remove("theme-fading");
    }, 450);
    apply(current);
    save(current);
    mark();
  }

  function closeMenus() {
    var open = document.querySelectorAll(".topbar details[open]");
    for (var i = 0; i < open.length; i += 1) {
      open[i].removeAttribute("open");
    }
  }

  function wire() {
    var buttons = document.querySelectorAll("[data-theme-pick]");
    for (var i = 0; i < buttons.length; i += 1) {
      buttons[i].addEventListener("click", function (event) {
        choose(event.currentTarget.getAttribute("data-theme-pick"));
      });
    }
    mark();

    // Escape closes an open menu and returns focus to its button.
    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") {
        return;
      }
      var open = document.querySelector(".topbar details[open]");
      if (open) {
        open.removeAttribute("open");
        open.querySelector("summary").focus();
      }
    });

    // A click outside the theme menu closes it.
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".topbar details")) {
        closeMenus();
      }
    });
  }

  root.classList.add("theme-ready");
  current = load();
  apply(current);

  // Another tab changed the choice.
  window.addEventListener("storage", function (event) {
    if (event.key === KEY) {
      current = load();
      apply(current);
      mark();
    }
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wire);
  } else {
    wire();
  }
}());
