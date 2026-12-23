const itemForm = document.querySelector("#item-form");
const itemNameInput = document.querySelector("#item-name-input");
const locationInput = document.querySelector("#location-input");
const itemList = document.querySelector("#item-list");
const itemCount = document.querySelector("#item-count");
const deleteDialog = document.querySelector("#delete-dialog");
const deleteCancelButton = document.querySelector("#delete-cancel-button");
const deleteConfirmButton = document.querySelector("#delete-confirm-button");
const storageKey = "okimemo-items";

let items = [];
let deleteIndex = null;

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

	for (const [index, item] of items.entries()) {
		const row = document.createElement("tr");
		const nameCell = document.createElement("td");
		const locationCell = document.createElement("td");
		const nameText = document.createElement("span");
		const deleteButton = document.createElement("button");

		nameText.textContent = item.name;
		nameCell.style.display = "flex";
		nameCell.style.alignItems = "center";
		nameCell.style.justifyContent = "space-between";
		nameCell.style.gap = "0.75rem";
		deleteButton.type = "button";
		deleteButton.textContent = "削除";
		deleteButton.addEventListener("click", () => {
			deleteIndex = index;
			deleteDialog.showModal();
		});

		locationCell.textContent = item.location;
		nameCell.append(nameText, " ", deleteButton);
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

deleteCancelButton.addEventListener("click", () => {
	deleteIndex = null;
	deleteDialog.close();
});

deleteDialog.addEventListener("close", () => {
	deleteIndex = null;
});

deleteConfirmButton.closest("form").addEventListener("submit", (event) => {
	event.preventDefault();

	if (deleteIndex !== null) {
		items.splice(deleteIndex, 1);
		localStorage.setItem(storageKey, JSON.stringify(items));
		renderItems();
	}

	deleteIndex = null;
	deleteDialog.close();
});

renderItems();