(() => {
  "use strict";

  const html = document.documentElement;
  html.classList.remove("no-js");
  html.classList.add("js");

  if (!html.hasAttribute("data-intro")) return;

  try {
    const seen = sessionStorage.getItem("bond-intro") === "1";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!seen && !calm) html.classList.add("is-intro");
  } catch (e) {
    /* storage unavailable — intro simply replays next time */
  }
})();
