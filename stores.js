// Add only verified public listings. Keys match the game folders.
// Example format: "game-folder": { apple: "1234567890", google: "com.example.game" }
const listings = {};

for (const slot of document.querySelectorAll("[data-game]")) {
  const game = listings[slot.dataset.game];
  if (!game) continue;
  const links = [];
  function add(store, url) {
    const link = document.createElement("a");
    link.href = url;
    const tr = document.documentElement.lang === "tr";
    const apple = store === "apple";
    const badge = document.createElement("img");
    badge.src = "/badges/" + store + (tr ? "-tr" : "-en") + (apple ? ".svg" : ".png");
    badge.alt = apple
      ? (tr ? "App Store’dan indirin" : "Download on the App Store")
      : (tr ? "Google Play’den indirin" : "Get it on Google Play");
    link.className = store;
    link.append(badge);
    links.push(link);
  }
  if (/^[1-9]\d+$/.test(game.apple))
    add("apple", "https://apps.apple.com/app/id" + game.apple);
  if (/^[a-zA-Z]\w*(\.[a-zA-Z]\w*)+$/.test(game.google))
    add("play", "https://play.google.com/store/apps/details?id=" + game.google);
  if (links.length) {
    slot.closest(".row")?.after(slot);
    slot.classList.add("badges");
    slot.replaceChildren(...links);
    if (slot.classList.contains("release")) {
      document.querySelector(".reminder")?.remove();
      document.querySelector(".eyebrow")?.remove();
    }
  }
}

document.querySelector("#jump")?.addEventListener("change", event => {
  const card = document.getElementById(event.target.value);
  if (card) {
    location.hash = card.id;
    card.focus();
    event.target.selectedIndex = 0;
  }
});
