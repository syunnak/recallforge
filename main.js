const STORAGE_KEY = "recallforge-state-v1";
const STUDY_SESSION_KEY = "recallforge-study-session-v1";
// v46〜: 学習画面の縮小の度合い（0.5〜1）。端末ごとの好みなので同期しない。
const STUDY_SCALE_KEY = "recallforge-study-scale-v1";
const STUDY_SCALE_MIN = 0.5;
const BACKUP_LAST_AUTO_KEY = "recallforge-backup-last-auto-v1";
const BACKUP_INTERVAL_MS = 24 * 60 * 60 * 1000;
// ---- クラウド同期（v39〜：同期キー方式） ----
const CLOUD_LAST_SYNC_KEY = "recallforge-cloud-last-sync-v1";
const CLOUD_DEVICE_KEY = "recallforge-cloud-device-v1";
// 同期キー（合言葉）。この端末の中にだけ保存する。リポジトリには置かない。
const CLOUD_SYNC_KEY_STORAGE = "recallforge-sync-key-v1";
// 最後に確認したクラウドの版番号と、そのときのデータの指紋。変化がないときは本体を送受信しない。
const CLOUD_REVISION_KEY = "recallforge-cloud-revision-v1";
const CLOUD_FINGERPRINT_KEY = "recallforge-cloud-fingerprint-v1";
// 旧方式で使っていた保存項目（起動時に消去する。パスワードの平文保存を含むため）。
const LEGACY_CLOUD_CONFIG_KEY = "recallforge-cloud-config-v1";
const LEGACY_CLOUD_REMEMBERED_LOGIN_KEY = "recallforge-cloud-remembered-login-v1";
const LEGACY_CLOUD_AUTH_STORAGE_PREFIX = "recallforge-supabase-auth";
const SYNC_KEY_MIN_LENGTH = 32;
const CLOUD_LOCAL_SYNC_DELAY_MS = 3000;
const CLOUD_AUTO_PULL_INTERVAL_MS = 30000;
const CLOUD_RESUME_SYNC_THROTTLE_MS = 8000;
const CLOUD_MAX_CONFLICT_RETRIES = 3;
const CLOUD_ASSET_FETCH_BATCH = 8;
// v41〜: 解説画像の保存設定。
// v40までは長辺1000px・JPEG品質0.72に必ず作り直していたため、文字のスクリーンショットがにじんでいた。
// いまは、十分小さい画像は元のデータのまま保存し、大きすぎる画像だけを高品質に縮小する。
// カードの表示幅は広くても約800px（Retinaで約1600px）なので、長辺2000pxあれば画質は落ちない。
// クラウドの容量（無料枠）と端末のメモリを使いすぎないよう、1枚あたりはおおむね1MB前後に収める。
const CARD_IMAGE_MAX_EDGE = 2000;
const CARD_IMAGE_KEEP_ORIGINAL_MAX_BYTES = 1000000; // これ以下で長辺が上限以内なら、元のまま保存
const CARD_IMAGE_PNG_MAX_BYTES = 1000000; // 縮小後のPNGがこれ以下なら、文字がくっきりするPNGで保存
const CARD_IMAGE_MAX_BYTES = 1500000; // JPEGでもこれを超えるときは、さらに小さくし直す
const CARD_IMAGE_QUALITY = 0.9;
// v42〜: 画像の本体はクラウドの画像置き場（Supabase Storage）に置き、答えを開いたときだけ読み込む。
// 端末では画像用の保存箱（IndexedDB）に残し、メモリには最近表示したものだけを置く。
const CLOUD_IMAGE_FUNCTION = "recallforge-images";
const CLOUD_IMAGE_URL_BATCH = 40;
const IMAGE_MEMORY_CACHE_LIMIT = 40;
const IMAGE_PREFETCH_WINDOW_MS = 36 * 60 * 60 * 1000; // この先36時間に復習するカードの画像は、同期のときに先に取っておく
const IMAGE_PREFETCH_MAX_PER_SYNC = 30;
const ASSET_DB_NAME = "recallforge-assets-v1";
const ASSET_DB_STORE = "images";
const CARD_IMAGE_ADD_BUTTON_TEXT = "解説に画像を追加";
const CARD_IMAGE_PASTE_BUTTON_TEXT = "コピー画像を貼り付け";
// v47〜: 裏面の折りたたみ（:::toggle）・意味付き強調（:key[] など）・関連カード（[[card:...]]）。
// 書き方は docs/card-notation.md を参照。
const TOGGLE_MAX_DEPTH = 6; // これより深い折りたたみは、記法を文字のまま表示する
const TOGGLE_OPEN_PATTERN = /^:::toggle(?:[ \t\u3000]+(.*))?$/;
const TOGGLE_CLOSE_PATTERN = /^:::endtoggle$/;
const SEMANTIC_MARK_MAX_LENGTH = 400;
const SEMANTIC_MARK_MAX_DEPTH = 3;
const CARD_LINK_ID_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;
const CARD_LINK_HISTORY_LIMIT = 20;
const CARD_LINK_CANDIDATE_LIMIT = 8;
const DEFAULT_DECK_NAME = "医療";
const LEGACY_DEFAULT_DECK_NAME = "Default";
const DEFAULT_CARD_TAGS = ["医療"];

const DEFAULT_PRESETS = [
  { label: "15分", minutes: 15 },
  { label: "1日", minutes: 1440 },
  { label: "2日", minutes: 2880 },
  { label: "3日", minutes: 4320 },
  { label: "5日", minutes: 7200 },
  { label: "7日", minutes: 10080 },
  { label: "10日", minutes: 14400 },
  { label: "14日", minutes: 20160 },
  { label: "21日", minutes: 30240 },
  { label: "28日", minutes: 40320 },
  { label: "60日", minutes: 86400 },
  { label: "90日", minutes: 129600 }
];
// プリセットの内容を変えたらこの番号を上げる。保存済みの端末でも、読み込み時に
// 一度だけ新しいプリセットへ更新される（それ以降の手動編集は保持される）。
const PRESETS_VERSION = 2;

const DEFAULT_DECKS = [DEFAULT_DECK_NAME, "IT関連", "AI関連"];

// 端末間で「新しく変えた方を採用する」設定項目（settings.fieldUpdatedAt に変更日時を記録）。
const SYNCED_SETTING_FIELDS = ["presets", "shuffle"];
// v38以前に既定から変えてあった設定に付ける日時。既定のままの端末には勝ち、v39以降の変更には負ける。
const LEGACY_SETTING_STAMP = "2000-01-01T00:00:00.000Z";

let state = loadState();
let currentRoute = "study";
let currentStudyCardId = null;
let answerVisible = false;
let cloudClient = null;
let cloudBusy = false;
let cloudAutoSyncTimer = null;
let cloudPeriodicSyncTimer = null;
let cloudSyncInFlight = null;
let cloudSyncRequestedAgain = false;
let cloudLifecycleListenersBound = false;
let cloudLastResumeSyncAt = 0;
let suppressCloudAutoSync = false;
let cloudStatusOverride = null;
let cloudKnownAssetIds = null;
let cloudAssetCheckDone = false;
let assetDbPromise = null;
let assetStorageReady = false;
const imageMemoryCache = new Map(); // 画像id → データURL（最近表示したものだけ）
const imageLoadPromises = new Map(); // 読み込み中の画像（同じ画像を二重に取りに行かない）
// v47〜: 折りたたみの開閉状態。同期や再描画では保ち、別のカードに移ると初期化する。
let studyToggleState = { cardId: null, open: new Set() };
let previewToggleOpen = new Set();
let previewToggleGeneration = 0; // 編集するカードが変わるたびに増やす（前のカードの開閉を持ち込まない）
// v47〜: 関連カードをたどった履歴（戻るボタン用）。{ cardId, answerVisible, openToggles, scrollY }
let studyLinkHistory = [];
let pendingDeepLinkCardId = "";
let pendingStudyScrollY = null;
let renderCardIndexDepth = 0;
let renderCardIndexCache = null;

const els = {};

document.addEventListener("DOMContentLoaded", () => {
  bindElements();
  bindEvents();
  initStudyScale();
  restoreStudySession();
  renderAll();
  handleCardDeepLink();
  initCloudSync();
  initImageAssetStorage().finally(runDailyAutoBackup);
  registerServiceWorker();
});

function bindElements() {
  Object.assign(els, {
    navTabs: document.querySelectorAll(".nav-tab"),
    routeButtons: document.querySelectorAll("[data-route-button]"),
    views: document.querySelectorAll(".view"),
    menuToggleButton: document.getElementById("menuToggleButton"),
    menuCloseButton: document.getElementById("menuCloseButton"),
    menuScrim: document.getElementById("menuScrim"),
    studyView: document.getElementById("view-study"),
    dueCount: document.getElementById("dueCount"),
    totalCount: document.getElementById("totalCount"),
    nextDue: document.getElementById("nextDue"),
    deckFilter: document.getElementById("deckFilter"),
    practiceAnyButton: document.getElementById("practiceAnyButton"),
    shuffleToggle: document.getElementById("shuffleToggle"),
    studyCard: document.getElementById("studyCard"),
    intervalButtons: document.getElementById("intervalButtons"),
    customDateTime: document.getElementById("customDateTime"),
    customMinutes: document.getElementById("customMinutes"),
    scheduleCustomDate: document.getElementById("scheduleCustomDate"),
    scheduleCustomMinutes: document.getElementById("scheduleCustomMinutes"),
    editCurrentCard: document.getElementById("editCurrentCard"),
    deleteCurrentCard: document.getElementById("deleteCurrentCard"),
    cardSearch: document.getElementById("cardSearch"),
    cardSortSelect: document.getElementById("cardSortSelect"),
    cardSpecialtyFilter: document.getElementById("cardSpecialtyFilter"),
    autoTagAllButton: document.getElementById("autoTagAllButton"),
    newCardButton: document.getElementById("newCardButton"),
    cardForm: document.getElementById("cardForm"),
    cardId: document.getElementById("cardId"),
    cardDeck: document.getElementById("cardDeck"),
    cardFront: document.getElementById("cardFront"),
    cardBack: document.getElementById("cardBack"),
    cardBackPreviewPanel: document.getElementById("cardBackPreviewPanel"),
    cardBackPreview: document.getElementById("cardBackPreview"),
    previewToggleTools: document.getElementById("previewToggleTools"),
    cardLinkActions: document.getElementById("cardLinkActions"),
    fixCardLinksButton: document.getElementById("fixCardLinksButton"),
    copyCardLinkButton: document.getElementById("copyCardLinkButton"),
    cardLinkDialog: document.getElementById("cardLinkDialog"),
    cardLinkDialogTitle: document.getElementById("cardLinkDialogTitle"),
    cardLinkDialogMessage: document.getElementById("cardLinkDialogMessage"),
    cardLinkCandidates: document.getElementById("cardLinkCandidates"),
    cardLinkDialogActions: document.getElementById("cardLinkDialogActions"),
    addBackImageButton: document.getElementById("addBackImageButton"),
    pasteBackImageButton: document.getElementById("pasteBackImageButton"),
    cardBackImageFile: document.getElementById("cardBackImageFile"),
    cardTags: document.getElementById("cardTags"),
    editNote: document.getElementById("editNote"),
    clearFormButton: document.getElementById("clearFormButton"),
    exportJsonButton: document.getElementById("exportJsonButton"),
    importFile: document.getElementById("importFile"),
    cardList: document.getElementById("cardList"),
    presetEditor: document.getElementById("presetEditor"),
    addPreset: document.getElementById("addPreset"),
    deckForm: document.getElementById("deckForm"),
    newDeckName: document.getElementById("newDeckName"),
    deckList: document.getElementById("deckList"),
    resetDataButton: document.getElementById("resetDataButton"),
    syncKeyForm: document.getElementById("syncKeyForm"),
    syncKeyInput: document.getElementById("syncKeyInput"),
    syncKeySaveButton: document.getElementById("syncKeySaveButton"),
    syncKeyRevealButton: document.getElementById("syncKeyRevealButton"),
    syncKeyCopyButton: document.getElementById("syncKeyCopyButton"),
    syncKeyForgetButton: document.getElementById("syncKeyForgetButton"),
    cloudSyncButton: document.getElementById("cloudSyncButton"),
    syncStatus: document.getElementById("syncStatus"),
    updateBanner: document.getElementById("updateBanner"),
    reloadUpdateButton: document.getElementById("reloadUpdateButton"),
    messageDialog: document.getElementById("messageDialog"),
    dialogTitle: document.getElementById("dialogTitle"),
    dialogMessage: document.getElementById("dialogMessage")
  });
}

function bindEvents() {
  els.navTabs.forEach((button) => {
    button.addEventListener("click", () => {
      setRoute(button.dataset.route);
      setMenuOpen(false);
    });
  });

  els.menuToggleButton.addEventListener("click", () => setMenuOpen(true));
  els.menuCloseButton.addEventListener("click", () => setMenuOpen(false));
  els.menuScrim.addEventListener("click", () => setMenuOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenuOpen(false);
  });

  els.routeButtons.forEach((button) => {
    button.addEventListener("click", () => setRoute(button.dataset.routeButton));
  });

  els.deckFilter.addEventListener("change", () => {
    currentStudyCardId = null;
    answerVisible = false;
    studyLinkHistory = [];
    renderStudy();
    scrollToTopOnTablet();
  });

  els.practiceAnyButton.addEventListener("click", () => {
    const card = pickNextCard(getStudyQueue(true));
    if (card) {
      currentStudyCardId = card.id;
      answerVisible = false;
      studyLinkHistory = [];
      renderStudy();
      scrollToTopOnTablet();
    }
  });

  els.shuffleToggle?.addEventListener("change", () => {
    state.settings.shuffle = els.shuffleToggle.checked;
    touchSettingsField("shuffle");
    saveState();
    // 切り替えた効果がすぐ分かるよう、今のカードを解除して次を選び直す。
    currentStudyCardId = null;
    answerVisible = false;
    studyLinkHistory = [];
    renderStudy();
    scrollToTopOnTablet();
  });

  // v47〜: 学習画面の折りたたみ・関連カード。カードを描き直しても外れないよう、外側の枠で受け取る。
  // toggle イベントは親へ伝わらないので、capture で受け取る。
  els.studyCard.addEventListener("toggle", handleStudyToggleEvent, true);
  els.studyCard.addEventListener("click", handleStudyCardClick);
  els.cardBackPreviewPanel?.addEventListener("toggle", handlePreviewToggleEvent, true);
  els.cardBackPreviewPanel?.addEventListener("click", handlePreviewClick);
  els.fixCardLinksButton?.addEventListener("click", fixCardLinksToIds);
  els.copyCardLinkButton?.addEventListener("click", copyCurrentCardLinkNotation);
  window.addEventListener("hashchange", handleCardDeepLink);

  els.scheduleCustomDate.addEventListener("click", () => {
    if (!currentStudyCardId || !els.customDateTime.value) return;
    const target = new Date(els.customDateTime.value);
    if (Number.isNaN(target.getTime())) {
      showMessage("日時を確認してください", "再表示する日時を正しく入力してください。");
      return;
    }
    const minutes = Math.max(1, Math.ceil((target.getTime() - Date.now()) / 60000));
    scheduleCurrentCard(minutes, "日時指定");
  });

  els.scheduleCustomMinutes.addEventListener("click", () => {
    const minutes = Number.parseInt(els.customMinutes.value, 10);
    if (!Number.isFinite(minutes) || minutes <= 0) {
      showMessage("分数を確認してください", "1以上の分数を入力してください。");
      return;
    }
    scheduleCurrentCard(minutes, `${minutes}分`);
  });

  els.editCurrentCard.addEventListener("click", () => {
    const card = getCard(currentStudyCardId);
    if (!card) return;
    fillCardForm(card);
    setRoute("create");
  });

  els.deleteCurrentCard.addEventListener("click", () => {
    const card = getCard(currentStudyCardId);
    if (!card) return;
    if (!window.confirm("このカードを削除しますか？")) return;
    deleteCard(card.id);
    scrollToTopOnTablet();
  });

  els.newCardButton.addEventListener("click", () => {
    clearCardForm();
    setRoute("create");
    els.cardFront.focus();
  });

  els.cardSearch.addEventListener("input", renderCardList);
  els.cardSortSelect?.addEventListener("change", renderCardList);
  els.cardSpecialtyFilter?.addEventListener("change", renderCardList);
  els.autoTagAllButton?.addEventListener("click", () => {
    if (!window.confirm("すべてのカードの問題・解説から、診療科・疾患名・キーワードのタグを自動で付けます。よろしいですか？（手動で付けたタグは残ります）")) return;
    autoTagAllCards();
  });
  els.cardForm.addEventListener("submit", saveCardFromForm);
  els.addBackImageButton.addEventListener("click", () => els.cardBackImageFile.click());
  els.pasteBackImageButton.addEventListener("click", pasteBackImageFromClipboard);
  els.cardBackImageFile.addEventListener("change", handleBackImageFile);
  els.cardBack.addEventListener("input", updateCardBackPreview);
  els.cardBack.addEventListener("paste", handleBackImagePaste);
  els.cardBack.addEventListener("dragover", handleBackImageDragOver);
  els.cardBack.addEventListener("dragleave", handleBackImageDragLeave);
  els.cardBack.addEventListener("drop", handleBackImageDrop);
  els.clearFormButton.addEventListener("click", clearCardForm);
  els.exportJsonButton.addEventListener("click", exportCards);
  els.importFile.addEventListener("change", handleImportFile);
  els.deckForm.addEventListener("submit", createDeckFromForm);
  els.addPreset.addEventListener("click", () => {
    state.settings.presets.push({ label: "90分", minutes: 90 });
    touchSettingsField("presets");
    persistAndRender();
  });
  els.resetDataButton.addEventListener("click", () => {
    if (!window.confirm("保存済みデータをすべて消去しますか？")) return;
    localStorage.removeItem(STORAGE_KEY);
    // 同期の目印も消す。同期キーがあれば、次の同期でクラウドのカードを取り込み直す。
    resetCloudSyncMarkers();
    state = createDefaultState();
    currentStudyCardId = null;
    studyLinkHistory = [];
    renderAll();
  });
  els.syncKeyForm.addEventListener("submit", connectSyncKey);
  els.syncKeyRevealButton.addEventListener("click", toggleSyncKeyVisibility);
  els.syncKeyCopyButton.addEventListener("click", copySyncKey);
  els.syncKeyForgetButton.addEventListener("click", forgetSyncKey);
  els.cloudSyncButton.addEventListener("click", () => syncCloud({ silent: false, force: true }));
  els.reloadUpdateButton.addEventListener("click", applyPendingUpdate);
}

function createDefaultState() {
  return {
    cards: [],
    reviews: [],
    editHistory: [],
    deletedGenerated: [],
    assets: {},
    settings: {
      presets: DEFAULT_PRESETS.map((preset) => ({ ...preset })),
      presetsVersion: PRESETS_VERSION,
      decks: [...DEFAULT_DECKS],
      blockedTerms: [],
      shuffle: false,
      // v39〜: 設定ごとの最終変更日時と、デッキの追加・削除の記録（端末間の同期用）
      fieldUpdatedAt: {},
      deckLog: {}
    }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw);
    return normalizeLoadedState({
      ...createDefaultState(),
      ...parsed,
      settings: {
        ...createDefaultState().settings,
        ...(parsed.settings || {}),
        // 保存済みデータに含まれていた本来のプリセット版数を使う（無ければ0＝旧版扱い）。
        // これがないと既定値で埋まってしまい、旧端末での自動移行が働かない。
        presetsVersion: Number(parsed.settings?.presetsVersion || 0)
      }
    });
  } catch {
    return createDefaultState();
  }
}

// 廃止した穴埋め（cloze）カードを読み込んだ場合、通常カードへ変換する。
// {{c1::答え}} / {{c1::答え::ヒント}} 記法を、答えのテキストだけに置き換える。
function convertClozeMarkupToText(value) {
  return String(value || "").replace(/\{\{c\d+::([^:}]+)(?:::[^}]*)?\}\}/g, "$1");
}

function normalizeLoadedState(input) {
  const nextState = {
    ...createDefaultState(),
    ...input,
    settings: {
      ...createDefaultState().settings,
      ...(input.settings || {})
    }
  };
  if (Array.isArray(nextState.cards)) {
    nextState.cards = nextState.cards.map((card) => {
      if (!card || card.type !== "cloze") return card;
      return {
        ...card,
        type: "basic",
        front: convertClozeMarkupToText(card.front)
      };
    });
  }
  const activeCards = Array.isArray(nextState.cards)
    ? nextState.cards.filter((card) => card?.status !== "deleted")
    : [];
  const legacyDefaultInUse = activeCards.some((card) => deckKey(card.deck) === deckKey(LEGACY_DEFAULT_DECK_NAME));
  // v39〜: デッキの追加・削除の記録。削除済みのデッキは、カードが残っていない限り一覧に戻さない
  // （以前は他の端末との同期で、削除したデッキや改名前の名前が復活していた）。
  const deckLog = normalizeDeckLog(nextState.settings.deckLog);
  nextState.settings.deckLog = deckLog;
  const cardDecks = activeCards.filter((card) => card?.status === "active").map((card) => card.deck);
  const cardDeckKeys = new Set(cardDecks.map(deckKey));
  nextState.settings.decks = normalizeDeckList([...(nextState.settings.decks || []), ...cardDecks])
    .filter((deck) => legacyDefaultInUse || deckKey(deck) !== deckKey(LEGACY_DEFAULT_DECK_NAME))
    .filter((deck) => cardDeckKeys.has(deckKey(deck)) || !deckLog[deckKey(deck)]?.removed);
  if (
    !nextState.settings.decks.some((deck) => deckKey(deck) === deckKey(DEFAULT_DECK_NAME)) &&
    !deckLog[deckKey(DEFAULT_DECK_NAME)]?.removed
  ) {
    nextState.settings.decks.unshift(DEFAULT_DECK_NAME);
  }
  if (nextState.settings.decks.length === 0) nextState.settings.decks.push(DEFAULT_DECK_NAME);
  // 復習間隔プリセットを最新版へ一度だけ移行する。保存済みの端末でも新しい間隔になる。
  if (Number(nextState.settings.presetsVersion || 0) < PRESETS_VERSION || !Array.isArray(nextState.settings.presets) || nextState.settings.presets.length === 0) {
    nextState.settings.presets = DEFAULT_PRESETS.map((preset) => ({ ...preset }));
    nextState.settings.presetsVersion = PRESETS_VERSION;
  }
  // v39〜: 設定ごとの最終変更日時。端末間では新しく変えた方を採用する。
  // 記録のない旧データで既定から変えてある設定には、古い固定の日時を付ける
  // （既定のままの端末には勝ち、v39以降に変えた設定には負ける）。
  const stamps = normalizeFieldStamps(nextState.settings.fieldUpdatedAt);
  if (!stamps.presets && !isDefaultPresetList(nextState.settings.presets)) stamps.presets = LEGACY_SETTING_STAMP;
  if (!stamps.shuffle && nextState.settings.shuffle) stamps.shuffle = LEGACY_SETTING_STAMP;
  nextState.settings.fieldUpdatedAt = stamps;
  nextState.settings.shuffle = Boolean(nextState.settings.shuffle);
  nextState.assets = normalizeAssets(nextState.assets);
  return nextState;
}

function isDefaultPresetList(presets) {
  if (!Array.isArray(presets) || presets.length !== DEFAULT_PRESETS.length) return false;
  return presets.every(
    (preset, index) =>
      preset?.label === DEFAULT_PRESETS[index].label && Number(preset?.minutes) === DEFAULT_PRESETS[index].minutes
  );
}

function normalizeFieldStamps(value) {
  const stamps = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return stamps;
  SYNCED_SETTING_FIELDS.forEach((field) => {
    const at = normalizeText(value[field]);
    if (at && !Number.isNaN(new Date(at).getTime())) stamps[field] = at;
  });
  return stamps;
}

function getStampTime(value) {
  const time = new Date(value || 0).getTime();
  return Number.isFinite(time) ? time : 0;
}

// 設定を変えたときに呼ぶ。端末間の同期で「新しく変えた方」を判断するため。
function touchSettingsField(field) {
  state.settings.fieldUpdatedAt = {
    ...normalizeFieldStamps(state.settings.fieldUpdatedAt),
    [field]: new Date().toISOString()
  };
}

// デッキの追加・削除の記録を整える。キーはデッキ名（大文字小文字を区別しない）。
function normalizeDeckLog(value) {
  const log = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return log;
  Object.values(value).forEach((entry) => {
    const name = normalizeDeckName(entry?.name);
    const at = normalizeText(entry?.at);
    if (!name || !at || Number.isNaN(new Date(at).getTime())) return;
    const key = deckKey(name);
    if (log[key] && getStampTime(log[key].at) >= getStampTime(at)) return;
    log[key] = { name, at, removed: Boolean(entry?.removed) };
  });
  return log;
}

function recordDeckEvent(name, removed, at = new Date().toISOString()) {
  const deck = normalizeDeckName(name);
  if (!deck) return;
  state.settings.deckLog = normalizeDeckLog(state.settings.deckLog);
  state.settings.deckLog[deckKey(deck)] = { name: deck, at, removed: Boolean(removed) };
}

function saveState() {
  compactStoredCardImages();
  const payload = JSON.stringify(createLocalPersistableState(state));
  try {
    localStorage.setItem(STORAGE_KEY, payload);
  } catch (error) {
    pruneUnusedAssets();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(createLocalPersistableState(state)));
    showMessage(
      "保存容量を整理しました",
      "画像データを別保存に移し、使っていない画像を整理しました。今回のカードは保存されています。"
    );
  }
  queueCloudAutoSync(CLOUD_LOCAL_SYNC_DELAY_MS);
}

function createLocalPersistableState(input) {
  return {
    cards: Array.isArray(input.cards) ? input.cards : [],
    reviews: Array.isArray(input.reviews) ? input.reviews : [],
    editHistory: Array.isArray(input.editHistory) ? input.editHistory : [],
    deletedGenerated: Array.isArray(input.deletedGenerated) ? input.deletedGenerated : [],
    assets: stripAssetDataUrls(input.assets),
    settings: {
      ...createDefaultState().settings,
      ...(input.settings || {}),
      decks: normalizeDeckList(input.settings?.decks || []),
      blockedTerms: normalizeTags(input.settings?.blockedTerms || [])
    }
  };
}

function makeCard(input) {
  const now = new Date().toISOString();
  const deck = ensureDeckExists(input.deck);
  return {
    id: input.id || crypto.randomUUID(),
    type: "basic",
    deck,
    front: normalizeText(input.front),
    back: normalizeText(input.back),
    tags: normalizeTags(input.tags),
    source: input.source || "manual",
    sourceLine: input.sourceLine || "",
    status: input.status || "active",
    ease: input.ease || 2.5,
    intervalMinutes: input.intervalMinutes || 0,
    dueAt: input.dueAt || now,
    createdAt: input.createdAt || now,
    updatedAt: input.updatedAt || now
  };
}

// v45〜: iPad mini などのタブレット幅で、問題と答えを大きく見せる配置（styles.css の同じ条件と合わせる）。
const TABLET_LAYOUT_QUERY = "(min-width: 681px) and (max-width: 1180px) and (min-height: 500px)";

function setMenuOpen(open) {
  const wasOpen = document.body.classList.contains("is-menu-open");
  if (wasOpen === open) return;
  document.body.classList.toggle("is-menu-open", open);
  els.menuToggleButton.setAttribute("aria-expanded", String(open));
  (open ? els.menuCloseButton : els.menuToggleButton).focus({ preventScroll: true });
}

// 操作ボタンが画面の一番下にあるので、次のカードや別の画面に移ったら先頭から見せる。
function scrollToTopOnTablet() {
  if (window.matchMedia?.(TABLET_LAYOUT_QUERY)?.matches) window.scrollTo(0, 0);
}

// ---- v46〜: 学習画面の縮小（タブレット幅だけ） ----
// ブラウザの拡大は100%より小さくできないので、縮小は文字とカードの幅を変えて行う。100%より上の拡大はブラウザに任せる。
let studyScale = 1;

function initStudyScale() {
  let saved = 1;
  try {
    saved = Number(localStorage.getItem(STUDY_SCALE_KEY)) || 1;
  } catch {
    // 読めない環境では100%で始める。
  }
  applyStudyScale(saved);
  bindStudyPinch(els.studyView);
}

function applyStudyScale(value) {
  studyScale = Math.round(Math.min(1, Math.max(STUDY_SCALE_MIN, value)) * 100) / 100;
  els.studyView.style.setProperty("--study-scale", String(studyScale));
}

function saveStudyScale() {
  try {
    localStorage.setItem(STUDY_SCALE_KEY, String(studyScale));
  } catch {
    // 保存できなくても、その場の表示は変わる。
  }
}

function bindStudyPinch(target) {
  let pinch = null;
  const distance = (touches) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

  target.addEventListener(
    "touchstart",
    (event) => {
      const zoomedIn = (window.visualViewport?.scale || 1) > 1.01;
      const usable = event.touches.length === 2 && !zoomedIn && window.matchMedia?.(TABLET_LAYOUT_QUERY)?.matches;
      pinch = usable ? { distance: distance(event.touches), scale: studyScale, active: false } : null;
    },
    { passive: true }
  );

  target.addEventListener(
    "touchmove",
    (event) => {
      if (!pinch || event.touches.length !== 2 || !pinch.distance) return;
      const ratio = distance(event.touches) / pinch.distance;
      if (!pinch.active) {
        if (ratio === 1) return;
        // 100%から広げる動きは、ブラウザの拡大に任せる。
        if (ratio > 1 && pinch.scale >= 1) {
          pinch = null;
          return;
        }
        pinch.active = true;
      }
      if (event.cancelable) event.preventDefault();
      // 指の間にある場所がずれないように、大きさを変えたあとスクロール位置を合わせる。
      const middleY = (event.touches[0].clientY + event.touches[1].clientY) / 2;
      const before = els.studyCard.getBoundingClientRect();
      const position = (middleY - before.top) / (before.height || 1);
      applyStudyScale(pinch.scale * ratio);
      const after = els.studyCard.getBoundingClientRect();
      if (position >= 0 && position <= 1) window.scrollBy(0, after.top + position * after.height - middleY);
    },
    { passive: false }
  );

  const finish = () => {
    if (pinch?.active) {
      if (studyScale >= 0.97) applyStudyScale(1);
      saveStudyScale();
    }
    pinch = null;
  };
  target.addEventListener("touchend", finish);
  target.addEventListener("touchcancel", finish);
}

function setRoute(route) {
  if (route !== currentRoute) scrollToTopOnTablet();
  currentRoute = route;
  els.navTabs.forEach((button) => button.classList.toggle("is-active", button.dataset.route === route));
  els.views.forEach((view) => view.classList.toggle("is-active", view.id === `view-${route}`));
  if (route === "cards") renderCardList();
  if (route === "settings") renderSettings();
}

function renderAll() {
  syncDecksFromCards();
  renderDeckControls();
  updateCardBackPreview();
  renderStats();
  renderIntervals();
  renderStudy();
  renderCardList();
  renderSettings();
  // 開こうとしたカード（#card=...）が同期で届いたら、ここで開く。
  if (pendingDeepLinkCardId && getActiveCard(pendingDeepLinkCardId)) {
    const id = pendingDeepLinkCardId;
    pendingDeepLinkCardId = "";
    openLinkedCard(id);
  }
}

function persistAndRender() {
  saveState();
  renderAll();
}

function renderStats() {
  const activeCards = state.cards.filter((card) => card.status === "active");
  const dueCards = getDueCards();
  els.dueCount.textContent = String(dueCards.length);
  els.totalCount.textContent = String(activeCards.length);
  const next = activeCards
    .filter((card) => new Date(card.dueAt).getTime() > Date.now())
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt))[0];
  els.nextDue.textContent = next ? formatRelative(next.dueAt) : "なし";
}

function renderDeckControls() {
  const selected = els.deckFilter.value || "all";
  const decks = getDeckNames();
  els.deckFilter.innerHTML = `<option value="all">すべてのデッキ</option>${decks
    .map((deck) => `<option value="${escapeAttribute(deck)}">${escapeHtml(deck)}</option>`)
    .join("")}`;
  els.deckFilter.value = decks.includes(selected) ? selected : "all";
  renderDeckSelect(els.cardDeck, els.cardDeck.value || DEFAULT_DECK_NAME, DEFAULT_DECK_NAME);
}

function renderIntervals() {
  els.intervalButtons.innerHTML = "";
  state.settings.presets.forEach((preset) => {
    const button = document.createElement("button");
    button.className = "interval-button";
    button.type = "button";
    button.textContent = preset.label;
    button.addEventListener("click", () => scheduleCurrentCard(preset.minutes, preset.label));
    els.intervalButtons.appendChild(button);
  });
}

function renderStudy() {
  if (els.shuffleToggle) els.shuffleToggle.checked = Boolean(state.settings.shuffle);
  captureLiveToggleState(els.studyCard, studyToggleState.open, (root) => root.dataset.cardId === studyToggleState.cardId);
  let current = getCard(currentStudyCardId);
  // 関連カードを見ている間にそのカードが消えた（削除・同期）ときは、元のカードに戻る。
  if ((!current || current.status !== "active") && studyLinkHistory.length > 0 && restoreLinkHistoryEntry()) {
    current = getCard(currentStudyCardId);
  }
  const queue = getStudyQueue(false);
  const card = current && current.status === "active" ? current : pickNextCard(queue);
  currentStudyCardId = card ? card.id : null;
  if (!card) studyLinkHistory = [];
  // 別のカードに移ったら、折りたたみは閉じた状態から始める。
  if (studyToggleState.cardId !== currentStudyCardId) {
    studyToggleState = { cardId: currentStudyCardId, open: new Set() };
  }
  saveStudySession();

  els.studyCard.dataset.cardId = card ? card.id : "";
  if (!card) {
    els.studyCard.innerHTML = `
      <div class="empty-state">
        <h3>復習するカードはありません</h3>
        <p>カードを追加してください。</p>
        <button class="primary-button" data-route-button="create">カードを作る</button>
      </div>
    `;
    els.studyCard.querySelector("[data-route-button]")?.addEventListener("click", (event) => setRoute(event.currentTarget.dataset.routeButton));
    return;
  }

  const prompt = escapeHtml(card.front);
  const answer = renderRichText(card.back, { openToggles: studyToggleState.open });
  const dueLabel = isDue(card) ? "復習対象" : `予定: ${formatRelative(card.dueAt)}`;
  const hasToggles = answer.includes('class="rich-toggle"');
  const answerLabel = hasToggles
    ? `<div class="answer-head"><span class="answer-label">答え</span>${renderToggleToolsHtml()}</div>`
    : `<span class="answer-label">答え</span>`;

  els.studyCard.innerHTML = `
    ${renderLinkBackBarHtml()}
    <div class="study-meta">
      <span>${escapeHtml(card.deck)}</span>
      <span>${dueLabel}</span>
    </div>
    <div class="prompt-text">${prompt}</div>
    <button class="primary-button" id="showAnswerButton">${answerVisible ? "答えを隠す" : "答えを見る"}</button>
    <div class="answer-box ${answerVisible ? "is-visible" : ""}">
      ${answerLabel}
      <div class="answer-text">${answer}</div>
    </div>
  `;
  // 画像は答えを開いたときだけ読み込む（v42〜）。
  if (answerVisible) hydrateCardImages(els.studyCard);
  document.getElementById("showAnswerButton").addEventListener("click", () => {
    answerVisible = !answerVisible;
    renderStudy();
  });
}

// 学習中のカードと「答え表示中」の状態を端末に保存する。
// iOSが数分でページを再読み込みしても、開いていた答えを復元できるようにするため。
// v47〜: 開いている折りたたみと、関連カードをたどった履歴も保存する（v46以前の端末は読み飛ばす）。
function saveStudySession() {
  try {
    if (currentStudyCardId) {
      const openToggles = studyToggleState.cardId === currentStudyCardId ? [...studyToggleState.open] : [];
      localStorage.setItem(
        STUDY_SESSION_KEY,
        JSON.stringify({
          cardId: currentStudyCardId,
          answerVisible,
          openToggles,
          linkHistory: studyLinkHistory.map((entry) => ({
            cardId: entry.cardId,
            answerVisible: entry.answerVisible,
            openToggles: entry.openToggles
          }))
        })
      );
    } else {
      localStorage.removeItem(STUDY_SESSION_KEY);
    }
  } catch {
    // localStorageが使えない環境では保存をあきらめる（動作には影響しない）。
  }
}

function restoreStudySession() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STUDY_SESSION_KEY) || "null");
    if (!parsed || typeof parsed.cardId !== "string") return;
    const card = state.cards.find((item) => item.id === parsed.cardId && item.status === "active");
    if (!card) return;
    currentStudyCardId = card.id;
    answerVisible = Boolean(parsed.answerVisible);
    studyToggleState = { cardId: card.id, open: new Set(normalizeToggleKeyList(parsed.openToggles)) };
    studyLinkHistory = (Array.isArray(parsed.linkHistory) ? parsed.linkHistory : [])
      .filter((entry) => entry && typeof entry.cardId === "string" && CARD_LINK_ID_PATTERN.test(entry.cardId))
      .slice(-CARD_LINK_HISTORY_LIMIT)
      .map((entry) => ({
        cardId: entry.cardId,
        answerVisible: Boolean(entry.answerVisible),
        openToggles: normalizeToggleKeyList(entry.openToggles),
        scrollY: 0
      }));
  } catch {
    // 復元に失敗しても通常の初期表示にフォールバックするだけ。
  }
}

function normalizeToggleKeyList(value) {
  return (Array.isArray(value) ? value : [])
    .filter((key) => typeof key === "string" && key.length <= 500)
    .slice(0, 200);
}

// ---- 折りたたみの操作（v47〜） ----

function renderToggleToolsHtml() {
  return `<div class="toggle-tools"><button class="ghost-button toggle-tool" type="button" data-toggle-all="open">すべて開く</button><button class="ghost-button toggle-tool" type="button" data-toggle-all="close">すべて閉じる</button></div>`;
}

function setAllToggles(container, open) {
  container?.querySelectorAll("details.rich-toggle").forEach((details) => {
    details.open = open;
  });
}

// 描き直す直前に、画面上の開閉をそのまま記録する（押した直後に同期で描き直されても、押した結果を失わない）。
// belongs(root) が false のとき（画面に出ているのが別のカード）は何もしない。
function captureLiveToggleState(root, openSet, belongs) {
  if (!root || !openSet || !belongs(root)) return;
  root.querySelectorAll("details.rich-toggle[data-toggle-key]").forEach((details) => {
    if (details.open) openSet.add(details.dataset.toggleKey);
    else openSet.delete(details.dataset.toggleKey);
  });
}

function handleStudyToggleEvent(event) {
  const details = event.target;
  if (!(details instanceof HTMLElement) || !details.matches("details.rich-toggle")) return;
  const key = details.dataset.toggleKey;
  if (!key) return;
  if (studyToggleState.cardId !== currentStudyCardId) {
    studyToggleState = { cardId: currentStudyCardId, open: new Set() };
  }
  if (details.open) {
    studyToggleState.open.add(key);
    if (answerVisible) hydrateCardImages(details);
  } else {
    studyToggleState.open.delete(key);
  }
  saveStudySession();
}

function handlePreviewToggleEvent(event) {
  const details = event.target;
  if (!(details instanceof HTMLElement) || !details.matches("details.rich-toggle")) return;
  const key = details.dataset.toggleKey;
  if (!key) return;
  if (details.open) {
    previewToggleOpen.add(key);
    hydrateCardImages(details);
  } else {
    previewToggleOpen.delete(key);
  }
}

function handleStudyCardClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const toggleAll = target.closest("[data-toggle-all]");
  if (toggleAll) {
    setAllToggles(els.studyCard.querySelector(".answer-text"), toggleAll.dataset.toggleAll === "open");
    return;
  }
  if (target.closest("[data-link-back]")) {
    goBackFromLinkedCard();
    return;
  }
  const link = target.closest(".card-link");
  if (link && els.studyCard.contains(link)) {
    event.preventDefault();
    handleCardLinkClick(link, "study");
  }
}

function handlePreviewClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const toggleAll = target.closest("[data-toggle-all]");
  if (toggleAll) {
    setAllToggles(els.cardBackPreview, toggleAll.dataset.toggleAll === "open");
    return;
  }
  const link = target.closest(".card-link");
  if (link && els.cardBackPreview.contains(link)) {
    event.preventDefault();
    handleCardLinkClick(link, "preview");
  }
}

// ---- 関連カードへの移動と戻る（v47〜） ----
// 移動しただけでは、復習の記録も次回の日時も変えない。

function renderLinkBackBarHtml() {
  if (studyLinkHistory.length === 0) return "";
  const origin = getActiveCard(studyLinkHistory[studyLinkHistory.length - 1].cardId);
  const originLabel = origin ? truncateText(origin.front, 28) : "元のカード";
  return `<div class="link-back-bar"><button class="secondary-button link-back-button" type="button" data-link-back>← 戻る：${escapeHtml(originLabel)}</button><span class="link-back-note">関連カードを表示中（開いただけでは復習の記録は変わりません）</span></div>`;
}

function openLinkedCard(targetId) {
  const target = getActiveCard(targetId);
  if (!target) return false;
  if (target.id === currentStudyCardId) {
    if (currentRoute !== "study") setRoute("study");
    showMessage("このカードです", "リンク先は、いま表示しているカードです。");
    return true;
  }
  if (currentStudyCardId && getActiveCard(currentStudyCardId)) {
    captureLiveToggleState(els.studyCard, studyToggleState.open, (root) => root.dataset.cardId === studyToggleState.cardId && studyToggleState.cardId === currentStudyCardId);
    studyLinkHistory.push({
      cardId: currentStudyCardId,
      answerVisible,
      openToggles: studyToggleState.cardId === currentStudyCardId ? [...studyToggleState.open] : [],
      scrollY: window.scrollY || 0
    });
    if (studyLinkHistory.length > CARD_LINK_HISTORY_LIMIT) studyLinkHistory.shift();
  }
  currentStudyCardId = target.id;
  answerVisible = false;
  studyToggleState = { cardId: target.id, open: new Set() };
  if (currentRoute !== "study") setRoute("study");
  renderStudy();
  els.studyCard.scrollIntoView?.({ block: "start" });
  return true;
}

// 履歴の最後のカード（まだあるもの）に戻し、答えの表示・折りたたみの状態も戻す。戻せたら true。
function restoreLinkHistoryEntry() {
  while (studyLinkHistory.length > 0) {
    const entry = studyLinkHistory.pop();
    const card = getActiveCard(entry.cardId);
    if (!card) continue;
    currentStudyCardId = card.id;
    answerVisible = Boolean(entry.answerVisible);
    studyToggleState = { cardId: card.id, open: new Set(entry.openToggles || []) };
    pendingStudyScrollY = Number(entry.scrollY) || 0;
    return true;
  }
  return false;
}

function restoreStudyScroll() {
  if (pendingStudyScrollY === null) return;
  const y = pendingStudyScrollY;
  pendingStudyScrollY = null;
  window.requestAnimationFrame(() => window.scrollTo(0, y));
}

function goBackFromLinkedCard() {
  restoreLinkHistoryEntry();
  renderStudy();
  restoreStudyScroll();
}

function handleCardLinkClick(button, context) {
  const id = button.dataset.cardLinkId;
  if (id) {
    const card = getActiveCard(id);
    if (!card) {
      showMessage(
        "リンク先のカードが見つかりません",
        "削除されたか、まだこの端末に同期されていない可能性があります。同期のあとで、もう一度押してください。"
      );
      return;
    }
    if (context === "study") {
      openLinkedCard(card.id);
    } else {
      showCardLinkDialog({
        title: "リンク先のカード",
        message: "IDで固定されたリンクです。問題文を変えても切れません。",
        candidates: [card],
        candidateAction: null
      });
    }
    return;
  }
  const title = normalizeText(button.dataset.cardLinkTitle);
  if (!title) return;
  const exact = findCardsByTitle(title);
  if (context === "study") {
    if (exact.length === 1) {
      openLinkedCard(exact[0].id);
      return;
    }
    if (exact.length > 1) {
      showCardLinkDialog({
        title: "同じ問題文のカードが複数あります",
        message: `「${truncateText(title, 60)}」に当てはまるカードが${exact.length}枚あります。開くカードを選んでください。`,
        candidates: exact,
        candidateAction: { label: "開く", run: (card) => openLinkedCard(card.id) }
      });
      return;
    }
    const similar = findSimilarCards(title, new Set([currentStudyCardId].filter(Boolean)));
    showCardLinkDialog({
      title: "このカードはまだありません（未作成）",
      message: similar.length
        ? `「${truncateText(title, 60)}」と完全に一致するカードはありません。近いカードがあれば開けます。新しく作る場合は、作成画面に問題文を下書きします（保存はしません）。`
        : `「${truncateText(title, 60)}」はまだ作られていません。作成画面に問題文を下書きできます（保存はしません）。`,
      candidates: similar,
      candidateAction: { label: "開く", run: (card) => openLinkedCard(card.id) },
      extraActions: [{ label: "作成画面に下書きする", primary: true, run: () => startDraftCardFromLink(title) }]
    });
    return;
  }
  // 編集プレビュー：移動はせず、リンク先を確かめてIDで固定できるようにする。
  const fixAction = { label: "これにする（IDで固定）", run: (card) => fixSingleCardLink(title, card) };
  if (exact.length === 1) {
    showCardLinkDialog({
      title: "リンク先のカード",
      message: "問題文で探しています。IDで固定すると、問題文を変えても切れなくなります（保存を押すまで反映されません）。",
      candidates: exact,
      candidateAction: fixAction
    });
    return;
  }
  if (exact.length > 1) {
    showCardLinkDialog({
      title: "同じ問題文のカードが複数あります",
      message: "どのカードにつなぐか選ぶと、そのカードのIDで固定します（保存を押すまで反映されません）。",
      candidates: exact,
      candidateAction: fixAction
    });
    return;
  }
  const similar = findSimilarCards(title, new Set([els.cardId?.value].filter(Boolean)));
  showCardLinkDialog({
    title: "このカードはまだありません（未作成）",
    message: similar.length
      ? "完全に一致するカードはありません。近いカードにつなぐ場合は選んでください（保存を押すまで反映されません）。"
      : "完全に一致するカードも、近いカードもありません。このまま保存すると「未作成」と表示されます。",
    candidates: similar,
    candidateAction: fixAction
  });
}

// 候補一覧のダイアログ。文字はすべて textContent で入れる（HTMLとしては解釈しない）。
function showCardLinkDialog({ title, message, candidates = [], candidateAction = null, extraActions = [] }) {
  const dialog = els.cardLinkDialog;
  if (!dialog) {
    showMessage(title, message);
    return;
  }
  els.cardLinkDialogTitle.textContent = title;
  els.cardLinkDialogMessage.textContent = message;
  els.cardLinkCandidates.replaceChildren();
  els.cardLinkDialogActions.replaceChildren();
  const close = () => {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  };
  candidates.forEach((card) => {
    const item = document.createElement("li");
    item.className = "card-link-candidate";
    const text = document.createElement("div");
    text.className = "card-link-candidate-text";
    const front = document.createElement("strong");
    front.textContent = truncateText(card.front, 120);
    const meta = document.createElement("span");
    meta.className = "card-link-candidate-meta";
    meta.textContent = `${card.deck} ・ 次回 ${formatDateTime(card.dueAt)}`;
    text.append(front, meta);
    item.append(text);
    if (candidateAction) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "secondary-button";
      button.textContent = candidateAction.label;
      button.addEventListener("click", () => {
        close();
        candidateAction.run(card);
      });
      item.append(button);
    }
    els.cardLinkCandidates.append(item);
  });
  els.cardLinkCandidates.hidden = candidates.length === 0;
  extraActions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = action.primary ? "primary-button" : "secondary-button";
    button.textContent = action.label;
    button.addEventListener("click", () => {
      close();
      action.run();
    });
    els.cardLinkDialogActions.append(button);
  });
  els.cardLinkDialogActions.hidden = extraActions.length === 0;
  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

// 未作成のカードを、作成画面に下書きする。保存はしない。書きかけがあれば確かめる。
function startDraftCardFromLink(title) {
  const hasDraft = Boolean(els.cardId.value || normalizeText(els.cardFront.value) || normalizeText(els.cardBack.value));
  if (hasDraft && !window.confirm("作成画面に書きかけの内容があります。消して、この問題文の下書きに置き換えますか？")) return;
  const originDeck = getActiveCard(currentStudyCardId)?.deck;
  clearCardForm();
  if (originDeck && hasDeck(originDeck)) els.cardDeck.value = originDeck;
  els.cardFront.value = title;
  setRoute("create");
  els.cardBack.focus();
}

// 編集中の解説で、問題文が1枚だけに決まる [[card:...]] をIDつきの記法にする。保存はしない。
function fixCardLinksToIds() {
  const text = els.cardBack.value;
  let fixed = 0;
  let ambiguous = 0;
  let missing = 0;
  const next = text.replace(/\[\[card:([^\[\]\n]{1,200})\]\]/g, (match, rawTitle) => {
    const title = normalizeText(rawTitle);
    const matches = findCardsByTitle(title);
    if (matches.length === 1) {
      fixed += 1;
      return `[[card-id:${matches[0].id}|${sanitizeCardLinkLabel(title)}]]`;
    }
    if (matches.length > 1) ambiguous += 1;
    else missing += 1;
    return match;
  });
  if (next !== text) {
    els.cardBack.value = next;
    updateCardBackPreview();
  }
  const notes = [`${fixed}件をIDで固定しました。`];
  if (ambiguous) notes.push(`同じ問題文のカードが複数あるもの${ambiguous}件は、プレビューのリンクを押して選んでください。`);
  if (missing) notes.push(`まだないカード${missing}件は、そのままです。`);
  notes.push("「保存」を押すまでカードには反映されません。");
  showMessage("関連カードのリンク", notes.join(""));
}

function fixSingleCardLink(title, card) {
  const key = normalizeText(title);
  const next = els.cardBack.value.replace(/\[\[card:([^\[\]\n]{1,200})\]\]/g, (match, rawTitle) =>
    normalizeText(rawTitle) === key ? `[[card-id:${card.id}|${sanitizeCardLinkLabel(key)}]]` : match
  );
  if (next !== els.cardBack.value) {
    els.cardBack.value = next;
    updateCardBackPreview();
  }
}

// 編集中のカードを、ほかのカードから指すための記法をコピーする。
async function copyCurrentCardLinkNotation() {
  const card = getActiveCard(els.cardId.value);
  if (!card) return;
  const notation = `[[card-id:${card.id}|${sanitizeCardLinkLabel(card.front)}]]`;
  try {
    await navigator.clipboard.writeText(notation);
    showMessage("コピーしました", `ほかのカードの解説に貼ると、このカードへのリンクになります。\n${notation}`);
  } catch {
    showMessage("コピーできませんでした", `次の文字を選んでコピーしてください。\n${notation}`);
  }
}

// アプリ内リンク：https://…/recallforge/#card=カードID で、そのカードを学習画面に開く。
// まだこの端末にないカード（同期前）は、届いたときに開く。
function handleCardDeepLink() {
  const match = String(window.location.hash || "").match(/^#card=([A-Za-z0-9_-]{1,80})$/);
  if (!match) return;
  try {
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  } catch {
    // 書き換えられなくても、開く動作には影響しない。
  }
  if (!openLinkedCard(match[1])) {
    pendingDeepLinkCardId = match[1];
    showMessage(
      "カードがまだありません",
      hasSyncKey()
        ? "このカードはまだこの端末にありません。同期で届いたら開きます。"
        : "このカードはこの端末にありません。同期キーを入れると、ほかの端末で作ったカードも開けます。"
    );
  }
}

// カード一覧の並び替え。診療科順は科名（あいうえお順）でまとめ、科なしは末尾へ。
function sortCardsForList(cards, mode) {
  const list = [...cards];
  if (mode === "newest") {
    return list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }
  if (mode === "oldest") {
    return list.sort((a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0));
  }
  if (mode === "specialty") {
    return list.sort((a, b) => {
      const sa = getCardSpecialties(a)[0] || "";
      const sb = getCardSpecialties(b)[0] || "";
      if (sa !== sb) {
        if (!sa) return 1;
        if (!sb) return -1;
        return sa.localeCompare(sb, "ja");
      }
      return new Date(a.dueAt) - new Date(b.dueAt);
    });
  }
  return list.sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
}

// 診療科でしぼり込むためのプルダウンを、実際に使われている科から作り直す。
function renderCardSpecialtyFilter() {
  if (!els.cardSpecialtyFilter) return;
  const specialties = new Set();
  state.cards
    .filter((card) => card.status === "active")
    .forEach((card) => getCardSpecialties(card).forEach((name) => specialties.add(name)));
  const sorted = [...specialties].sort((a, b) => a.localeCompare(b, "ja"));
  const current = els.cardSpecialtyFilter.value || "all";
  els.cardSpecialtyFilter.innerHTML = `<option value="all">すべての科</option>${sorted
    .map((name) => `<option value="${escapeAttribute(name)}">${escapeHtml(name)}</option>`)
    .join("")}`;
  els.cardSpecialtyFilter.value = sorted.includes(current) ? current : "all";
}

// タグを種類ごとに色分けして表示する。
function renderCardTagChips(tags) {
  return (tags || [])
    .map((tag) => {
      let cls = "tag";
      if (String(tag).startsWith(AUTO_TAG_PREFIX.specialty)) cls = "tag tag--specialty";
      else if (String(tag).startsWith(AUTO_TAG_PREFIX.disease)) cls = "tag tag--disease";
      else if (String(tag).startsWith(AUTO_TAG_PREFIX.keyword)) cls = "tag tag--keyword";
      return `<span class="${cls}">${escapeHtml(tag)}</span>`;
    })
    .join("");
}

function renderCardList() {
  renderCardSpecialtyFilter();
  const query = normalizeText(els.cardSearch.value).toLowerCase();
  const specialtyFilter = els.cardSpecialtyFilter?.value || "all";
  const sortMode = els.cardSortSelect?.value || "due";
  const cards = sortCardsForList(
    state.cards
      .filter((card) => card.status === "active")
      .filter((card) => {
        if (!query) return true;
        return [card.front, card.back, card.deck, card.tags.join(" ")].join(" ").toLowerCase().includes(query);
      })
      .filter((card) => specialtyFilter === "all" || getCardSpecialties(card).includes(specialtyFilter)),
    sortMode
  );

  if (cards.length === 0) {
    els.cardList.innerHTML = `
      <div class="empty-state compact">
        <h3>カードがありません</h3>
        <p>新規カードを作ってください。</p>
      </div>
    `;
    return;
  }

  els.cardList.innerHTML = cards
    .map(
      (card) => `
      <article class="list-card">
        <div class="list-card-header">
          <div>
            <h3>${escapeHtml(card.front)}</h3>
            <p>${escapeHtml(getBackPreview(card.back))}</p>
          </div>
        </div>
        <div class="tag-row">
          <span class="tag">${escapeHtml(card.deck)}</span>
          ${renderCardTagChips(card.tags)}
        </div>
        <p>次回: ${formatDateTime(card.dueAt)}</p>
        <div class="card-actions">
          <button class="secondary-button" data-edit-card="${card.id}">編集</button>
          <button class="danger-button" data-delete-card="${card.id}">削除</button>
        </div>
      </article>
    `
    )
    .join("");

  els.cardList.querySelectorAll("[data-edit-card]").forEach((button) => {
    button.addEventListener("click", () => {
      fillCardForm(getCard(button.dataset.editCard));
      setRoute("create");
    });
  });
  els.cardList.querySelectorAll("[data-delete-card]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!window.confirm("このカードを削除しますか？")) return;
      deleteCard(button.dataset.deleteCard);
    });
  });
}

function renderSettings() {
  renderCloudStatus();
  const counts = getDeckCounts();
  els.deckList.innerHTML = getDeckNames()
    .map(
      (deck) => `
      <div class="deck-row" data-deck-name="${escapeAttribute(deck)}">
        <input aria-label="デッキ名" data-deck-field value="${escapeAttribute(deck)}" />
        <span class="deck-count">${counts.get(deck) || 0}枚</span>
        <button class="icon-button" data-remove-deck="${escapeAttribute(deck)}" aria-label="削除">×</button>
      </div>
    `
    )
    .join("");

  els.deckList.querySelectorAll("[data-deck-field]").forEach((field) => {
    field.addEventListener("change", () => {
      const oldName = field.closest("[data-deck-name]").dataset.deckName;
      renameDeck(oldName, field.value);
    });
  });

  els.deckList.querySelectorAll("[data-remove-deck]").forEach((button) => {
    button.addEventListener("click", () => removeDeck(button.dataset.removeDeck));
  });

  els.presetEditor.innerHTML = state.settings.presets
    .map(
      (preset, index) => `
      <div class="preset-row" data-preset-index="${index}">
        <input aria-label="ラベル" data-preset-field="label" value="${escapeAttribute(preset.label)}" />
        <input aria-label="分" data-preset-field="minutes" type="number" min="1" value="${preset.minutes}" />
        <button class="icon-button" data-remove-preset="${index}" aria-label="削除">×</button>
      </div>
    `
    )
    .join("");

  els.presetEditor.querySelectorAll("[data-preset-field]").forEach((field) => {
    field.addEventListener("change", () => {
      const index = Number(field.closest("[data-preset-index]").dataset.presetIndex);
      const key = field.dataset.presetField;
      state.settings.presets[index][key] = key === "minutes" ? Math.max(1, Number(field.value)) : field.value;
      touchSettingsField("presets");
      persistAndRender();
    });
  });
  els.presetEditor.querySelectorAll("[data-remove-preset]").forEach((button) => {
    button.addEventListener("click", () => {
      state.settings.presets.splice(Number(button.dataset.removePreset), 1);
      touchSettingsField("presets");
      persistAndRender();
    });
  });
}

function getActiveCards() {
  return state.cards.filter((card) => card.status === "active");
}

function getDueCards() {
  return getActiveCards().filter(isDue);
}

function getStudyQueue(includeFuture) {
  const deck = els.deckFilter?.value || "all";
  return getActiveCards()
    .filter((card) => deck === "all" || card.deck === deck)
    .filter((card) => includeFuture || isDue(card))
    .sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
}

// 次に出すカードを選ぶ。シャッフルがオンなら、作った順（＝期限順）ではなく
// キューの中からランダムに1枚を選ぶので、作成時の文脈で答えが分かってしまうのを防げる。
function pickNextCard(queue) {
  if (!queue.length) return null;
  if (state.settings.shuffle) return queue[Math.floor(Math.random() * queue.length)];
  return queue[0];
}

function isDue(card) {
  return new Date(card.dueAt).getTime() <= Date.now();
}

function getCard(id) {
  return state.cards.find((card) => card.id === id);
}

function scheduleCurrentCard(minutes, label) {
  const card = getCard(currentStudyCardId);
  if (!card) return;
  const now = Date.now();
  card.intervalMinutes = minutes;
  card.dueAt = new Date(now + minutes * 60000).toISOString();
  card.updatedAt = new Date(now).toISOString();
  state.reviews.push({
    id: crypto.randomUUID(),
    cardId: card.id,
    label,
    intervalMinutes: minutes,
    reviewedAt: new Date(now).toISOString()
  });
  // v47〜: 関連カードを開いて復習したときは、記録したあと元のカードに戻る。
  if (studyLinkHistory.length > 0 && restoreLinkHistoryEntry()) {
    saveState();
    renderAll();
    restoreStudyScroll();
    return;
  }
  currentStudyCardId = null;
  answerVisible = false;
  saveState();
  renderAll();
  scrollToTopOnTablet();
}

function saveCardFromForm(event) {
  event.preventDefault();
  const deck = ensureDeckExists(els.cardDeck.value);
  const back = compactImageDataUrls(els.cardBack.value);
  if (back !== els.cardBack.value) {
    els.cardBack.value = back;
    updateCardBackPreview();
  }
  const input = {
    deck,
    front: els.cardFront.value,
    back,
    tags: els.cardTags.value
  };

  if (!normalizeText(input.front) || !normalizeText(input.back)) {
    showMessage("入力を確認してください", "問題と解説の両方を入力してください。");
    return;
  }

  // 問題・解説から診療科・疾患名・キーワードのタグを自動生成し、手動タグと合わせる。
  const autoMergedTags = mergeAutoTags(input.tags, input.front, input.back);

  const existing = getCard(els.cardId.value);
  const wasEditing = Boolean(existing);
  let savedCard = null;
  let beforeExisting = null;
  let editHistoryId = "";
  try {
    if (existing) {
      beforeExisting = { ...existing, tags: Array.isArray(existing.tags) ? [...existing.tags] : [] };
      const before = { front: existing.front, back: existing.back };
      Object.assign(existing, {
        deck: ensureDeckExists(input.deck),
        front: normalizeText(input.front),
        back: normalizeText(input.back),
        tags: autoMergedTags,
        updatedAt: new Date().toISOString()
      });
      if (normalizeText(els.editNote.value)) {
        editHistoryId = crypto.randomUUID();
        state.editHistory.push({
          id: editHistoryId,
          cardId: existing.id,
          before,
          after: { front: existing.front, back: existing.back },
          note: normalizeText(els.editNote.value),
          at: new Date().toISOString()
        });
      }
    } else {
      savedCard = makeCard({ ...input, tags: autoMergedTags });
      state.cards.push(savedCard);
    }

    saveState();
    clearCardForm();
    renderAll();
    // 既存カードの編集後は一覧へ戻る。新規作成時は続けて追加できるよう作成画面に留まる。
    if (wasEditing) setRoute("cards");
    showMessage("保存しました", "カードを保存しました。");
  } catch (error) {
    if (savedCard) {
      state.cards = state.cards.filter((card) => card.id !== savedCard.id);
    }
    if (existing && beforeExisting) {
      Object.assign(existing, beforeExisting);
    }
    if (editHistoryId) {
      state.editHistory = state.editHistory.filter((entry) => entry.id !== editHistoryId);
    }
    renderAll();
    showMessage(
      "保存できませんでした",
      error?.message?.toLowerCase().includes("quota") || error?.name === "QuotaExceededError"
        ? "端末の保存容量がいっぱいです。画像を軽くする処理を入れた新しい版に更新してから、もう一度保存してください。"
        : error.message || "もう一度保存してください。"
    );
  }
}

function fillCardForm(card) {
  if (!card) return;
  ensureDeckExists(card.deck);
  renderDeckControls();
  els.cardId.value = card.id;
  els.cardDeck.value = card.deck;
  els.cardFront.value = card.front;
  els.cardBack.value = card.back;
  els.cardTags.value = card.tags.join(", ");
  els.editNote.value = "";
  previewToggleOpen = new Set();
  previewToggleGeneration += 1;
  updateCardBackPreview();
}

function clearCardForm() {
  els.cardId.value = "";
  renderDeckSelect(els.cardDeck, DEFAULT_DECK_NAME, getDeckNames()[0] || DEFAULT_DECK_NAME);
  els.cardFront.value = "";
  els.cardBack.value = "";
  els.cardTags.value = DEFAULT_CARD_TAGS.join(", ");
  els.editNote.value = "";
  previewToggleOpen = new Set();
  previewToggleGeneration += 1;
  updateCardBackPreview();
}

function deleteCard(id) {
  const card = getCard(id);
  if (!card) return;
  card.status = "deleted";
  card.updatedAt = new Date().toISOString();
  if (currentStudyCardId === id) {
    currentStudyCardId = null;
    answerVisible = false;
  }
  persistAndRender();
}

async function handleBackImageFile(event) {
  const files = getImageFiles(event.target.files);
  if (files.length === 0) return;
  try {
    await insertBackImagesFromFiles(files);
  } catch (error) {
    showMessage("画像を追加できませんでした", error.message || "別の画像を選択してください。");
  } finally {
    els.cardBackImageFile.value = "";
  }
}

async function handleBackImagePaste(event) {
  const files = getImageFilesFromClipboard(event.clipboardData);
  const htmlImages = files.length === 0 ? getImageMarkdownFromClipboardHtml(event.clipboardData) : [];
  if (files.length === 0 && htmlImages.length === 0) return;
  event.preventDefault();
  try {
    if (files.length > 0) {
      await insertBackImagesFromFiles(files);
    } else {
      insertTextAtCursor(els.cardBack, `\n\n${htmlImages.join("\n\n")}\n\n`);
      saveState();
    }
  } catch (error) {
    showMessage("画像を貼り付けできませんでした", error.message || "別の画像を選択してください。");
  }
}

function handleBackImageDragOver(event) {
  if (!dataTransferHasFiles(event.dataTransfer)) return;
  event.preventDefault();
  els.cardBack.classList.add("is-image-drop-target");
}

function handleBackImageDragLeave() {
  els.cardBack.classList.remove("is-image-drop-target");
}

async function handleBackImageDrop(event) {
  const files = getImageFiles(event.dataTransfer?.files);
  if (files.length === 0) return;
  event.preventDefault();
  els.cardBack.classList.remove("is-image-drop-target");
  try {
    await insertBackImagesFromFiles(files);
  } catch (error) {
    showMessage("画像を追加できませんでした", error.message || "別の画像を選択してください。");
  }
}

async function pasteBackImageFromClipboard() {
  if (!navigator.clipboard?.read) {
    els.cardBack.focus();
    showMessage("貼り付け方法", "解説欄を選んで、コピーした画像をそのままペーストしてください。");
    return;
  }
  try {
    const clipboardItems = await navigator.clipboard.read();
    const files = [];
    for (const item of clipboardItems) {
      const imageType = item.types.find((type) => type.startsWith("image/"));
      if (!imageType) continue;
      const blob = await item.getType(imageType);
      files.push(new File([blob], `clipboard-image.${mimeToExtension(imageType)}`, { type: imageType }));
    }
    if (files.length === 0) {
      showMessage("画像がありません", "先に画像をコピーしてから、もう一度押してください。");
      return;
    }
    await insertBackImagesFromFiles(files);
  } catch {
    els.cardBack.focus();
    showMessage("貼り付けできませんでした", "ブラウザが制限している場合は、解説欄を選んで通常のペーストを使ってください。");
  }
}

async function insertBackImagesFromFiles(files) {
  const imageFiles = getImageFiles(files);
  if (imageFiles.length === 0) throw new Error("画像ファイルを選択してください。");
  setBackImageBusy(true);
  try {
    const markdown = [];
    for (const file of imageFiles) {
      const dataUrl = await imageFileToCardDataUrl(file);
      markdown.push(`![解説画像](${createCardImageReference(dataUrl)})`);
    }
    insertTextAtCursor(els.cardBack, `\n\n${markdown.join("\n\n")}\n\n`);
    saveState();
  } finally {
    setBackImageBusy(false);
  }
}

function createCardImageReference(dataUrl) {
  if (!isSupportedImageDataUrl(dataUrl)) return dataUrl;
  if (!state.assets) state.assets = {};
  const id = crypto.randomUUID();
  const asset = {
    id,
    dataUrl,
    createdAt: new Date().toISOString(),
    mimeType: getDataUrlMimeType(dataUrl),
    byteSize: getDataUrlApproxByteSize(dataUrl)
  };
  state.assets[id] = asset;
  rememberImageDataUrl(id, dataUrl);
  queueAssetSave(asset);
  return `recallforge-image:${id}`;
}

function updateCardBackPreview() {
  if (!els.cardBackPreviewPanel || !els.cardBackPreview) return;
  const compacted = compactImageDataUrls(els.cardBack?.value || "");
  if (compacted !== els.cardBack.value) {
    const nextPosition = Math.min(compacted.length, els.cardBack.selectionStart ?? compacted.length);
    els.cardBack.value = compacted;
    els.cardBack.setSelectionRange(nextPosition, nextPosition);
    saveState();
  }
  const value = els.cardBack?.value || "";
  updateCardLinkActions(value);
  if (!hasBackPreviewContent(value)) {
    els.cardBackPreviewPanel.hidden = true;
    els.cardBackPreview.innerHTML = "";
    if (els.previewToggleTools) els.previewToggleTools.hidden = true;
    return;
  }
  // v47〜: 入力のたびに描き直しても、開いた折りたたみは開いたままにする。
  captureLiveToggleState(els.cardBackPreview, previewToggleOpen, (root) => root.dataset.toggleGeneration === String(previewToggleGeneration));
  const html = renderRichText(value, { openToggles: previewToggleOpen });
  els.cardBackPreview.innerHTML = html;
  els.cardBackPreview.dataset.toggleGeneration = String(previewToggleGeneration);
  if (els.previewToggleTools) els.previewToggleTools.hidden = !html.includes('class="rich-toggle"');
  hydrateCardImages(els.cardBackPreview);
  els.cardBackPreviewPanel.hidden = false;
}

// 編集画面の「関連カードのリンクをIDで固定」「このカードへのリンク記法をコピー」の表示を切り替える。
function updateCardLinkActions(value) {
  if (els.fixCardLinksButton) els.fixCardLinksButton.hidden = !/\[\[card:[^\[\]\n]/.test(String(value || ""));
  if (els.copyCardLinkButton) els.copyCardLinkButton.hidden = !getActiveCard(els.cardId?.value);
  if (els.cardLinkActions) {
    els.cardLinkActions.hidden = Boolean(els.fixCardLinksButton?.hidden && els.copyCardLinkButton?.hidden);
  }
}

function hasBackPreviewContent(value) {
  const text = String(value || "");
  return (
    // 画像
    /!\[[^\]\n]{0,80}]\((?:data:image\/|https?:\/\/|recallforge-image:)/.test(text) ||
    // 表
    /(^|\n)\s*\|.+\|\s*\n\s*\|?[\s:|-]{3,}\|/.test(text) ||
    // 見出し
    /(^|\n)#{1,6}\s+\S/.test(text) ||
    // 箇条書き・番号付きリスト
    /(^|\n)\s*(?:[-*+]|\d+[.)])\s+\S/.test(text) ||
    // 引用
    /(^|\n)\s*>\s+\S/.test(text) ||
    // コードブロック
    /(^|\n)\s*(?:`{3,}|~{3,})/.test(text) ||
    // 太字・インラインコード
    /\*\*[^*\n]+\*\*/.test(text) ||
    /`[^`\n]+`/.test(text) ||
    // リンク・参照リンク定義
    /\[[^\]\n]+]\((?:https?:)/.test(text) ||
    /(^|\n)\s*\[[^\]\n]+]:\s*<?https?:/.test(text) ||
    // v47〜: 折りたたみ・意味付き強調・関連カード
    /(^|\n)\s*:::(?:toggle|endtoggle)/.test(text) ||
    /:(?:key|warn|note)\[/.test(text) ||
    /\[\[card(?:-id)?:/.test(text)
  );
}

function compactImageDataUrls(value) {
  let text = String(value || "");
  // まずMarkdown画像記法（![...](data:...)）に埋め込まれたデータURLを短い参照に置き換える。
  text = text.replace(
    /!\[([^\]\n]{0,80})\]\((data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)\)/g,
    (_match, alt, dataUrl) => `![${alt || "解説画像"}](${createCardImageReference(dataUrl)})`
  );
  // パソコンからの貼り付けなどで、記法に囲まれていない「生のデータURL」（長い文字列）が
  // そのまま入ってしまった場合も、画像として扱えるよう参照に変換する。
  // 直前が "(" のもの（＝上の変換で残った記法内）は対象外にして二重変換を防ぐ。
  text = text.replace(
    /(^|[^(])(data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)/g,
    (_match, prefix, dataUrl) => `${prefix}![解説画像](${createCardImageReference(dataUrl)})`
  );
  return text;
}

function compactStoredCardImages() {
  if (!Array.isArray(state.cards)) return false;
  let changed = false;
  state.cards.forEach((card) => {
    if (!card || typeof card !== "object") return;
    ["front", "back"].forEach((field) => {
      const current = String(card[field] || "");
      const compacted = compactImageDataUrls(current);
      if (compacted === current) return;
      card[field] = compacted;
      changed = true;
    });
  });
  return changed;
}

function setBackImageBusy(isBusy) {
  els.addBackImageButton.disabled = isBusy;
  els.pasteBackImageButton.disabled = isBusy;
  els.addBackImageButton.textContent = isBusy ? "画像処理中" : CARD_IMAGE_ADD_BUTTON_TEXT;
  els.pasteBackImageButton.textContent = isBusy ? "画像処理中" : CARD_IMAGE_PASTE_BUTTON_TEXT;
}

function getImageFiles(files) {
  return Array.from(files || []).filter(isImageFile);
}

function getImageFilesFromClipboard(clipboardData) {
  const files = [];
  Array.from(clipboardData?.items || []).forEach((item) => {
    if (item.kind !== "file" || !item.type.startsWith("image/")) return;
    const file = item.getAsFile();
    if (file) files.push(file);
  });
  return files.length > 0 ? files : getImageFiles(clipboardData?.files);
}

function getImageMarkdownFromClipboardHtml(clipboardData) {
  const html = clipboardData?.getData?.("text/html");
  if (!html || typeof DOMParser === "undefined") return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  return Array.from(doc.images)
    .map((image) => normalizeImageMarkdownSource(image.getAttribute("src") || image.src))
    .filter(Boolean)
    .map((src) => `![解説画像](${src.startsWith("data:image/") ? createCardImageReference(src) : src})`);
}

function normalizeImageMarkdownSource(src) {
  const value = normalizeText(src);
  if (isSupportedImageDataUrl(value)) return value;
  return normalizeReferenceUrl(value);
}

function isSupportedImageDataUrl(value) {
  return /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(String(value || ""));
}

function dataTransferHasFiles(dataTransfer) {
  const types = dataTransfer?.types;
  if (!types) return false;
  if (typeof types.contains === "function" && types.contains("Files")) return true;
  return Array.from(types).includes("Files");
}

function isImageFile(file) {
  if (!file) return false;
  if (file.type?.startsWith("image/")) return true;
  return /\.(png|jpe?g|webp|gif|heic|heif|bmp)$/i.test(file.name || "");
}

function mimeToExtension(type) {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  if (type === "image/gif") return "gif";
  if (type === "image/heic") return "heic";
  if (type === "image/heif") return "heif";
  return "jpg";
}

// 解説に入れる画像を、保存用のデータURLにする（v41〜）。
// 1. 長辺が上限以内で容量も小さい画像は、作り直さずに元のデータのまま保存する（画質が一切落ちない）。
// 2. 大きすぎる画像だけ、段階的に高品質で縮小する。スクリーンショットなどはPNG（文字がくっきり）、
//    写真やPNGだと重すぎるものはJPEG（品質0.92）にする。
async function imageFileToCardDataUrl(file) {
  const image = await loadImageFromFile(file);
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  if (!sourceWidth || !sourceHeight) throw new Error("画像を読み込めませんでした。");
  const sourceEdge = Math.max(sourceWidth, sourceHeight);

  if (sourceEdge <= CARD_IMAGE_MAX_EDGE && file.size <= CARD_IMAGE_KEEP_ORIGINAL_MAX_BYTES) {
    const original = await readFileAsDataUrl(file).catch(() => "");
    if (isSupportedImageDataUrl(original)) return original;
  }

  const preferPng = !isLikelyPhotoImageFile(file);
  let maxEdge = Math.min(CARD_IMAGE_MAX_EDGE, sourceEdge);
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const scale = maxEdge / sourceEdge;
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    const canvas = drawImageHighQuality(image, width, height);
    try {
      if (preferPng) {
        const png = canvas.toDataURL("image/png");
        if (isSupportedImageDataUrl(png) && getDataUrlApproxByteSize(png) <= CARD_IMAGE_PNG_MAX_BYTES) return png;
      }
      const jpeg = canvasToJpegDataUrl(canvas);
      if (getDataUrlApproxByteSize(jpeg) <= CARD_IMAGE_MAX_BYTES) return jpeg;
    } finally {
      releaseCanvas(canvas);
    }
    maxEdge = Math.max(1, Math.round(maxEdge * 0.8));
  }
  throw new Error("画像が大きすぎます。範囲をしぼって撮り直してください。");
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(file);
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("画像を読み込めませんでした。"));
    };
    image.src = objectUrl;
  });
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error || new Error("画像を読み込めませんでした。"));
    reader.readAsDataURL(file);
  });
}

// 写真（JPEG・HEIC）はJPEGで、それ以外（スクリーンショットや図）はまずPNGで保存を試す。
function isLikelyPhotoImageFile(file) {
  const type = String(file?.type || "").toLowerCase();
  if (type) return /^image\/(?:jpe?g|heic|heif)$/.test(type);
  return /\.(jpe?g|heic|heif)$/i.test(file?.name || "");
}

// 一度に大きく縮めると文字がギザギザ・ボヤボヤになるので、半分ずつ段階的に縮める。
function drawImageHighQuality(image, width, height) {
  let source = image;
  let sourceWidth = image.naturalWidth || image.width;
  let sourceHeight = image.naturalHeight || image.height;
  while (sourceWidth / 2 >= width && sourceHeight / 2 >= height) {
    const stepWidth = Math.max(width, Math.round(sourceWidth / 2));
    const stepHeight = Math.max(height, Math.round(sourceHeight / 2));
    const step = createSmoothCanvas(stepWidth, stepHeight);
    step.getContext("2d").drawImage(source, 0, 0, stepWidth, stepHeight);
    if (source !== image) releaseCanvas(source);
    source = step;
    sourceWidth = stepWidth;
    sourceHeight = stepHeight;
  }
  const canvas = createSmoothCanvas(width, height);
  canvas.getContext("2d").drawImage(source, 0, 0, width, height);
  if (source !== image) releaseCanvas(source);
  return canvas;
}

function createSmoothCanvas(width, height) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("画像を処理できませんでした。");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  return canvas;
}

// JPEGは透明を表せないので、白い背景にのせてから書き出す。
function canvasToJpegDataUrl(canvas) {
  const flat = createSmoothCanvas(canvas.width, canvas.height);
  const context = flat.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, flat.width, flat.height);
  context.drawImage(canvas, 0, 0);
  try {
    return flat.toDataURL("image/jpeg", CARD_IMAGE_QUALITY);
  } finally {
    releaseCanvas(flat);
  }
}

// iPhoneのSafariはキャンバスのメモリ上限が小さいので、使い終わったらすぐ手放す。
function releaseCanvas(canvas) {
  if (!canvas || typeof canvas.getContext !== "function") return;
  canvas.width = 0;
  canvas.height = 0;
}

function insertTextAtCursor(textarea, text) {
  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? textarea.value.length;
  textarea.value = `${textarea.value.slice(0, start)}${text}${textarea.value.slice(end)}`;
  const nextPosition = start + text.length;
  textarea.focus();
  textarea.setSelectionRange(nextPosition, nextPosition);
  textarea.dispatchEvent(new Event("input", { bubbles: true }));
}

async function exportCards() {
  const exportCards = [];
  try {
    for (const card of getActiveCards()) {
      exportCards.push({ ...card, back: await inlineStoredImageReferences(card.back) });
    }
  } catch (error) {
    showMessage("書き出しできませんでした", error?.message || "もう一度お試しください。");
    return;
  }
  const payload = JSON.stringify(exportCards, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `recallforge-cards-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function inlineStoredImageReferences(value) {
  const text = String(value || "");
  const pattern = /!\[([^\]\n]{0,80})]\(recallforge-image:([A-Za-z0-9_-]+)\)/g;
  const dataUrls = new Map();
  for (const match of text.matchAll(pattern)) {
    if (!dataUrls.has(match[2])) dataUrls.set(match[2], await readImageDataUrlForTransfer(match[2]));
  }
  return text.replace(pattern, (match, alt, id) => {
    const dataUrl = dataUrls.get(id);
    return dataUrl ? `![${alt || "解説画像"}](${dataUrl})` : match;
  });
}

// 全データ（カード・学習履歴・修正履歴・画像・設定）を1つにまとめたバックアップを作る。
// v42〜: 画像はメモリにないことが多いので、端末の保存箱（なければクラウド）から集めて入れる。
async function buildBackupPayload() {
  const backupState = serializeAppState(state);
  const assets = {};
  for (const id of getReferencedImageIds(state.cards)) {
    const dataUrl = await readImageDataUrlForTransfer(id);
    if (!isSupportedImageDataUrl(dataUrl)) continue;
    const meta = state.assets?.[id] || {};
    assets[id] = {
      id,
      dataUrl,
      createdAt: normalizeText(meta.createdAt) || new Date().toISOString(),
      mimeType: getDataUrlMimeType(dataUrl),
      byteSize: getDataUrlApproxByteSize(dataUrl)
    };
  }
  backupState.assets = assets;
  return {
    app: "RecallForge",
    recallforgeBackup: true,
    backupVersion: 1,
    exportedAt: new Date().toISOString(),
    state: backupState
  };
}

async function downloadFullBackup() {
  const payload = JSON.stringify(await buildBackupPayload(), null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `recallforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

// 1日1回、パソコン（デスクトップ）でアプリを開いたときに全データを自動ダウンロードする。
// スマホやインストール済みPWAでは自動ダウンロードしない（Macにバックアップをためる想定）。
function runDailyAutoBackup() {
  try {
    if (!isLikelyDesktopBrowser()) return;
    const last = Number(localStorage.getItem(BACKUP_LAST_AUTO_KEY) || 0);
    if (Number.isFinite(last) && Date.now() - last < BACKUP_INTERVAL_MS) return;
    // 画像を集めている間に二重に走らないよう、先に記録しておく。
    localStorage.setItem(BACKUP_LAST_AUTO_KEY, String(Date.now()));
    downloadFullBackup().catch((error) => {
      console.warn("RecallForge auto backup failed", error);
      localStorage.removeItem(BACKUP_LAST_AUTO_KEY);
    });
  } catch {
    // 自動バックアップに失敗しても、アプリ本体の動作は妨げない。
  }
}

function isLikelyDesktopBrowser() {
  try {
    const standalone =
      window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone === true;
    const coarsePointer = window.matchMedia?.("(pointer: coarse)")?.matches;
    return !standalone && !coarsePointer;
  } catch {
    return false;
  }
}

// バックアップファイルの内容で、カードと学習履歴を丸ごと復元する。
// 既存データがあっても失われないよう、新しい方を優先してマージする。
function restoreFullBackup(backupState) {
  const restored = mergeAppStates(state, backupState);
  applySyncedState(restored);
  renderAll();
}

function handleImportFile(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const text = String(reader.result || "");
      const isCsv = file.name.toLowerCase().endsWith(".csv");
      const backupState = isCsv ? null : extractBackupState(text);
      if (backupState) {
        const before = getActiveCards().length;
        restoreFullBackup(backupState);
        const after = getActiveCards().length;
        showMessage(
          "バックアップから復元しました",
          `カード・学習履歴・設定を復元しました（カード ${after}件${after > before ? `／新たに ${after - before}件追加` : ""}）。`
        );
        return;
      }
      const imported = isCsv ? parseCsvCards(text) : parseJsonCards(text);
      imported.forEach((card) => state.cards.push(makeCard(card)));
      persistAndRender();
      showMessage("取り込みました", `${imported.length}件のカードを追加しました。`);
    } catch (error) {
      showMessage("取り込みできませんでした", error.message || "ファイル形式を確認してください。");
    } finally {
      event.target.value = "";
    }
  };
  reader.readAsText(file);
}

// 取り込みファイルが「全体バックアップ」かどうかを判定し、その中の状態を返す。
// 単なるカード配列や {cards:[...]} だけの旧形式は対象外（従来どおりカード追加として扱う）。
function extractBackupState(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
  if (parsed.recallforgeBackup && parsed.state && typeof parsed.state === "object") {
    return parsed.state;
  }
  const looksLikeFullState =
    Array.isArray(parsed.cards) &&
    (Array.isArray(parsed.reviews) ||
      Array.isArray(parsed.editHistory) ||
      Array.isArray(parsed.deletedGenerated) ||
      (parsed.settings && typeof parsed.settings === "object") ||
      (parsed.assets && typeof parsed.assets === "object"));
  return looksLikeFullState ? parsed : null;
}

function parseJsonCards(text) {
  const parsed = JSON.parse(text);
  const cards = Array.isArray(parsed) ? parsed : parsed.cards;
  if (!Array.isArray(cards)) throw new Error("JSONは配列、またはcards配列を含む形式にしてください。");
  return cards.map(validateImportedCard);
}

function parseCsvCards(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map((header) => header.trim());
  return rows.slice(1).filter((row) => row.some(Boolean)).map((row) => {
    const entry = Object.fromEntries(headers.map((header, index) => [header, row[index] || ""]));
    return validateImportedCard(entry);
  });
}

function validateImportedCard(input) {
  // 旧形式（穴埋めカード）を取り込んだ場合は、通常カードへ変換する。
  const front = normalizeText(input.type === "cloze" ? convertClozeMarkupToText(input.front) : input.front);
  const back = normalizeText(input.back);
  if (!front || !back) throw new Error("frontとbackが必要です。");
  return {
    type: "basic",
    deck: ensureDeckExists(input.deck || DEFAULT_DECK_NAME),
    front,
    back,
    tags: normalizeTags(input.tags),
    source: input.source || "import"
  };
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    const next = text[i + 1];
    if (char === '"' && quoted && next === '"') {
      value += '"';
      i += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
      row.push(value);
      value = "";
    } else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && next === "\n") i += 1;
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
    } else {
      value += char;
    }
  }
  row.push(value);
  rows.push(row);
  return rows;
}

// 裏面の本文をHTMLにする。
// v47〜: まず :::toggle 〜 :::endtoggle の入れ子（折りたたみ）を組み立て、その中身ごとに
// これまでと同じ描画（画像・見出し・表・リストなど）をする。画像も折りたたみの中に収まる。
// options.openToggles: 開いておく折りたたみのキー（Set）。
function renderRichText(value, options = {}) {
  const text = String(value || "");
  const references = collectReferenceLinks(text);
  const openToggles = options.openToggles instanceof Set ? options.openToggles : null;
  renderCardIndexDepth += 1;
  try {
    const tree = parseToggleTree(text);
    const html = renderToggleChildren(tree.children, { references, openToggles }, "");
    if (!html) return "";
    return `<div class="rich-body">${html}</div>`;
  } finally {
    renderCardIndexDepth -= 1;
    if (renderCardIndexDepth === 0) renderCardIndexCache = null;
  }
}

// 行を読み、折りたたみの入れ子を作る。コードブロックの中の記法は折りたたみとして扱わない。
// 閉じていない開始記法・対応する開始のない終了記法・深すぎる入れ子は、あとで文字のまま表示する。
function parseToggleTree(text) {
  const lines = String(text || "").split("\n");
  const root = { type: "root", children: [] };
  const stack = [root];
  let fenceClosing = null;
  const pushText = (line) => {
    const children = stack[stack.length - 1].children;
    const last = children[children.length - 1];
    if (last && last.type === "text") last.lines.push(line);
    else children.push({ type: "text", lines: [line] });
  };

  lines.forEach((line) => {
    const trimmed = line.trim();
    if (fenceClosing) {
      pushText(line);
      if (fenceClosing.test(line)) fenceClosing = null;
      return;
    }
    // renderTextBlock と同じ条件でコードブロックの始まりを見分ける
    const fence = trimmed.match(/^(`{3,}|~{3,})/);
    if (fence) {
      fenceClosing = new RegExp(`^\\s*\\${fence[1][0]}{3,}\\s*$`);
      pushText(line);
      return;
    }
    const open = trimmed.match(TOGGLE_OPEN_PATTERN);
    if (open) {
      const node = {
        type: "toggle",
        title: normalizeText(open[1] || ""),
        openLine: line,
        closeLine: null,
        children: [],
        literal: stack.length > TOGGLE_MAX_DEPTH
      };
      stack[stack.length - 1].children.push(node);
      stack.push(node);
      return;
    }
    if (TOGGLE_CLOSE_PATTERN.test(trimmed)) {
      if (stack.length > 1) {
        stack.pop().closeLine = line;
      } else {
        pushText(line);
      }
      return;
    }
    pushText(line);
  });
  // 閉じられなかった折りたたみ
  while (stack.length > 1) stack.pop().closeLine = null;
  return root;
}

// 文字のまま表示する折りたたみ（閉じていない・深すぎる）をほどき、隣り合う本文をつなげる。
function flattenToggleItems(children) {
  const items = [];
  const pushLines = (lines) => {
    const last = items[items.length - 1];
    if (last && last.type === "text") last.lines.push(...lines);
    else items.push({ type: "text", lines: [...lines] });
  };
  children.forEach((child) => {
    if (child.type === "text") {
      pushLines(child.lines);
      return;
    }
    if (child.literal || child.closeLine === null) {
      pushLines([child.openLine]);
      flattenToggleItems(child.children).forEach((item) => {
        if (item.type === "text") pushLines(item.lines);
        else items.push(item);
      });
      if (child.closeLine !== null) pushLines([child.closeLine]);
      return;
    }
    items.push(child);
  });
  return items;
}

function renderToggleChildren(children, context, parentPath) {
  let html = "";
  let toggleIndex = 0;
  flattenToggleItems(children).forEach((item) => {
    if (item.type === "text") {
      html += renderRichSegment(item.lines.join("\n"), context.references);
      return;
    }
    const path = parentPath ? `${parentPath}.${toggleIndex}` : String(toggleIndex);
    toggleIndex += 1;
    html += renderToggleNode(item, context, path);
  });
  return html;
}

// 折りたたみ1つ。ネイティブの details/summary を使う（キーボード・読み上げにも対応）。
// キーは「位置 + 見出し」。同じカードを描き直しても同じキーになるので、開閉の状態を保てる。
function renderToggleNode(node, context, path) {
  const key = `${path}|${node.title}`;
  const open = context.openToggles?.has(key) ? " open" : "";
  const title = node.title ? renderInlineMarkdown(node.title, context.references, { links: false }) : "詳細";
  const body = renderToggleChildren(node.children, context, path);
  return `<details class="rich-toggle" data-toggle-key="${escapeAttribute(key)}"${open}><summary class="rich-toggle-summary"><span class="rich-toggle-title">${title}</span></summary><div class="rich-toggle-body">${body}</div></details>`;
}

// 折りたたみの外側（または中身）の本文。v46までの renderRichText と同じ描画をする。
function renderRichSegment(value, references = new Map()) {
  const text = String(value || "");
  const pattern = /!\[([^\]\n]{0,80})\]\(((?:data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+)|(?:https?:\/\/[^\s)]+)|(?:recallforge-image:[A-Za-z0-9_-]+))\)/g;
  let cursor = 0;
  let html = "";
  let match = pattern.exec(text);

  while (match) {
    html += renderTextBlock(text.slice(cursor, match.index), references);
    const alt = escapeAttribute(match[1] || "解説画像");
    const storedImageId = match[2].startsWith("recallforge-image:") ? match[2].slice("recallforge-image:".length) : "";
    if (storedImageId && !resolveImageSource(match[2])) {
      // まだメモリにない画像は、枠だけ出しておき、hydrateCardImages で端末の保存箱かクラウドから読み込む。
      html += `<figure class="answer-image-frame"><img class="answer-image is-loading" data-image-id="${escapeAttribute(storedImageId)}" alt="${alt}" /></figure>`;
      cursor = pattern.lastIndex;
      match = pattern.exec(text);
      continue;
    }
    const src = resolveImageSource(match[2]);
    if (!src) {
      html += escapeHtml(match[0]);
      cursor = pattern.lastIndex;
      match = pattern.exec(text);
      continue;
    }
    html += `<figure class="answer-image-frame"><img class="answer-image" src="${src}" alt="${alt}" loading="lazy" /></figure>`;
    cursor = pattern.lastIndex;
    match = pattern.exec(text);
  }

  html += renderTextBlock(text.slice(cursor), references);
  return html;
}

function resolveImageSource(value) {
  const source = String(value || "");
  if (source.startsWith("data:image/")) return isSupportedImageDataUrl(source) ? source : "";
  if (source.startsWith("recallforge-image:")) {
    const id = source.replace(/^recallforge-image:/, "");
    return getCachedImageDataUrl(id) || getInlineAssetDataUrl(id);
  }
  return normalizeReferenceUrl(source);
}

// ChatGPTなどから貼り付けたMarkdownを、見出し・箇条書き・番号付き・引用・区切り線・
// コードブロック・表・段落といったブロック単位で解釈してHTMLに整える。
function renderTextBlock(value, references = new Map()) {
  const lines = String(value || "").split("\n");
  let html = "";
  let paragraph = [];
  let index = 0;

  const flushParagraph = () => {
    if (paragraph.length === 0) return;
    const inner = paragraph.map((line) => renderInlineMarkdown(line, references)).join("<br />");
    html += `<p class="rich-p">${inner}</p>`;
    paragraph = [];
  };

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    // 空行は段落の区切り
    if (trimmed === "") {
      flushParagraph();
      index += 1;
      continue;
    }

    // 参照リンクの定義行（[1]: https://... "タイトル"）は表示せず、リンク解決のみに使う
    if (parseReferenceDefinition(line)) {
      flushParagraph();
      index += 1;
      continue;
    }

    // ```／~~~ で囲まれたコードブロック
    const fence = trimmed.match(/^(`{3,}|~{3,})/);
    if (fence) {
      flushParagraph();
      const marker = fence[1][0];
      const closing = new RegExp(`^\\s*\\${marker}{3,}\\s*$`);
      const codeLines = [];
      index += 1;
      while (index < lines.length && !closing.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      index += 1; // 閉じフェンスを飛ばす
      html += `<pre class="rich-code"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`;
      continue;
    }

    // 表（既存のMarkdownテーブル）
    if (isMarkdownTableStart(lines, index)) {
      flushParagraph();
      const table = collectMarkdownTable(lines, index);
      html += renderMarkdownTable(table, references);
      index = table.endIndex + 1;
      continue;
    }

    // 見出し（# ～ ######）
    const heading = trimmed.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (heading && heading[2]) {
      flushParagraph();
      const level = heading[1].length;
      html += `<h${level} class="rich-h rich-h${level}">${renderInlineMarkdown(heading[2], references)}</h${level}>`;
      index += 1;
      continue;
    }

    // 区切り線（---, ***, ___）。表の区切り行（| を含む）は除外
    if (!line.includes("|") && /^\s*([-*_])\s*(?:\1\s*){2,}$/.test(line)) {
      flushParagraph();
      html += `<hr class="rich-hr" />`;
      index += 1;
      continue;
    }

    // 引用（> ）。連続する行をまとめて1つの引用にする
    if (/^\s*>\s?/.test(line)) {
      flushParagraph();
      const quoteLines = [];
      while (index < lines.length && /^\s*>\s?/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      html += `<blockquote class="rich-quote">${renderTextBlock(quoteLines.join("\n"), references)}</blockquote>`;
      continue;
    }

    // 箇条書き・番号付きリスト（入れ子対応）
    if (/^\s*([-*+]|\d+[.)])\s+/.test(line)) {
      flushParagraph();
      const list = renderMarkdownList(lines, index, references);
      html += list.html;
      index = list.next;
      continue;
    }

    // それ以外は段落として蓄積
    paragraph.push(line);
    index += 1;
  }

  flushParagraph();
  return html;
}

// インデント量に基づいて入れ子のリストを解釈する。
function renderMarkdownList(lines, start, references) {
  const listItemPattern = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

  const parse = (from, indent) => {
    let out = "";
    let items = "";
    let currentType = null;
    let cursor = from;

    const closeList = () => {
      if (!currentType) return;
      out += `<${currentType} class="rich-list">${items}</${currentType}>`;
      items = "";
      currentType = null;
    };

    while (cursor < lines.length) {
      const line = lines[cursor];
      if (line.trim() === "") {
        // 空行の先にリストの続きがあれば継続、なければ終了
        let peek = cursor + 1;
        while (peek < lines.length && lines[peek].trim() === "") peek += 1;
        const peekMatch = peek < lines.length ? lines[peek].match(listItemPattern) : null;
        if (peekMatch && peekMatch[1].length >= indent) {
          cursor = peek;
          continue;
        }
        break;
      }

      const match = line.match(listItemPattern);
      if (!match || match[1].length < indent) break;
      if (match[1].length > indent) break; // 呼び出し元が処理する深い階層

      const type = /\d/.test(match[2]) ? "ol" : "ul";
      if (currentType && currentType !== type) closeList();
      currentType = type;

      const content = match[3];
      cursor += 1;

      // 直後に続く、より深いインデントの項目は入れ子リストにする
      let nested = "";
      const nextMatch = cursor < lines.length ? lines[cursor].match(listItemPattern) : null;
      if (nextMatch && nextMatch[1].length > indent) {
        const child = parse(cursor, nextMatch[1].length);
        nested = child.html;
        cursor = child.next;
      }

      items += `<li>${renderInlineMarkdown(content, references)}${nested}</li>`;
    }

    closeList();
    return { html: out, next: cursor };
  };

  const baseIndent = (lines[start].match(/^(\s*)/)[1] || "").length;
  const result = parse(start, baseIndent);
  return { html: result.html, next: result.next };
}

function isMarkdownTableStart(lines, index) {
  if (!isLikelyMarkdownTableRow(lines[index]) || !isMarkdownTableSeparator(lines[index + 1])) return false;
  const headerCells = splitMarkdownTableRow(lines[index]);
  const separatorCells = splitMarkdownTableRow(lines[index + 1]);
  return headerCells.length >= 2 && separatorCells.length >= 2;
}

function collectMarkdownTable(lines, startIndex) {
  const header = splitMarkdownTableRow(lines[startIndex]);
  const alignments = splitMarkdownTableRow(lines[startIndex + 1]).map(parseTableAlignment);
  const rows = [];
  let index = startIndex + 2;

  while (index < lines.length && isLikelyMarkdownTableRow(lines[index])) {
    rows.push(normalizeMarkdownTableRow(splitMarkdownTableRow(lines[index]), header.length));
    index += 1;
  }

  return {
    header: normalizeMarkdownTableRow(header, header.length),
    alignments,
    rows,
    endIndex: index - 1
  };
}

function renderMarkdownTable(table, references) {
  const renderCell = (tag, cell, index) => {
    const alignment = table.alignments[index] || "";
    const className = alignment ? ` class="align-${alignment}"` : "";
    return `<${tag}${className}>${renderInlineMarkdown(cell, references)}</${tag}>`;
  };
  const header = table.header.map((cell, index) => renderCell("th", cell, index)).join("");
  const rows = table.rows
    .map((row) => `<tr>${row.map((cell, index) => renderCell("td", cell, index)).join("")}</tr>`)
    .join("");

  return `<div class="answer-table-wrap"><table class="answer-table"><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function isLikelyMarkdownTableRow(line) {
  if (typeof line !== "string" || !line.includes("|")) return false;
  return splitMarkdownTableRow(line).length >= 2;
}

function isMarkdownTableSeparator(line) {
  if (!isLikelyMarkdownTableRow(line)) return false;
  return splitMarkdownTableRow(line).every((cell) => /^:?-{3,}:?$/.test(cell.replace(/\s+/g, "")));
}

function splitMarkdownTableRow(line) {
  let text = String(line || "").trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|") && text[text.length - 2] !== "\\") text = text.slice(0, -1);

  const cells = [];
  let current = "";
  // v47〜: 関連カード [[card-id:ID|表示名]] の中の | は、表の区切りにしない（\| と書いた形も同じ）。
  const cardIdLink = /\[\[card-id:[A-Za-z0-9_-]{1,80}\\?\|[^\[\]\n]{1,200}\]\]/y;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === "[" && text.startsWith("[[card-id:", index)) {
      cardIdLink.lastIndex = index;
      const link = cardIdLink.exec(text);
      if (link) {
        current += link[0];
        index += link[0].length - 1;
        continue;
      }
    }
    if (char === "|" && text[index - 1] !== "\\") {
      cells.push(current.trim().replace(/\\\|/g, "|"));
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current.trim().replace(/\\\|/g, "|"));
  return cells;
}

function normalizeMarkdownTableRow(cells, columnCount) {
  const normalized = cells.slice(0, columnCount);
  if (cells.length > columnCount && columnCount > 0) {
    normalized[columnCount - 1] = cells.slice(columnCount - 1).join(" | ");
  }
  while (normalized.length < columnCount) normalized.push("");
  return normalized;
}

function parseTableAlignment(value) {
  const marker = String(value || "").replace(/\s+/g, "");
  const startsWithColon = marker.startsWith(":");
  const endsWithColon = marker.endsWith(":");
  if (startsWithColon && endsWithColon) return "center";
  if (endsWithColon) return "right";
  return "";
}

// 1行の中の記法（コード・太字・斜体・リンク）をHTMLにする。
// v47〜: 意味付き強調 :key[] :warn[] :note[] と、関連カード [[card:問題文]] [[card-id:ID|表示名]] を追加。
// options.links=false のとき（折りたたみの見出しなど）は、リンクを作らず文字だけにする。
function renderInlineMarkdown(value, references = new Map(), options = {}) {
  const text = String(value || "");
  const allowLinks = options.links !== false;
  const depth = Number(options.depth) || 0;
  const pattern = /`([^`\n]+)`|\*\*([^*\n]+?)\*\*|\*([^*\n]+?)\*|\[([^\]\n]{1,120})]\((https?:\/\/[^\s)]+)\)|\[([^\]\n]{1,120})]\[([^\]\n]{1,80})]|(https?:\/\/[^\s<>"']+)|\[\[card:([^\[\]\n]{1,200})\]\]|\[\[card-id:([A-Za-z0-9_-]{1,80})(?:\|([^\[\]\n]{1,200}))?\]\]|:(key|warn|note)\[/g;
  let cursor = 0;
  let html = "";
  let match = pattern.exec(text);

  while (match) {
    html += escapeHtml(text.slice(cursor, match.index));
    if (match[1]) {
      html += `<code class="rich-inline-code">${escapeHtml(match[1])}</code>`;
    } else if (match[2]) {
      html += `<strong>${escapeHtml(match[2])}</strong>`;
    } else if (match[3]) {
      html += `<em>${escapeHtml(match[3])}</em>`;
    } else if (match[4] && match[5]) {
      const href = normalizeReferenceUrl(match[5]);
      html += href && allowLinks
        ? `<a class="reference-link" href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(match[4])}</a>`
        : escapeHtml(href ? match[4] : match[0]);
    } else if (match[6] && match[7]) {
      const reference = references.get(normalizeReferenceId(match[7]));
      const title = reference?.title ? ` title="${escapeAttribute(reference.title)}"` : "";
      html += reference?.url && allowLinks
        ? `<a class="reference-link" href="${escapeAttribute(reference.url)}" target="_blank" rel="noopener noreferrer"${title}>${escapeHtml(match[6])}</a>`
        : escapeHtml(reference?.url ? match[6] : match[0]);
    } else if (match[8]) {
      const { url, trailing } = splitTrailingUrlPunctuation(match[8]);
      const href = normalizeReferenceUrl(url);
      html += href && allowLinks
        ? `<a class="reference-link" href="${escapeAttribute(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>${escapeHtml(trailing)}`
        : escapeHtml(match[0]);
    } else if (match[9]) {
      html += renderCardLinkByTitle(match[9], allowLinks);
    } else if (match[10]) {
      html += renderCardLinkById(match[10], match[11], allowLinks);
    } else {
      // :key[ の対になる ] を探す（中の [ ] の入れ子も数える）。見つからなければ文字のまま。
      const innerStart = pattern.lastIndex;
      const innerEnd = findSemanticMarkEnd(text, innerStart);
      if (innerEnd > innerStart && depth < SEMANTIC_MARK_MAX_DEPTH) {
        html += renderSemanticMark(match[12], text.slice(innerStart, innerEnd), references, { ...options, depth: depth + 1 });
        pattern.lastIndex = innerEnd + 1;
      } else {
        html += escapeHtml(match[0]);
      }
    }
    cursor = pattern.lastIndex;
    match = pattern.exec(text);
  }

  return html + escapeHtml(text.slice(cursor));
}

// 意味付き強調の閉じ ] の位置。改行・長すぎる・閉じていないときは -1。
function findSemanticMarkEnd(text, start) {
  let depth = 1;
  const limit = Math.min(text.length, start + SEMANTIC_MARK_MAX_LENGTH);
  for (let index = start; index < limit; index += 1) {
    const char = text[index];
    if (char === "\n") return -1;
    if (char === "[") depth += 1;
    if (char === "]") {
      depth -= 1;
      if (depth === 0) return index;
    }
  }
  return -1;
}

// :key[重要語] → 太字＋蛍光ペン、:warn[注意] → ⚠と赤系、:note[補足] → ℹと青系。
// 色だけに頼らないよう、太字・記号・読み上げ用の言葉も付ける。
function renderSemanticMark(type, inner, references, options) {
  const content = renderInlineMarkdown(inner, references, options);
  if (type === "warn") {
    return `<strong class="rich-mark rich-mark--warn"><span class="rich-mark-icon" aria-hidden="true">⚠&#xFE0E;&#x2060;</span><span class="rich-sr-only">注意：</span>${content}</strong>`;
  }
  if (type === "note") {
    return `<span class="rich-mark rich-mark--note"><span class="rich-mark-icon" aria-hidden="true">ℹ&#xFE0E;&#x2060;</span><span class="rich-sr-only">補足：</span>${content}</span>`;
  }
  return `<strong class="rich-mark rich-mark--key">${content}</strong>`;
}

// ---- 関連カード（v47〜） ----

// 問題文を比べるための正規化：全角・半角（NFKC）、空白・改行の有無、英字の大小をそろえる。
function normalizeCardTitle(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/\s+/g, "")
    .toLocaleLowerCase("ja-JP");
}

function buildCardTitleIndex(cards) {
  const index = new Map();
  (Array.isArray(cards) ? cards : []).forEach((card) => {
    if (!card || card.status !== "active") return;
    const key = normalizeCardTitle(card.front);
    if (!key) return;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(card);
  });
  return index;
}

// 描画中は1回だけ索引を作り、使い回す。
function getCardTitleIndex() {
  if (renderCardIndexDepth > 0) {
    if (!renderCardIndexCache) renderCardIndexCache = buildCardTitleIndex(state?.cards);
    return renderCardIndexCache;
  }
  return buildCardTitleIndex(state?.cards);
}

function getActiveCard(id) {
  if (!id || typeof id !== "string") return null;
  const card = getCard(id);
  return card && card.status === "active" ? card : null;
}

// 正規化した問題文が完全に一致する、削除されていないカード。
function findCardsByTitle(title) {
  const key = normalizeCardTitle(title);
  if (!key) return [];
  return [...(getCardTitleIndex().get(key) || [])];
}

// 完全一致がないときの「近いカード」。文字の2文字組の重なり（Dice係数）と、部分一致で選ぶ。
// あくまで候補として見せるだけで、自動ではリンク先を決めない。
function findSimilarCards(title, excludeIds = new Set()) {
  const query = normalizeCardTitle(title);
  if (!query) return [];
  const queryGrams = getCharBigrams(query);
  return getActiveCards()
    .filter((card) => !excludeIds.has(card.id))
    .map((card) => {
      const key = normalizeCardTitle(card.front);
      if (!key) return null;
      let score = diceCoefficient(queryGrams, getCharBigrams(key));
      if (key.length >= 4 && query.length >= 4 && (key.includes(query) || query.includes(key))) score = Math.max(score, 0.75);
      return score >= 0.45 ? { card, score } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .slice(0, CARD_LINK_CANDIDATE_LIMIT)
    .map((entry) => entry.card);
}

function getCharBigrams(text) {
  const grams = new Map();
  const chars = [...text];
  if (chars.length === 1) grams.set(chars[0], 1);
  for (let index = 0; index < chars.length - 1; index += 1) {
    const gram = chars[index] + chars[index + 1];
    grams.set(gram, (grams.get(gram) || 0) + 1);
  }
  return grams;
}

function diceCoefficient(a, b) {
  let total = 0;
  let overlap = 0;
  a.forEach((count) => (total += count));
  b.forEach((count) => (total += count));
  a.forEach((count, gram) => (overlap += Math.min(count, b.get(gram) || 0)));
  return total ? (2 * overlap) / total : 0;
}

function truncateText(value, max) {
  const text = normalizeText(value).replace(/\s+/g, " ");
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

// リンク記法の表示名に使えない文字（[ ] | 改行）を除く。
function sanitizeCardLinkLabel(value) {
  return truncateText(String(value || "").replace(/[\[\]|]/g, " "), 80);
}

// [[card:問題文]]。押したときに、その時点のカードから探し直す（表示は描画時点の状態）。
function renderCardLinkByTitle(rawTitle, allowLinks) {
  const title = normalizeText(rawTitle);
  if (!allowLinks) return escapeHtml(title);
  const count = findCardsByTitle(title).length;
  const status = count === 1 ? "resolved" : count > 1 ? "ambiguous" : "missing";
  const note = status === "ambiguous" ? `候補${count}件` : status === "missing" ? "未作成" : "";
  return renderCardLinkButton({ status, label: title, note, attrs: `data-card-link-title="${escapeAttribute(title)}"` });
}

// [[card-id:ID|表示名]]。問題文を変えてもリンクが切れない。
function renderCardLinkById(id, rawLabel, allowLinks) {
  const card = getActiveCard(id);
  const label = normalizeText(rawLabel) || (card ? truncateText(card.front, 60) : "関連カード");
  if (!allowLinks) return escapeHtml(label);
  return renderCardLinkButton({
    status: card ? "resolved" : "unresolved",
    label,
    note: card ? "" : "この端末にありません",
    attrs: `data-card-link-id="${escapeAttribute(id)}" data-card-link-label="${escapeAttribute(label)}"`
  });
}

function renderCardLinkButton({ status, label, note, attrs }) {
  const noteHtml = note ? `<span class="card-link-note">（${escapeHtml(note)}）</span>` : "";
  return `<button type="button" class="card-link card-link--${status}" ${attrs}><span class="card-link-icon" aria-hidden="true">↪&#xFE0E;</span><span class="card-link-label">${escapeHtml(label)}</span>${noteHtml}</button>`;
}

function collectReferenceLinks(value) {
  const references = new Map();
  String(value || "")
    .split("\n")
    .forEach((line) => {
      const reference = parseReferenceDefinition(line);
      if (reference) references.set(normalizeReferenceId(reference.id), reference);
    });
  return references;
}

function parseReferenceDefinition(line) {
  const match = String(line || "").match(/^\s*\[([^\]\n]+)]\s*:\s*<?(https?:\/\/[^>\s]+)>?(?:\s+["“]([^"”]+)["”])?\s*$/);
  if (!match) return null;
  const url = normalizeReferenceUrl(match[2]);
  if (!url) return null;
  return {
    id: match[1],
    url,
    title: normalizeText(match[3] || "")
  };
}

function normalizeReferenceId(value) {
  return normalizeText(value).toLocaleLowerCase("ja-JP");
}

function normalizeReferenceUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.href;
  } catch {
    return "";
  }
}

function splitTrailingUrlPunctuation(value) {
  let url = String(value || "");
  let trailing = "";
  while (/[.,、。!?！？;；:：)\]）】」』]$/.test(url)) {
    trailing = `${url.slice(-1)}${trailing}`;
    url = url.slice(0, -1);
  }
  return { url, trailing };
}

function getBackPreview(value) {
  const text = stripCardNotation(value)
    .replace(/!\[[^\]]*]\((?:data:image\/[^)]+|https?:\/\/[^\s)]+|recallforge-image:[^)]+)\)/g, " [画像] ")
    .replace(/\[([^\]\n]{1,120})]\((https?:\/\/[^\s)]+)\)/g, "$1")
    .replace(/\[([^\]\n]{1,120})]\[[^\]\n]{1,80}]/g, "$1")
    .replace(/\*\*([^*\n]+?)\*\*/g, "$1")
    .replace(/^\s*\|?[\s:|-]{3,}\|[\s:|-]*$/gm, " ")
    .replace(/\|/g, " ");
  const normalized = normalizeText(text).replace(/\s+/g, " ");
  return normalized.length > 180 ? `${normalized.slice(0, 180)}...` : normalized;
}

// v47〜の記法を、一覧の要約や自動タグ用にふつうの文字へ戻す。
// 折りたたみは見出しだけ、強調は中身だけを残す。関連カードは、一覧では表示名、自動タグでは取り除く
// （リンク先の問題文の言葉で、このカードのタグが付かないように）。記法がない文章はそのまま返る。
function stripCardNotation(value, { dropCardLinks = false } = {}) {
  return String(value || "")
    .replace(/^[ \t]*:::toggle(?:[ \t\u3000]+(.*))?[ \t]*$/gm, (_match, title) => title || "")
    .replace(/^[ \t]*:::endtoggle[ \t]*$/gm, "")
    .replace(/:(?:key|warn|note)\[([^\[\]\n]{1,400})\]/g, "$1")
    .replace(/\[\[card:([^\[\]\n]{1,200})\]\]/g, (_match, title) => (dropCardLinks ? " " : title))
    .replace(/\[\[card-id:[A-Za-z0-9_-]{1,80}(?:\|([^\[\]\n]{1,200}))?\]\]/g, (_match, label) =>
      dropCardLinks ? " " : label || "関連カード"
    );
}

function normalizeText(value) {
  return String(value || "").trim();
}

function normalizeSupabaseUrl(value) {
  const text = normalizeText(value);
  if (!text) return "";
  try {
    const url = new URL(text);
    url.pathname = url.pathname.replace(/\/rest\/v1\/?$/, "");
    if (url.pathname === "/") url.pathname = "";
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return text.replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
  }
}

function normalizeTags(value) {
  if (Array.isArray(value)) return value.map(normalizeText).filter(Boolean);
  return String(value || "")
    .split(/[,;、\n]/)
    .map(normalizeText)
    .filter(Boolean);
}

// ===== カードの問題・解説から、診療科・疾患名・キーワードのタグを自動で作る =====
// 完全なAIではなく、医学用語の辞書と語尾のルールで判定する（オフライン・無料）。
// タグは接頭辞で種類が分かるようにする: 科:診療科 / 疾:疾患名 / 語:キーワード
const AUTO_TAG_PREFIX = { specialty: "科:", disease: "疾:", keyword: "語:" };

const SPECIALTY_RULES = [
  { name: "循環器", keywords: ["高血圧", "血圧", "心不全", "不整脈", "心房細動", "心室", "心筋梗塞", "狭心症", "虚血性心", "弁膜", "心電図", "冠動脈", "動脈硬化", "降圧", "利尿薬", "サイアザイド", "チアジド", "ループ利尿", "カルシウム拮抗", "ACE阻害", "ARB", "遮断薬", "心房", "心筋", "心臓", "洞", "QT", "失神", "塞栓", "静脈血栓", "浮腫"] },
  { name: "腎臓", keywords: ["腎", "腎不全", "腎障害", "糸球体", "ネフローゼ", "透析", "尿細管", "CKD", "慢性腎臓病", "急性腎障害", "電解質", "低ナトリウム", "低Na", "高ナトリウム", "高K", "低K", "高カリウム", "低カリウム", "高カルシウム", "高Ca", "低マグネシウム", "低Mg", "尿酸", "蛋白尿", "血尿", "クレアチニン", "eGFR", "アルドステロン", "レニン", "利尿"] },
  { name: "内分泌代謝", keywords: ["糖尿病", "血糖", "インスリン", "HbA1c", "甲状腺", "バセドウ", "橋本", "副腎", "クッシング", "アジソン", "下垂体", "成長ホルモン", "プロラクチン", "ホルモン", "高尿酸血症", "痛風", "脂質異常", "コレステロール", "中性脂肪", "肥満", "メタボ"] },
  { name: "呼吸器", keywords: ["肺", "喘息", "COPD", "慢性閉塞性", "肺炎", "気管支", "呼吸不全", "間質性", "胸水", "気胸", "肺塞栓", "結核", "喀痰", "呼吸器", "酸素", "人工呼吸", "SpO2"] },
  { name: "消化器", keywords: ["肝", "肝硬変", "肝炎", "脂肪肝", "胃", "十二指腸", "潰瘍", "大腸", "小腸", "炎症性腸疾患", "クローン", "潰瘍性大腸炎", "膵", "膵炎", "胆", "胆石", "胆嚢", "消化管", "下痢", "黄疸", "腹水", "消化器", "逆流"] },
  { name: "神経", keywords: ["脳梗塞", "脳出血", "くも膜下", "脳", "神経", "てんかん", "痙攣", "認知症", "アルツハイマー", "パーキンソン", "多発性硬化", "重症筋無力", "髄膜炎", "脳炎", "意識障害", "麻痺", "しびれ", "頭痛", "めまい", "末梢神経"] },
  { name: "血液", keywords: ["貧血", "鉄欠乏", "白血病", "リンパ腫", "骨髄", "血小板", "血友病", "凝固", "DIC", "出血傾向", "溶血", "赤血球", "白血球", "好中球", "輸血", "造血"] },
  { name: "感染症", keywords: ["感染", "敗血症", "抗菌薬", "抗生物質", "細菌", "ウイルス", "真菌", "菌血症", "肺炎球菌", "インフルエンザ", "HIV", "耐性菌"] },
  { name: "膠原病リウマチ", keywords: ["関節リウマチ", "膠原病", "全身性エリテマトーデス", "SLE", "強皮症", "血管炎", "自己免疫", "抗核抗体", "シェーグレン", "多発性筋炎", "リウマチ"] },
  { name: "精神", keywords: ["うつ", "抑うつ", "統合失調", "双極性", "不安障害", "パニック", "不眠", "せん妄", "抗うつ薬", "SSRI", "精神", "依存"] },
  { name: "整形外科", keywords: ["骨折", "骨粗鬆", "関節", "脊椎", "椎間板", "靭帯", "腱", "脱臼", "変形性", "腰痛"] },
  { name: "泌尿器", keywords: ["前立腺", "膀胱", "尿路", "尿管結石", "排尿", "尿失禁", "精巣", "陰茎", "勃起", "泌尿器"] },
  { name: "皮膚科", keywords: ["皮膚", "発疹", "湿疹", "アトピー", "蕁麻疹", "乾癬", "水疱", "光線過敏", "色素", "脱毛"] },
  { name: "婦人科", keywords: ["妊娠", "月経", "子宮", "卵巣", "乳腺", "更年期", "産科", "分娩", "エストロゲン"] },
  { name: "眼科", keywords: ["緑内障", "白内障", "網膜", "視力", "結膜", "角膜", "眼圧"] },
  { name: "耳鼻科", keywords: ["中耳", "難聴", "副鼻腔", "鼻炎", "咽頭", "扁桃", "耳鳴"] }
];

const DISEASE_PATTERN = /[一-鿿ァ-ヶーA-Za-z0-9・]{1,14}(症候群|感染症|硬化症|血症|不全|梗塞|出血|発作|結石|潰瘍|狭窄|閉塞|麻痺|骨折|中毒|腫瘍|塞栓|貧血|症|病|炎|癌|腫|障害)/g;

// 語尾ルールで拾ってしまう一般名詞・非疾患を除外する。
const DISEASE_STOPWORDS = new Set([
  "症状", "炎症", "合併症", "既往症", "後遺症", "発症", "重症", "軽症", "対症", "病態", "病気", "病院", "病棟", "病歴",
  "疾患", "障害", "不全", "感染", "中毒", "出血", "発作", "腫瘍", "腫", "癌", "症", "病", "炎", "貧血症"
]);

const KEYWORD_STOPWORDS = new Set([
  "プラセボ", "コホート", "データ", "リスク", "グループ", "メモ", "ポイント", "パターン", "レベル", "タイプ", "ケース",
  "バランス", "コントロール", "モニタリング", "スクリーニング", "ガイドライン", "エビデンス", "オッズ", "マーカー", "ベース"
]);

function isAutoTag(tag) {
  return /^(科:|疾:|語:)/.test(String(tag || ""));
}

function detectSpecialties(text) {
  return SPECIALTY_RULES
    .map((rule) => ({ name: rule.name, score: rule.keywords.reduce((n, kw) => (text.includes(kw) ? n + 1 : n), 0) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.name);
}

function detectDiseases(text) {
  const found = [];
  const seen = new Set();
  DISEASE_PATTERN.lastIndex = 0;
  let match = DISEASE_PATTERN.exec(text);
  while (match) {
    const term = match[0];
    const nextChar = text[DISEASE_PATTERN.lastIndex] || "";
    const skip = "薬剤療法".includes(nextChar) || term.length < 2 || DISEASE_STOPWORDS.has(term) || seen.has(term);
    if (!skip) {
      seen.add(term);
      found.push(term);
    }
    match = DISEASE_PATTERN.exec(text);
  }
  return found;
}

function detectKeywords(text) {
  const out = [];
  const seen = new Set();
  const add = (term) => {
    if (term && !seen.has(term) && !KEYWORD_STOPWORDS.has(term)) {
      seen.add(term);
      out.push(term);
    }
  };
  (text.match(/[ァ-ヶ][ァ-ヶー・]{3,}/g) || []).forEach(add);
  (text.match(/[A-Z][A-Za-z0-9]{1,6}/g) || []).forEach((term) => {
    if (/[A-Z]{2,}/.test(term)) add(term);
  });
  return out;
}

// 問題・解説から自動タグ（科・疾・語）の配列を作る。
function generateAutoTags(front, back) {
  const text = stripCardNotation(`${normalizeText(front)}\n${normalizeText(back)}`, { dropCardLinks: true });
  const specialties = detectSpecialties(text).slice(0, 2).map((s) => `${AUTO_TAG_PREFIX.specialty}${s}`);
  const diseases = detectDiseases(text).slice(0, 3).map((d) => `${AUTO_TAG_PREFIX.disease}${d}`);
  const keywords = detectKeywords(text).slice(0, 3).map((k) => `${AUTO_TAG_PREFIX.keyword}${k}`);
  return [...specialties, ...diseases, ...keywords];
}

// 手動タグはそのまま残し、自動タグ（科・疾・語）だけを作り直して合わせる。
function mergeAutoTags(existingTags, front, back) {
  const manual = normalizeTags(existingTags).filter((tag) => !isAutoTag(tag));
  const auto = generateAutoTags(front, back);
  const merged = [];
  const seen = new Set();
  [...auto, ...manual].forEach((tag) => {
    if (tag && !seen.has(tag)) {
      seen.add(tag);
      merged.push(tag);
    }
  });
  return merged;
}

// 既存のすべてのカードに自動タグを付け直す（手動タグは保持）。
function autoTagAllCards() {
  let changed = 0;
  getActiveCards().forEach((card) => {
    const before = card.tags.join("|");
    card.tags = mergeAutoTags(card.tags, card.front, card.back);
    if (card.tags.join("|") !== before) {
      card.updatedAt = new Date().toISOString();
      changed += 1;
    }
  });
  saveState();
  renderAll();
  showMessage("自動タグ付けが完了しました", `${changed}件のカードにタグを付けました。カード一覧の並び替え・しぼり込みで使えます。`);
}

// カードの診療科タグ（「科:」を外した名前）を返す。
function getCardSpecialties(card) {
  return (card.tags || [])
    .filter((tag) => String(tag).startsWith(AUTO_TAG_PREFIX.specialty))
    .map((tag) => tag.slice(AUTO_TAG_PREFIX.specialty.length));
}

function normalizeAssets(value) {
  const assets = {};
  if (!value || typeof value !== "object") return assets;
  Object.entries(value).forEach(([id, asset]) => {
    const assetId = normalizeText(typeof asset === "object" ? asset?.id : id) || normalizeText(id);
    if (!assetId) return;
    const dataUrl = typeof asset === "string" ? asset : asset?.dataUrl;
    if (dataUrl && !isSupportedImageDataUrl(dataUrl)) return;
    assets[assetId] = {
      id: assetId,
      ...(isSupportedImageDataUrl(dataUrl) ? { dataUrl } : {}),
      createdAt: normalizeText(asset?.createdAt) || new Date().toISOString(),
      mimeType: normalizeText(asset?.mimeType),
      byteSize: Number.isFinite(asset?.byteSize) ? asset.byteSize : undefined
    };
  });
  return assets;
}

function stripAssetDataUrls(value) {
  const assets = {};
  Object.entries(normalizeAssets(value)).forEach(([id, asset]) => {
    assets[id] = {
      id: asset.id || id,
      createdAt: asset.createdAt,
      mimeType: asset.mimeType || getDataUrlMimeType(asset.dataUrl),
      byteSize: asset.byteSize || getDataUrlApproxByteSize(asset.dataUrl)
    };
  });
  return assets;
}

function pruneUnusedAssets() {
  if (!state.assets) return;
  const usedIds = new Set();
  state.cards.forEach((card) => {
    String(card?.front || "")
      .concat("\n", String(card?.back || ""))
      .replace(/recallforge-image:([A-Za-z0-9_-]+)/g, (_match, id) => {
        usedIds.add(id);
        return "";
      });
  });
  Object.keys(state.assets).forEach((id) => {
    if (!usedIds.has(id)) delete state.assets[id];
  });
}

function getDataUrlMimeType(dataUrl) {
  const match = String(dataUrl || "").match(/^data:([^;]+);base64,/);
  return match?.[1] || "";
}

function getDataUrlApproxByteSize(dataUrl) {
  const base64 = String(dataUrl || "").split(",")[1] || "";
  if (!base64) return undefined;
  return Math.max(0, Math.floor((base64.length * 3) / 4));
}

function openAssetDb() {
  if (!window.indexedDB) return Promise.reject(new Error("このブラウザでは画像用保存箱を使えません。"));
  if (assetDbPromise) return assetDbPromise;
  assetDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(ASSET_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(ASSET_DB_STORE)) {
        db.createObjectStore(ASSET_DB_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("画像用保存箱を開けませんでした。"));
  });
  return assetDbPromise;
}

async function saveAssetToIndexedDb(asset) {
  if (!asset?.id || !isSupportedImageDataUrl(asset.dataUrl)) return;
  const db = await openAssetDb();
  await runAssetDbTransaction(db, "readwrite", (store) =>
    store.put({
      id: asset.id,
      dataUrl: asset.dataUrl,
      createdAt: asset.createdAt || new Date().toISOString(),
      mimeType: asset.mimeType || getDataUrlMimeType(asset.dataUrl),
      byteSize: asset.byteSize || getDataUrlApproxByteSize(asset.dataUrl)
    })
  );
}

function queueAssetSave(asset) {
  saveAssetToIndexedDb(asset).catch((error) => {
    console.warn("RecallForge image save failed", error);
  });
}

// ---- 画像の読み込み（v42〜：使うときだけ読む） ----
// 起動時に全部の画像をメモリへ読み込むのをやめた（画像が増えるとiPhoneでアプリが落ちるため）。
// 表示するときに「メモリ → 端末の保存箱（IndexedDB）→ クラウド」の順で探す。

function rememberImageDataUrl(id, dataUrl) {
  if (!id || !isSupportedImageDataUrl(dataUrl)) return;
  imageMemoryCache.delete(id);
  imageMemoryCache.set(id, dataUrl);
  while (imageMemoryCache.size > IMAGE_MEMORY_CACHE_LIMIT) {
    imageMemoryCache.delete(imageMemoryCache.keys().next().value);
  }
}

function getCachedImageDataUrl(id) {
  const dataUrl = imageMemoryCache.get(id);
  if (!dataUrl) return "";
  imageMemoryCache.delete(id);
  imageMemoryCache.set(id, dataUrl);
  return dataUrl;
}

// この端末で貼ったばかりの画像や、バックアップから戻した画像は state.assets に本体がある。
function getInlineAssetDataUrl(id) {
  const asset = state.assets?.[id];
  const dataUrl = typeof asset === "string" ? asset : asset?.dataUrl;
  return isSupportedImageDataUrl(dataUrl) ? dataUrl : "";
}

async function readAssetFromIndexedDb(id) {
  if (!id || !window.indexedDB) return null;
  const db = await openAssetDb();
  return runAssetDbTransaction(db, "readonly", (store) => store.get(id));
}

async function hasAssetInIndexedDb(id) {
  if (!id || !window.indexedDB) return false;
  const db = await openAssetDb();
  const count = await runAssetDbTransaction(db, "readonly", (store) => store.count(id));
  return Number(count) > 0;
}

// 画面に出す画像を読み込む。見つからなければ "" を返す。
function loadCardImageDataUrl(id) {
  const ready = getCachedImageDataUrl(id) || getInlineAssetDataUrl(id);
  if (ready) return Promise.resolve(ready);
  if (imageLoadPromises.has(id)) return imageLoadPromises.get(id);
  const promise = (async () => {
    const stored = await readAssetFromIndexedDb(id).catch(() => null);
    if (isSupportedImageDataUrl(stored?.dataUrl)) {
      rememberImageDataUrl(id, stored.dataUrl);
      return stored.dataUrl;
    }
    const downloaded = await downloadCloudImages([id], { remember: true });
    return downloaded.get(id) || "";
  })().finally(() => imageLoadPromises.delete(id));
  imageLoadPromises.set(id, promise);
  return promise;
}

// 書き出し・バックアップ用。メモリにはためない（たくさんの画像を一度に扱うため）。
async function readImageDataUrlForTransfer(id, { allowCloud = true } = {}) {
  const ready = imageMemoryCache.get(id) || getInlineAssetDataUrl(id);
  if (ready) return ready;
  const stored = await readAssetFromIndexedDb(id).catch(() => null);
  if (isSupportedImageDataUrl(stored?.dataUrl)) return stored.dataUrl;
  if (!allowCloud) return "";
  const downloaded = await downloadCloudImages([id], { remember: false }).catch(() => new Map());
  return downloaded.get(id) || "";
}

// 枠だけ出した画像（data-image-id）を読み込んで表示する。
// v47〜: 閉じた折りたたみの中の画像は、開いたときに読み込む。
function hydrateCardImages(root) {
  if (!root) return;
  root.querySelectorAll("img.answer-image[data-image-id]:not([src])").forEach((img) => {
    if (isInsideClosedToggle(img, root)) return;
    if (img.dataset.imageLoading === "1") return;
    img.dataset.imageLoading = "1";
    const id = img.dataset.imageId;
    loadCardImageDataUrl(id)
      .then((dataUrl) => {
        if (!img.isConnected) return;
        if (!dataUrl) {
          showCardImageUnavailable(img);
          return;
        }
        img.src = dataUrl;
        img.classList.remove("is-loading");
      })
      .catch(() => {
        if (img.isConnected) showCardImageUnavailable(img);
      });
  });
}

function isInsideClosedToggle(element, root) {
  let node = element.parentElement;
  while (node && node !== root) {
    if (node.tagName === "DETAILS" && !node.open) return true;
    node = node.parentElement;
  }
  return false;
}

function showCardImageUnavailable(img) {
  const note = document.createElement("p");
  note.className = "answer-image-missing";
  note.textContent =
    navigator.onLine === false
      ? "この画像はまだこの端末にありません。電波のある場所で開くと表示されます。"
      : hasSyncKey()
        ? "画像を読み込めませんでした。少し待ってから、答えを開き直してください。"
        : "この画像はこの端末にありません。同期キーを入れると、ほかの端末で貼った画像も表示されます。";
  img.closest(".answer-image-frame")?.replaceWith(note);
}

// state.assets に入っている画像の本体を、保存箱に移したあとでメモリから外す。
async function moveInlineAssetsToIndexedDb() {
  const entries = Object.values(normalizeAssets(state.assets)).filter((asset) => isSupportedImageDataUrl(asset.dataUrl));
  if (entries.length === 0 || !window.indexedDB) return;
  for (const asset of entries) {
    await saveAssetToIndexedDb(asset);
    const current = state.assets?.[asset.id];
    if (current && typeof current === "object" && current.dataUrl === asset.dataUrl) {
      state.assets[asset.id] = {
        id: asset.id,
        createdAt: asset.createdAt,
        mimeType: asset.mimeType || getDataUrlMimeType(asset.dataUrl),
        byteSize: asset.byteSize || getDataUrlApproxByteSize(asset.dataUrl)
      };
    }
  }
}

function runAssetDbTransaction(db, mode, action) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(ASSET_DB_STORE, mode);
    const store = transaction.objectStore(ASSET_DB_STORE);
    let result;
    const request = action(store);
    request.onsuccess = () => {
      result = request.result;
    };
    request.onerror = () => reject(request.error || transaction.error);
    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error || request.error);
    transaction.onabort = () => reject(transaction.error || request.error);
  });
}

async function initImageAssetStorage() {
  try {
    compactStoredCardImages();
    pruneUnusedAssets();
    try {
      await moveInlineAssetsToIndexedDb();
    } catch (error) {
      saveState();
      await moveInlineAssetsToIndexedDb();
    }
    assetStorageReady = true;
    saveState();
  } catch (error) {
    assetStorageReady = false;
    console.warn("RecallForge image storage unavailable", error);
    saveState();
  }
}

// v42〜: 画像は使うときに保存箱から読むので、同期の前にまとめて読み込む必要はない。
async function ensureImageAssetStorageReady() {
  return assetStorageReady;
}

function createDeckFromForm(event) {
  event.preventDefault();
  const deck = normalizeDeckName(els.newDeckName.value);
  if (!deck) {
    showMessage("デッキ名を確認してください", "デッキ名を入力してください。");
    return;
  }
  if (hasDeck(deck)) {
    showMessage("同じデッキがあります", "すでに同じ名前のデッキがあります。");
    return;
  }
  state.settings.decks.push(deck);
  recordDeckEvent(deck, false);
  els.newDeckName.value = "";
  persistAndRender();
}

function getDeckNames() {
  const names = [];
  const seen = new Set();
  const add = (name) => {
    const deck = normalizeDeckName(name);
    const key = deckKey(deck);
    if (!deck || seen.has(key)) return;
    seen.add(key);
    names.push(deck);
  };

  (state.settings.decks || []).forEach(add);
  state.cards.filter((card) => card.status === "active").forEach((card) => add(card.deck));
  if (names.length === 0) add(DEFAULT_DECK_NAME);
  return names;
}

function syncDecksFromCards() {
  state.settings.decks = getDeckNames();
}

function ensureDeckExists(value) {
  const deck = normalizeDeckName(value) || DEFAULT_DECK_NAME;
  if (!state.settings.decks) state.settings.decks = [];
  if (!hasDeck(deck)) {
    state.settings.decks.push(deck);
    recordDeckEvent(deck, false);
  }
  return deck;
}

function hasDeck(value) {
  const key = deckKey(value);
  return getDeckNames().some((deck) => deckKey(deck) === key);
}

function renameDeck(oldName, newNameValue) {
  const nextName = normalizeDeckName(newNameValue);
  if (!nextName) {
    showMessage("デッキ名を確認してください", "デッキ名は空にできません。");
    renderSettings();
    return;
  }
  if (deckKey(oldName) === deckKey(nextName)) {
    renderSettings();
    return;
  }
  if (hasDeck(nextName)) {
    showMessage("同じデッキがあります", "別のデッキ名を入力してください。");
    renderSettings();
    return;
  }

  // カードの更新日時も進める。これがないと他の端末に改名が届かない（同期は更新日時の新しい方を採用するため）。
  const now = new Date().toISOString();
  state.settings.decks = getDeckNames().map((deck) => (deck === oldName ? nextName : deck));
  state.cards.forEach((card) => {
    if (card.deck !== oldName) return;
    card.deck = nextName;
    card.updatedAt = now;
  });
  recordDeckEvent(oldName, true, now);
  recordDeckEvent(nextName, false, now);
  persistAndRender();
}

function removeDeck(deck) {
  const counts = getDeckCounts();
  if ((counts.get(deck) || 0) > 0) {
    showMessage("削除できません", "このデッキにはカードがあります。先にカードを別のデッキへ移動してください。");
    return;
  }
  if (getDeckNames().length <= 1) {
    showMessage("削除できません", "デッキは少なくとも1つ必要です。");
    return;
  }
  state.settings.decks = getDeckNames().filter((name) => name !== deck);
  recordDeckEvent(deck, true);
  persistAndRender();
}

function getDeckCounts() {
  const counts = new Map();
  state.cards
    .filter((card) => card.status === "active")
    .forEach((card) => counts.set(card.deck, (counts.get(card.deck) || 0) + 1));
  return counts;
}

function renderDeckSelect(select, selected, fallback) {
  const decks = getDeckNames();
  select.innerHTML = renderDeckOptionsHtml(selected);
  select.value = decks.includes(selected) ? selected : fallback;
  if (!select.value && decks.length > 0) select.value = decks[0];
}

function renderDeckOptionsHtml(selected) {
  return getDeckNames()
    .map(
      (deck) =>
        `<option value="${escapeAttribute(deck)}" ${deck === selected ? "selected" : ""}>${escapeHtml(deck)}</option>`
    )
    .join("");
}

function normalizeDeckName(value) {
  return normalizeText(value).replace(/\s+/g, " ");
}

function deckKey(value) {
  return normalizeDeckName(value).toLocaleLowerCase("ja-JP");
}

// ===== クラウド同期（v39〜：同期キー方式） =====
// しくみ:
// ・Supabase の表は公開キーから直接読み書きできない。読み書きはDBの関数（RPC）経由だけで、
//   関数は「同期キー」を照合してから動く（supabase-setup.sql）。
// ・同期キーはこの端末の localStorage にだけ保存する。リポジトリには置かない。
// ・30秒ごとの確認は「版番号」だけを取りに行く小さな通信。クラウドの版番号が変わったときと、
//   この端末のデータが前回の同期から変わったときだけ、本体をやり取りする。
// ・画像の本体は別の表に置き、相手にない画像だけを送受信する。
// ・書き込みには「読んだときの版番号」を付ける。他の端末が先に書いていたらDBが拒否するので、
//   取り直してマージしてから書き直す（他の端末の変更を上書きで消さない）。
// ・カードを消さないための安全弁は、この端末とDBの両方にある。

function getSyncKey() {
  try {
    return normalizeSyncKey(localStorage.getItem(CLOUD_SYNC_KEY_STORAGE) || "");
  } catch {
    return "";
  }
}

// 英数字だけを残して小文字にする（コピー時に入る空白や改行、大文字小文字の違いを吸収する）。
function normalizeSyncKey(value) {
  return String(value || "")
    .replace(/[^0-9A-Za-z]/g, "")
    .toLowerCase();
}

function hasSyncKey() {
  return getSyncKey().length >= SYNC_KEY_MIN_LENGTH;
}

// 旧方式の保存項目を消す（同期先の手入力設定・自動ログイン用のパスワード・ログイン情報）。
function removeLegacyCloudSecrets() {
  try {
    localStorage.removeItem(LEGACY_CLOUD_CONFIG_KEY);
    localStorage.removeItem(LEGACY_CLOUD_REMEMBERED_LOGIN_KEY);
    Object.keys(localStorage)
      .filter((key) => key.startsWith(LEGACY_CLOUD_AUTH_STORAGE_PREFIX))
      .forEach((key) => localStorage.removeItem(key));
  } catch {
    // localStorage が使えない環境では何もしない。
  }
}

// 「前回の同期」の目印を消す。次の同期でクラウドの本体を取り直してマージする。
function resetCloudSyncMarkers() {
  try {
    localStorage.removeItem(CLOUD_REVISION_KEY);
    localStorage.removeItem(CLOUD_FINGERPRINT_KEY);
    localStorage.removeItem(CLOUD_LAST_SYNC_KEY);
  } catch {
    // 消せなくても、次の同期で版番号の違いから取り直しになる。
  }
  cloudKnownAssetIds = null;
  cloudAssetCheckDone = false;
}

function getKnownCloudRevision() {
  const value = localStorage.getItem(CLOUD_REVISION_KEY);
  if (value === null || value === "") return null;
  const revision = Number(value);
  return Number.isFinite(revision) ? revision : null;
}

function setCloudSyncMarkers(revision, fingerprint) {
  if (Number.isFinite(revision)) localStorage.setItem(CLOUD_REVISION_KEY, String(revision));
  if (fingerprint) localStorage.setItem(CLOUD_FINGERPRINT_KEY, fingerprint);
}

function markCloudChecked() {
  localStorage.setItem(CLOUD_LAST_SYNC_KEY, new Date().toISOString());
}

function initCloudSync() {
  removeLegacyCloudSecrets();
  bindCloudLifecycleSync();
  cloudClient = createCloudClient();
  renderSyncKeyInput();
  renderCloudStatus();
  if (!cloudClient || !hasSyncKey()) return;
  startCloudPeriodicSync();
  queueCloudAutoSync(300);
}

function renderSyncKeyInput() {
  if (!els.syncKeyInput) return;
  const key = getSyncKey();
  els.syncKeyInput.value = key;
  els.syncKeyInput.type = "password";
  const connected = key.length >= SYNC_KEY_MIN_LENGTH;
  if (els.syncKeySaveButton) els.syncKeySaveButton.textContent = connected ? "キーを変えて接続し直す" : "この端末を接続";
  if (els.syncKeyRevealButton) {
    els.syncKeyRevealButton.hidden = !connected;
    els.syncKeyRevealButton.textContent = "キーを表示";
  }
  if (els.syncKeyCopyButton) els.syncKeyCopyButton.hidden = !connected;
  if (els.syncKeyForgetButton) els.syncKeyForgetButton.hidden = !connected;
  if (els.cloudSyncButton) els.cloudSyncButton.disabled = !connected;
}

async function connectSyncKey(event) {
  event?.preventDefault?.();
  clearCloudError();
  const key = normalizeSyncKey(els.syncKeyInput.value);
  if (key.length < SYNC_KEY_MIN_LENGTH) {
    showMessage("同期キーを確認してください", "Supabaseで発行した40文字の英数字を、そのまま貼り付けてください。");
    return;
  }
  // 保存する前に、キーが正しいかをクラウドに確かめる。
  try {
    const client = requireCloudClient();
    cloudBusy = true;
    renderCloudStatus();
    await callCloudRpc(client, "recallforge_head", { p_key: key });
  } catch (error) {
    cloudBusy = false;
    const message = getFriendlyCloudErrorMessage(error);
    showCloudError(message);
    showMessage("接続できませんでした", message);
    return;
  } finally {
    cloudBusy = false;
    renderCloudStatus();
  }

  if (getSyncKey() !== key) resetCloudSyncMarkers();
  localStorage.setItem(CLOUD_SYNC_KEY_STORAGE, key);
  renderSyncKeyInput();
  startCloudPeriodicSync();
  const ok = await syncCloud({ silent: true, force: true });
  if (ok) {
    showMessage(
      "接続しました",
      "この端末とクラウドのカードを同期しました。ほかの端末でも、同じ同期キーを入力してください。"
    );
  } else {
    showMessage("同期に失敗しました", cloudStatusOverride || "しばらくしてから「今すぐ同期」を押してください。");
  }
}

function toggleSyncKeyVisibility() {
  if (!els.syncKeyInput) return;
  const reveal = els.syncKeyInput.type === "password";
  els.syncKeyInput.type = reveal ? "text" : "password";
  els.syncKeyRevealButton.textContent = reveal ? "キーを隠す" : "キーを表示";
}

async function copySyncKey() {
  const key = getSyncKey();
  if (!key) return;
  try {
    await navigator.clipboard.writeText(key);
    showMessage(
      "同期キーをコピーしました",
      "ほかの端末の 設定 → クラウド同期 に貼り付けてください。人目に触れる場所には貼らないでください。"
    );
  } catch {
    els.syncKeyInput.type = "text";
    els.syncKeyRevealButton.textContent = "キーを隠す";
    els.syncKeyInput.select();
    showMessage("コピーできませんでした", "表示したキーを長押し（または選択）してコピーしてください。");
  }
}

function forgetSyncKey() {
  if (
    !window.confirm(
      "この端末の同期を解除しますか？\nこの端末のカードは残ります。クラウドのデータも消えません。もう一度つなぐときは同期キーが必要です。"
    )
  ) {
    return;
  }
  localStorage.removeItem(CLOUD_SYNC_KEY_STORAGE);
  resetCloudSyncMarkers();
  stopCloudPeriodicSync();
  clearCloudError();
  renderSyncKeyInput();
  renderCloudStatus();
}

function bindCloudLifecycleSync() {
  if (cloudLifecycleListenersBound) return;
  cloudLifecycleListenersBound = true;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      // アプリを閉じる・切り替える直前に、未送信の変更があれば送っておく。
      if (hasSyncKey() && hasUnsentLocalChanges()) syncCloud({ silent: true });
      return;
    }
    queueCloudResumeSync();
  });
  window.addEventListener("focus", queueCloudResumeSync);
  window.addEventListener("online", () => queueCloudAutoSync(300));
}

function queueCloudResumeSync() {
  const now = Date.now();
  if (now - cloudLastResumeSyncAt < CLOUD_RESUME_SYNC_THROTTLE_MS) return;
  cloudLastResumeSyncAt = now;
  queueCloudAutoSync(300);
}

function startCloudPeriodicSync() {
  if (cloudPeriodicSyncTimer) return;
  cloudPeriodicSyncTimer = window.setInterval(() => {
    if (document.hidden) return;
    queueCloudAutoSync(0);
  }, CLOUD_AUTO_PULL_INTERVAL_MS);
}

function stopCloudPeriodicSync() {
  window.clearInterval(cloudPeriodicSyncTimer);
  cloudPeriodicSyncTimer = null;
}

// 接続先は cloud-config.js の URL と公開キーだけを使う（端末ごとの手入力は廃止）。
function getCloudConfig() {
  const defaults = window.RECALLFORGE_SUPABASE || {};
  return {
    url: normalizeSupabaseUrl(defaults.url),
    anonKey: normalizeText(defaults.anonKey)
  };
}

function createCloudClient() {
  const config = getCloudConfig();
  if (!config.url || !config.anonKey) return null;
  if (!window.supabase?.createClient) return null;
  return window.supabase.createClient(config.url, config.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  });
}

function requireCloudClient() {
  if (!cloudClient) cloudClient = createCloudClient();
  if (!cloudClient) throw new Error("同期の準備ができていません。通信環境を確認してから、もう一度お試しください。");
  return cloudClient;
}

async function callCloudRpc(client, name, params) {
  const { data, error } = await client.rpc(name, params);
  if (error) throw error;
  return data;
}

function renderCloudStatus() {
  if (!els.syncStatus) return;
  if (cloudBusy) {
    setCloudStatus("同期中です。", "online");
    return;
  }
  if (cloudStatusOverride) {
    setCloudStatus(cloudStatusOverride, "error");
    return;
  }
  const config = getCloudConfig();
  if (!config.url || !config.anonKey) {
    setCloudStatus("未設定: cloud-config.js に Supabase のURLと公開キーがありません。", "");
    return;
  }
  if (!window.supabase?.createClient) {
    setCloudStatus("同期ライブラリを読み込めません。通信環境を確認してください。", "error");
    return;
  }
  if (!hasSyncKey()) {
    setCloudStatus(
      "未接続: 同期キーを入力して「この端末を接続」を押してください。カードはこの端末には保存されています。",
      ""
    );
    return;
  }
  const lastSyncAt = localStorage.getItem(CLOUD_LAST_SYNC_KEY);
  setCloudStatus(`自動同期: 有効${lastSyncAt ? ` / 最終確認 ${formatDateTime(lastSyncAt)}` : ""}`, "online");
}

function setCloudStatus(message, tone) {
  els.syncStatus.textContent = message;
  els.syncStatus.classList.toggle("is-online", tone === "online");
  els.syncStatus.classList.toggle("is-error", tone === "error");
}

function clearCloudError() {
  cloudStatusOverride = null;
}

function showCloudError(message) {
  cloudStatusOverride = message;
  setCloudStatus(message, "error");
}

function queueCloudAutoSync(delay = 1500) {
  if (suppressCloudAutoSync || !cloudClient || !hasSyncKey()) return;
  window.clearTimeout(cloudAutoSyncTimer);
  cloudAutoSyncTimer = window.setTimeout(() => {
    syncCloud({ silent: true });
  }, delay);
}

// 同期を1本ずつ実行する。実行中に頼まれた同期は、終わったあとにもう一度だけ行う。
async function syncCloud(options = {}) {
  if (cloudSyncInFlight) {
    if (options.silent !== false && !options.force) {
      cloudSyncRequestedAgain = true;
      return false;
    }
    while (cloudSyncInFlight) {
      await cloudSyncInFlight.catch(() => {});
    }
  }
  cloudSyncInFlight = runCloudSync(options);
  try {
    return await cloudSyncInFlight;
  } finally {
    cloudSyncInFlight = null;
    if (cloudSyncRequestedAgain) {
      cloudSyncRequestedAgain = false;
      queueCloudAutoSync(CLOUD_LOCAL_SYNC_DELAY_MS);
    }
  }
}

async function runCloudSync({ silent = true, force = false } = {}) {
  const key = getSyncKey();
  if (key.length < SYNC_KEY_MIN_LENGTH) {
    renderCloudStatus();
    return false;
  }
  let imageSyncError = null;
  try {
    clearCloudError();
    const client = requireCloudClient();
    for (let attempt = 1; attempt <= CLOUD_MAX_CONFLICT_RETRIES; attempt += 1) {
      // 1. 版番号だけを確認する（小さな通信）。
      const head = await callCloudRpc(client, "recallforge_head", { p_key: key });
      const remoteRevision = Number(head?.revision);
      const knownRevision = getKnownCloudRevision();
      const remoteChanged = knownRevision === null || remoteRevision !== knownRevision;
      const lastFingerprint = localStorage.getItem(CLOUD_FINGERPRINT_KEY) || "";
      const localChanged = getCloudFingerprint(serializeCloudState(state)) !== lastFingerprint;

      if (!force && !remoteChanged && !localChanged) {
        // どちらも変わっていない。画像の確認だけ、起動後に1回行う。
        if (!cloudAssetCheckDone) {
          imageSyncError = await syncCloudAssetsSafely({ upload: true, download: true });
          cloudAssetCheckDone = !imageSyncError;
        }
        markCloudChecked();
        if (imageSyncError) showCloudError(getFriendlyCloudErrorMessage(imageSyncError));
        return true;
      }

      cloudBusy = true;
      renderCloudStatus();
      await ensureImageAssetStorageReady();

      // 2. クラウドが変わっていれば本体を取り、この端末のデータとマージする。
      let baseRevision = remoteRevision;
      let remoteState = null;
      if (remoteChanged || force) {
        const pulled = await callCloudRpc(client, "recallforge_pull", { p_key: key });
        remoteState = pulled?.state && typeof pulled.state === "object" ? pulled.state : {};
        baseRevision = Number(pulled?.revision);
        applySyncedState(mergeCloudStates(state, remoteState), { persistAssets: false });
      }

      // 3. マージ後のデータがクラウドと違うときだけ書き込む。
      const payload = serializeCloudState(state);
      const payloadFingerprint = getCloudFingerprint(payload);
      const cloudFingerprint = remoteState ? getCloudFingerprint(serializeCloudState(remoteState)) : lastFingerprint;
      if (payloadFingerprint !== cloudFingerprint) {
        // 画像は先に送る（ほかの端末がカードを受け取ったとき、画像も取れるように）。
        // v42〜: 画像を送れなくても、カードの同期は止めない（画像は次の同期で送り直す）。
        imageSyncError = await syncCloudAssetsSafely({ upload: true });
        if (imageSyncError) cloudAssetCheckDone = false; // 次の同期で送り直す
        // 端末側の安全弁：カードの件数がクラウドより減る書き込みはしない。
        const remoteCount = Math.max(
          Number(head?.cardCount) || 0,
          Array.isArray(remoteState?.cards) ? remoteState.cards.length : 0
        );
        if (remoteCount > 0 && payload.cards.length < remoteCount) {
          throw new Error("RF_CARD_LOSS");
        }
        let pushed;
        try {
          pushed = await callCloudRpc(client, "recallforge_push", {
            p_key: key,
            p_state: payload,
            p_base_revision: baseRevision,
            p_device_id: getCloudDeviceId()
          });
        } catch (error) {
          // 他の端末が先に書き込んでいた。取り直してマージし、もう一度書く。
          if (isCloudConflictError(error) && attempt < CLOUD_MAX_CONFLICT_RETRIES) continue;
          throw error;
        }
        setCloudSyncMarkers(Number(pushed?.revision), payloadFingerprint);
      } else {
        setCloudSyncMarkers(baseRevision, cloudFingerprint);
      }

      // 4. この端末にない画像を受け取る。
      if (remoteState || !cloudAssetCheckDone) {
        imageSyncError = (await syncCloudAssetsSafely({ upload: !cloudAssetCheckDone || Boolean(imageSyncError), download: true })) ||
          null;
        cloudAssetCheckDone = !imageSyncError;
      }
      markCloudChecked();
      renderAll();
      if (imageSyncError) showCloudError(getFriendlyCloudErrorMessage(imageSyncError));
      if (!silent) showMessage("同期しました", "この端末とクラウドのデータを同期しました。");
      return true;
    }
    throw new Error("RF_CONFLICT");
  } catch (error) {
    const message = getFriendlyCloudErrorMessage(error);
    // カードが減る書き込みを止めたときは、次の同期でクラウドの本体を取り直してマージする。
    if (isCloudCardLossError(error)) resetCloudSyncMarkers();
    showCloudError(message);
    if (!silent) showMessage("同期に失敗しました", message);
    return false;
  } finally {
    cloudBusy = false;
    renderCloudStatus();
  }
}

// 前回の同期のあと、この端末のデータが変わったか。
function hasUnsentLocalChanges() {
  try {
    return getCloudFingerprint(serializeCloudState(state)) !== (localStorage.getItem(CLOUD_FINGERPRINT_KEY) || "");
  } catch {
    return false;
  }
}

function isCloudConflictError(error) {
  return String(error?.message || "").includes("RF_CONFLICT");
}

function isCloudCardLossError(error) {
  const message = String(error?.message || "");
  return message.includes("RF_CARD_LOSS") || message.includes("RF_REVIEW_LOSS");
}

function getFriendlyCloudErrorMessage(error) {
  const message = String(error?.message || "");
  const code = String(error?.code || "");
  if (message.includes("RF_BAD_KEY")) {
    return "同期キーが違います。Supabaseで発行したキーを、もう一度貼り付けてください（再発行した場合は新しいキーが必要です）。";
  }
  if (isCloudCardLossError(error)) {
    return "安全のため同期を中止しました（カードや学習履歴が減る書き込みを防ぎました）。次の同期でクラウドのデータを取り込み直します。";
  }
  if (message.includes("RF_CONFLICT")) {
    return "ほかの端末の保存と重なりました。少し待つと自動でやり直します。";
  }
  if (message.includes("RF_IMAGE_HTTP_404")) {
    return "Supabase側の画像置き場の準備がまだです（Edge Function「recallforge-images」がありません）。";
  }
  if (message.includes("RF_IMAGE_FAILED") || message.includes("RF_IMAGE_HTTP_")) {
    return "画像の同期に失敗しました。少し待つと自動でやり直します。";
  }
  if (message.includes("RF_BAD_STATE") || message.includes("RF_BAD_ASSETS")) {
    return "同期データの形が正しくありません。アプリを最新版に更新してから、もう一度お試しください。";
  }
  if (
    code === "PGRST202" ||
    message.includes("Could not find the function") ||
    message.includes("schema cache") ||
    message.includes("permission denied for function")
  ) {
    return "Supabase側の準備がまだです。管理画面の SQL Editor で supabase-setup.sql を1回実行してください。";
  }
  if (message.includes("Invalid API key") || message.includes("Invalid api key")) {
    return "Supabaseの公開キーが正しくありません。cloud-config.js を確認してください。";
  }
  if (message.includes("Failed to fetch") || message.includes("NetworkError") || message.includes("Load failed")) {
    return "通信に失敗しました。インターネットにつながっているか確認してください。つながれば自動で同期します。";
  }
  return message || "同期できませんでした。しばらくしてから、もう一度お試しください。";
}

function getCloudDeviceId() {
  let id = localStorage.getItem(CLOUD_DEVICE_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(CLOUD_DEVICE_KEY, id);
  }
  return id;
}

// ---- 画像の同期（v42〜：クラウドの画像置き場 Supabase Storage。相手にない画像だけを送受信する） ----
// 画像の出し入れは Edge Function「recallforge-images」を通す（同期キーを照合する）。
// v41までに貼った画像で、まだ画像置き場にないものは、v41までの表（recallforge_vault_assets）からも読む。
// この端末の保存箱にある画像で、画像置き場にないものは、同期のときに画像置き場へ送る（移し替えを兼ねる）。

function getReferencedImageIds(cards) {
  const ids = new Set();
  (cards || []).forEach((card) => {
    `${card?.front || ""}\n${card?.back || ""}`.replace(/recallforge-image:([A-Za-z0-9_-]+)/g, (_match, id) => {
      ids.add(id);
      return "";
    });
  });
  return ids;
}

async function callImageFunction(action, payload = {}) {
  const config = getCloudConfig();
  const key = getSyncKey();
  if (!config.url || !config.anonKey) throw new Error("同期の準備ができていません。");
  if (key.length < SYNC_KEY_MIN_LENGTH) throw new Error("RF_BAD_KEY");
  const response = await fetch(`${String(config.url).replace(/\/+$/, "")}/functions/v1/${CLOUD_IMAGE_FUNCTION}`, {
    method: "POST",
    headers: { apikey: config.anonKey, "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, action, key })
  });
  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  if (!response.ok || data?.error) {
    throw new Error(data?.error || `RF_IMAGE_HTTP_${response.status}`);
  }
  return data || {};
}

async function getCloudKnownAssetIds() {
  if (cloudKnownAssetIds) return cloudKnownAssetIds;
  const data = await callImageFunction("list");
  cloudKnownAssetIds = new Set(Array.isArray(data.ids) ? data.ids : []);
  return cloudKnownAssetIds;
}

// 画像の同期で起きた失敗を返す（なければ null）。カードの同期は続ける。
async function syncCloudAssetsSafely(options) {
  try {
    await syncCloudAssets(null, getSyncKey(), options);
    return null;
  } catch (error) {
    console.warn("RecallForge image sync failed", error);
    return error;
  }
}

async function syncCloudAssets(client, key, { upload = false, download = false } = {}) {
  await ensureImageAssetStorageReady();
  // 受け取りを先にする：v41までの表から受け取った画像も、続く送信で画像置き場へ移せる。
  if (download) await prefetchUpcomingCardImages().catch((error) => console.warn("RecallForge image prefetch failed", error));
  if (upload) await uploadMissingCloudAssets();
}

async function uploadMissingCloudAssets() {
  const referenced = getReferencedImageIds(state.cards);
  if (referenced.size === 0) return;
  const known = await getCloudKnownAssetIds();
  for (const id of referenced) {
    if (known.has(id)) continue;
    // この端末にない画像は、持っている端末が送る。
    const dataUrl = await readImageDataUrlForTransfer(id, { allowCloud: false });
    if (!isSupportedImageDataUrl(dataUrl)) continue;
    await callImageFunction("put", {
      id,
      mimeType: getDataUrlMimeType(dataUrl),
      data: dataUrl.slice(dataUrl.indexOf(",") + 1)
    });
    known.add(id);
  }
}

// この先しばらくで復習するカードの画像だけ、先に端末の保存箱へ取っておく（電波がなくても見られるように）。
async function prefetchUpcomingCardImages() {
  const soon = Date.now() + IMAGE_PREFETCH_WINDOW_MS;
  const upcoming = getActiveCards().filter((card) => {
    const due = new Date(card?.dueAt || 0).getTime();
    return !Number.isFinite(due) || due <= soon;
  });
  const missing = [];
  for (const id of getReferencedImageIds(upcoming)) {
    if (imageMemoryCache.has(id) || getInlineAssetDataUrl(id)) continue;
    if (await hasAssetInIndexedDb(id).catch(() => false)) continue;
    missing.push(id);
    if (missing.length >= IMAGE_PREFETCH_MAX_PER_SYNC) break;
  }
  if (missing.length > 0) await downloadCloudImages(missing, { remember: false });
}

// 画像をクラウドから受け取り、端末の保存箱に入れる。受け取れた画像を Map（id → データURL）で返す。
async function downloadCloudImages(ids, { remember = false } = {}) {
  const received = new Map();
  const wanted = [...new Set(ids || [])].filter((id) => /^[A-Za-z0-9_-]{1,100}$/.test(id));
  if (wanted.length === 0 || !hasSyncKey()) return received;

  const keep = async (id, dataUrl, createdAt) => {
    if (!isSupportedImageDataUrl(dataUrl)) return;
    const meta = state.assets?.[id] || {};
    await saveAssetToIndexedDb({
      id,
      dataUrl,
      createdAt: normalizeText(createdAt) || normalizeText(meta.createdAt) || new Date().toISOString(),
      mimeType: getDataUrlMimeType(dataUrl),
      byteSize: getDataUrlApproxByteSize(dataUrl)
    }).catch(() => {});
    // 画像の目録（state.assets）にも載せておく。v41に戻したときも、この端末の保存箱から画像を見つけられるように。
    if (!state.assets) state.assets = {};
    if (!state.assets[id]) {
      state.assets[id] = {
        id,
        createdAt: normalizeText(createdAt) || new Date().toISOString(),
        mimeType: getDataUrlMimeType(dataUrl),
        byteSize: getDataUrlApproxByteSize(dataUrl)
      };
    }
    if (remember) rememberImageDataUrl(id, dataUrl);
    received.set(id, dataUrl);
  };

  // 1. 画像置き場（v42〜）。うまくいかなくても、v41までの表から読むのは続ける。
  try {
    for (let index = 0; index < wanted.length; index += CLOUD_IMAGE_URL_BATCH) {
      const batch = wanted.slice(index, index + CLOUD_IMAGE_URL_BATCH);
      const data = await callImageFunction("urls", { ids: batch });
      const urls = data.urls && typeof data.urls === "object" ? data.urls : {};
      for (const id of batch) {
        if (!urls[id]) continue;
        cloudKnownAssetIds?.add(id);
        const response = await fetch(urls[id]);
        if (!response.ok) continue;
        const blob = await response.blob();
        const mimeType = /^image\//.test(blob.type) ? blob.type : state.assets?.[id]?.mimeType || "image/png";
        await keep(id, await readFileAsDataUrl(new Blob([blob], { type: mimeType })));
      }
    }
  } catch (error) {
    console.warn("RecallForge image storage unavailable", error);
  }

  // 2. まだ画像置き場にない画像は、v41までの表から読む。
  const legacy = wanted.filter((id) => !received.has(id));
  if (legacy.length > 0) {
    const client = requireCloudClient();
    for (let index = 0; index < legacy.length; index += CLOUD_ASSET_FETCH_BATCH) {
      const rows = await callCloudRpc(client, "recallforge_get_assets", {
        p_key: getSyncKey(),
        p_ids: legacy.slice(index, index + CLOUD_ASSET_FETCH_BATCH)
      });
      for (const row of Array.isArray(rows) ? rows : []) {
        if (row?.id && legacy.includes(row.id)) await keep(row.id, row.dataUrl, row.createdAt);
      }
    }
    // v41までの表から受け取った画像は、その場で画像置き場へ移しておく（次からはそちらから読む）。
    legacy.filter((id) => received.has(id)).forEach((id) => {
      const dataUrl = received.get(id);
      callImageFunction("put", { id, mimeType: getDataUrlMimeType(dataUrl), data: dataUrl.slice(dataUrl.indexOf(",") + 1) })
        .then(() => cloudKnownAssetIds?.add(id))
        .catch(() => {});
    });
  }
  return received;
}

// ---- 同期データの形とマージ ----

// バックアップ用：画像の本体も含めた全データ。
function serializeAppState(input) {
  if (input === state) compactStoredCardImages();
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    cards: Array.isArray(input.cards) ? input.cards : [],
    reviews: Array.isArray(input.reviews) ? input.reviews : [],
    editHistory: Array.isArray(input.editHistory) ? input.editHistory : [],
    deletedGenerated: Array.isArray(input.deletedGenerated) ? input.deletedGenerated : [],
    assets: getCloudSerializableAssets(input.assets),
    settings: {
      ...createDefaultState().settings,
      ...(input.settings || {}),
      decks: normalizeDeckList(input.settings?.decks || []),
      blockedTerms: normalizeTags(input.settings?.blockedTerms || [])
    }
  };
}

// クラウド用：画像の本体は含めない（画像は別テーブルで同期する）。
function serializeCloudState(input) {
  if (input === state) compactStoredCardImages();
  return {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    cards: Array.isArray(input?.cards) ? input.cards : [],
    reviews: Array.isArray(input?.reviews) ? input.reviews : [],
    editHistory: Array.isArray(input?.editHistory) ? input.editHistory : [],
    deletedGenerated: Array.isArray(input?.deletedGenerated) ? input.deletedGenerated : [],
    assets: {},
    settings: {
      ...createDefaultState().settings,
      ...(input?.settings || {}),
      decks: normalizeDeckList(input?.settings?.decks || []),
      blockedTerms: normalizeTags(input?.settings?.blockedTerms || [])
    }
  };
}

// クラウドのデータとマージする。画像はこの端末のものをそのまま使う（画像は別に同期する）。
function mergeCloudStates(localState, remoteState) {
  const merged = mergeAppStates(localState, { ...remoteState, assets: {} });
  merged.assets = localState.assets || {};
  return merged;
}

// データの「指紋」。前回の同期から変わったかを、本体を送らずに判断するために使う。
// カードは id・更新日時・状態・デッキ・期限・本文の長さ・タグ、履歴は id の集まり、設定は内容全体から作る。
function getCloudFingerprint(serialized) {
  const cards = Array.isArray(serialized?.cards) ? serialized.cards : [];
  let cardSum = 0;
  let cardXor = 0;
  cards.forEach((card) => {
    const hash = hashString(
      [
        card?.id,
        card?.updatedAt,
        card?.status,
        card?.deck,
        card?.dueAt,
        String(card?.front ?? "").length,
        String(card?.back ?? "").length,
        Array.isArray(card?.tags) ? card.tags.join("|") : ""
      ].join("\u0001")
    );
    cardSum = (cardSum + hash) % 4294967296;
    cardXor = (cardXor ^ hash) >>> 0;
  });
  const listPart = (items) => {
    const list = Array.isArray(items) ? items : [];
    let sum = 0;
    list.forEach((item) => {
      sum = (sum + hashString(String(item?.id ?? ""))) % 4294967296;
    });
    return `${list.length}.${sum}`;
  };
  return [
    "v1",
    cards.length,
    cardSum,
    cardXor,
    listPart(serialized?.reviews),
    listPart(serialized?.editHistory),
    listPart(serialized?.deletedGenerated),
    hashString(stableStringify(serialized?.settings || {}))
  ].join(":");
}

function hashString(value) {
  let hash = 0x811c9dc5;
  const text = String(value);
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

// キーの順番に左右されない JSON 文字列（指紋用）。
function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

function applySyncedState(nextState, { persistAssets = true } = {}) {
  suppressCloudAutoSync = true;
  const previousStudyCardId = currentStudyCardId;
  const previousAnswerVisible = answerVisible;
  try {
    state = normalizeLoadedState({
      ...createDefaultState(),
      ...nextState,
      settings: {
        ...createDefaultState().settings,
        ...(nextState.settings || {})
      }
    });
    compactStoredCardImages();
    if (persistAssets) moveInlineAssetsToIndexedDb().catch(() => {});
    // 学習中のカードが同期後も残っていれば、表示中の答えを維持する。
    // これがないとバックグラウンド同期のたびに答えが閉じてしまう。
    const survivingCard = previousStudyCardId
      ? state.cards.find((card) => card.id === previousStudyCardId && card.status === "active")
      : null;
    if (survivingCard) {
      currentStudyCardId = survivingCard.id;
      answerVisible = previousAnswerVisible;
    } else {
      currentStudyCardId = null;
      answerVisible = false;
    }
    saveState();
  } finally {
    suppressCloudAutoSync = false;
  }
}

function getCloudSerializableAssets(value) {
  const assets = {};
  Object.entries(normalizeAssets(value)).forEach(([id, asset]) => {
    if (!isSupportedImageDataUrl(asset.dataUrl)) return;
    assets[id] = {
      id: asset.id || id,
      dataUrl: asset.dataUrl,
      createdAt: asset.createdAt || new Date().toISOString(),
      mimeType: asset.mimeType || getDataUrlMimeType(asset.dataUrl),
      byteSize: asset.byteSize || getDataUrlApproxByteSize(asset.dataUrl)
    };
  });
  return assets;
}

function mergeAppStates(localState, remoteState) {
  const local = serializeAppState(localState);
  const remote = serializeAppState(remoteState);
  return {
    ...local,
    cards: mergeById(local.cards, remote.cards, "updatedAt"),
    reviews: mergeById(local.reviews, remote.reviews, "reviewedAt"),
    editHistory: mergeById(local.editHistory, remote.editHistory, "at"),
    deletedGenerated: mergeById(local.deletedGenerated, remote.deletedGenerated, "at"),
    assets: mergeAssets(local.assets, remote.assets),
    settings: mergeSettings(local.settings, remoteState?.settings),
    exportedAt: new Date().toISOString()
  };
}

// クラウド側を土台にし、この端末の方がはっきり新しいときだけ置き換える。
// 同時刻ならクラウド側を採用するので、どの端末で計算しても同じ結果になり、書き込みが往復しない。
function mergeById(localItems, remoteItems, dateKey) {
  const merged = new Map();
  remoteItems.forEach((item) => {
    if (item?.id) merged.set(item.id, item);
  });
  localItems.forEach((item) => {
    if (!item?.id) return;
    const existing = merged.get(item.id);
    if (!existing || getItemTime(item, dateKey) > getItemTime(existing, dateKey)) {
      merged.set(item.id, item);
    }
  });
  return [...merged.values()];
}

function mergeAssets(localAssets, remoteAssets) {
  const merged = {};
  [...Object.values(remoteAssets || {}), ...Object.values(localAssets || {})].forEach((asset) => {
    if (!asset?.id || !isSupportedImageDataUrl(asset.dataUrl)) return;
    const existing = merged[asset.id];
    if (!existing || getItemTime(asset, "createdAt") >= getItemTime(existing, "createdAt")) {
      merged[asset.id] = asset;
    }
  });
  return merged;
}

function getItemTime(item, preferredKey) {
  return new Date(item[preferredKey] || item.updatedAt || item.createdAt || item.at || item.reviewedAt || 0).getTime();
}

// 設定のマージ。
// ・プリセットとシャッフル：変更日時の新しい方（同時刻・記録なしはクラウド側）。
// ・デッキ：両方の一覧を合わせ、追加・削除の記録は項目ごとに新しい方を採用。削除の反映は normalizeLoadedState。
// ・除外語：両方を合わせる。
function mergeSettings(localSettings, remoteSettings) {
  const defaults = createDefaultState().settings;
  const local = { ...defaults, ...(localSettings || {}) };
  const remote = { ...defaults, ...(remoteSettings || {}) };
  const localStamps = normalizeFieldStamps(local.fieldUpdatedAt);
  const remoteStamps = normalizeFieldStamps(remote.fieldUpdatedAt);
  const localIsNewer = (field) => getStampTime(localStamps[field]) > getStampTime(remoteStamps[field]);
  const fieldUpdatedAt = {};
  SYNCED_SETTING_FIELDS.forEach((field) => {
    const stamp = localIsNewer(field) ? localStamps[field] : remoteStamps[field];
    if (stamp) fieldUpdatedAt[field] = stamp;
  });
  const presetSource = localIsNewer("presets") ? local : remote;
  const shuffleSource = localIsNewer("shuffle") ? local : remote;
  return {
    ...local,
    ...remote,
    presets: Array.isArray(presetSource.presets) ? presetSource.presets.map((preset) => ({ ...preset })) : [],
    presetsVersion: presetSource.presetsVersion,
    shuffle: Boolean(shuffleSource.shuffle),
    fieldUpdatedAt,
    deckLog: mergeDeckLogs(local.deckLog, remote.deckLog),
    decks: normalizeDeckList([...(remoteSettings?.decks || []), ...(localSettings?.decks || [])]),
    blockedTerms: normalizeTags([...(remoteSettings?.blockedTerms || []), ...(localSettings?.blockedTerms || [])])
  };
}

function mergeDeckLogs(localLog, remoteLog) {
  const merged = normalizeDeckLog(remoteLog);
  Object.entries(normalizeDeckLog(localLog)).forEach(([key, entry]) => {
    if (!merged[key] || getStampTime(entry.at) > getStampTime(merged[key].at)) merged[key] = entry;
  });
  return merged;
}

// デッキ名の一覧を整える（空・重複を除く）。
// 以前は既定のデッキを毎回足していたため、削除しても復活していた。既定のデッキは新規の端末にだけ入る。
function normalizeDeckList(values) {
  const seen = new Set();
  const decks = [];
  (Array.isArray(values) ? values : []).forEach((value) => {
    const deck = normalizeDeckName(value);
    const key = deckKey(deck);
    if (!deck || seen.has(key)) return;
    seen.add(key);
    decks.push(deck);
  });
  return decks;
}

function formatDateTime(value) {
  return new Intl.DateTimeFormat("ja-JP", {
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(new Date(value));
}

function formatRelative(value) {
  const diff = new Date(value).getTime() - Date.now();
  const abs = Math.abs(diff);
  const suffix = diff >= 0 ? "後" : "前";
  if (abs < 60000) return "まもなく";
  if (abs < 3600000) return `${Math.round(abs / 60000)}分${suffix}`;
  if (abs < 86400000) return `${Math.round(abs / 3600000)}時間${suffix}`;
  return `${Math.round(abs / 86400000)}日${suffix}`;
}

function showMessage(title, message) {
  els.dialogTitle.textContent = title;
  els.dialogMessage.textContent = message;
  if (typeof els.messageDialog.showModal === "function") {
    els.messageDialog.showModal();
  } else {
    window.alert(`${title}\n${message}`);
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, "&#096;");
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  if (!/^https?:$/.test(window.location.protocol)) return;
  navigator.serviceWorker
    .register("./service-worker.js")
    .then((registration) => {
      if (registration.waiting) {
        showUpdateBanner(registration.waiting);
      }
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        if (!worker) return;
        worker.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            showUpdateBanner(worker);
          }
        });
      });
    })
    .catch(() => {});

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (window.__recallForgeRefreshing) return;
    window.__recallForgeRefreshing = true;
    window.location.reload();
  });
}

function showUpdateBanner(worker) {
  window.__recallForgeWaitingWorker = worker;
  if (els.updateBanner) els.updateBanner.hidden = false;
}

function applyPendingUpdate() {
  const worker = window.__recallForgeWaitingWorker;
  if (!worker) {
    window.location.reload();
    return;
  }
  worker.postMessage({ type: "SKIP_WAITING" });
}
