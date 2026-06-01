const STORAGE_KEY = "design-spark-library";
const STORAGE_VERSION_KEY = "design-spark-library-version";
const CURRENT_VERSION = "2026-05-21-collection-language";
const ALL_COLLECTION = "All collections";
const MEDIA_DB_NAME = "design-spark-media";
const MEDIA_STORE_NAME = "videos";
const VIDEO_REF_PREFIX = "video-ref:";
const mediaObjectUrls = new Map();
const videoPreviewUrls = new Set();
let mediaDbPromise;

const TAG_TAXONOMY = {
  Categories: ["AI", "Business", "Commerce", "Education", "Entertainment", "Finance", "SaaS", "Social"],
  Screens: [
    "Account Setup",
    "Guided Tour",
    "Signup",
    "Verification",
    "Login",
    "Settings",
    "Onboarding",
    "Checkout",
    "Pricing",
    "Detail page",
    "Search",
  ],
  "UI Elements": ["Accordion", "Button", "Card layout", "Checkbox", "Filter", "Form", "Modal", "Navigation", "Toast"],
  Flows: ["Browsing Tutorial", "Creating Account", "Editing Profile", "Onboarding Flow", "Payment Flow", "Upgrade Flow"],
};

const seedItems = [
  {
    id: "seed-onboarding-group",
    sourceProduct: "Fintech App",
    platform: "App",
    note: "A three-step onboarding flow with soft gradients and a focused first action.",
    createdAt: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
    images: ["assets/IMG_4163 2.PNG", "assets/IMG_4161 2.PNG", "assets/IMG_4178 2.PNG"],
    tags: ["Finance", "Onboarding", "Guided Tour", "Onboarding Flow", "Soft visual"],
    pageType: "Onboarding",
    collection: "Onboarding",
    aiSummary: "Fintech App is filed under Onboarding. Review it later for hierarchy, visual rhythm, and primary action design.",
  },
  {
    id: "seed-ai-support",
    sourceProduct: "AI Assistant",
    platform: "Web",
    note: "Minimal SaaS landing page with generous spacing, pale color blocks, and strong product screenshots.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
    images: ["assets/IMG_4161 2.PNG"],
  },
  {
    id: "seed-content-detail",
    sourceProduct: "Social App",
    platform: "App",
    note: "Content detail layout with lightweight actions and calm hierarchy.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 28).toISOString(),
    images: ["assets/IMG_4178 2.PNG"],
  },
  {
    id: "seed-checkout",
    sourceProduct: "Commerce Flow",
    platform: "Web",
    note: "Checkout collection with compact content blocks and restrained emphasis.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 54).toISOString(),
    images: ["assets/IMG_4238 2.PNG"],
  },
  {
    id: "seed-pricing-page",
    sourceProduct: "Pricing Page",
    platform: "Web",
    note: "Pricing cards with soft backgrounds, simple tiers, and clean contrast.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 77).toISOString(),
    images: ["assets/IMG_4198 2.PNG"],
  },
  {
    id: "seed-mobile-dashboard",
    sourceProduct: "Mobile Dashboard",
    platform: "App",
    note: "Dashboard collection with polished cards, small charts, and quiet visual rhythm.",
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    images: ["assets/IMG_4414.PNG"],
  },
];

const state = {
  items: hydrateItems(),
  filters: {
    query: "",
    collection: ALL_COLLECTION,
    tag: "",
    platform: "All",
    sort: "newest",
  },
  selectedId: "",
  upload: {
    currentType: "singles",
    singles: createUploadDraft(),
    group: createUploadDraft(),
  },
};

const els = {
  totalCount: document.querySelector("#totalCount"),
  appCount: document.querySelector("#appCount"),
  webCount: document.querySelector("#webCount"),
  tagCount: document.querySelector("#tagCount"),
  collectionList: document.querySelector("#collectionList"),
  tagCloud: document.querySelector("#tagCloud"),
  gallery: document.querySelector("#gallery"),
  emptyState: document.querySelector("#emptyState"),
  detailModal: document.querySelector("#detailModal"),
  modalClose: document.querySelector("#modalClose"),
  modalPreview: document.querySelector("#modalPreview"),
  modalInfo: document.querySelector("#modalInfo"),
  uploadModal: document.querySelector("#uploadModal"),
  uploadModalClose: document.querySelector("#uploadModalClose"),
  openUploadButton: document.querySelector("#openUploadButton"),
  heroUploadButton: document.querySelector("#heroUploadButton"),
  homePreview: document.querySelector("#homePreview"),
  search: document.querySelector("#globalSearch"),
  uploadForm: document.querySelector("#uploadForm"),
  screenshotInput: document.querySelector("#screenshotInput"),
  uploadSingleButton: document.querySelector("#uploadSingleButton"),
  uploadGroupButton: document.querySelector("#uploadGroupButton"),
  uploadPreviewShell: document.querySelector("#uploadPreviewShell"),
  uploadPreview: document.querySelector("#uploadPreview"),
  clearSelectionButton: document.querySelector("#clearSelectionButton"),
  uploadTaxonomy: document.querySelector("#uploadTaxonomy"),
  autoTagHint: document.querySelector("#autoTagHint"),
  singleModeCount: document.querySelector("#singleModeCount"),
  groupModeCount: document.querySelector("#groupModeCount"),
  customTagInput: document.querySelector("#customTagInput"),
  addCustomTagButton: document.querySelector("#addCustomTagButton"),
  uploadSubmitButton: document.querySelector("#uploadSubmitButton"),
  platformTabs: document.querySelector("#platformTabs"),
  sortSelect: document.querySelector("#sortSelect"),
  sourceProduct: document.querySelector("#sourceProduct"),
  note: document.querySelector("#note"),
};

render();
renderUploadState();
hydrateStoredVideoUrls();

els.openUploadButton.addEventListener("click", openUploadModal);
els.heroUploadButton.addEventListener("click", openUploadModal);
els.uploadModalClose.addEventListener("click", closeUploadModal);
els.uploadModal.addEventListener("click", (event) => {
  if (event.target === els.uploadModal) closeUploadModal();
});

els.search.addEventListener("input", (event) => {
  state.filters.query = event.target.value.trim().toLowerCase();
  render();
});

els.sortSelect.addEventListener("change", (event) => {
  state.filters.sort = event.target.value;
  render();
});

els.platformTabs.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-platform]");
  if (!button) return;
  state.filters.platform = button.dataset.platform;
  render();
});

els.collectionList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-collection]");
  if (!button) return;
  state.filters.collection = button.dataset.collection;
  render();
});

els.tagCloud.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-tag]");
  if (!button) return;
  state.filters.tag = state.filters.tag === button.dataset.tag ? "" : button.dataset.tag;
  render();
});

els.gallery.addEventListener("click", (event) => {
  const card = event.target.closest("button[data-id]");
  if (!card) return;
  state.selectedId = card.dataset.id;
  openModal();
  render();
});

els.detailModal.addEventListener("click", (event) => {
  if (event.target === els.detailModal) {
    closeModal();
    return;
  }

  const deleteButton = event.target.closest("button[data-delete]");
  if (deleteButton) {
    state.items = state.items.filter((item) => item.id !== deleteButton.dataset.delete);
    state.selectedId = getFilteredItems()[0]?.id || state.items[0]?.id || "";
    persistItems();
    closeModal();
    render();
    return;
  }

  const copyButton = event.target.closest("button[data-copy]");
  if (copyButton) copySelectedImage(copyButton);

  const downloadButton = event.target.closest("button[data-download]");
  if (downloadButton) downloadSelectedMedia(downloadButton);
});

els.modalClose.addEventListener("click", closeModal);

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
    closeUploadModal();
  }
});

els.screenshotInput.addEventListener("change", async () => {
  await loadSelectedFiles(Array.from(els.screenshotInput.files || []));
});

els.uploadSingleButton.addEventListener("click", () => chooseUploadType("singles"));
els.uploadGroupButton.addEventListener("click", () => chooseUploadType("group"));

els.clearSelectionButton.addEventListener("click", () => {
  clearSelectedFiles();
  renderUploadState();
});

els.uploadTaxonomy.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-upload-tag]");
  if (!button) return;
  const draft = getUploadDraft();
  const tag = button.dataset.uploadTag;
  if (button.dataset.customTag) {
    draft.customTags = draft.customTags.filter((customTag) => customTag !== tag);
  } else if (draft.excludedAutoTags.has(tag)) {
    draft.excludedAutoTags.delete(tag);
  } else {
    draft.excludedAutoTags.add(tag);
  }
  renderUploadState();
});

els.addCustomTagButton.addEventListener("click", addCustomTag);
els.customTagInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    addCustomTag();
  }
});

[els.sourceProduct, els.note].forEach((input) => {
  input.addEventListener("input", () => {
    syncCurrentDraftFromForm();
    renderUploadState();
  });
});

document.querySelectorAll("input[name='platform']").forEach((input) => {
  input.addEventListener("change", () => {
    syncCurrentDraftFromForm();
    renderUploadState();
  });
});

els.uploadForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (els.uploadSubmitButton.disabled) return;
  syncCurrentDraftFromForm();
  const draft = getUploadDraft();
  if (!draft.previews.length) {
    showToast("Add at least one screenshot first.");
    return;
  }

  const entry = {
    id: "current-upload",
    type: getUploadMode() === "group" ? "group" : "single",
    files: draft.files,
    previews: draft.previews,
    meta: { ...draft.meta },
    excludedAutoTags: new Set(draft.excludedAutoTags),
    customTags: [...draft.customTags],
  };
  const payloads = createPayloadsFromEntry(entry, [entry]);

  if (!payloads.length) {
    showToast("Add at least one screenshot first.");
    return;
  }

  els.uploadSubmitButton.disabled = true;
  els.uploadSubmitButton.textContent = "Uploading";
  els.uploadModal.querySelector(".upload-modal").classList.add("is-uploading");

  const newItems = payloads.map((payload, index) => {
    const itemBase = {
      id: `${Date.now()}-${index}-${Math.random().toString(16).slice(2)}`,
      sourceProduct: `${payload.sourceProduct}${payload.suffix}`,
      platform: payload.platform,
      note: payload.note,
      createdAt: new Date().toISOString(),
      images: payload.images,
      imageUrl: payload.images[0],
      isGroup: payload.type === "group",
    };
    return {
      ...itemBase,
      ...analyzeItem({ ...itemBase, tags: payload.tags, skipAutoTags: true }),
    };
  });

  state.items = [...newItems, ...state.items];
  state.selectedId = newItems[0].id;
  const singlesCount = payloads.filter((payload) => payload.type === "single").length;
  const groupsCount = payloads.filter((payload) => payload.type === "group").length;

  try {
    persistItems();
  } catch (error) {
    console.warn("Saved in memory only", error);
  }

  render();
  showToast(`Uploaded ${formatUploadCount(singlesCount, "single")} and ${formatUploadCount(groupsCount, "group")}.`);

  setTimeout(() => {
    closeUploadModal();
    resetUploadForm();
    els.uploadSubmitButton.disabled = false;
    els.uploadSubmitButton.textContent = "Upload";
    els.uploadModal.querySelector(".upload-modal").classList.remove("is-uploading");
    renderUploadState();
  }, 520);
});

function hydrateItems() {
  const freshSeeds = seedItems.map((item) => normalizeItem({ ...item, ...analyzeItem(item) }));

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const version = localStorage.getItem(STORAGE_VERSION_KEY);
    if (raw !== null) {
      const stored = JSON.parse(raw);
      if (Array.isArray(stored)) {
        if (version !== CURRENT_VERSION) {
          const userItems = stored.filter((item) => !String(item.id || "").startsWith("seed-")).map(normalizeItem);
          const migrated = [...freshSeeds, ...userItems];
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION);
          return migrated;
        }

        return stored.map(normalizeItem);
      }
    }
  } catch (error) {
    console.warn("Failed to hydrate library", error);
  }

  localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION);
  return freshSeeds;
}

function normalizeItem(item) {
  const images = Array.isArray(item.images) && item.images.length ? item.images : item.imageUrl ? [item.imageUrl] : [];
  const next = {
    ...item,
    images,
    imageUrl: images[0] || item.imageUrl || "",
    isGroup: item.isGroup || images.length > 1,
  };

  if (!Array.isArray(next.tags)) next.tags = [];
  if (!next.pageType || !next.collection || !next.aiSummary) {
    return { ...next, ...analyzeItem(next) };
  }

  return next;
}

function persistItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  localStorage.setItem(STORAGE_VERSION_KEY, CURRENT_VERSION);
}

function analyzeItem(item) {
  const autoTags = item.skipAutoTags ? [] : getAutoTags(item);
  const tags = uniqueTags([...(item.tags || []), ...autoTags]);
  const pageType = inferPageType(tags);
  const collection = inferCollection(tags, pageType);
  const aiSummary = createSummary(item, pageType, collection);

  return {
    tags,
    pageType,
    collection,
    aiSummary,
  };
}

function getAutoTags(item) {
  const text = `${item.sourceProduct || ""} ${item.note || ""} ${item.fileName || ""}`.toLowerCase();
  const tags = new Set();

  tags.add(item.platform === "Web" ? "Web" : "App");

  const rules = [
    [["taobao", "tmall", "jd", "commerce", "checkout", "shop", "product"], ["Commerce", "Conversion"]],
    [["onboarding", "guide", "guided", "new user", "welcome", "flow"], ["Onboarding", "Guided Tour", "Onboarding Flow"]],
    [["home", "hero", "landing"], ["Landing", "Hero"]],
    [["search", "filter", "discover"], ["Search", "Filter"]],
    [["detail", "content"], ["Detail page"]],
    [["payment", "checkout", "billing"], ["Checkout", "Payment Flow"]],
    [["member", "vip", "subscription", "pricing", "upgrade"], ["Pricing", "Upgrade Flow"]],
    [["modal", "toast", "prompt"], ["Modal"]],
    [["form", "signup", "login", "verification"], ["Form"]],
    [["card", "cards"], ["Card layout"]],
    [["social", "community", "comment", "save"], ["Social"]],
    [["saas", "data", "dashboard", "analytics"], ["SaaS", "Analytics"]],
    [["ai", "assistant", "chatbot"], ["AI"]],
  ];

  rules.forEach(([keywords, resultTags]) => {
    if (keywords.some((keyword) => text.includes(keyword))) resultTags.forEach((tag) => tags.add(tag));
  });

  if (tags.size < 3) tags.add("Review later");

  return Array.from(tags);
}

function inferPageType(tags) {
  if (tags.includes("Onboarding") || tags.includes("Guided Tour")) return "Onboarding";
  if (tags.includes("Checkout")) return "Checkout";
  if (tags.includes("Pricing")) return "Pricing";
  if (tags.includes("Search")) return "Search";
  if (tags.includes("Detail page")) return "Detail page";
  if (tags.includes("Landing")) return "Landing page";
  if (tags.includes("Modal")) return "Modal";
  return "Interface collection";
}

function inferCollection(tags, pageType) {
  if (tags.includes("Onboarding") || tags.includes("Onboarding Flow") || tags.includes("Guided Tour")) return "Onboarding";
  if (tags.includes("Commerce") || tags.includes("Checkout")) return "Commerce";
  if (tags.includes("SaaS") || tags.includes("Analytics") || tags.includes("AI")) return "SaaS";
  if (tags.includes("Social")) return "Community";
  if (pageType === "Modal") return "Feedback";
  return "Unsorted";
}

function createSummary(item, pageType, collection) {
  const product = item.sourceProduct || "This product";
  return `${product} is filed under ${collection}. Review it later for hierarchy, visual rhythm, and primary action design.`;
}

function render() {
  normalizeSelection();
  renderStats();
  renderCollections();
  renderTags();
  renderGallery();
  renderTabs();
  renderHomePreview();
  if (els.detailModal.classList.contains("is-open")) renderModal();
}

function normalizeSelection() {
  if (!state.items.length) {
    state.selectedId = "";
    return;
  }

  const filteredItems = getFilteredItems();
  const visibleSelected = filteredItems.some((item) => item.id === state.selectedId);
  const existingSelected = state.items.some((item) => item.id === state.selectedId);

  if (!state.selectedId || !existingSelected || !visibleSelected) {
    state.selectedId = filteredItems[0]?.id || state.items[0].id;
  }
}

function renderStats() {
  els.totalCount.textContent = getFilteredItems().length;
  els.appCount.textContent = state.items.filter((item) => item.platform === "App").length;
  els.webCount.textContent = state.items.filter((item) => item.platform === "Web").length;
  els.tagCount.textContent = new Set(state.items.flatMap((item) => item.tags)).size;
}

function renderCollections() {
  const counts = countBy([ALL_COLLECTION, ...state.items.map((item) => item.collection)]);
  counts.set(ALL_COLLECTION, state.items.length);

  els.collectionList.innerHTML = Array.from(counts.entries())
    .map(([collection, count]) => {
      const active = state.filters.collection === collection ? " active" : "";
      return `
        <button class="collection-button${active}" type="button" data-collection="${escapeAttr(collection)}">
          <span>${escapeHtml(collection)}</span>
          <span class="count">${count}</span>
        </button>
      `;
    })
    .join("");
}

function renderTags() {
  const counts = new Map();
  state.items.flatMap((item) => item.tags).forEach((tag) => counts.set(tag, (counts.get(tag) || 0) + 1));

  const topTags = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  if (state.filters.tag && !topTags.some(([tag]) => tag === state.filters.tag)) {
    topTags.unshift([state.filters.tag, counts.get(state.filters.tag) || 0]);
  }

  els.tagCloud.innerHTML = topTags
    .map(([tag, count]) => {
      const active = state.filters.tag === tag ? " active" : "";
      return `<button class="tag-chip${active}" type="button" data-tag="${escapeAttr(tag)}"><span>${escapeHtml(tag)}</span><span class="count">${count}</span></button>`;
    })
    .join("");
}

function renderGallery() {
  const items = getFilteredItems();
  els.emptyState.classList.toggle("visible", items.length === 0);

  els.gallery.innerHTML = items
    .map((item) => {
      const selected = item.id === state.selectedId ? " is-selected" : "";
      return `
        <button class="inspiration-card${selected}" type="button" data-id="${escapeAttr(item.id)}">
          <span class="shot-stage">${renderThumb(item)}</span>
          <span class="card-body">
            <span class="card-kicker">
              <span>${escapeHtml(formatTime(item.createdAt))}</span>
              <span class="platform-pill">${escapeHtml(item.isGroup ? "Group" : item.platform)}</span>
            </span>
            <strong class="card-title">${escapeHtml(item.sourceProduct)}</strong>
            <span class="card-note">${escapeHtml(item.note)}</span>
            <span class="mini-tags">
              ${item.tags.slice(0, 3).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
            </span>
          </span>
        </button>
      `;
    })
    .join("");
}

function openModal() {
  renderModal();
  els.detailModal.classList.add("is-open");
  els.detailModal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  els.detailModal.classList.remove("is-open");
  els.detailModal.setAttribute("aria-hidden", "true");
}

function openUploadModal() {
  els.uploadModal.classList.add("is-open");
  els.uploadModal.setAttribute("aria-hidden", "false");
}

function closeUploadModal() {
  els.uploadModal.classList.remove("is-open");
  els.uploadModal.setAttribute("aria-hidden", "true");
}

function renderModal() {
  const item = state.items.find((entry) => entry.id === state.selectedId);

  if (!item) {
    closeModal();
    return;
  }

  els.modalPreview.innerHTML = `<div class="modal-shot">${renderThumbContent(item, "modal")}</div>`;
  els.modalInfo.innerHTML = `
    <p class="eyebrow">${escapeHtml(item.collection)}</p>
    <h2 id="modalTitle">${escapeHtml(item.sourceProduct)}</h2>
    <p class="modal-note">${escapeHtml(item.note)}</p>
    <div class="detail-meta">
      <div>
        <small>Captured</small>
        <strong>${escapeHtml(formatDateTime(item.createdAt))}</strong>
      </div>
      <div>
        <small>Surface</small>
        <strong>${escapeHtml(item.isGroup ? `${item.images.length} items` : item.platform)}</strong>
      </div>
      <div>
        <small>Pattern</small>
        <strong>${escapeHtml(item.pageType)}</strong>
      </div>
    </div>
    <div class="mini-tags">
      ${item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
    </div>
    <div class="modal-actions">
      <button class="primary-button" type="button" data-copy="${escapeAttr(item.id)}">Copy media</button>
      <button class="secondary-button" type="button" data-download="${escapeAttr(item.id)}">Download</button>
      <button class="ghost-button" type="button" data-delete="${escapeAttr(item.id)}">Delete</button>
    </div>
  `;
}

async function copySelectedImage(button) {
  const item = state.items.find((entry) => entry.id === state.selectedId);
  const imageUrl = item?.images?.[0] || item?.imageUrl;
  if (!imageUrl || !navigator.clipboard) return;

  const originalText = button.textContent;

  try {
    const mediaUrl = await ensureResolvedMediaSrc(imageUrl);
    const response = await fetch(mediaUrl);
    const blob = await response.blob();
    if (window.ClipboardItem) {
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      button.textContent = "Copied";
    } else {
      await navigator.clipboard.writeText(mediaUrl);
      button.textContent = "Media link copied";
    }
  } catch (error) {
    try {
      const mediaUrl = resolveMediaSrc(imageUrl);
      await navigator.clipboard.writeText(mediaUrl);
      button.textContent = "Media link copied";
    } catch (clipboardError) {
      button.textContent = "Copy unavailable";
    }
  }

  setTimeout(() => {
    button.textContent = originalText;
  }, 1400);
}

async function downloadSelectedMedia(button) {
  const item = state.items.find((entry) => entry.id === button.dataset.download);
  const media = item?.images?.length ? item.images : item?.imageUrl ? [item.imageUrl] : [];
  if (!item || !media.length) return;

  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = "Downloading";

  try {
    for (let index = 0; index < media.length; index += 1) {
      await downloadMediaFile(media[index], item, index);
    }
    button.textContent = media.length > 1 ? "Downloaded all" : "Downloaded";
  } catch (error) {
    button.textContent = "Download failed";
  }

  setTimeout(() => {
    button.disabled = false;
    button.textContent = originalText;
  }, 1400);
}

async function downloadMediaFile(src, item, index) {
  const mediaUrl = await ensureResolvedMediaSrc(src);
  let downloadUrl = mediaUrl;
  let cleanup = null;
  let extension = getMediaExtension(src);

  try {
    const response = await fetch(mediaUrl);
    const blob = await response.blob();
    extension = getMediaExtension(src, blob.type);
    downloadUrl = URL.createObjectURL(blob);
    cleanup = () => URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    downloadUrl = mediaUrl;
  }

  const anchor = document.createElement("a");
  anchor.href = downloadUrl;
  anchor.download = `${slugify(item.sourceProduct || "design-spark")}${item.images?.length > 1 ? `-${index + 1}` : ""}.${extension}`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  if (cleanup) window.setTimeout(cleanup, 1000);
}

function getMediaExtension(src, mimeType = "") {
  if (mimeType.includes("jpeg")) return "jpg";
  if (mimeType.includes("png")) return "png";
  if (mimeType.includes("webp")) return "webp";
  if (mimeType.includes("gif")) return "gif";
  if (mimeType.includes("mp4")) return "mp4";
  if (mimeType.includes("quicktime")) return "mov";
  if (mimeType.includes("webm")) return "webm";

  const match = String(src).match(/\.([a-z0-9]+)(?:[?#].*)?$/i);
  if (match) return match[1].toLowerCase();
  if (isVideoSrc(src)) return "mp4";
  return "jpg";
}

function slugify(value) {
  const slug = String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || "design-spark";
}

function renderTabs() {
  els.platformTabs.querySelectorAll("button[data-platform]").forEach((button) => {
    button.classList.toggle("active", button.dataset.platform === state.filters.platform);
  });
}

function getFilteredItems() {
  const query = state.filters.query;

  return state.items
    .filter((item) => state.filters.platform === "All" || item.platform === state.filters.platform)
    .filter((item) => state.filters.collection === ALL_COLLECTION || item.collection === state.filters.collection)
    .filter((item) => !state.filters.tag || item.tags.includes(state.filters.tag))
    .filter((item) => {
      if (!query) return true;
      const haystack = [
        item.sourceProduct,
        item.platform,
        item.note,
        item.pageType,
        item.collection,
        item.aiSummary,
        ...item.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    })
    .sort((a, b) => {
      if (state.filters.sort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      if (state.filters.sort === "product") return a.sourceProduct.localeCompare(b.sourceProduct, "en");
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
}

function renderThumb(item, context = "card") {
  return `<span class="thumb${item.isGroup ? " is-group" : ""}">${renderThumbContent(item, context)}</span>`;
}

function renderThumbContent(item, context = "card") {
  const images = item.images?.length ? item.images : item.imageUrl ? [item.imageUrl] : [];

  if (images.length > 1) {
    if (context !== "modal") {
      return `
        <span class="flow-stack">
          ${images.slice(0, 3).map((image, index) => renderMedia(image, `${item.sourceProduct} step ${index + 1}`, context)).join("")}
        </span>
        <span class="flow-count">${images.length}</span>
      `;
    }

    const visible = images;
    return `
      <span class="flow-stack ${context === "modal" ? "is-modal" : ""}">
        ${visible.map((image, index) => renderMedia(image, `${item.sourceProduct} step ${index + 1}`, context)).join("")}
      </span>
    `;
  }

  if (images[0]) {
    return renderMedia(images[0], `${item.sourceProduct} screenshot`, context);
  }

  const [colorA, colorB] = item.mock || ["#b9c8e8", "#f4f1f8"];
  return `
    <span class="mock-shot" style="--mock-a: ${escapeAttr(colorA)}; --mock-b: ${escapeAttr(colorB)};">
      <span class="mock-top"><span></span><span></span></span>
      <span class="mock-grid"><span></span><span></span><span></span></span>
      <span class="mock-bottom"><span></span><span></span><span></span></span>
    </span>
  `;
}

async function loadSelectedFiles(files) {
  if (!files.length) return;
  syncCurrentDraftFromForm();
  const draft = getUploadDraft();
  state.upload[getUploadMode() === "group" ? "singles" : "group"] = createUploadDraft();
  draft.files = files;
  draft.previews = await Promise.all(files.map(readAsDataUrl));
  updateFileStatus();
  renderUploadState();
}

function clearSelectedFiles() {
  const draft = getUploadDraft();
  draft.files = [];
  draft.previews = [];
  els.screenshotInput.value = "";
  updateFileStatus();
}

function resetUploadForm() {
  els.uploadForm.reset();
  state.upload.currentType = "singles";
  state.upload.singles = createUploadDraft();
  state.upload.group = createUploadDraft();
  els.screenshotInput.value = "";
  applyDraftToForm(getUploadDraft());
  updateFileStatus();
}

function renderUploadState() {
  const mode = getUploadMode();
  const draft = getUploadDraft(mode);
  const hasSelection = Boolean(draft.previews.length);
  els.clearSelectionButton.disabled = !draft.previews.length;
  els.clearSelectionButton.hidden = !draft.previews.length;
  els.uploadSingleButton.hidden = hasSelection;
  els.uploadGroupButton.hidden = hasSelection;
  updateModeBadges();

  renderUploadPreview();
  renderHomePreview();
  renderUploadTaxonomy();
}

function renderUploadPreview() {
  const mode = getUploadMode();
  const previews = getUploadDraft(mode).previews;
  if (!previews.length) {
    els.uploadPreviewShell.hidden = true;
    els.uploadPreview.innerHTML = "";
    return;
  }

  els.uploadPreviewShell.hidden = false;
  els.uploadPreview.innerHTML = `
    <div class="preview-head">
      <strong>${mode === "group" ? "Group preview" : "Selected media"}</strong>
      <span>${previews.length} item${previews.length > 1 ? "s" : ""}</span>
    </div>
    <div class="preview-strip ${mode === "group" ? "is-flow" : ""}">
      ${
        mode === "group"
          ? `<span class="preview-group">${previews.slice(0, 3).map((preview, index) => renderMedia(preview, `Selected preview ${index + 1}`, "preview")).join("")}${previews.length > 1 ? `<b>${previews.length}</b>` : ""}</span>`
          : previews.map((preview, index) => `<span>${renderMedia(preview, `Selected preview ${index + 1}`, "preview")}</span>`).join("")
      }
    </div>
  `;
}

function renderHomePreview() {
  els.homePreview.innerHTML = `
    <div class="home-empty">
      <strong>Ready to collect</strong>
      <span>Upload images or videos into clean collections.</span>
    </div>
  `;
}

function renderUploadTaxonomy() {
  const draft = getUploadDraft();
  const draftFiles = draft.files.map((file) => file.name).join(" ");
  const autoTags = getAutoTags({
    sourceProduct: draft.meta.sourceProduct,
    platform: draft.meta.platform,
    note: draft.meta.note,
    fileName: draftFiles,
  });

  const activeAutoTags = autoTags.filter((tag) => !draft.excludedAutoTags.has(tag));
  els.autoTagHint.textContent = activeAutoTags.length ? `Auto: ${activeAutoTags.slice(0, 4).join(", ")}` : "Auto suggestions appear here";

  const suggested = autoTags
    .map((tag) => {
      const active = draft.excludedAutoTags.has(tag) ? "" : " active";
      return `<button class="upload-tag${active} suggested" type="button" data-upload-tag="${escapeAttr(tag)}">${escapeHtml(tag)}</button>`;
    })
    .join("");

  els.uploadTaxonomy.innerHTML = `
    <div class="upload-tag-group">
      <span>Suggested</span>
      <div>${suggested}</div>
    </div>
  `;

  if (draft.customTags.length) {
    const custom = draft.customTags
      .map((tag) => `<button class="upload-tag active" type="button" data-custom-tag="true" data-upload-tag="${escapeAttr(tag)}">${escapeHtml(tag)}</button>`)
      .join("");
    els.uploadTaxonomy.insertAdjacentHTML("beforeend", `<div class="upload-tag-group"><span>Custom</span><div>${custom}</div></div>`);
  }
}

function addCustomTag() {
  const value = els.customTagInput.value.trim();
  if (!value) return;
  const draft = getUploadDraft();
  if (!draft.customTags.includes(value)) draft.customTags.push(value);
  els.customTagInput.value = "";
  renderUploadState();
}

function getUploadMode() {
  return state.upload.currentType;
}

function getUploadDraft(mode = getUploadMode()) {
  return mode === "group" ? state.upload.group : state.upload.singles;
}

function chooseUploadType(mode) {
  syncCurrentDraftFromForm();
  state.upload.currentType = mode;
  applyDraftToForm(getUploadDraft(mode));
  els.screenshotInput.value = "";
  els.screenshotInput.click();
  renderUploadState();
}

function createUploadDraft() {
  return {
    files: [],
    previews: [],
    meta: {
      sourceProduct: "",
      platform: "App",
      note: "",
    },
    excludedAutoTags: new Set(),
    customTags: [],
  };
}

function syncCurrentDraftFromForm() {
  const draft = getUploadDraft();
  const formData = new FormData(els.uploadForm);
  draft.meta = {
    sourceProduct: String(formData.get("sourceProduct") || "").trim(),
    platform: String(formData.get("platform") || "App"),
    note: String(formData.get("note") || "").trim(),
  };
}

function applyDraftToForm(draft) {
  els.sourceProduct.value = draft.meta.sourceProduct;
  els.note.value = draft.meta.note;
  els.uploadForm.querySelectorAll("input[name='platform']").forEach((input) => {
    input.checked = input.value === draft.meta.platform;
  });
}

function createPayloadsFromEntry(entry, entries) {
  const base = getEntryBase(entry);
  if (entry.type === "group") {
    const groupEntries = entries.filter((candidate) => candidate.type === "group");
    const groupIndex = groupEntries.findIndex((candidate) => candidate.id === entry.id);
    return [
      {
        ...base,
        type: "group",
        images: entry.previews,
        suffix: groupEntries.length > 1 ? ` Group ${groupIndex + 1}` : "",
      },
    ];
  }

  return entry.previews.map((preview, index) => ({
    ...base,
    type: "single",
    images: [preview],
    suffix: entry.previews.length > 1 ? ` ${index + 1}` : "",
  }));
}

function getEntryBase(entry) {
  const sourceProduct = entry.meta.sourceProduct || "Untitled product";
  const platform = entry.meta.platform || "App";
  const note = entry.meta.note || "No note added";
  const fileName = entry.files.map((file) => file.name).join(" ");
  const autoTags = getAutoTags({ sourceProduct, platform, note, fileName });
  const tags = uniqueTags([...autoTags.filter((tag) => !entry.excludedAutoTags.has(tag)), ...entry.customTags]);
  return { sourceProduct, platform, note, tags };
}

function updateModeBadges() {
  const singleCount = state.upload.singles.previews.length;
  const groupCount = state.upload.group.previews.length ? 1 : 0;
  els.singleModeCount.hidden = singleCount === 0;
  els.groupModeCount.hidden = groupCount === 0;
  els.singleModeCount.textContent = singleCount;
  els.groupModeCount.textContent = groupCount;
}

function updateFileStatus() {
  updateModeBadges();
}

function uniqueTags(tags) {
  return Array.from(new Set(tags.filter(Boolean))).slice(0, 12);
}

function renderMedia(src, label, context = "card") {
  const safeSrc = escapeAttr(resolveMediaSrc(src));
  const safeLabel = escapeAttr(label);
  if (isVideoSrc(src)) {
    const controls = context === "modal" || context === "preview" ? " controls" : "";
    return `<video src="${safeSrc}" aria-label="${safeLabel}" title="${safeLabel}" muted playsinline preload="metadata"${controls}></video>`;
  }
  return `<img src="${safeSrc}" alt="${safeLabel}" />`;
}

function isVideoSrc(src) {
  const value = String(src);
  return isVideoRef(value) || videoPreviewUrls.has(value) || value.startsWith("blob:") || value.startsWith("data:video/") || /\.(mp4|mov|webm|m4v|ogv)(\?|#|$)/i.test(value);
}

function formatUploadCount(count, label) {
  return `${count} ${label}${count === 1 ? "" : "s"}`;
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    document.body.append(toast);
  }

  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2400);
}

function countBy(values) {
  const counts = new Map();
  values.forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
  return counts;
}

async function readAsDataUrl(file) {
  if (file.type.startsWith("video/")) {
    const ref = createVideoRef();
    const objectUrl = URL.createObjectURL(file);
    mediaObjectUrls.set(ref, objectUrl);
    videoPreviewUrls.add(ref);

    try {
      await saveVideoBlob(getVideoRefId(ref), file);
      return ref;
    } catch (error) {
      videoPreviewUrls.add(objectUrl);
      return objectUrl;
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      const maxSide = 1400;
      const ratio = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
      const width = Math.max(1, Math.round(image.naturalWidth * ratio));
      const height = Math.max(1, Math.round(image.naturalHeight * ratio));
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      canvas.width = width;
      canvas.height = height;
      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, width, height);
      context.drawImage(image, 0, 0, width, height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    };

    image.src = objectUrl;
  });
}

function createVideoRef() {
  return `${VIDEO_REF_PREFIX}${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function isVideoRef(value) {
  return String(value).startsWith(VIDEO_REF_PREFIX);
}

function getVideoRefId(ref) {
  return String(ref).slice(VIDEO_REF_PREFIX.length);
}

function resolveMediaSrc(src) {
  return mediaObjectUrls.get(src) || src;
}

async function ensureResolvedMediaSrc(src) {
  if (!isVideoRef(src) || mediaObjectUrls.has(src)) return resolveMediaSrc(src);
  const blob = await loadVideoBlob(getVideoRefId(src));
  if (!blob) return src;
  const objectUrl = URL.createObjectURL(blob);
  mediaObjectUrls.set(src, objectUrl);
  videoPreviewUrls.add(src);
  return objectUrl;
}

async function hydrateStoredVideoUrls() {
  const refs = Array.from(new Set(state.items.flatMap((item) => item.images || []).filter(isVideoRef)));
  if (!refs.length) return;

  await Promise.all(refs.map((ref) => ensureResolvedMediaSrc(ref).catch(() => ref)));
  render();
}

function openMediaDb() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("IndexedDB unavailable"));
  if (mediaDbPromise) return mediaDbPromise;

  mediaDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(MEDIA_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MEDIA_STORE_NAME)) db.createObjectStore(MEDIA_STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return mediaDbPromise;
}

async function saveVideoBlob(id, blob) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(MEDIA_STORE_NAME, "readwrite");
    tx.objectStore(MEDIA_STORE_NAME).put(blob, id);
    tx.oncomplete = resolve;
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function loadVideoBlob(id) {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction(MEDIA_STORE_NAME, "readonly").objectStore(MEDIA_STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

function formatTime(value) {
  const date = new Date(value);
  const delta = Date.now() - date.getTime();
  const minutes = Math.max(1, Math.round(delta / 60000));

  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}h ago`;
  return `${Math.round(minutes / 60 / 24)}d ago`;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("en", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function escapeAttr(value) {
  return escapeHtml(value);
}
