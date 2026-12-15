document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initSkillSliders();
  initCustomGamesManager();
  initGameMediaSwitchers();
  initGameLauncherModal();
  initSweetsGalleryUploader();
  initLightbox();
});

/* モバイルナビゲーション開閉（左サイドバー） */
function initMobileNav() {
  const toggleBtn = document.querySelector("[data-nav-toggle]");
  const nav = document.querySelector("[data-side-nav]");
  if (!toggleBtn || !nav) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/* プログラミング言語スライダーバー（1年時 vs 現在・外部変更不可） */
function initSkillSliders() {
  const cards = document.querySelectorAll(".skill-card");
  if (!cards.length) return;

  const clampPercent = (n) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return 0;
    return Math.min(100, Math.max(0, Math.round(num)));
  };

  cards.forEach((card) => {
    const slider = card.querySelector(".skill-slider");
    const wrap = card.querySelector(".skill-slider-wrap");
    if (!slider || !wrap) return;

    // 初期値をクロージャ内に固定し、外部からの変更を受け付けない
    const lockedYear1 = clampPercent(card.dataset.year1);
    const lockedCurrent = clampPercent(card.dataset.current ?? slider.value);
    const lockedDiff = lockedCurrent - lockedYear1;

    const applyLockedState = () => {
      const barStart = Math.min(lockedYear1, lockedCurrent);
      const barEnd = Math.max(lockedYear1, lockedCurrent);

      wrap.style.setProperty("--year1", `${barStart}%`);
      wrap.style.setProperty("--current", `${barEnd}%`);

      const marker = wrap.querySelector("[data-marker-year1]");
      if (marker) {
        marker.style.left = `${lockedYear1}%`;
      }

      const year1El = card.querySelector("[data-skill-year1]");
      const currentEl = card.querySelector("[data-skill-current]");
      const valueEl = card.querySelector("[data-skill-value]");
      const diffEl = card.querySelector("[data-skill-diff]");

      if (year1El) year1El.textContent = `${lockedYear1}%`;
      if (currentEl) currentEl.textContent = `${lockedCurrent}%`;
      if (valueEl) valueEl.textContent = `${lockedCurrent}%`;
      if (diffEl) {
        if (lockedDiff > 0) {
          diffEl.textContent = `+${lockedDiff}%`;
          diffEl.classList.remove("is-zero");
        } else if (lockedDiff === 0) {
          diffEl.textContent = "±0%";
          diffEl.classList.add("is-zero");
        } else {
          diffEl.textContent = `${lockedDiff}%`;
          diffEl.classList.add("is-zero");
        }
      }

      slider.min = "0";
      slider.max = "100";
      slider.value = String(lockedCurrent);
      slider.disabled = true;
      slider.tabIndex = -1;
      slider.setAttribute("aria-disabled", "true");
    };

    applyLockedState();

    // ユーザー操作・イベントによる変更を完全に遮断
    ["input", "change", "mousedown", "touchstart", "keydown"].forEach((evt) => {
      slider.addEventListener(evt, (e) => {
        e.preventDefault();
        e.stopPropagation();
        applyLockedState();
      });
    });

    // 属性変更（disabled解除やvalue変更など）を検知して元の固定値へ復元
    const observer = new MutationObserver(() => {
      if (slider.disabled !== true || slider.value !== String(lockedCurrent)) {
        applyLockedState();
      }
    });
    observer.observe(slider, {
      attributes: true,
      attributeFilter: ["disabled", "value", "min", "max"],
    });
  });
}

/* ゲームページの画像・動画切り替え */
function initGameMediaSwitchers(root = document) {
  const gameCards = root.querySelectorAll("[data-game-card]");
  gameCards.forEach((card) => {
    if (card.dataset.mediaBound === "true") return;
    card.dataset.mediaBound = "true";

    const tabs = card.querySelectorAll("[data-media-tab]");
    const panels = card.querySelectorAll("[data-media-panel]");
    const mainImg = card.querySelector("[data-main-screenshot]");
    const thumbs = card.querySelectorAll("[data-thumb-src]");

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const target = tab.dataset.mediaTab;
        tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
        panels.forEach((panel) => {
          panel.classList.toggle("is-active", panel.dataset.mediaPanel === target);
        });
      });
    });

    thumbs.forEach((thumb) => {
      thumb.addEventListener("click", () => {
        if (!mainImg) return;
        mainImg.src = thumb.dataset.thumbSrc;
        mainImg.alt = thumb.dataset.thumbAlt || mainImg.alt;
        thumbs.forEach((b) => b.classList.toggle("is-active", b === thumb));

        // サムネイルをクリックしたら画像タブに切り替え
        const imageTab = card.querySelector('[data-media-tab="image"]');
        if (imageTab) imageTab.click();
      });
    });

    const videoPanel = card.querySelector('[data-media-panel="video"]');
    const sourceEl = videoPanel ? videoPanel.querySelector("source") : null;
    if (videoPanel && sourceEl) {
      sourceEl.addEventListener("error", () => {
        if (videoPanel.querySelector(".video-missing-overlay")) return;
        const overlay = document.createElement("div");
        overlay.className = "video-missing-overlay is-visible";
        const titleEl = document.createElement("strong");
        titleEl.textContent = "プレイ動画ファイル未配置";
        const descEl = document.createElement("span");
        const codeEl = document.createElement("code");
        codeEl.textContent = sourceEl.getAttribute("src") || "assets/videos/...";
        descEl.appendChild(codeEl);
        descEl.append(" を配置するとここで再生できます");
        overlay.append(titleEl, descEl);
        videoPanel.appendChild(overlay);
      });
    }
  });
}

/* 画像拡大ライトボックス */
function initLightbox() {
  const lightbox = document.querySelector("[data-lightbox]");
  if (!lightbox) return;

  const lightboxImg = lightbox.querySelector("[data-lightbox-img]");
  const lightboxCaption = lightbox.querySelector("[data-lightbox-caption]");
  const closeBtn = lightbox.querySelector("[data-lightbox-close]");

  const open = (src, caption) => {
    if (!lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || "";
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || "";
    }
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
  };

  const close = () => {
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
  };

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-sweets-remove]")) return;
    const zoomEl = e.target.closest("[data-zoomable]");
    if (!zoomEl) return;
    const img = zoomEl.tagName === "IMG" ? zoomEl : zoomEl.querySelector("img");
    if (!img) return;
    const caption = zoomEl.dataset.caption || img.alt || "";
    open(img.src, caption);
  });

  if (closeBtn) closeBtn.addEventListener("click", close);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
      close();
    }
  });
}

/* Webゲーム起動モーダル */
function initGameLauncherModal() {
  const modal = document.querySelector("[data-game-modal]");
  if (!modal) return;

  const frame = modal.querySelector("[data-game-modal-frame]");
  const titleEl = modal.querySelector("[data-game-modal-title]");
  const closeBtn = modal.querySelector("[data-game-modal-close]");
  const reloadBtn = modal.querySelector("[data-game-modal-reload]");
  const externalLink = modal.querySelector("[data-game-modal-external]");
  let currentUrl = "";

  const openGame = (url, title) => {
    if (!frame || !url) return;
    currentUrl = url;
    frame.src = url;
    if (titleEl) titleEl.textContent = title || "Webゲームプレイ";
    if (externalLink) externalLink.href = url;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    frame.addEventListener(
      "load",
      () => {
        try {
          frame.contentWindow?.focus();
        } catch {
          // クロスオリジン時は無視
        }
      },
      { once: true }
    );
  };

  const closeGame = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (frame) frame.src = "about:blank";
  };

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-launch-game]");
    if (!btn) return;
    openGame(btn.dataset.launchGame, btn.dataset.launchTitle);
  });

  if (reloadBtn) {
    reloadBtn.addEventListener("click", () => {
      if (frame && currentUrl) frame.src = currentUrl;
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeGame);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeGame();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      closeGame();
    }
  });
}

/* スイーツ巡りフォトギャラリー：ブラウザからの画像追加＆保存 */
function initSweetsGalleryUploader() {
  const gallery = document.querySelector("[data-sweets-gallery]");
  const fileInput = document.querySelector("[data-sweets-file-input]");
  const captionInput = document.querySelector("[data-sweets-caption-input]");
  const clearBtn = document.querySelector("[data-sweets-clear]");
  if (!gallery || !fileInput) return;

  const STORAGE_KEY = "portfolio_sweets_gallery_v1";

  const loadSaved = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveAll = (items) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // 容量超過時などはメモリ上の表示のみ継続
    }
  };

  const renderUserItems = (items) => {
    gallery.querySelectorAll("[data-user-sweets-item]").forEach((el) => el.remove());

    items.forEach((item, index) => {
      const figure = document.createElement("figure");
      figure.className = "gallery-item is-user-added";
      figure.setAttribute("data-zoomable", "");
      figure.setAttribute("data-user-sweets-item", "");
      figure.dataset.caption = item.caption;

      const img = document.createElement("img");
      img.src = item.dataUrl;
      img.alt = item.caption;

      const figcaption = document.createElement("figcaption");
      figcaption.className = "gallery-caption";
      figcaption.textContent = item.caption;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "gallery-remove-btn";
      removeBtn.setAttribute("data-sweets-remove", "");
      removeBtn.setAttribute("aria-label", "この画像を削除");
      removeBtn.textContent = "✕";
      removeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const next = loadSaved().filter((_, i) => i !== index);
        saveAll(next);
        renderUserItems(next);
      });

      figure.append(img, figcaption, removeBtn);
      gallery.appendChild(figure);
    });
  };

  renderUserItems(loadSaved());

  fileInput.addEventListener("change", async () => {
    const files = Array.from(fileInput.files || []);
    if (!files.length) return;

    const customCaption = captionInput ? captionInput.value.trim() : "";
    const current = loadSaved();

    const readFile = (file) =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => {
          resolve({
            dataUrl: String(reader.result || ""),
            caption: customCaption || file.name.replace(/\.[^.]+$/, "") || "スイーツ写真",
          });
        };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });

    const added = (await Promise.all(files.map(readFile))).filter(Boolean);
    const updated = [...current, ...added];
    saveAll(updated);
    renderUserItems(updated);

    fileInput.value = "";
    if (captionInput) captionInput.value = "";
  });

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_KEY);
      renderUserItems([]);
    });
  }
}

/* ゲーム概要の追加・編集・削除（2ページ目） */
function initCustomGamesManager() {
  const stack = document.querySelector("[data-games-stack]");
  const editorCard = document.querySelector("[data-game-editor]");
  const form = document.querySelector("[data-game-form]");
  const emptyEl = document.querySelector("[data-games-empty]");
  if (!stack || !editorCard || !form) return;

  const STORAGE_KEY = "portfolio_custom_games_v1";
  const openBtn = document.querySelector("[data-open-game-editor]");
  const closeBtns = document.querySelectorAll("[data-close-game-editor]");
  const headingEl = editorCard.querySelector("[data-editor-heading]");

  const getField = (name) => form.querySelector(`[data-field="${name}"]`);

  const isSafeUrl = (url) => {
    const trimmed = String(url || "").trim();
    if (!trimmed) return false;
    return !/^javascript:/i.test(trimmed);
  };

  const loadGames = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  const saveGames = (games) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(games));
    } catch {
      // 容量超過時はメモリ上のみ反映
    }
  };

  const updateEmptyState = () => {
    if (!emptyEl) return;
    const hasCards = stack.querySelectorAll(".game-card").length > 0;
    emptyEl.hidden = hasCards;
  };

  const openEditor = (game = null) => {
    form.reset();
    getField("id").value = game ? game.id : "";
    getField("title").value = game ? game.title : "";
    getField("tags").value = game ? (game.tags || []).join(", ") : "";
    getField("overview").value = game ? game.overview : "";
    getField("role").value = game ? (game.roles || []).join("\n") : "";
    getField("challenge").value = game ? game.challenge : "";
    getField("videoUrl").value = game ? game.videoUrl || "" : "";
    getField("playUrl").value = game ? game.playUrl || "" : "";

    if (headingEl) {
      headingEl.textContent = game ? `「${game.title}」を編集` : "新しいゲームを追加";
    }
    editorCard.hidden = false;
    editorCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const closeEditor = () => {
    editorCard.hidden = true;
    form.reset();
  };

  const buildGameCard = (game) => {
    const article = document.createElement("article");
    article.className = "game-card";
    article.setAttribute("data-game-card", "");
    article.setAttribute("data-custom-game-card", "");

    // 左側メディアエリア
    const media = document.createElement("div");
    media.className = "game-media";

    const mediaTabs = document.createElement("div");
    mediaTabs.className = "media-tabs";
    const tabGroup = document.createElement("div");
    tabGroup.className = "media-tab-group";
    tabGroup.setAttribute("role", "tablist");

    const imgTab = document.createElement("button");
    imgTab.type = "button";
    imgTab.className = "media-tab is-active";
    imgTab.setAttribute("data-media-tab", "image");
    imgTab.textContent = "プレイ画像";

    const vidTab = document.createElement("button");
    vidTab.type = "button";
    vidTab.className = "media-tab";
    vidTab.setAttribute("data-media-tab", "video");
    vidTab.textContent = "プレイ動画";

    tabGroup.append(imgTab, vidTab);
    const note = document.createElement("span");
    note.className = "section-note";
    note.textContent = game.images && game.images.length ? "画像クリックで拡大" : "";
    mediaTabs.append(tabGroup, note);

    const stage = document.createElement("div");
    stage.className = "media-stage";

    const imgPanel = document.createElement("div");
    imgPanel.className = "media-panel is-active";
    imgPanel.setAttribute("data-media-panel", "image");

    if (game.images && game.images.length) {
      const mainImg = document.createElement("img");
      mainImg.src = game.images[0];
      mainImg.alt = `${game.title} プレイ画面`;
      mainImg.setAttribute("data-main-screenshot", "");
      mainImg.setAttribute("data-zoomable", "");
      mainImg.dataset.caption = `${game.title} — プレイ画面`;
      imgPanel.appendChild(mainImg);
    } else {
      const emptyImg = document.createElement("div");
      emptyImg.className = "media-empty-stage";
      emptyImg.textContent = "プレイ画像は未設定です（「編集」から追加できます）";
      imgPanel.appendChild(emptyImg);
    }

    const vidPanel = document.createElement("div");
    vidPanel.className = "media-panel";
    vidPanel.setAttribute("data-media-panel", "video");

    if (isSafeUrl(game.videoUrl)) {
      const video = document.createElement("video");
      video.controls = true;
      video.preload = "metadata";
      if (game.images && game.images.length) video.poster = game.images[0];
      const source = document.createElement("source");
      source.src = game.videoUrl.trim();
      source.type = "video/mp4";
      video.appendChild(source);
      vidPanel.appendChild(video);
    } else {
      const emptyVid = document.createElement("div");
      emptyVid.className = "media-empty-stage";
      emptyVid.textContent = "プレイ動画は未設定です（「編集」からパス・URLを設定できます）";
      vidPanel.appendChild(emptyVid);
    }

    stage.append(imgPanel, vidPanel);
    media.append(mediaTabs, stage);

    if (game.images && game.images.length > 1) {
      const thumbsWrap = document.createElement("div");
      thumbsWrap.className = "media-thumbs";
      game.images.slice(0, 4).forEach((src, i) => {
        const tBtn = document.createElement("button");
        tBtn.type = "button";
        tBtn.className = `thumb-btn${i === 0 ? " is-active" : ""}`;
        tBtn.setAttribute("data-thumb-src", src);
        tBtn.setAttribute("data-thumb-alt", `${game.title} 画面 ${i + 1}`);
        const tImg = document.createElement("img");
        tImg.src = src;
        tImg.alt = `サムネイル ${i + 1}`;
        tBtn.appendChild(tImg);
        thumbsWrap.appendChild(tBtn);
      });
      media.appendChild(thumbsWrap);
    }

    if (isSafeUrl(game.playUrl)) {
      const launchBar = document.createElement("div");
      launchBar.className = "game-launch-bar";

      const launchBtn = document.createElement("button");
      launchBtn.type = "button";
      launchBtn.className = "btn-launch";
      launchBtn.setAttribute("data-launch-game", game.playUrl.trim());
      launchBtn.setAttribute("data-launch-title", `${game.title} — Webプレイ`);
      launchBtn.textContent = "▶ Webでゲームを起動";

      const extLink = document.createElement("a");
      extLink.href = game.playUrl.trim();
      extLink.target = "_blank";
      extLink.rel = "noopener noreferrer";
      extLink.className = "btn-external";
      extLink.textContent = "別タブで開く ↗";

      launchBar.append(launchBtn, extLink);
      media.appendChild(launchBar);
    }

    // 右側説明エリア
    const body = document.createElement("div");
    body.className = "game-body";

    const header = document.createElement("header");
    header.className = "game-header";

    const topRow = document.createElement("div");
    topRow.className = "game-card-top-row";

    const tagsWrap = document.createElement("div");
    tagsWrap.className = "game-meta-tags";
    (game.tags || []).forEach((tagText, idx) => {
      const tag = document.createElement("span");
      tag.className = idx % 2 === 1 ? "tag tag-purple" : "tag";
      tag.textContent = tagText;
      tagsWrap.appendChild(tag);
    });

    const actions = document.createElement("div");
    actions.className = "game-card-actions";
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn-mini";
    editBtn.textContent = "編集";
    editBtn.addEventListener("click", () => openEditor(game));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn-mini is-danger";
    delBtn.textContent = "削除";
    delBtn.addEventListener("click", () => {
      const next = loadGames().filter((g) => g.id !== game.id);
      saveGames(next);
      renderAll();
    });

    actions.append(editBtn, delBtn);
    topRow.append(tagsWrap, actions);

    const h2 = document.createElement("h2");
    h2.className = "game-title";
    h2.textContent = game.title;
    header.append(topRow, h2);
    body.appendChild(header);

    const makeBlock = (heading, contentEl) => {
      const block = document.createElement("div");
      block.className = "game-block";
      const h3 = document.createElement("h3");
      h3.textContent = heading;
      block.append(h3, contentEl);
      return block;
    };

    const overviewP = document.createElement("p");
    overviewP.textContent = game.overview || "未記入";
    body.appendChild(makeBlock("ゲーム内容概要", overviewP));

    if (game.roles && game.roles.length) {
      const ul = document.createElement("ul");
      game.roles.forEach((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        ul.appendChild(li);
      });
      body.appendChild(makeBlock("自分がかかわったところ", ul));
    } else {
      const roleP = document.createElement("p");
      roleP.textContent = "未記入";
      body.appendChild(makeBlock("自分がかかわったところ", roleP));
    }

    const chP = document.createElement("p");
    chP.textContent = game.challenge || "未記入";
    body.appendChild(makeBlock("苦労したところ・解決策", chP));

    article.append(media, body);
    return article;
  };

  const renderAll = () => {
    stack.querySelectorAll("[data-custom-game-card]").forEach((el) => el.remove());
    loadGames().forEach((game) => {
      const card = buildGameCard(game);
      stack.appendChild(card);
    });
    initGameMediaSwitchers(stack);
    updateEmptyState();
  };

  if (openBtn) {
    openBtn.addEventListener("click", () => openEditor(null));
  }
  closeBtns.forEach((btn) => btn.addEventListener("click", closeEditor));

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = getField("title").value.trim();
    if (!title) return;

    const id = getField("id").value || `game_${Date.now()}`;
    const tags = getField("tags")
      .value.split(/[,、]/)
      .map((s) => s.trim())
      .filter(Boolean);
    const overview = getField("overview").value.trim();
    const roles = getField("role")
      .value.split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    const challenge = getField("challenge").value.trim();
    const videoUrl = getField("videoUrl").value.trim();
    const playUrl = getField("playUrl").value.trim();

    const files = Array.from(getField("imageFiles").files || []);
    const readImg = (file) =>
      new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ""));
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      });

    let images = [];
    if (files.length) {
      images = (await Promise.all(files.map(readImg))).filter(Boolean);
    } else {
      const existing = loadGames().find((g) => g.id === id);
      if (existing && Array.isArray(existing.images)) {
        images = existing.images;
      }
    }

    const entry = { id, title, tags, overview, roles, challenge, images, videoUrl, playUrl };
    const current = loadGames();
    const idx = current.findIndex((g) => g.id === id);
    if (idx >= 0) {
      current[idx] = entry;
    } else {
      current.push(entry);
    }

    saveGames(current);
    renderAll();
    closeEditor();
  });

  renderAll();
}
