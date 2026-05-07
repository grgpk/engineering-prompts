const STORAGE_KEY = "prompt-library-items";

const promptForm = document.getElementById("prompt-form");
const titleInput = document.getElementById("prompt-title");
const contentInput = document.getElementById("prompt-content");
const promptList = document.getElementById("prompt-list");
const emptyState = document.getElementById("empty-state");
const promptCount = document.getElementById("prompt-count");

function normalizePrompt(prompt) {
  return {
    ...prompt,
    rating: Number.isFinite(prompt.rating) ? prompt.rating : 0,
    note: typeof prompt.note === "string" ? prompt.note : "",
  };
}

function loadPrompts() {
  const storedPrompts = localStorage.getItem(STORAGE_KEY);

  if (!storedPrompts) {
    return [];
  }

  try {
    const parsedPrompts = JSON.parse(storedPrompts);
    return Array.isArray(parsedPrompts)
      ? parsedPrompts.map(normalizePrompt)
      : [];
  } catch {
    return [];
  }
}

function savePrompts(prompts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(prompts));
}

function createPreview(content) {
  return (
    content.trim().split(/\s+/).slice(0, 14).join(" ") +
    (content.trim().split(/\s+/).length > 14 ? "..." : "")
  );
}

function updatePromptCount(total) {
  promptCount.textContent = `${total} prompt${total === 1 ? "" : "s"} saved`;
}

function updatePrompt(promptId, changes) {
  const prompts = loadPrompts().map((prompt) => {
    if (prompt.id !== promptId) {
      return prompt;
    }

    return {
      ...prompt,
      ...changes,
    };
  });

  savePrompts(prompts);
  renderPrompts();
}

function createRatingStars(prompt) {
  const ratingGroup = document.createElement("div");
  ratingGroup.className = "rating-group";
  ratingGroup.setAttribute("role", "group");
  ratingGroup.setAttribute("aria-label", `Rate ${prompt.title}`);

  for (let value = 1; value <= 5; value += 1) {
    const starButton = document.createElement("button");
    starButton.className = "rating-star";
    starButton.type = "button";
    starButton.textContent = "★";
    starButton.setAttribute(
      "aria-label",
      `Rate ${prompt.title} ${value} star${value === 1 ? "" : "s"}`,
    );
    starButton.setAttribute("aria-pressed", String(value === prompt.rating));

    if (value <= prompt.rating) {
      starButton.classList.add("is-active");
    }

    starButton.addEventListener("click", () => {
      setPromptRating(prompt.id, value);
    });

    ratingGroup.appendChild(starButton);
  }

  return ratingGroup;
}

function createNoteSection(prompt) {
  const noteSection = document.createElement("section");
  noteSection.className = "note-section";
  noteSection.dataset.promptId = prompt.id;

  const noteLabel = document.createElement("label");
  noteLabel.className = "note-field";

  const noteLabelText = document.createElement("span");
  noteLabelText.textContent = "Notes";

  const noteInput = document.createElement("textarea");
  noteInput.className = "note-input";
  noteInput.rows = 4;
  noteInput.value = prompt.note;
  noteInput.placeholder = "No notes yet";
  noteInput.setAttribute("aria-label", `Notes for ${prompt.title}`);

  noteLabel.append(noteLabelText, noteInput);

  const noteActions = document.createElement("div");
  noteActions.className = "note-actions";

  const saveNoteButton = document.createElement("button");
  saveNoteButton.className = "save-note-button";
  saveNoteButton.type = "button";
  saveNoteButton.textContent = prompt.note ? "Save Note" : "Add Note";
  saveNoteButton.setAttribute("aria-label", `Save note for ${prompt.title}`);
  saveNoteButton.addEventListener("click", () => {
    const note = noteInput.value.trim();

    if (!note) {
      noteInput.focus();
      return;
    }

    updatePrompt(prompt.id, { note });
  });

  const deleteNoteButton = document.createElement("button");
  deleteNoteButton.className = "delete-note-button";
  deleteNoteButton.type = "button";
  deleteNoteButton.textContent = "Delete Note";
  deleteNoteButton.setAttribute(
    "aria-label",
    `Delete note for ${prompt.title}`,
  );
  deleteNoteButton.disabled = !prompt.note;
  deleteNoteButton.addEventListener("click", () => {
    updatePrompt(prompt.id, { note: "" });
  });

  noteActions.append(saveNoteButton, deleteNoteButton);
  noteSection.append(noteLabel, noteActions);

  return noteSection;
}

function renderPrompts() {
  const prompts = loadPrompts();
  promptList.innerHTML = "";
  emptyState.classList.toggle("is-hidden", prompts.length > 0);
  updatePromptCount(prompts.length);

  prompts.forEach((prompt) => {
    const card = document.createElement("article");
    card.className = "prompt-card";
    card.dataset.promptId = prompt.id;

    const title = document.createElement("h3");
    title.textContent = prompt.title;

    const preview = document.createElement("p");
    preview.className = "prompt-preview";
    preview.textContent = createPreview(prompt.content);

    const metaRow = document.createElement("div");
    metaRow.className = "prompt-meta";

    const ratingGroup = createRatingStars(prompt);

    const ratingValue = document.createElement("span");
    ratingValue.className = "rating-value";
    ratingValue.textContent = prompt.rating
      ? `${prompt.rating}/5 effectiveness`
      : "Not rated";

    metaRow.append(ratingGroup, ratingValue);

    const actions = document.createElement("div");
    actions.className = "prompt-actions";

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      deletePrompt(prompt.id);
    });

    const noteSection = createNoteSection(prompt);

    actions.appendChild(deleteButton);
    card.append(title, preview, noteSection, metaRow, actions);
    promptList.appendChild(card);
  });
}

function setPromptRating(promptId, rating) {
  updatePrompt(promptId, { rating });
}

function deletePrompt(promptId) {
  const prompts = loadPrompts().filter((prompt) => prompt.id !== promptId);
  savePrompts(prompts);
  renderPrompts();
}

promptForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  if (!title || !content) {
    return;
  }

  const prompts = loadPrompts();
  prompts.unshift({
    id: crypto.randomUUID(),
    title,
    content,
    rating: 0,
    note: "",
  });

  savePrompts(prompts);
  promptForm.reset();
  titleInput.focus();
  renderPrompts();
});

renderPrompts();
