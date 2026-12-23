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

function normalizeKana(value) {
	const normalized = value.normalize("NFKC");
	return normalized.replace(/[\u30A1-\u30F6]/g, (character) =>
		String.fromCharCode(character.charCodeAt(0) - 0x60)
	);
}

function getSortKey(value, originalIndex) {
	const firstCharacter = value[0] || "";
	const normalizedKana = normalizeKana(value);
	const normalizedFirstCharacter = normalizedKana[0] || "";

	if (/^[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(firstCharacter)) {
		return { category: 0, text: "", width: 0, originalIndex };
	}
	if (/^[ぁ-んァ-ヶ]/.test(normalizedFirstCharacter)) {
		return { category: 1, text: normalizedKana, width: 0, originalIndex };
	}
	if (/^[A-Za-zＡ-Ｚａ-ｚ]/.test(firstCharacter)) {
		const text = value.normalize("NFKC");
		const width = /^[A-Za-z]/.test(firstCharacter) ? 0 : 1;
		return { category: 2, text, width, originalIndex };
	}
	if (/^[0-9０-９]/.test(firstCharacter)) {
		const text = value.normalize("NFKC");
		const width = /^[0-9]/.test(firstCharacter) ? 0 : 1;
		return { category: 3, text, width, originalIndex };
	}
	return { category: 4, text: "", width: 0, originalIndex };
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

	const sortedItems = [...items].map((item, originalIndex) => ({
		item,
		key: getSortKey(item.name, originalIndex)
	})).sort((a, b) => {
		if (a.key.category !== b.key.category) {
			return a.key.category - b.key.category;
		}
		if (a.key.category === 0 || a.key.category === 4) {
			return a.key.originalIndex - b.key.originalIndex;
		}
		if (a.key.width !== b.key.width) {
			return a.key.width - b.key.width;
		}
		const textOrder = a.key.text.localeCompare(b.key.text, "ja", { sensitivity: "base" });
		return textOrder || a.key.originalIndex - b.key.originalIndex;
	}).map(({ item }) => item);

	for (const item of sortedItems) {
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
			deleteIndex = items.indexOf(item);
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