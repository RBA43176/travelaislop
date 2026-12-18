const cards = [...document.querySelectorAll(".destination-card")];
const filters = [...document.querySelectorAll(".filter-chip")];
const grid = document.querySelector("#destination-grid");
const emptyState = document.querySelector("#empty-state");
const searchForm = document.querySelector("#search-form");
const destinationInput = document.querySelector("#destination-input");
const savedToggle = document.querySelector("#saved-toggle");
const savedCount = document.querySelector("#saved-count");
const plannerPanel = document.querySelector("#planner-panel");
const plannerBackdrop = document.querySelector("#planner-backdrop");
const chatForm = document.querySelector("#chat-form");
const chatInput = document.querySelector("#chat-input");
const chatMessages = document.querySelector("#chat-messages");
const toast = document.querySelector("#toast");
const bookingDialog = document.querySelector("#booking-dialog");
const bookingForm = document.querySelector("#booking-form");
const bookingDate = document.querySelector("#booking-date");
const bookingTravelers = document.querySelector("#booking-travelers");
const bookingTotal = document.querySelector("#booking-total");

let selectedTripPrice = 0;

let activeFilter = "all";
let savedOnly = false;
let toastTimeout;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function updateCards() {
  const query = destinationInput.value.trim().toLocaleLowerCase();
  let visibleCount = 0;

  cards.forEach((card) => {
    const matchesFilter = activeFilter === "all" || card.dataset.category.split(" ").includes(activeFilter);
    const matchesQuery = !query || card.dataset.name.toLocaleLowerCase().includes(query);
    const matchesSaved = !savedOnly || card.querySelector(".favorite-button").getAttribute("aria-pressed") === "true";
    const visible = matchesFilter && matchesQuery && matchesSaved;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  emptyState.hidden = visibleCount > 0;
  grid.hidden = visibleCount === 0;
  savedToggle.setAttribute("aria-pressed", String(savedOnly));
  savedToggle.classList.toggle("is-active", savedOnly);
}

function updateBookingTotal() {
  const total = selectedTripPrice * Number(bookingTravelers.value);
  bookingTotal.textContent = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(total);
}

document.querySelectorAll("[data-book-trip]").forEach((button) => {
  button.addEventListener("click", () => {
    const trip = button.closest(".destination-card");
    selectedTripPrice = Number(trip.dataset.price);
    document.querySelector("#booking-destination").textContent = trip.dataset.name;
    bookingTravelers.value = "2";
    updateBookingTotal();
    bookingDialog.showModal();
  });
});

bookingTravelers.addEventListener("change", updateBookingTotal);
document.querySelector("[data-close-booking]").addEventListener("click", () => bookingDialog.close());
bookingDialog.addEventListener("click", (event) => {
  if (event.target === bookingDialog) bookingDialog.close();
});
bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const destination = document.querySelector("#booking-destination").textContent;
  bookingDialog.close();
  showToast(`Your ${destination} booking request is ready. This demo does not process payments.`);
});

const today = new Date();
bookingDate.min = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

filters.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filters.forEach((filter) => {
      const selected = filter === button;
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
    updateCards();
  });
});

document.querySelectorAll("[data-filter-destinations]").forEach((button) => {
  button.addEventListener("click", () => {
    const filterName = button.dataset.filterDestinations;
    const filterButton = filters.find((filter) => filter.dataset.filter === filterName);
    if (!filterButton) return;
    destinationInput.value = "";
    savedOnly = false;
    filterButton.click();
    document.querySelector("#destinations").scrollIntoView({ behavior: "smooth" });
  });
});

document.querySelectorAll(".favorite-button").forEach((button) => {
  button.addEventListener("click", () => {
    const isSaved = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(isSaved));
    button.textContent = isSaved ? "♥" : "♡";
    savedCount.textContent = String(document.querySelectorAll('.favorite-button[aria-pressed="true"]').length);
    updateCards();
    showToast(isSaved ? "Saved for a little later." : "Removed from your saved places.");
  });
});

savedToggle.addEventListener("click", () => {
  savedOnly = !savedOnly;
  if (savedOnly) {
    activeFilter = "all";
    filters.forEach((filter) => {
      const selected = filter.dataset.filter === "all";
      filter.classList.toggle("is-active", selected);
      filter.setAttribute("aria-pressed", String(selected));
    });
  }
  updateCards();
  document.querySelector("#destinations").scrollIntoView({ behavior: "smooth" });
});

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  savedOnly = false;
  activeFilter = "all";
  filters.forEach((filter) => {
    const selected = filter.dataset.filter === "all";
    filter.classList.toggle("is-active", selected);
    filter.setAttribute("aria-pressed", String(selected));
  });
  updateCards();
  document.querySelector("#destinations").scrollIntoView({ behavior: "smooth" });
  if (destinationInput.value.trim() && grid.hidden) {
    showToast("Not seeing it here? Ask Elsewhere for a custom trip idea.");
  }
});

destinationInput.addEventListener("input", updateCards);

function openPlanner() {
  plannerBackdrop.hidden = false;
  plannerPanel.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  requestAnimationFrame(() => {
    plannerBackdrop.classList.add("is-visible");
    plannerPanel.classList.add("is-open");
    chatInput.focus();
  });
}

function closePlanner() {
  plannerBackdrop.classList.remove("is-visible");
  plannerPanel.classList.remove("is-open");
  plannerPanel.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  window.setTimeout(() => {
    if (plannerPanel.getAttribute("aria-hidden") === "true") plannerBackdrop.hidden = true;
  }, 300);
}

document.querySelectorAll("[data-open-planner]").forEach((button) => button.addEventListener("click", openPlanner));
document.querySelector("#close-planner").addEventListener("click", closePlanner);
plannerBackdrop.addEventListener("click", closePlanner);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && plannerPanel.classList.contains("is-open")) closePlanner();
});

function addMessage(text, role) {
  const message = document.createElement("div");
  message.className = `chat-message ${role}`;
  message.textContent = text;
  chatMessages.append(message);
  message.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function suggestTrip(prompt) {
  const text = prompt.toLocaleLowerCase();
  let recommendations;

  if (/beach|coast|sea|island|warm|sun/.test(text)) {
    recommendations = "The Greek Islands for sun-drenched, slow days, or the Amalfi Coast for seaside villages and long lunches.";
  } else if (/food|eat|restaurant|city|weekend|culture|museum/.test(text)) {
    recommendations = "Kyoto for beautiful traditions and little neighborhood finds, or Mexico City for art, markets, and unforgettable food.";
  } else if (/wild|hike|mountain|nature|adventure|far away/.test(text)) {
    recommendations = "Patagonia for big, wild landscapes, or Iceland for quiet roads, waterfalls, and otherworldly skies.";
  } else if (/slow|relax|quiet|rest|reset/.test(text)) {
    recommendations = "Bali for a gentler rhythm, or the Greek Islands for unhurried mornings by the water.";
  } else {
    recommendations = "Kyoto for culture and calm, Marrakech for color and bustling markets, or Iceland for a breath of wild air.";
  }

  return `That sounds lovely. Here are a few places to start:\n\n${recommendations}\n\nThese are inspiration, not live availability. Tell me your dates, budget, or who’s coming and I’ll help narrow it down.`;
}

function sendMessage(text) {
  const prompt = text.trim();
  if (!prompt) return;
  document.querySelector(".suggestion-list").hidden = true;
  addMessage(prompt, "user");
  chatInput.value = "";
  window.setTimeout(() => addMessage(suggestTrip(prompt), "assistant"), 250);
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  sendMessage(chatInput.value);
});

document.querySelectorAll(".suggestion-chip").forEach((button) => {
  button.addEventListener("click", () => sendMessage(button.textContent));
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Thanks for stopping by! Email sign-up isn’t connected in this demo yet.");
  event.currentTarget.reset();
});

const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(expanded));
  menuToggle.setAttribute("aria-label", expanded ? "Close navigation" : "Open navigation");
  mainNav.classList.toggle("is-open", expanded);
});
mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("is-open");
  });
});