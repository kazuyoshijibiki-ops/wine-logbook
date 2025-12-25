const form = document.getElementById("wine-form");
const compareEl = document.getElementById("compare");
const reviewsEl = document.getElementById("reviews");
const linksEl = document.getElementById("purchase-links");
const matchRateEl = document.getElementById("match-rate");
const purchaseInfo = document.getElementById("purchase-info");
const priceRangeEl = document.getElementById("price-range");
const wineCommentEl = document.getElementById("wine-comment");
const priceRangeItem = document.getElementById("price-range-item");
const wineCommentItem = document.getElementById("wine-comment-item");
const overallRange = document.getElementById("overall-range");
const overallValue = document.getElementById("overall-value");
const overallStars = document.getElementById("overall-stars");
const wineNameInput = document.getElementById("wine-name");
const wineSuggestions = document.getElementById("wine-suggestions");
const wineSuggestionList = document.getElementById("wine-suggestion-list");
const grapeSuggestionList = document.getElementById("grape-suggestions");
const vintageSelect = document.getElementById("vintage-select");
const formBody = document.getElementById("form-body");
const typePicker = document.getElementById("type-picker");
const editTypeButton = document.getElementById("edit-type");
const aromaFields = [
  document.getElementById("aroma1"),
  document.getElementById("aroma2"),
  document.getElementById("aroma3"),
  document.getElementById("aroma4"),
  document.getElementById("aroma5"),
  document.getElementById("aroma6"),
];
const countryInput = document.getElementById("country-input");
const producerInput = document.getElementById("producer-input");
const typeRadios = Array.from(document.querySelectorAll('input[name="type"]'));
let selectedType = "";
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
  const payload = {
    name: wineNameInput.value.trim(),
    country: countryInput.value,
    producer: producerInput.value,
    grape1: document.getElementById("grape1").value,
    grape2: document.getElementById("grape2").value,
    grape3: document.getElementById("grape3").value,
  };
  const query = buildPurchaseQuery(payload);
  if (query) {
    linksEl.classList.remove("is-hidden");
    buildLinks(query);
    priceRangeItem.classList.add("is-hidden");
    updatePurchaseInfo(payload);
    clearTimeout(priceTimer);
    priceTimer = setTimeout(() => {
      fetch(`/api/price-range?query=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data) => {
          if (!data || !data.ok || data.count === 0) {
            priceRangeEl.textContent = "";
            priceRangeItem.classList.add("is-hidden");
            updatePurchaseInfoVisibility();
            return;
          }
          priceRangeEl.textContent = `¥${data.min.toLocaleString()}〜¥${data.max.toLocaleString()}`;
          priceRangeItem.classList.remove("is-hidden");
          updatePurchaseInfoVisibility();
        })
        .catch(() => {
          priceRangeEl.textContent = "";
          priceRangeItem.classList.add("is-hidden");
          updatePurchaseInfoVisibility();
        });
    }, 300);
  }
});

let searchTimer = null;
let cachedWineSuggestions = [];
let selectedWine = null;
let priceTimer = null;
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

const aromaOptionsByType = {
  赤: {
    果物: [
      "クランベリー",
      "イチゴ",
      "ラズベリー",
      "チェリー",
      "ブルーベリー",
      "カシス",
      "ブラックチェリー",
      "ブラックベリー",
      "ブラックプラム",
      "干しプラム",
      "乾燥イチジク",
    ],
    "植物（緑色系）": [
      "メントール",
      "シダ",
      "針葉樹林",
      "青ピーマン",
      "杉",
      "トマトの葉",
      "ブラックオリーブ",
      "ユーカリ",
      "ローリエ",
      "ドライハーブ",
    ],
    "植物（茶色系）": ["タバコ", "紅茶", "スーボア", "土"],
    スパイス: ["シナモン", "ナツメグ", "甘草(リコリス)", "丁子", "黒胡椒"],
    オーク: ["ヴァニラ", "ロースト", "コーヒー", "チョコレート"],
    動物: ["生肉", "乾いた肉", "なめし皮", "動物的なニュアンス"],
  },
  白: {
    果物: [
      "柑橘",
      "青リンゴ",
      "洋ナシ",
      "花梨",
      "白桃",
      "アプリコット",
      "パイナップル",
      "マンゴー",
      "バナナ",
      "パッションフルーツ",
      "マスカット",
      "ライチ",
    ],
    花: ["菩提樹", "スイカズラ", "アカシア", "白バラ", "キンモクセイ"],
    植物: ["草", "ヴェルヴェーヌ", "ミント", "タイム"],
    "植物（染色系）": ["フレッシュアーモンド", "アーモンド", "ヘーゼルナッツ", "アニス"],
    スパイス1: ["コリアンダー", "白コショウ", "丁子", "シナモン"],
    ミネラル: ["海の香り", "貝殻", "石灰", "火打石", "鉱物質"],
    "オリとの接触": ["パン・ドゥ・ミ", "トースト", "ジンジャーブレッド"],
    "乳製品MLF": ["ヨーグルト", "クリーム", "バター"],
    オーク樽: ["ヴァニラ", "トースト", "燻製（スモーキー）"],
  },
};

function renderAromaOptions(type) {
  aromaFields.forEach((select) => {
    select.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "香りを選択";
    select.appendChild(placeholder);
  });

  let groups = {};
  if (type === "赤" || type === "白") {
    groups = aromaOptionsByType[type] || {};
  } else {
    groups = { ...aromaOptionsByType.赤, ...aromaOptionsByType.白 };
  }

  aromaFields.forEach((select) => {
    Object.entries(groups).forEach(([group, items]) => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = group;
      items.forEach((item) => {
        const option = document.createElement("option");
        option.value = item;
        option.textContent = item;
        optgroup.appendChild(option);
      });
      select.appendChild(optgroup);
    });
  });
}

async function fetchWineSuggestions(query) {
  try {
    const params = new URLSearchParams({
      query,
    });
    params.set("limit", "80");
    if (selectedType) {
      params.set("type", selectedType);
    }
    const response = await fetch(`/api/wines?${params.toString()}`);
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
  items.slice(0, 24).forEach((wine) => {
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


function setTypeSelection(value) {
  const matched = typeRadios.find((radio) => radio.value === value);
  if (matched) {
    selectedType = value;
    matched.checked = true;
    updateGrapeSuggestions(value);
    renderAromaOptions(value);
  }
}

function guessTypeFromGrape(grape, title) {
  const text = `${grape || ""} ${title || ""}`.toLowerCase();
  const whiteHints = [
    "riesling",
    "chardonnay",
    "sauvignon",
    "chenin",
    "pinot gris",
    "pinot grigio",
    "moscat",
    "muscat",
    "gewurztraminer",
  ];
  const redHints = [
    "cabernet",
    "merlot",
    "pinot noir",
    "syrah",
    "shiraz",
    "tempranillo",
    "sangiovese",
    "malbec",
    "nebbiolo",
  ];
  if (whiteHints.some((hint) => text.includes(hint))) return "白";
  if (redHints.some((hint) => text.includes(hint))) return "赤";
  return null;
}

function setSelectByLabel(selectEl, value) {
  if (!selectEl || !value) return;
  const normalized = value.trim();
  const options = Array.from(selectEl.options);
  const matched = options.find(
    (option) =>
      option.value === normalized || option.textContent === normalized
  );
  if (matched) {
    selectEl.value = matched.value;
    return;
  }
  const matchedLoose = options.find(
    (option) =>
      option.value.toLowerCase() === normalized.toLowerCase() ||
      option.textContent.toLowerCase() === normalized.toLowerCase()
  );
  if (matchedLoose) {
    selectEl.value = matchedLoose.value;
    return;
  }
  const fallback = options.find((option) => option.value === "その他");
  if (fallback) {
    selectEl.value = fallback.value;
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
  selectedWine = wine;
  const countryMap = {
    US: "アメリカ",
    USA: "アメリカ",
    "United States": "アメリカ",
    "United States of America": "アメリカ",
    Spain: "スペイン",
    France: "フランス",
    Italy: "イタリア",
    Germany: "ドイツ",
    Argentina: "アルゼンチン",
    Chile: "チリ",
    Australia: "オーストラリア",
    "New Zealand": "ニュージーランド",
    Portugal: "ポルトガル",
    "South Africa": "南アフリカ",
    China: "中国",
    Romania: "ルーマニア",
    Russia: "ロシア",
    Brazil: "ブラジル",
    Greece: "ギリシャ",
    Hungary: "ハンガリー",
    Canada: "カナダ",
    Bulgaria: "ブルガリア",
    Georgia: "ジョージア",
    Japan: "日本",
    UK: "イギリス",
    England: "イギリス",
    Scotland: "イギリス",
  };
  const rawCountry = wine.country || "";
  const countryLabel =
    countryMap[rawCountry] ||
    countryMap[rawCountry.trim()] ||
    countryMap[rawCountry.trim().toLowerCase()] ||
    rawCountry;
  setSelectByLabel(countryInput, countryLabel);
  producerInput.value = wine.producer || "";
  if (wine.vintage) {
    vintageSelect.value = String(wine.vintage);
  }
  if (wine.type) {
    const guessed =
      wine.type === "その他" ? guessTypeFromGrape(wine.grape, wine.name) : null;
    setTypeSelection(guessed || wine.type);
    formBody.classList.add("is-visible");
    lockTypePicker();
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

function lockTypePicker() {
  typePicker.classList.add("is-locked");
  document.querySelectorAll('input[name="type"]').forEach((input) => {
    input.disabled = true;
  });
  editTypeButton.style.display = "inline-flex";
}

function unlockTypePicker() {
  typePicker.classList.remove("is-locked");
  document.querySelectorAll('input[name="type"]').forEach((input) => {
    input.disabled = false;
  });
  editTypeButton.style.display = "none";
}

document.querySelectorAll('input[name="type"]').forEach((input) => {
  input.addEventListener("change", (event) => {
    selectedType = event.target.value;
    updateGrapeSuggestions(selectedType);
    renderAromaOptions(selectedType);
    aromaFields.forEach((field) => {
      field.value = "";
    });
    wineSuggestions.innerHTML = "";
    wineSuggestionList.style.display = "none";
    formBody.classList.add("is-visible");
    lockTypePicker();
    const currentQuery = wineNameInput.value.trim();
    if (currentQuery) {
      fetchWineSuggestions(currentQuery).then(renderWineSuggestions);
    }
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
    { label: "Vivinoで探す", url: `https://www.vivino.com/search/wines?q=${encoded}` },
    { label: "楽天で探す", url: `https://search.rakuten.co.jp/search/mall/${encoded}/` },
    { label: "Amazonで探す", url: `https://www.amazon.co.jp/s?k=${encoded}` },
    { label: "Yahooで探す", url: `https://shopping.yahoo.co.jp/search?p=${encoded}` },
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

function buildPurchaseQuery(payload) {
  const grape = [payload.grape1, payload.grape2, payload.grape3]
    .map((value) => (value || "").trim())
    .filter(Boolean)
    .join(" ");
  return [payload.name, payload.country, payload.producer, grape]
    .map((value) => (value || "").trim())
    .filter(Boolean)
    .join(" ");
}

function updatePurchaseInfo(payload) {
  const description = (selectedWine?.description || "").trim();
  if (description) {
    wineCommentEl.textContent = description;
    wineCommentItem.classList.remove("is-hidden");
  } else {
    wineCommentEl.textContent = "";
    wineCommentItem.classList.add("is-hidden");
  }
  updatePurchaseInfoVisibility();
}

function updatePurchaseInfoVisibility() {
  const hasAny =
    !priceRangeItem.classList.contains("is-hidden") ||
    !wineCommentItem.classList.contains("is-hidden");
  if (hasAny) {
    purchaseInfo.classList.remove("is-hidden");
  } else {
    purchaseInfo.classList.add("is-hidden");
  }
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
  const aromaNotes = aromaFields.map((field) => field.value).filter(Boolean);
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
  linksEl.classList.remove("is-hidden");
  buildLinks(buildPurchaseQuery(payload));
  priceRangeItem.classList.add("is-hidden");
  updatePurchaseInfo(payload);
  form.reset();
  setOverallDisplay(Number(overallRange.value));
  grapeSelections.length = 0;
  renderGrapeTags();
  aromaFields.forEach((field) => {
    field.value = "";
  });
  selectedWine = null;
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
renderAromaOptions("");
if (document.querySelector('input[name="type"]:checked')) {
  formBody.classList.add("is-visible");
  lockTypePicker();
}
linksEl.classList.add("is-hidden");
purchaseInfo.classList.add("is-hidden");
priceRangeItem.classList.add("is-hidden");
wineCommentItem.classList.add("is-hidden");

editTypeButton.addEventListener("click", () => {
  unlockTypePicker();
});
