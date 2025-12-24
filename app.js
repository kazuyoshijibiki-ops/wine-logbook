const form = document.getElementById("wine-form");
const compareEl = document.getElementById("compare");
const reviewsEl = document.getElementById("reviews");
const linksEl = document.getElementById("purchase-links");
const matchRateEl = document.getElementById("match-rate");
const overallRange = document.getElementById("overall-range");
const overallValue = document.getElementById("overall-value");
const overallStars = document.getElementById("overall-stars");
const wineNameInput = document.getElementById("wine-name");
const wineSuggestions = document.getElementById("wine-suggestions");
const wineSuggestionList = document.getElementById("wine-suggestion-list");
const grapeSuggestionList = document.getElementById("grape-suggestions");
const vintageSelect = document.getElementById("vintage-select");
const countryInput = document.getElementById("country-input");
const producerInput = document.getElementById("producer-input");
const typeRadios = Array.from(document.querySelectorAll('input[name="type"]'));
const photoGrid = document.getElementById("photo-grid");
const imageUrlInput = document.getElementById("image-url");
const grapeInput = document.getElementById("grape-input");
const grapeAdd = document.getElementById("grape-add");
const grapeTags = document.getElementById("grape-tags");
const grapeFields = [
  document.getElementById("grape1"),
  document.getElementById("grape2"),
  document.getElementById("grape3"),
];
const grapeSelections = [];

function setOverallDisplay(value) {
  overallValue.textContent = value.toFixed(1);
  overallStars.style.setProperty("--rating", value.toFixed(1));
}

overallRange.addEventListener("input", (event) => {
  setOverallDisplay(Number(event.target.value));
});

let searchTimer = null;
let cachedWineSuggestions = [];
let currentPhotos = [];
const grapeSuggestionsByType = {
  赤: [
    "カベルネ・ソーヴィニヨン",
    "メルロ",
    "ピノ・ノワール",
    "シラー",
    "グルナッシュ",
    "テンプラニーリョ",
    "サンジョヴェーゼ",
    "ネッビオーロ",
    "マルベック",
    "カベルネ・フラン",
  ],
  白: [
    "シャルドネ",
    "甲州",
    "ソーヴィニヨン・ブラン",
    "リースリング",
    "ピノ・グリ",
    "シュナン・ブラン",
    "セミヨン",
    "ヴィオニエ",
    "ゲヴュルツトラミネール",
    "アルバリーニョ",
    "モスカート",
  ],
  ロゼ: [
    "グルナッシュ",
    "サンソー",
    "シラー",
    "ムールヴェードル",
    "サンジョヴェーゼ",
    "テンプラニーリョ",
    "カベルネ・ソーヴィニヨン",
    "メルロ",
    "カベルネ・フラン",
    "ネッビオーロ",
  ],
  泡: [
    "シャルドネ",
    "ピノ・ノワール",
    "ピノ・ムニエ",
    "グレラ",
    "マカベオ",
    "チャレッロ",
    "パレリャーダ",
    "リースリング",
    "シュナン・ブラン",
    "モスカート",
  ],
  オレンジ: [
    "ルカツィテリ",
    "リボッラ・ジャッラ",
    "ゲヴュルツトラミネール",
    "ピノ・グリ",
    "マルヴァジア",
    "ムスカ",
    "シャルドネ",
    "ソーヴィニヨン・ブラン",
    "フルミント",
    "アシルティコ",
  ],
  酒精強化: [
    "パロミノ",
    "ペドロ・ヒメネス",
    "マスカット",
    "トゥリガ・ナショナル",
    "トゥリガ・フランカ",
    "ティンタ・ロリス",
    "セリュアル",
    "ヴェルデーリョ",
    "ブアル",
    "マルヴァジア",
  ],
  その他: [
    "ガメイ",
    "カリニャン",
    "サペラヴィ",
    "アリアニコ",
    "カンノナウ",
    "ガルナッチャ・ティンタ",
  ],
};
const allGrapeSuggestions = Array.from(
  new Set(Object.values(grapeSuggestionsByType).flat())
);

async function fetchWineSuggestions(query) {
  try {
    const response = await fetch(`/api/wines?query=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error("API error");
    const data = await response.json();
    return data.items || [];
  } catch (error) {
    return [];
  }
}

function renderWineSuggestions(items) {
  wineSuggestions.innerHTML = "";
  cachedWineSuggestions = items;
  items.forEach((wine) => {
    const option = document.createElement("option");
    option.value = wine.name_ja || wine.name;
    const displayName = wine.name_ja ? `${wine.name_ja} / ${wine.name}` : wine.name;
    option.label = `${displayName} • ${wine.country} / ${wine.type} / ${wine.vintage}`;
    wineSuggestions.appendChild(option);
  });
  renderWineSuggestionList(items);
}

function renderWineSuggestionList(items) {
  wineSuggestionList.innerHTML = "";
  if (!items.length) {
    wineSuggestionList.style.display = "none";
    return;
  }
  items.slice(0, 8).forEach((wine) => {
    const item = document.createElement("div");
    item.className = "suggestion-item";
    const displayName = wine.name_ja || wine.name;
    const detail = `${wine.country} / ${wine.type} / ${wine.vintage}`;
    item.innerHTML = `${displayName}<span>${detail}</span>`;
    item.dataset.value = displayName;
    wineSuggestionList.appendChild(item);
  });
  wineSuggestionList.style.display = "flex";
}

function setSelectedPhoto(url) {
  imageUrlInput.value = url || "";
  Array.from(photoGrid.children).forEach((item) => {
    item.classList.toggle("selected", item.dataset.url === url);
  });
}

async function fetchPhotoSuggestions(query) {
  try {
    const response = await fetch(`/api/photos?query=${encodeURIComponent(query)}`);
    if (!response.ok) throw new Error("API error");
    const data = await response.json();
    return data.items || [];
  } catch (error) {
    return [];
  }
}

function renderPhotoGrid(items) {
  currentPhotos = items.slice(0, 3);
  photoGrid.innerHTML = "";
  if (!currentPhotos.length) {
    imageUrlInput.value = "";
    return;
  }
  currentPhotos.forEach((photo) => {
    const card = document.createElement("div");
    card.className = "photo-item";
    card.dataset.url = photo.url;
    card.innerHTML = `
      <img src="${photo.url}" alt="ワイン写真" loading="lazy" />
      <button type="button" aria-label="写真を削除">×</button>
    `;
    photoGrid.appendChild(card);
  });
  setSelectedPhoto(currentPhotos[0].url);
}

function setTypeSelection(value) {
  const matched = typeRadios.find((radio) => radio.value === value);
  if (matched) {
    matched.checked = true;
    updateGrapeSuggestions(value);
  }
}

function setGrapeTags(grapeString) {
  if (!grapeString) return;
  const parts = grapeString
    .split(/[/,]/)
    .map((value) => value.trim())
    .filter(Boolean);
  grapeSelections.length = 0;
  parts.slice(0, 3).forEach((item) => grapeSelections.push(item));
  renderGrapeTags();
}

async function applyWineAutofill(name) {
  if (!name) return;
  const lower = name.toLowerCase();
  let wine = cachedWineSuggestions.find(
    (item) =>
      item.name.toLowerCase() === lower ||
      (item.name_ja && item.name_ja.toLowerCase() === lower) ||
      (Array.isArray(item.aliases) &&
        item.aliases.some((alias) => alias.toLowerCase() === lower))
  );
  if (!wine) {
    const items = await fetchWineSuggestions(name);
    wine = items.find(
      (item) =>
        item.name.toLowerCase() === lower ||
        (item.name_ja && item.name_ja.toLowerCase() === lower) ||
        (Array.isArray(item.aliases) &&
          item.aliases.some((alias) => alias.toLowerCase() === lower))
    );
  }
  if (!wine) return;
  countryInput.value = wine.country || "";
  producerInput.value = wine.producer || "";
  if (wine.vintage) {
    vintageSelect.value = String(wine.vintage);
  }
  if (wine.type) {
    setTypeSelection(wine.type);
  }
  grapeSelections.length = 0;
  if (wine.grape) {
    setGrapeTags(wine.grape);
  } else {
    renderGrapeTags();
  }
}

function renderGrapeSuggestions(items) {
  grapeSuggestionList.innerHTML = "";
  items.forEach((grape) => {
    const option = document.createElement("option");
    option.value = grape;
    grapeSuggestionList.appendChild(option);
  });
}

function updateGrapeSuggestions(type) {
  if (!type) {
    renderGrapeSuggestions(allGrapeSuggestions);
    return;
  }
  const items = grapeSuggestionsByType[type] || allGrapeSuggestions;
  renderGrapeSuggestions(items);
}

function populateVintageOptions() {
  const currentYear = new Date().getFullYear();
  vintageSelect.innerHTML = "";
  const nvOption = document.createElement("option");
  nvOption.value = "NV";
  nvOption.textContent = "NV";
  vintageSelect.appendChild(nvOption);

  const unknownOption = document.createElement("option");
  unknownOption.value = "";
  unknownOption.textContent = "不明";
  unknownOption.selected = true;
  vintageSelect.appendChild(unknownOption);

  for (let year = currentYear; year >= 1980; year -= 1) {
    const option = document.createElement("option");
    option.value = String(year);
    option.textContent = String(year);
    vintageSelect.appendChild(option);
  }
}

wineNameInput.addEventListener("input", (event) => {
  const query = event.target.value.trim();
  clearTimeout(searchTimer);
  if (!query) {
    wineSuggestions.innerHTML = "";
    wineSuggestionList.style.display = "none";
    renderPhotoGrid([]);
    return;
  }
  const matched = cachedWineSuggestions.find(
    (item) => item.name.toLowerCase() === query.toLowerCase()
  );
  if (matched) {
    applyWineAutofill(matched.name);
  }
  searchTimer = setTimeout(async () => {
    const items = await fetchWineSuggestions(query);
    renderWineSuggestions(items);
    const exact = items.find(
      (item) => item.name.toLowerCase() === query.toLowerCase()
    );
    if (exact) {
      applyWineAutofill(exact.name);
    }
    const photos = await fetchPhotoSuggestions(`${query} wine bottle`);
    renderPhotoGrid(photos);
  }, 200);
});

wineNameInput.addEventListener("change", async (event) => {
  await applyWineAutofill(event.target.value.trim());
});

wineSuggestionList.addEventListener("mousedown", async (event) => {
  const target = event.target.closest(".suggestion-item");
  if (!target) return;
  const value = target.dataset.value;
  wineNameInput.value = value;
  wineSuggestionList.style.display = "none";
  await applyWineAutofill(value);
});

wineNameInput.addEventListener("blur", () => {
  setTimeout(() => {
    wineSuggestionList.style.display = "none";
  }, 150);
});

photoGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  const item = event.target.closest(".photo-item");
  if (!item) return;
  if (button) {
    const url = item.dataset.url;
    currentPhotos = currentPhotos.filter((photo) => photo.url !== url);
    renderPhotoGrid(currentPhotos);
    if (currentPhotos.length === 1) {
      setSelectedPhoto(currentPhotos[0].url);
    }
    return;
  }
  setSelectedPhoto(item.dataset.url);
});

document.querySelectorAll('input[name="type"]').forEach((input) => {
  input.addEventListener("change", (event) => {
    updateGrapeSuggestions(event.target.value);
  });
});

function syncGrapeFields() {
  grapeFields.forEach((field, index) => {
    field.value = grapeSelections[index] || "";
  });
}

function renderGrapeTags() {
  grapeTags.innerHTML = "";
  grapeSelections.forEach((item, index) => {
    const tag = document.createElement("span");
    tag.className = "tag";
    tag.innerHTML = `
      ${item}
      <button type="button" data-index="${index}" aria-label="${item}を削除">×</button>
    `;
    grapeTags.appendChild(tag);
  });
  syncGrapeFields();
}

function addGrapeTag(value) {
  const trimmed = value.trim();
  if (!trimmed) return;
  if (grapeSelections.includes(trimmed)) return;
  if (grapeSelections.length >= 3) return;
  grapeSelections.push(trimmed);
  renderGrapeTags();
}

grapeAdd.addEventListener("click", () => {
  addGrapeTag(grapeInput.value);
  grapeInput.value = "";
  grapeInput.focus();
});

grapeInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addGrapeTag(grapeInput.value);
    grapeInput.value = "";
  }
});

grapeTags.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-index]");
  if (!button) return;
  const index = Number(button.dataset.index);
  grapeSelections.splice(index, 1);
  renderGrapeTags();
});

const localReviews = [
  {
    name: "ブルゴーニュ 2018",
    type: "赤",
    country: "フランス",
    overall: 4.5,
    sweetness: "辛口",
    acidity: "中程度",
    bitterness: "少ない",
    alcohol: "やや高い",
    body: "ミディアム",
    finish: "やや長い",
    note: "香りが華やか、余韻が長い",
  },
  {
    name: "リースリング 2020",
    type: "白",
    country: "ドイツ",
    overall: 3.5,
    sweetness: "甘口",
    acidity: "高い",
    bitterness: "少ない",
    alcohol: "中程度",
    body: "ライト",
    finish: "中程度",
    note: "酸味がシャープ",
  },
];

const scaleMaps = {
  sweetness: ["辛口", "甘口"],
  acidity: ["低い", "中程度", "高い"],
  bitterness: ["少ない", "中程度", "多い"],
  alcohol: ["低い", "やや低い", "中程度", "やや高い", "高い"],
  body: ["ライト", "ミディアム", "フル"],
  finish: ["短い", "やや短い", "中程度", "やや長い", "長い"],
};

function diffLevel(key, mine, teacher) {
  if (!mine || !teacher) return null;
  const scale = scaleMaps[key];
  if (!scale) return null;
  const mineIndex = scale.indexOf(mine);
  const teacherIndex = scale.indexOf(teacher);
  if (mineIndex === -1 || teacherIndex === -1) return null;
  const distance = Math.abs(mineIndex - teacherIndex);
  if (distance === 0) return 0;
  if (distance === 1) return 1;
  if (distance === 2) return 2;
  return 3;
}

function scoreRow(label, mine, teacher, level) {
  const item = document.createElement("div");
  const isEmpty = !mine && !teacher;
  const isMatch = mine && teacher && mine === teacher;
  const isMismatch = mine && teacher && mine !== teacher;
  item.className = "compare-item";
  if (isMatch) item.classList.add("compare-match");
  if (isMismatch) item.classList.add("compare-mismatch");
  if (isEmpty) item.classList.add("compare-empty");
  if (level !== null && level !== undefined) {
    item.classList.add(`compare-diff-${level}`);
  }
  item.innerHTML = `
    <span>${label}</span>
    <span>あなた: ${mine || "-"} / 先生: ${teacher || "-"}</span>
  `;
  return item;
}

function renderCompare(mine) {
  compareEl.innerHTML = "";
  compareEl.appendChild(
    scoreRow(
      "① 甘/辛",
      mine.sweetnessSelf,
      mine.sweetnessTeacher,
      diffLevel("sweetness", mine.sweetnessSelf, mine.sweetnessTeacher)
    )
  );
  compareEl.appendChild(
    scoreRow(
      "② 酸味",
      mine.aciditySelf,
      mine.acidityTeacher,
      diffLevel("acidity", mine.aciditySelf, mine.acidityTeacher)
    )
  );
  compareEl.appendChild(
    scoreRow(
      "③ 苦味",
      mine.bitternessSelf,
      mine.bitternessTeacher,
      diffLevel("bitterness", mine.bitternessSelf, mine.bitternessTeacher)
    )
  );
  compareEl.appendChild(
    scoreRow(
      "④ アルコール",
      mine.alcoholSelf,
      mine.alcoholTeacher,
      diffLevel("alcohol", mine.alcoholSelf, mine.alcoholTeacher)
    )
  );
  compareEl.appendChild(
    scoreRow(
      "⑤ ボディ",
      mine.bodySelf,
      mine.bodyTeacher,
      diffLevel("body", mine.bodySelf, mine.bodyTeacher)
    )
  );
  compareEl.appendChild(
    scoreRow(
      "⑥ 余韻",
      mine.finishSelf,
      mine.finishTeacher,
      diffLevel("finish", mine.finishSelf, mine.finishTeacher)
    )
  );
}

function renderMatchRate(mine) {
  const pairs = [
    [mine.sweetnessSelf, mine.sweetnessTeacher],
    [mine.aciditySelf, mine.acidityTeacher],
    [mine.bitternessSelf, mine.bitternessTeacher],
    [mine.alcoholSelf, mine.alcoholTeacher],
    [mine.bodySelf, mine.bodyTeacher],
    [mine.finishSelf, mine.finishTeacher],
  ];
  const valid = pairs.filter(([a, b]) => a && b);
  const matches = valid.filter(([a, b]) => a === b).length;
  const rate = valid.length ? Math.round((matches / valid.length) * 100) : 0;
  matchRateEl.innerHTML = `
    <div>先生との一致率 ${rate}%</div>
    <span>${matches} / ${valid.length} 項目一致</span>
  `;
}

function renderReviews(reviews) {
  reviewsEl.innerHTML = "";
  reviews.forEach((review) => {
    const card = document.createElement("div");
    card.className = "review-card";
    const overall = Number.isFinite(review.overall) ? review.overall : null;
    const overallText = overall !== null ? overall.toFixed(1) : "-";
    const overallStyle = overall !== null ? `style="--rating: ${overall}"` : "";
    card.innerHTML = `
      <div class="meta">${review.country} / ${review.type}</div>
      <strong>${review.name}</strong>
      <div class="star-row">
        <span class="stars" ${overallStyle}></span>
        <span class="overall-value">${overallText}</span>
      </div>
      <div>甘/辛: ${review.sweetness} / 酸味: ${review.acidity}</div>
      <p>${review.note}</p>
    `;
    reviewsEl.appendChild(card);
  });
}

function buildLinks(query) {
  const encoded = encodeURIComponent(query);
  const links = [
    { label: "楽天で探す", url: `https://search.rakuten.co.jp/search/mall/${encoded}/` },
    { label: "Amazonで探す", url: `https://www.amazon.co.jp/s?k=${encoded}` },
    { label: "Yahooで探す", url: `https://shopping.yahoo.co.jp/search?p=${encoded}` },
    { label: "Vivinoで探す", url: `https://www.vivino.com/search/wines?q=${encoded}` },
  ];

  linksEl.innerHTML = "";
  links.forEach((item) => {
    const anchor = document.createElement("a");
    anchor.href = item.url;
    anchor.target = "_blank";
    anchor.rel = "noopener";
    anchor.textContent = item.label;
    linksEl.appendChild(anchor);
  });
}

async function postReview(payload) {
  try {
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      throw new Error("API error");
    }
    return await response.json();
  } catch (error) {
    return { ok: false, fallback: true };
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const payload = Object.fromEntries(data.entries());
  const aromaNotes = Array.from(
    document.querySelectorAll('input[name="aroma"]:checked')
  ).map((input) => input.value);
  const grape = [payload.grape1, payload.grape2, payload.grape3]
    .map((value) => (value || "").trim())
    .filter(Boolean)
    .join(" / ");

  payload.grape = grape;

  const review = {
    name: payload.name,
    type: payload.type,
    country: payload.country,
    overall: Number(payload.overall),
    sweetness: payload.sweetness_self || "-",
    acidity: payload.acidity_self || "-",
    bitterness: payload.bitterness_self || "-",
    alcohol: payload.alcohol_self || "-",
    body: payload.body_self || "-",
    finish: payload.finish_self || "-",
    note: payload.taste_note || "",
  };

  const result = await postReview({
    wine: payload,
    review: {
      aromaNotes,
      overall: Number(payload.overall),
      sweetnessSelf: payload.sweetness_self || "",
      sweetnessTeacher: payload.sweetness_teacher || "",
      aciditySelf: payload.acidity_self || "",
      acidityTeacher: payload.acidity_teacher || "",
      bitternessSelf: payload.bitterness_self || "",
      bitternessTeacher: payload.bitterness_teacher || "",
      alcoholSelf: payload.alcohol_self || "",
      alcoholTeacher: payload.alcohol_teacher || "",
      bodySelf: payload.body_self || "",
      bodyTeacher: payload.body_teacher || "",
      finishSelf: payload.finish_self || "",
      finishTeacher: payload.finish_teacher || "",
      tasteNote: payload.taste_note || "",
    },
  });
  if (result.fallback) {
    localReviews.unshift(review);
  }

  renderReviews(localReviews.slice(0, 3));
  renderCompare({
    sweetnessSelf: payload.sweetness_self,
    sweetnessTeacher: payload.sweetness_teacher,
    aciditySelf: payload.acidity_self,
    acidityTeacher: payload.acidity_teacher,
    bitternessSelf: payload.bitterness_self,
    bitternessTeacher: payload.bitterness_teacher,
    alcoholSelf: payload.alcohol_self,
    alcoholTeacher: payload.alcohol_teacher,
    bodySelf: payload.body_self,
    bodyTeacher: payload.body_teacher,
    finishSelf: payload.finish_self,
    finishTeacher: payload.finish_teacher,
  });
  renderMatchRate({
    sweetnessSelf: payload.sweetness_self,
    sweetnessTeacher: payload.sweetness_teacher,
    aciditySelf: payload.acidity_self,
    acidityTeacher: payload.acidity_teacher,
    bitternessSelf: payload.bitterness_self,
    bitternessTeacher: payload.bitterness_teacher,
    alcoholSelf: payload.alcohol_self,
    alcoholTeacher: payload.alcohol_teacher,
    bodySelf: payload.body_self,
    bodyTeacher: payload.body_teacher,
    finishSelf: payload.finish_self,
    finishTeacher: payload.finish_teacher,
  });
  buildLinks(payload.name);
  form.reset();
  setOverallDisplay(Number(overallRange.value));
  grapeSelections.length = 0;
  renderGrapeTags();
});

renderReviews(localReviews);
const initialCompare = {
  sweetnessSelf: "辛口",
  sweetnessTeacher: "辛口",
  aciditySelf: "中程度",
  acidityTeacher: "中程度",
  bitternessSelf: "少ない",
  bitternessTeacher: "中程度",
  alcoholSelf: "やや高い",
  alcoholTeacher: "中程度",
  bodySelf: "ミディアム",
  bodyTeacher: "ミディアム",
  finishSelf: "やや長い",
  finishTeacher: "中程度",
};
renderCompare(initialCompare);
renderMatchRate(initialCompare);
setOverallDisplay(Number(overallRange.value));
renderGrapeTags();
updateGrapeSuggestions("");
populateVintageOptions();
renderPhotoGrid([]);
buildLinks("ブルゴーニュ 2018");
