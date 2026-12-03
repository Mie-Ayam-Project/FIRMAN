const productGrid = document.querySelector("#produkGrid");
const productPagination = document.querySelector("#produkPagination");
const productRendererUrl = document.currentScript.src;
const productsPerPage = 4;
let validProducts = [];
let currentPage = 1;

function createProductText(tagName, className, text) {
  const element = document.createElement(tagName);
  element.className = className;
  element.textContent = text;
  return element;
}

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-img-wrap";

  const badge = document.createElement("span");
  badge.className = "product-badge";
  badge.textContent = "Per Dus";
  imageWrap.append(badge);

  const image = document.createElement("img");
  image.className = "product-img";
  image.src = product.gambar || "../../assets/images/produk/kalengsardenpolijesippengensardenpakenasitambahsambelmakanpakekerupukikanaselijemberjosjismantapbujang.png";
  image.alt = product.alt || product.judul;
  image.width = 1200;
  image.height = 1200;
  image.loading = "lazy";
  image.decoding = "async";
  image.addEventListener(
    "error",
    () => {
      if (!image.dataset.fallbackTried) {
        image.dataset.fallbackTried = "true";
        if (image.src.endsWith(".png")) {
          image.src = image.src.replace(/\.png$/, ".jpg");
          return;
        } else if (image.src.endsWith(".jpg")) {
          image.src = image.src.replace(/\.jpg$/, ".png");
          return;
        }
      }
      image.remove();
      imageWrap.textContent = "Gambar produk belum tersedia.";
      imageWrap.classList.add("product-img-missing");
    },
    { once: false },
  );
  imageWrap.append(image);

  const info = document.createElement("div");
  info.className = "product-info";
  info.append(
    createProductText("h2", "product-title", product.judul),
    createProductText("p", "product-desc", product.deskripsi),
  );

  const bottom = document.createElement("div");
  bottom.className = "product-bottom";

  const priceWrap = document.createElement("div");
  priceWrap.className = "product-price-wrap";

  const priceEl = document.createElement("span");
  priceEl.className = "product-price";
  priceEl.append(document.createTextNode(`${product.harga} `));
  const unitEl = document.createElement("span");
  unitEl.className = "product-unit";
  unitEl.textContent = "/ kaleng";
  priceEl.append(unitEl);

  const unitNote = document.createElement("span");
  unitNote.className = "product-unit-note";
  unitNote.textContent = "Min. pembelian 1 dus (30 kaleng)";

  priceWrap.append(priceEl, unitNote);
  bottom.append(priceWrap);

  const action = document.createElement("a");
  action.className = "product-action-btn";
  action.href = new URL(`../page/produk/detail.html?id=${encodeURIComponent(product.id)}`, productRendererUrl).href;
  action.setAttribute("aria-label", `Lihat detail ${product.judul}`);

  const arrow = document.createElement("img");
  arrow.src = new URL("../assets/icons/arrow-up-right.svg", productRendererUrl).href;
  arrow.alt = "";
  arrow.setAttribute("aria-hidden", "true");
  arrow.className = "product-action-icon";
  action.append(arrow);
  bottom.append(action);

  card.style.cursor = "pointer";
  card.addEventListener("click", (e) => {
    if (e.target.closest("a, button")) return;
    window.location.href = action.href;
  });

  info.append(bottom);
  card.append(imageWrap, info);
  return card;
}

function createPaginationButton(label, page, accessibleLabel, disabled = false) {
  const button = document.createElement("button");
  button.className = "produk-page-button";
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-label", accessibleLabel);
  button.disabled = disabled;
  button.addEventListener("click", () => renderProducts(page));
  return button;
}

function renderProducts(page) {
  const totalPages = Math.ceil(validProducts.length / productsPerPage);
  currentPage = Math.min(Math.max(page, 1), totalPages);
  const start = (currentPage - 1) * productsPerPage;

  productGrid.replaceChildren(
    ...validProducts
      .slice(start, start + productsPerPage)
      .map(createProductCard),
  );

  if (totalPages <= 1) {
    productPagination.replaceChildren();
    productPagination.hidden = true;
    productPagination.style.display = "none";
    return;
  }

  productPagination.hidden = false;
  productPagination.style.display = "";

  const controls = [
    createPaginationButton("‹", currentPage - 1, "Halaman sebelumnya", currentPage === 1),
  ];

  for (let pageNumber = 1; pageNumber <= totalPages; pageNumber += 1) {
    const button = createPaginationButton(
      String(pageNumber),
      pageNumber,
      `Halaman ${pageNumber}`,
    );
    if (pageNumber === currentPage) {
      button.classList.add("is-active");
      button.setAttribute("aria-current", "page");
    }
    controls.push(button);
  }

  controls.push(
    createPaginationButton(
      "›",
      currentPage + 1,
      "Halaman berikutnya",
      currentPage === totalPages,
    ),
  );
  productPagination.replaceChildren(...controls);
}

if (!productGrid || !productPagination) {
  console.error("Elemen daftar produk atau pagination tidak ditemukan.");
} else if (typeof Produk === "undefined" || !Array.isArray(Produk)) {
  productGrid.append(
    createProductText("p", "produk-error", "Data produk belum dapat dimuat."),
  );
  productPagination.hidden = true;
} else {
  validProducts = Produk.filter(
    (product) =>
      product &&
      product.id &&
      product.judul &&
      product.gambar &&
      product.deskripsi &&
      product.harga,
  );

  if (validProducts.length !== Produk.length) {
    console.error("Sebagian data produk belum memiliki gambar, judul, deskripsi, atau harga.");
  }

  if (validProducts.length === 0) {
    productGrid.append(
      createProductText("p", "produk-error", "Belum ada produk untuk ditampilkan."),
    );
    productPagination.hidden = true;
  } else {
    renderProducts(currentPage);
  }
}
