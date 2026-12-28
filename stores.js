// Add only verified public listings. Keys match the game folders.
// Example format: "game-folder": { apple: "1234567890", google: "com.example.game" }
const listings = {};

for (const slot of document.querySelectorAll("[data-game]")) {
  const game = listings[slot.dataset.game];
  if (!game) continue;
  const links = [];
  function add(label, url) {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = label + " ↗";
    links.push(link);
  }
  if (/^[1-9]\d+$/.test(game.apple))
    add("App Store", "https://apps.apple.com/app/id" + game.apple);
  if (/^[a-zA-Z]\w*(\.[a-zA-Z]\w*)+$/.test(game.google))
    add("Google Play", "https://play.google.com/store/apps/details?id=" + game.google);
  if (links.length) {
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
