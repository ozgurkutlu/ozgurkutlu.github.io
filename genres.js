const genres = {
  tenshore: ["strategy", "puzzle"],
  kipiko: ["strategy", "competition"],
  koylino: ["strategy", "competition"],
  "sudoku-jade": ["puzzle", "logic"],
  "prism-relay": ["arcade", "puzzle"],
  numberfusion: ["puzzle", "strategy"],
  "sayi-bulmaca": ["competition", "logic"],
  "coast-traffic": ["puzzle", "logic"],
  "project-bastion": ["strategy"],
  mivora: ["puzzle"],
  purrchime: ["logic", "puzzle"],
  pulika: ["logic", "puzzle"],
  crownora: ["logic", "strategy"],
  pofinest: ["arcade", "puzzle"],
  "ay-rotasi": ["strategy", "puzzle"],
  chromareef: ["puzzle", "logic"],
  loopwing: ["puzzle", "logic"],
  tikkanat: ["logic", "puzzle"],
  "veylo-hexflow": ["puzzle", "strategy"],
  trivo: ["puzzle", "strategy"],
  tivoko: ["logic", "puzzle"],
  atkivo: ["logic", "puzzle"],
  tilkoza: ["competition", "strategy"]
};

const turkish = document.documentElement.lang === "tr";
const categories = {
  all: [turkish ? "Tümü" : "All", "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z"],
  puzzle: [turkish ? "Bulmaca" : "Puzzle", "M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 1 0 6v5h-6a3 3 0 1 0-6 0H3v-6a3 3 0 1 0 0-6z"],
  logic: [turkish ? "Mantık" : "Logic", "M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9z M10 21h4 M12 17v-6l-2-2m2 2 2-2"],
  strategy: [turkish ? "Strateji" : "Strategy", "M3 4h4v4h3V4h4v4h3V4h4v7l-3 2v5H6v-5l-3-2z M4 21h16 M12 18v-3"],
  competition: [turkish ? "Rekabet" : "Competition", "M6 3h12v6a6 6 0 0 1-12 0z M6 5H2v2q0 5 5 5 M18 5h4v2q0 5-5 5 M12 15v5m-5 1h10"],
  arcade: ["Arcade", "M8 6h8q4 0 5 6l1 5q0 5-6-1H8q-6 6-6 1l1-5q1-6 5-6z M6 11h4m-2-2v4m7-1h.2m2-2h.2"]
};

const cards = [...document.querySelectorAll(".collection .feature")];
const jump = document.querySelector("#jump");
const options = [...jump.options].slice(1);
const filters = document.createElement("div");
filters.className = "filters";
filters.setAttribute("role", "group");
filters.setAttribute("aria-label", turkish ? "Oyun türü" : "Game genre");
document.querySelector(".collection").before(filters);

function label(key, element) {
  const [title, path] = categories[key];
  element.dataset.genre = key;
  element.innerHTML = `<svg aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path d="${path}"/></svg>`;
  element.append(title);
  return element;
}

for (const card of cards) {
  const tags = document.createElement("div");
  tags.className = "tags";
  for (const key of genres[card.id] || []) tags.append(label(key, document.createElement("span")));
  card.querySelector(".row").after(tags);
}

function selectGenre(key) {
  for (const button of filters.children)
    button.setAttribute("aria-pressed", button.dataset.genre === key);
  const matches = id => key === "all" || genres[id]?.includes(key);
  for (const card of cards) card.hidden = !matches(card.id);
  const visible = options.filter(option => matches(option.value));
  jump.options[0].textContent = jump.getAttribute("aria-label") + " (" + visible.length + ")";
  jump.replaceChildren(jump.options[0], ...visible);
  jump.selectedIndex = 0;
}

for (const key of Object.keys(categories)) {
  const button = label(key, document.createElement("button"));
  button.type = "button";
  button.addEventListener("click", () => selectGenre(key));
  filters.append(button);
}
selectGenre("all");
window.addEventListener("hashchange", () => {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden && cards.includes(target)) {
    selectGenre("all");
    target.scrollIntoView();
  }
});
