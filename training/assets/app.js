(() => {
  "use strict";

  const modules = Array.isArray(window.SKYPOINT_TRAINING_MODULES)
    ? window.SKYPOINT_TRAINING_MODULES
    : [];

  const paths = window.SKYPOINT_PATHS;
  const root = new URL("../", document.currentScript.src);
  const usePaths = root.pathname === "/training/" && /^https?:$/.test(root.protocol);
  const byPath = new Map(Object.entries(paths).map(([key, name]) => [
    root.pathname + (name ? name + "/" : ""), key
  ]));

  function pageUrl(key) {
    const slug = paths[key];
    return root.pathname + (slug ? slug + "/" : "");
  }

  function linkPages(container) {
    if (!usePaths) return;
    for (const link of container.querySelectorAll('a[href^="#"]')) {
      const key = link.hash.slice(1);
      if (Object.hasOwn(paths, key)) link.href = pageUrl(key);
    }
  }

  const view = document.querySelector("#app-view");
  const course = document.querySelector("#youth-sports-course");
  const courseLists = [...course.querySelectorAll("[data-course-checklist]")];
  const courseProgress = {
    id: "youth-sports-lesson-8",
    checklist: courseLists.map((list) => ({
      items: [...list.querySelectorAll("input")].map((input) => ({ id: input.value }))
    }))
  };
  const searchSheet = document.querySelector("[data-search-sheet]");
  const searchInput = document.querySelector("[data-search-input]");
  const searchResults = document.querySelector("[data-search-results]");
  const toast = document.querySelector("[data-toast]");
  const progressKey = "skypoint-training-progress-v2";
  const themeKey = "skypoint-training-theme-v1";
  let progress = loadProgress();
  let toastTimer = null;

  function showRuntimeError(message) {
    if (!view) return;
    view.innerHTML = `
      <section class="runtime-error" role="alert">
        <span class="eyebrow">Portal error</span>
        <h1>Training could not load.</h1>
        <p>${escapeHtml(message || "Refresh the page and try again.")}</p>
      </section>`;
  }

  window.addEventListener("error", (event) => showRuntimeError(event.message));
  window.addEventListener("unhandledrejection", (event) => showRuntimeError(event.reason?.message || event.reason));

  const icons = {
    arrowLeft: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7M8 12h11"/></svg>',
    arrowRight: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7M5 12h11"/></svg>',
    check: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 12 4 4 10-10"/></svg>',
    clock: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    shield: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 5 6v5c0 4.8 2.8 8.1 7 10 4.2-1.9 7-5.2 7-10V6z"/><path d="m9 12 2 2 4-4"/></svg>',
    alert: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3 2.8 20h18.4zM12 9v4M12 17h.01"/></svg>',
    plus: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/></svg>',
    bolt: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m13 2-8 12h7l-1 8 8-12h-7z"/></svg>',
    layers: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></svg>'
  };

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function loadProgress() {
    try {
      const parsed = JSON.parse(localStorage.getItem(progressKey) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  }

  function syncCourseChecklists() {
    for (const list of courseLists) {
      const inputs = [...list.querySelectorAll("input")];
      for (const input of inputs) {
        input.checked = Boolean(progress[courseProgress.id]?.[input.value]);
      }
      const checked = inputs.filter((input) => input.checked).length;
      list.querySelector("[data-course-count]").textContent = `${checked} of ${inputs.length} complete`;
    }
    updateProgressUI(courseProgress);
  }

  function saveProgress() {
    try {
      localStorage.setItem(progressKey, JSON.stringify(progress));
    } catch {
      // The portal remains usable when private browsing blocks persistence.
    }
  }

  function getModule(id) {
    return modules.find((module) => module.id === id) || modules[0];
  }

  function allChecklistItems(module) {
    return module.checklist.flatMap((group) => group.items);
  }

  function moduleProgress(module) {
    const items = allChecklistItems(module);
    const checked = items.filter((item) => progress[module.id]?.[item.id]).length;
    const percent = items.length ? Math.round((checked / items.length) * 100) : 0;
    return { checked, total: items.length, percent };
  }

  function updateProgressUI(module = modules[0]) {
    if (!module) return;
    const stats = moduleProgress(module);
    document.querySelectorAll("[data-progress-percent]").forEach((node) => {
      node.textContent = `${stats.percent}%`;
    });
    document.querySelectorAll("[data-progress-count]").forEach((node) => {
      node.textContent = `${stats.checked} of ${stats.total}`;
    });
    document.querySelectorAll("[data-progress-bar]").forEach((node) => {
      node.style.width = `${stats.percent}%`;
    });
    module.checklist.forEach((group, groupIndex) => {
      const done = group.items.filter((item) => progress[module.id]?.[item.id]).length;
      document.querySelectorAll(`[data-group-count="${groupIndex}"]`).forEach((node) => {
        node.textContent = `${done} / ${group.items.length}`;
      });
    });
  }

  function showToast(message = "Progress saved") {
    if (!toast) return;
    toast.querySelector("span").textContent = message;
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 1800);
  }

  function headerBlock(module, title, description, eyebrow) {
    return `
      <header class="page-header">
        <a class="back-link" href="#home">${icons.arrowLeft}<span>Training dashboard</span></a>
        <div>
          <span class="eyebrow">${escapeHtml(eyebrow)}</span>
          <h1>${escapeHtml(title)}</h1>
          <p class="lead">${escapeHtml(description)}</p>
        </div>
        <div class="button-row">
          <a class="button button--secondary" href="#module/${module.id}">Full guide</a>
          <a class="button" href="#quick/${module.id}">${icons.bolt}<span>Quick mode</span></a>
        </div>
      </header>`;
  }

  function moduleTabs(module, active) {
    return `
      <nav class="subnav" aria-label="Module sections">
        <a href="#module/${module.id}" ${active === "module" ? 'aria-current="page"' : ""}>Instructions</a>
        <a href="#checklist/${module.id}" ${active === "checklist" ? 'aria-current="page"' : ""}>Checklist</a>
        <a href="#quick/${module.id}" ${active === "quick" ? 'aria-current="page"' : ""}>Quick mode</a>
      </nav>`;
  }

  function criticalCard(module) {
    return `
      <aside class="critical-card">
        <div class="critical-card__label">${icons.alert}<span>Non-negotiable</span></div>
        <h2>${escapeHtml(module.critical.title)}</h2>
        <p>${escapeHtml(module.critical.body)}</p>
      </aside>`;
  }

  function renderModule(module, targetSection) {
    const references = module.sections.map((section, index) => `
      <details class="instruction" id="${escapeHtml(section.id)}" ${targetSection === section.id ? "open" : ""}>
        <summary>
          <div>
            <h3>${escapeHtml(section.title)}</h3>
            <p>${escapeHtml(section.preview)}</p>
          </div>
          <span class="instruction__toggle" aria-hidden="true">${icons.plus}</span>
        </summary>
        <div class="instruction__body">
          ${section.blocks.map(renderBlock).join("")}
        </div>
      </details>`).join("");

    const overview = module.quickSteps.map((step, index) => `
      <article class="overview-step">
        <span class="overview-step__number">${String(index + 1).padStart(2, "0")}</span>
        <div>
          <small>${escapeHtml(step.phase)}</small>
          <h3>${escapeHtml(step.title)}</h3>
          <p>${escapeHtml(step.body)}</p>
        </div>
      </article>`).join("");

    view.innerHTML = `
      <div class="view module-view">
        <a class="back-link" href="#home">${icons.arrowLeft}<span>Training dashboard</span></a>
        <section class="module-hero">
          <span class="eyebrow">Guide ${escapeHtml(module.number)} · ${escapeHtml(module.service)}</span>
          <h1>${escapeHtml(module.title)}</h1>
          <p class="lead">${escapeHtml(module.summary)}</p>
          <div class="module-hero__meta">
            <span>${icons.clock}${escapeHtml(module.duration)}</span>
            <span>${icons.shield}${escapeHtml(module.level)}</span>
            <span>Updated ${escapeHtml(module.updated)}</span>
          </div>
        </section>
        ${moduleTabs(module, "module")}

        <div class="content-grid content-grid--module">
          <div>
            <section aria-labelledby="workflow-title">
              <div class="section-heading">
                <span class="eyebrow">Picture-day flow</span>
                <h2 id="workflow-title">From first player to handoff</h2>
              </div>
              <div class="overview-steps">${overview}</div>
            </section>
          </div>
          ${criticalCard(module)}
        </div>

        <section aria-labelledby="full-instructions-title">
          <div class="section-heading">
            <span class="eyebrow">Complete procedure</span>
            <h2 id="full-instructions-title">Full instructions</h2>
            <p>Choose a step or find an exception, including late orders and missing slates.</p>
          </div>
          <div class="reference-list">${references}</div>
        </section>
      </div>`;

    if (targetSection) document.getElementById(targetSection)?.scrollIntoView({ behavior: "instant", block: "start" });
  }

  function renderBlock(block) {
    if (block.type === "steps") {
      return `<ol>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ol>`;
    }
    if (block.type === "list") {
      return `<ul>${block.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
    }
    if (block.type === "paragraph") {
      return `<p>${escapeHtml(block.body)}</p>`;
    }
    if (block.type === "note") {
      const tone = ["warning", "reminder", "info"].includes(block.tone) ? block.tone : "info";
      const label = tone === "warning" ? "Warning" : tone === "reminder" ? "Reminder" : "Information";
      return `
        <aside class="notice-card notice-card--${tone}">
          <div class="notice-card__label">${icons.alert}<span>${label}</span></div>
          <h3>${escapeHtml(block.title)}</h3>
          <p>${escapeHtml(block.body)}</p>
        </aside>`;
    }
    return "";
  }

  function checklistGroups(module) {
    return module.checklist.map((group, groupIndex) => `
      <section class="checklist-group" aria-labelledby="group-${groupIndex}-title">
        <header class="checklist-group__header">
          <h2 id="group-${groupIndex}-title">${escapeHtml(group.title)}</h2>
          <span data-group-count="${groupIndex}">0 / ${group.items.length}</span>
        </header>
        <div>
          ${group.items.map((item) => `
            <label class="check-item">
              <input type="checkbox" data-check-id="${escapeHtml(item.id)}" ${progress[module.id]?.[item.id] ? "checked" : ""}>
              <span class="check-item__box" aria-hidden="true">${icons.check}</span>
              <span class="check-item__text">${escapeHtml(item.label)}</span>
            </label>`).join("")}
        </div>
      </section>`).join("");
  }

  function renderChecklist(module) {
    const stats = moduleProgress(module);
    view.innerHTML = `
      <div class="view checklist-view">
        ${headerBlock(module, "Picture-day checklist", "Progress saves automatically on this device. Reset it for each new team or session.", `${module.title} · Live checklist`)}
        ${moduleTabs(module, "checklist")}
        <div class="checklist-layout">
          <aside class="checklist-layout__progress">
            <div class="progress-card">
              <div class="progress-card__top">
                <h2>Session progress</h2>
                <strong class="progress-card__percent" data-progress-percent>${stats.percent}%</strong>
              </div>
              <p><span data-progress-count>${stats.checked} of ${stats.total}</span> field steps complete</p>
              <div class="progress-track" aria-hidden="true"><span data-progress-bar style="width:${stats.percent}%"></span></div>
            </div>
            <div class="checklist-actions">
              <button class="button button--danger" type="button" data-reset-checklist>Reset checklist</button>
            </div>
          </aside>
          <div class="checklist-layout__groups">${checklistGroups(module)}</div>
        </div>
      </div>`;
  }

  function renderQuick(module) {
    const stats = moduleProgress(module);
    const steps = module.quickSteps.map((step, index) => `
      <article class="quick-card">
        <span class="quick-card__number">${String(index + 1).padStart(2, "0")}</span>
        <div>
          <small>${escapeHtml(step.phase)}</small>
          <h2>${escapeHtml(step.title)}</h2>
          <p>${escapeHtml(step.body)}</p>
        </div>
      </article>`).join("");

    view.innerHTML = `
      <div class="view quick-view">
        <a class="back-link" href="#home">${icons.arrowLeft}<span>Training dashboard</span></a>
        <section class="quick-banner">
          <span class="quick-banner__status">Quick reference active</span>
          <h1>Slating at a glance</h1>
          <p>Keep this sequence handy while the team moves through your station.</p>
          <div class="quick-progress">
            <div class="quick-progress__row"><span>Session readiness</span><strong data-progress-percent>${stats.percent}%</strong></div>
            <div class="progress-track" aria-hidden="true"><span data-progress-bar style="width:${stats.percent}%"></span></div>
          </div>
        </section>
        ${moduleTabs(module, "quick")}
        ${criticalCard(module)}
        <div class="quick-grid">${steps}</div>
        <div class="quick-tools">
          <div class="notice-card notice-card--reminder">
            <div class="notice-card__label">${icons.alert}<span>Running behind</span></div>
            <h3>Keep every order matched to a player</h3>
            <p>If time is tight, skip circling section numbers and the second envelope photo. Keep the opening team slate and every player’s face-and-form photo for orders.</p>
          </div>
          <a class="button" href="#checklist/${module.id}">${icons.check}<span>Open checklist</span></a>
        </div>
      </div>`;
  }

  function parseRoute() {
    const clean = location.hash.slice(1) || byPath.get(location.pathname.replace(/index\.html$/, "")) || "home";
    const [route = "home", id, section] = clean.split("/");
    return { route, id, section };
  }

  function renderRoute() {
    if (usePaths && location.hash && Object.hasOwn(paths, location.hash.slice(1))) {
      history.replaceState(null, "", pageUrl(location.hash.slice(1)));
    }
    const { route, id, section } = parseRoute();
    const module = id && ["module", "checklist", "quick"].includes(route) ? getModule(id) : null;
    course.hidden = Boolean(module);
    view.hidden = !module;

    if (!module) {
      const target = document.getElementById(route);
      const disclosure = target?.closest("details");
      if (disclosure) disclosure.open = true;
      if (route === "home") window.scrollTo({ top: 0, behavior: "instant" });
      else target?.scrollIntoView({ block: "start", behavior: "instant" });
      syncCourseChecklists();
      document.title = "Youth Sports Photography Training | SkyPoint Media";
      updateNavigation(courseNavigation(route, target));
      return;
    }

    if (route === "module") {
      renderModule(module, section);
    } else if (route === "checklist") {
      renderChecklist(module);
    } else {
      renderQuick(module);
    }

    linkPages(view);
    updateNavigation("slating");
    updateProgressUI(module);
    document.title = `${module.title} | SkyPoint Media`;

    if (!section) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }

  function courseNavigation(route, target) {
    if (route === "equipment-checklist" || route === "shooting-checklist") return "checklist";
    if (target?.closest("#field-quick-reference")) return "quick";
    if (route === "crew-lead" || target?.closest("#lessons")) return "module";
    return "home";
  }

  function updateNavigation(route) {
    document.querySelectorAll("[data-route]").forEach((link) => {
      if (link.dataset.route === route) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function buildSearchIndex() {
    const lessons = [...course.querySelectorAll("[data-lesson], [data-search-title]")].map((node) => ({
      group: "Training guide",
      href: `#${node.id}`,
      title: node.dataset.searchTitle || node.querySelector("h3").textContent,
      preview: node.closest(".course-part").querySelector("h2").textContent,
      text: [node.dataset.searchTitle, node.textContent].join(" ")
    }));
    const existing = modules.flatMap((module) => [
      {
        group: module.title,
        href: `#module/${module.id}`,
        title: module.title,
        preview: module.summary,
        text: [module.title, module.summary, module.critical.body, ...module.keywords].join(" ")
      },
      ...module.sections.map((section) => ({
        group: module.title,
        href: `#module/${module.id}/${section.id}`,
        title: section.title,
        preview: section.preview,
        text: [section.title, section.preview, JSON.stringify(section.blocks)].join(" ")
      }))
    ]);
    return [...lessons, ...existing];
  }

  const searchIndex = buildSearchIndex();

  function renderSearch(query = "") {
    const wordsOf = (text) => text.toLocaleLowerCase().match(/[a-z0-9]+/g) || [];
    const tokens = wordsOf(query);
    const matches = searchIndex.filter((entry) => {
      const words = wordsOf(entry.text);
      return tokens.every((token) => words.some((word) => word.startsWith(token)));
    }).sort((a, b) => titleMatch(b) - titleMatch(a)).slice(0, 12);

    function titleMatch(entry) {
      const words = wordsOf(entry.title);
      return tokens.filter((token) => words.some((word) => word.startsWith(token))).length;
    }

    if (!matches.length) {
      searchResults.innerHTML = `<p class="search-empty">No matching instruction. Try a broader field term.</p>`;
      return;
    }

    searchResults.innerHTML = matches.map((entry) => {
      return `
        <a class="search-result" href="${escapeHtml(entry.href)}" data-search-result>
          <div>
            <small>${escapeHtml(entry.group)}</small>
            <strong>${escapeHtml(entry.title)}</strong>
            <p>${escapeHtml(entry.preview)}</p>
          </div>
          ${icons.arrowRight}
        </a>`;
    }).join("");
    linkPages(searchResults);
  }

  function openSearch() {
    searchSheet.hidden = false;
    document.body.classList.add("search-open");
    renderSearch(searchInput.value);
    window.setTimeout(() => searchInput.focus({ preventScroll: true }), 40);
  }

  function closeSearch() {
    searchSheet.hidden = true;
    document.body.classList.remove("search-open");
  }

  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document.querySelector("meta[name='theme-color']")?.setAttribute("content", next === "light" ? "#f4f3ef" : "#101820");
    document.querySelector("[data-toggle-theme]")?.setAttribute("aria-label", next === "light" ? "Use dark theme" : "Use light theme");
    try {
      localStorage.setItem(themeKey, next);
    } catch {
      // Theme still applies for the current session.
    }
  }

  try {
    applyTheme(localStorage.getItem(themeKey) || "dark");
  } catch {
    applyTheme("dark");
  }

  document.addEventListener("click", (event) => {
    const open = event.target.closest("[data-open-search]");
    const close = event.target.closest("[data-close-search]");
    const theme = event.target.closest("[data-toggle-theme]");
    const reset = event.target.closest("[data-reset-checklist]");
    const result = event.target.closest("[data-search-result]");
    const resetCourse = event.target.closest("[data-reset-course-list]");
    const anchor = event.target.closest("a[href]");
    const plainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;

    if (open) openSearch();
    if (close || result) closeSearch();
    if (anchor && plainClick && anchor.hash === "#main-content") {
      event.preventDefault();
      document.querySelector("#main-content").focus();
    } else if (anchor && plainClick && usePaths && anchor.origin === location.origin && byPath.has(anchor.pathname) && !anchor.hash) {
      event.preventDefault();
      if (anchor.pathname !== location.pathname || location.hash) history.pushState(null, "", anchor.pathname);
      renderRoute();
    } else if (anchor && plainClick && anchor.hash && anchor.hash === location.hash) {
      event.preventDefault();
      renderRoute();
    }
    const disclosure = event.target.closest("details.instruction > summary")?.parentElement;
    if (usePaths && disclosure && plainClick) {
      const key = course.contains(disclosure) ? disclosure.id : "module/slating-system/" + disclosure.id;
      const parent = disclosure.closest(".course-part")?.id || "module/slating-system";
      if (Object.hasOwn(paths, key)) {
        const next = disclosure.open ? parent : key;
        if (!disclosure.open || location.pathname === pageUrl(key)) {
          history.replaceState(null, "", pageUrl(next));
          updateNavigation(course.contains(disclosure) ? courseNavigation(next, document.getElementById(next)) : "slating");
        }
      }
    }
    if (theme) applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    if (resetCourse && window.confirm("Clear the checked steps in this checklist?")) {
      const list = resetCourse.closest("[data-course-checklist]");
      for (const input of list.querySelectorAll("input")) {
        delete progress[courseProgress.id]?.[input.value];
      }
      saveProgress();
      syncCourseChecklists();
      showToast("Checklist reset");
    }
    if (reset) {
      const module = getModule(parseRoute().id);
      if (module && window.confirm("Clear every checked step for this session?")) {
        progress[module.id] = {};
        saveProgress();
        renderChecklist(module);
        linkPages(view);
        updateProgressUI(module);
        showToast("Checklist reset");
      }
    }
  });

  document.addEventListener("change", (event) => {
    const courseCheckbox = event.target.closest("[data-course-checklist] input[type='checkbox']");
    if (courseCheckbox) {
      progress[courseProgress.id] ||= {};
      progress[courseProgress.id][courseCheckbox.value] = courseCheckbox.checked;
      saveProgress();
      syncCourseChecklists();
      return;
    }
    const checkbox = event.target.closest("[data-check-id]");
    if (!checkbox) return;
    const module = getModule(parseRoute().id);
    if (!module) return;
    progress[module.id] ||= {};
    progress[module.id][checkbox.dataset.checkId] = checkbox.checked;
    saveProgress();
    updateProgressUI(module);
    showToast(checkbox.checked ? "Step completed" : "Step reopened");
  });

  searchInput?.addEventListener("input", () => renderSearch(searchInput.value));

  document.addEventListener("keydown", (event) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "");
    if (event.key === "/" && !typing && searchSheet.hidden) {
      event.preventDefault();
      openSearch();
    }
    if (event.key === "Escape" && !searchSheet.hidden) {
      closeSearch();
    }
  });

  if (usePaths) {
    history.scrollRestoration = "manual";
    window.addEventListener("popstate", renderRoute);
    linkPages(document);
  }
  window.addEventListener("hashchange", renderRoute);
  document.querySelectorAll("[data-enhance]").forEach((node) => { node.hidden = false; });
  renderRoute();

  if ("serviceWorker" in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(new URL("sw.js", root)).catch(() => {});
    });
  }
})();
