(() => {
  "use strict";

  const alatList = document.querySelector("#alatList");
  const alatJumpNav = document.querySelector("#alatJumpNav");
  const alatStageWrap = document.querySelector("#alatStageWrap");
  const prevBtn = document.querySelector("#alatPrevBtn");
  const nextBtn = document.querySelector("#alatNextBtn");
  const stageCaption = document.querySelector("#alatStageCaption");
  const DEFAULT_IMAGE = "../assets/images/alat/mesinpengirisikan.webp";

  const STAGE_LABELS = [
    "Tahap 01 · Persiapan",
    "Tahap 02 · Pencucian",
    "Tahap 03 · Exhausting",
    "Tahap 04 · Penutupan",
    "Tahap 05 · Sterilisasi Kritis",
  ];

  let activeIndex = 0;
  let cards = [];
  let jumpButtons = [];
  let validItems = [];

  function createAlatText(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    element.textContent = text;
    return element;
  }

  function parseSpecEntry(rawSpec) {
    const text = String(rawSpec || "").trim();
    const colonIndex = text.indexOf(":");
    if (colonIndex > 0 && colonIndex < text.length - 1) {
      return {
        label: text.slice(0, colonIndex).trim(),
        value: text.slice(colonIndex + 1).trim(),
      };
    }
    return { label: "", value: text };
  }

  function getSpecIconSvg(label) {
    const key = String(label || "").toLowerCase();

    if (key.includes("suhu") || key.includes("panas")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="16" y1="7" x2="18" y2="7"/><line x1="16" y1="10" x2="17.5" y2="10"/></svg>`;
    }
    if (key.includes("tekanan")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 12l3.5-3.5"/><circle cx="12" cy="12" r="1.2"/><path d="M7.5 16.5h9"/></svg>`;
    }
    if (key.includes("daya") || key.includes("listrik")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12L13 3Z"/></svg>`;
    }
    if (key.includes("waktu")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="7.5"/><polyline points="12 9.5 12 13 14.5 14.5"/><line x1="10" y1="3" x2="14" y2="3"/></svg>`;
    }
    if (key.includes("material")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 3.5 3.5 8 12 12.5 20.5 8 12 3.5"/><polyline points="3.5 12.5 12 17 20.5 12.5"/><polyline points="3.5 16.5 12 21 20.5 16.5"/></svg>`;
    }
    if (key.includes("ketebalan") || key.includes("ukuran") || key.includes("akurasi")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7.5" width="18" height="9" rx="1.8"/><line x1="7" y1="7.5" x2="7" y2="11.5"/><line x1="10.5" y1="7.5" x2="10.5" y2="10"/><line x1="14" y1="7.5" x2="14" y2="11.5"/><line x1="17.5" y1="7.5" x2="17.5" y2="10"/></svg>`;
    }
    if (key.includes("sertifikasi")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l6.5 2.6v5.6c0 4.6-2.8 8.2-6.5 9.8-3.7-1.6-6.5-5.2-6.5-9.8V5.6L12 3Z"/><polyline points="9 12 11.2 14.2 15.2 10"/></svg>`;
    }
    if (key.includes("sistem")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="9" cy="7" r="2.2"/><circle cx="15" cy="17" r="2.2"/></svg>`;
    }
    if (key.includes("kapasitas")) {
      return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 8.5l-8-4.5-8 4.5v7l8 4.5 8-4.5v-7Z"/><polyline points="4 8.5 12 13 20 8.5"/><line x1="12" y1="13" x2="12" y2="20"/></svg>`;
    }

    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.08a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>`;
  }

  function createJumpButton(item, index) {
    const num = String(index + 1).padStart(2, "0");
    const shortName = item.judul.split("(")[0].trim();
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "alat-jump-link";
    btn.setAttribute("aria-label", `Lihat ${num} ${shortName}`);

    const numSpan = createAlatText("span", "alat-jump-num", num);
    const labelSpan = createAlatText("span", "alat-jump-label", shortName);
    btn.append(numSpan, labelSpan);

    btn.addEventListener("click", () => {
      goToSlide(index);
    });
    return btn;
  }

  function createAlatCard(item, index) {
    const card = document.createElement("article");
    const isReversed = index % 2 === 1;
    card.className = "alat-card is-feature";
    if (isReversed) card.classList.add("is-reversed");
    card.id = `alat-item-${item.id}`;
    card.setAttribute("aria-labelledby", `alat-title-${item.id}`);

    const media = document.createElement("div");
    media.className = "alat-media";

    const image = document.createElement("img");
    image.className = "alat-img";

    let imgSrc = item.gambar || DEFAULT_IMAGE;
    if (imgSrc.startsWith("/")) {
      imgSrc = ".." + imgSrc;
    }
    image.src = imgSrc;
    image.alt = item.alt || item.judul;
    image.width = 800;
    image.height = 600;
    image.loading = index === 0 ? "eager" : "lazy";
    image.decoding = "async";

    image.addEventListener(
      "error",
      () => {
        image.remove();
        media.append(
          createAlatText("p", "alat-img-missing", "Foto mesin belum tersedia."),
        );
      },
      { once: true },
    );

    const indexTag = createAlatText(
      "span",
      "alat-index-tag",
      String(index + 1).padStart(2, "0"),
    );
    indexTag.setAttribute("aria-hidden", "true");
    media.append(image, indexTag);

    const body = document.createElement("div");
    body.className = "alat-body";

    const header = document.createElement("div");
    header.className = "alat-header";

    const stageLabel =
      STAGE_LABELS[index] || `Unit ${String(index + 1).padStart(2, "0")}`;
    header.append(createAlatText("span", "alat-stage", stageLabel));

    const title = createAlatText("h3", "alat-title", item.judul);
    title.id = `alat-title-${item.id}`;
    header.append(title);

    const descWrap = document.createElement("div");
    descWrap.className = "alat-desc-group";
    const paragraphs = Array.isArray(item.deskripsi)
      ? item.deskripsi
      : [String(item.deskripsi || "")];
    paragraphs.filter(Boolean).forEach((text) => {
      descWrap.append(createAlatText("p", "alat-desc", text));
    });

    body.append(header, descWrap);

    if (Array.isArray(item.spesifikasi) && item.spesifikasi.length > 0) {
      const specifications = document.createElement("div");
      specifications.className = "alat-specs";
      specifications.append(
        createAlatText(
          "h4",
          "alat-sr-only",
          item.judulSpesifikasi || "Spesifikasi Teknis",
        ),
      );

      const dl = document.createElement("dl");
      dl.className = "alat-spec-grid";

      item.spesifikasi.forEach((rawSpec) => {
        const parsed = parseSpecEntry(rawSpec);
        const row = document.createElement("div");
        row.className = "alat-spec-row";
        row.title = parsed.label
          ? `${parsed.label}: ${parsed.value}`
          : parsed.value;

        const iconWrap = document.createElement("span");
        iconWrap.className = "alat-spec-icon";
        iconWrap.setAttribute("aria-hidden", "true");
        iconWrap.innerHTML = getSpecIconSvg(parsed.label);
        row.append(iconWrap);

        if (parsed.label) {
          row.append(
            createAlatText("dt", "alat-sr-only", parsed.label),
            createAlatText("dd", "alat-spec-val", parsed.value),
          );
        } else {
          row.append(createAlatText("dd", "alat-spec-val", parsed.value));
        }
        dl.append(row);
      });

      specifications.append(dl);
      body.append(specifications);
    }

    card.append(media, body);

    card.addEventListener("click", () => {
      const pos = card.getAttribute("data-pos");
      if (pos === "prev" || pos === "next") {
        goToSlide(index);
      }
    });

    return card;
  }

  function updateCarousel(instant = false) {
    const total = cards.length;
    if (total === 0) return;

    cards.forEach((card, i) => {
      const prevPos = card.getAttribute("data-pos");
      let diff = (i - activeIndex) % total;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;

      let nextPos = "hidden-right";
      if (diff === 0) {
        nextPos = "center";
      } else if (diff === -1) {
        nextPos = "prev";
      } else if (diff === 1) {
        nextPos = "next";
      } else if (diff < -1) {
        nextPos = "hidden-left";
      }

      const wasHidden = prevPos === "hidden-left" || prevPos === "hidden-right";
      const isHidden = nextPos === "hidden-left" || nextPos === "hidden-right";
      const shouldSkipTransition =
        instant || (wasHidden && isHidden && prevPos !== nextPos);

      if (
        !instant &&
        ((prevPos === "hidden-left" && nextPos === "next") ||
          (prevPos === "hidden-right" && nextPos === "prev"))
      ) {
        const entryWing = nextPos === "next" ? "hidden-right" : "hidden-left";
        card.classList.add("is-wrapping");
        card.setAttribute("data-pos", entryWing);
        void card.offsetWidth;
        card.classList.remove("is-wrapping");
      }

      if (shouldSkipTransition) {
        card.classList.add("is-wrapping");
      }

      card.setAttribute("data-pos", nextPos);
      if (nextPos === "center") {
        card.removeAttribute("aria-hidden");
      } else {
        card.setAttribute("aria-hidden", "true");
      }

      if (shouldSkipTransition) {
        void card.offsetWidth;
        card.classList.remove("is-wrapping");
      }
    });

    jumpButtons.forEach((btn, i) => {
      const isCurrent = i === activeIndex;
      btn.classList.toggle("is-active", isCurrent);
      btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });

    if (stageCaption && validItems[activeIndex]) {
      const item = validItems[activeIndex];
      const num = String(activeIndex + 1).padStart(2, "0");
      const totalStr = String(total).padStart(2, "0");
      const stage = STAGE_LABELS[activeIndex] || `Unit ${num}`;
      stageCaption.textContent = `${num} / ${totalStr} · ${stage} · ${item.judul}`;
    }
  }

  function goToSlide(index) {
    const total = cards.length;
    if (total === 0) return;
    const nextIndex = ((index % total) + total) % total;
    if (nextIndex === activeIndex) return;
    activeIndex = nextIndex;
    updateCarousel(false);
  }

  function renderStateMessage(className, text) {
    alatList.innerHTML = "";
    alatList.append(createAlatText("p", className, text));
    if (alatJumpNav) alatJumpNav.innerHTML = "";
    if (prevBtn) prevBtn.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
    if (stageCaption) stageCaption.textContent = "";
  }

  function initAlatPage() {
    if (!alatList) return;

    if (typeof alat === "undefined" || !Array.isArray(alat)) {
      renderStateMessage(
        "alat-error",
        "Data alat produksi gagal dimuat. Muat ulang halaman untuk mencoba lagi.",
      );
      return;
    }

    validItems = alat.filter(
      (item) =>
        item &&
        item.id &&
        item.judul &&
        item.gambar &&
        (Array.isArray(item.deskripsi) || typeof item.deskripsi === "string") &&
        Array.isArray(item.spesifikasi),
    );

    if (validItems.length === 0) {
      renderStateMessage(
        "alat-empty",
        "Belum ada data alat produksi yang tersedia saat ini.",
      );
      return;
    }

    cards = validItems.map((item, index) =>
      createAlatCard(item, index, validItems.length),
    );

    alatList.innerHTML = "";
    alatList.append(...cards);

    if (alatJumpNav) {
      alatJumpNav.innerHTML = "";
      jumpButtons = validItems.map((item, index) =>
        createJumpButton(item, index),
      );
      alatJumpNav.append(...jumpButtons);
    }

    if (prevBtn) {
      prevBtn.hidden = validItems.length <= 1;
      prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1));
    }

    if (nextBtn) {
      nextBtn.hidden = validItems.length <= 1;
      nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1));
    }

    if (alatStageWrap) {
      alatStageWrap.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          goToSlide(activeIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          goToSlide(activeIndex + 1);
        }
      });

      let touchStartX = 0;
      alatStageWrap.addEventListener(
        "touchstart",
        (e) => {
          touchStartX = e.changedTouches[0].screenX;
        },
        { passive: true },
      );

      alatStageWrap.addEventListener(
        "touchend",
        (e) => {
          const diffX = touchStartX - e.changedTouches[0].screenX;
          if (diffX > 45) goToSlide(activeIndex + 1);
          else if (diffX < -45) goToSlide(activeIndex - 1);
        },
        { passive: true },
      );
    }

    updateCarousel(true);
    window.dispatchEvent(new Event("resize"));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAlatPage);
  } else {
    initAlatPage();
  }
})();
