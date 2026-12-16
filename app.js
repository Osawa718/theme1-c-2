const itemForm = document.querySelector("#item-form");
const itemNameInput = document.querySelector("#item-name-input");
const locationInput = document.querySelector("#location-input");
const itemList = document.querySelector("#item-list");
const itemCount = document.querySelector("#item-count");
const storageKey = "okimemo-items";

let items = [];

try {
	const savedItems = JSON.parse(localStorage.getItem(storageKey) || "[]");
	if (Array.isArray(savedItems)) {
		items = savedItems.filter((item) =>
			item && typeof item.name === "string" && typeof item.location === "string"
		);
	}
} catch {
	items = [];
}

function renderItems() {
	itemList.replaceChildren();
	itemCount.textContent = `${items.length}件`;

	if (items.length === 0) {
		const row = document.createElement("tr");
		row.className = "empty-row";
		const cell = document.createElement("td");
		cell.colSpan = 2;
		cell.textContent = "まだ登録がありません。";
		row.append(cell);
		itemList.append(row);
		return;
	}

	for (const item of items) {
		const row = document.createElement("tr");
		const nameCell = document.createElement("td");
		const locationCell = document.createElement("td");
		nameCell.textContent = item.name;
		locationCell.textContent = item.location;
		row.append(nameCell, locationCell);
		itemList.append(row);
	}
}

itemForm.addEventListener("submit", (event) => {
	event.preventDefault();
	const name = itemNameInput.value.trim();
	const location = locationInput.value.trim();

	if (!name || !location) {
		return;
	}

	items.push({ name, location });
	localStorage.setItem(storageKey, JSON.stringify(items));
	renderItems();
	itemForm.reset();
	itemNameInput.focus();
});

renderItems();