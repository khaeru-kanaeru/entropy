/* 0. SAFE ICON & ESCAPE HELPERS */
function safeCreateIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try { window.lucide.createIcons(); } catch (e) {}
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/* 1. REUSABLE SYSTEM NOTICE & CONFIRM */
function showSystemNotice(title, message, isSuccess = false) {
  const modal = document.getElementById('systemNoticeModal');
  const titleEl = document.getElementById('systemNoticeTitle');
  const msgEl = document.getElementById('systemNoticeMsg');
  const iconEl = document.getElementById('systemNoticeIcon');
  if (!modal) return;
  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerText = message;
  if (iconEl) {
    if (isSuccess) {
      iconEl.className = 'w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center mb-3';
      iconEl.innerHTML = '<i data-lucide="check-circle" class="w-6 h-6"></i>';
    } else {
      iconEl.className = 'w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 text-sky-600 flex items-center justify-center mb-3';
      iconEl.innerHTML = '<i data-lucide="info" class="w-6 h-6"></i>';
    }
  }
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function closeSystemNotice() {
  const modal = document.getElementById('systemNoticeModal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 200);
}

let confirmCallbackFn = null;
function showSystemConfirm(title, message, onConfirm) {
  confirmCallbackFn = onConfirm;
  const modal = document.getElementById('systemConfirmModal');
  const titleEl = document.getElementById('systemConfirmTitle');
  const msgEl = document.getElementById('systemConfirmMsg');
  if (!modal) return;
  if (titleEl) titleEl.innerText = title;
  if (msgEl) msgEl.innerText = message;
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function closeSystemConfirm(isConfirmed) {
  const modal = document.getElementById('systemConfirmModal');
  if (modal) {
    modal.classList.add('opacity-0');
    setTimeout(() => modal.classList.add('hidden'), 200);
  }
  if (isConfirmed && typeof confirmCallbackFn === 'function') {
    confirmCallbackFn();
  }
  confirmCallbackFn = null;
}

/* 2. FIREBASE INTEGRATION ENGINE */
const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDgor0V7QtUild402GtRLfieVbs5fH6Bl8",
  authDomain: "j-co-79081.firebaseapp.com",
  projectId: "j-co-79081",
  storageBucket: "j-co-79081.firebasestorage.app",
  messagingSenderId: "201219768759",
  appId: "1:201219768759:web:96c043659adbb3ae1be832"
};

const runtimeFirebaseOverrides = (typeof window !== 'undefined' && window.__FIREBASE_CONFIG__) || {};
const firebaseConfig = {
  apiKey: runtimeFirebaseOverrides.apiKey || DEFAULT_FIREBASE_CONFIG.apiKey,
  authDomain: runtimeFirebaseOverrides.authDomain || DEFAULT_FIREBASE_CONFIG.authDomain,
  projectId: runtimeFirebaseOverrides.projectId || DEFAULT_FIREBASE_CONFIG.projectId,
  storageBucket: runtimeFirebaseOverrides.storageBucket || DEFAULT_FIREBASE_CONFIG.storageBucket,
  messagingSenderId: runtimeFirebaseOverrides.messagingSenderId || DEFAULT_FIREBASE_CONFIG.messagingSenderId,
  appId: runtimeFirebaseOverrides.appId || DEFAULT_FIREBASE_CONFIG.appId
};

let fbApp = null;
let fbDb = null;
let fbStorage = null;
let isFirebaseActive = false;

function initFirebaseIntegration() {
  const hasFirebaseConfig = Boolean(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId);
  if (hasFirebaseConfig && typeof firebase !== 'undefined') {
    try {
      if (!firebase.apps.length) {
        fbApp = firebase.initializeApp(firebaseConfig);
      } else {
        fbApp = firebase.app();
      }
      fbDb = firebase.firestore();
      fbStorage = firebase.storage();
      isFirebaseActive = true;
      updateFirebaseStatusUI(true);
      setupFirestoreRealtimeListeners();
    } catch (err) {
      console.warn("[Firebase] Initialization failed, using local mode fallback:", err);
      isFirebaseActive = false;
      updateFirebaseStatusUI(false);
    }
  } else {
    isFirebaseActive = false;
    updateFirebaseStatusUI(false);
  }
}

function updateFirebaseStatusUI(connected) {
  const headerBadge = document.getElementById('headerCloudSyncBadge');
  const adminBadge = document.getElementById('adminFirebaseStatusBadge');
  if (connected) {
    if (headerBadge) headerBadge.classList.remove('hidden');
    if (adminBadge) {
      adminBadge.innerText = `Cloud Sync · ${firebaseConfig.projectId}`;
      adminBadge.className = 'text-xs font-semibold text-emerald-700 leading-relaxed';
    }
  } else {
    if (headerBadge) headerBadge.classList.add('hidden');
    if (adminBadge) {
      adminBadge.innerText = 'Local Storage Mode';
      adminBadge.className = 'text-xs font-semibold text-amber-700 leading-relaxed';
    }
  }
}

/* 3. INDEXEDDB + CLOUD BRANDING WALLPAPER ENGINE (LOGIN PAGE & HOME PAGE) */
const BRANDING_DB_NAME = 'entropy_branding_cache_db';
const BRANDING_STORE_NAME = 'wallpapers';
const HTML_CACHE_STORE_NAME = 'module_html_files';
let currentBrandingState = {
  loginImage: '',
  homeImage: '',
  updatedAt: 0
};

function openBrandingDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('IndexedDB tidak didukung'));
      return;
    }
    const req = indexedDB.open(BRANDING_DB_NAME, 2);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(BRANDING_STORE_NAME)) {
        db.createObjectStore(BRANDING_STORE_NAME);
      }
      if (!db.objectStoreNames.contains(HTML_CACHE_STORE_NAME)) {
        db.createObjectStore(HTML_CACHE_STORE_NAME);
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

async function saveHtmlToIndexedDb(moduleId, htmlText) {
  if (!moduleId) return false;
  try {
    const db = await openBrandingDb();
    return new Promise((resolve) => {
      const tx = db.transaction(HTML_CACHE_STORE_NAME, 'readwrite');
      const store = tx.objectStore(HTML_CACHE_STORE_NAME);
      if (htmlText) store.put(htmlText, moduleId);
      else store.delete(moduleId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {
    return false;
  }
}

async function loadHtmlFromIndexedDb(moduleId) {
  if (!moduleId) return '';
  try {
    const db = await openBrandingDb();
    return new Promise((resolve) => {
      const tx = db.transaction(HTML_CACHE_STORE_NAME, 'readonly');
      const store = tx.objectStore(HTML_CACHE_STORE_NAME);
      const req = store.get(moduleId);
      req.onsuccess = () => resolve(req.result || '');
      req.onerror = () => resolve('');
    });
  } catch (e) {
    return '';
  }
}

async function saveBrandingToIndexedDb(key, value) {
  try {
    const db = await openBrandingDb();
    return new Promise((resolve) => {
      const tx = db.transaction(BRANDING_STORE_NAME, 'readwrite');
      const store = tx.objectStore(BRANDING_STORE_NAME);
      if (value) store.put(value, key);
      else store.delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {
    return false;
  }
}

async function loadBrandingFromIndexedDb(key) {
  try {
    const db = await openBrandingDb();
    return new Promise((resolve) => {
      const tx = db.transaction(BRANDING_STORE_NAME, 'readonly');
      const store = tx.objectStore(BRANDING_STORE_NAME);
      const req = store.get(key);
      req.onsuccess = () => resolve(req.result || '');
      req.onerror = () => resolve('');
    });
  } catch (e) {
    return '';
  }
}

function createFallbackWallpaperDataUrl(variant = 'login') {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const grad = ctx.createLinearGradient(0, 0, 1600, 900);
  if (variant === 'login') {
    grad.addColorStop(0, '#f8fafc');
    grad.addColorStop(0.5, '#eef2ff');
    grad.addColorStop(1, '#e0f2fe');
  } else {
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.5, '#f0f9ff');
    grad.addColorStop(1, '#eef2ff');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1600, 900);

  // Subtle decorative ambient orbs
  const orb1 = ctx.createRadialGradient(350, 220, 20, 350, 220, 460);
  orb1.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
  orb1.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, 1600, 900);

  const orb2 = ctx.createRadialGradient(1250, 680, 20, 1250, 680, 520);
  orb2.addColorStop(0, 'rgba(99, 102, 241, 0.16)');
  orb2.addColorStop(1, 'rgba(99, 102, 241, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, 1600, 900);

  // Clean architectural typography watermark
  ctx.fillStyle = 'rgba(15, 23, 42, 0.06)';
  ctx.font = '900 130px Inter, system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ENTROPY', 800, 440);

  ctx.fillStyle = 'rgba(71, 85, 105, 0.45)';
  ctx.font = '600 20px Inter, system-ui, sans-serif';
  ctx.fillText(
    variant === 'login' ? 'ENTERPRISE OPERATIONAL PRODUCTIVITY' : 'OPERATIONAL WORKSPACE DASHBOARD',
    800,
    490
  );

  return canvas.toDataURL('image/webp', 0.9);
}

function preloadAndDecodeImage(candidates = []) {
  return new Promise((resolve) => {
    let idx = 0;
    function tryNext() {
      if (idx >= candidates.length) {
        resolve('');
        return;
      }
      const src = candidates[idx++];
      if (!src) {
        tryNext();
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = async () => {
        if (typeof img.decode === 'function') {
          try { await img.decode(); } catch (e) {}
        }
        resolve(src);
      };
      img.onerror = () => tryNext();
      img.src = src;
    }
    tryNext();
  });
}

function updateStartupPreloaderProgress(percent, statusText, detailText) {
  const bar = document.getElementById('startupPreloaderBar');
  const pctEl = document.getElementById('startupPreloaderPercent');
  const statusEl = document.getElementById('startupPreloaderStatus');
  const detailEl = document.getElementById('startupPreloaderDetail');
  if (bar) bar.style.width = `${Math.min(100, Math.max(0, percent))}%`;
  if (pctEl) pctEl.innerText = `${Math.round(percent)}%`;
  if (statusEl && statusText) statusEl.innerText = statusText;
  if (detailEl && detailText) detailEl.innerText = detailText;
}

function applyBrandingWallpapersToDom(loginSrc, homeSrc) {
  const loginImgEl = document.getElementById('loginBgImg');
  const homeImgEl = document.getElementById('homeBgImg');

  if (loginImgEl && loginSrc) {
    loginImgEl.src = loginSrc;
    loginImgEl.classList.remove('hidden');
  }
  if (homeImgEl && homeSrc) {
    homeImgEl.src = homeSrc;
    homeImgEl.classList.remove('hidden');
  }
  updateBrandingAdminUI();
}

async function bootstrapBrandingAssets() {
  updateStartupPreloaderProgress(15, 'Menyiapkan aplikasi...', 'Memeriksa cache gambar lokal');

  const cachedLogin = await loadBrandingFromIndexedDb('loginImage');
  const cachedHome = await loadBrandingFromIndexedDb('homeImage');

  let cloudLogin = '';
  let cloudHome = '';

  updateStartupPreloaderProgress(35, 'Menyiapkan aplikasi...', 'Mengunduh konfigurasi tampilan');

  if (isFirebaseActive && fbDb) {
    try {
      const fetchCloudPromise = fbDb.collection('settings').doc('branding').get();
      const timeoutPromise = new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout')), 3000));
      const docSnap = await Promise.race([fetchCloudPromise, timeoutPromise]);
      if (docSnap && docSnap.exists) {
        const data = docSnap.data() || {};
        cloudLogin = data.loginImage || '';
        cloudHome = data.homeImage || '';
        if (cloudLogin && cloudLogin !== cachedLogin) {
          await saveBrandingToIndexedDb('loginImage', cloudLogin);
        }
        if (cloudHome && cloudHome !== cachedHome) {
          await saveBrandingToIndexedDb('homeImage', cloudHome);
        }
      }
    } catch (err) {
      console.warn('[Branding] Cloud fetch skipped/fallback:', err.message);
    }
  }

  updateStartupPreloaderProgress(62, 'Menyiapkan aplikasi...', 'Memuat gambar Login Page');

  const resolvedLoginSrc = await preloadAndDecodeImage([
    cloudLogin,
    cachedLogin,
    'assets/login_page.webp',
    'login_page.webp',
    '1.jpg'
  ]) || createFallbackWallpaperDataUrl('login');

  updateStartupPreloaderProgress(85, 'Menyiapkan aplikasi...', 'Memuat gambar Home Page');

  const resolvedHomeSrc = await preloadAndDecodeImage([
    cloudHome,
    cachedHome,
    'assets/home_page.webp',
    'home_page.webp'
  ]) || createFallbackWallpaperDataUrl('home');

  currentBrandingState.loginImage = cloudLogin || cachedLogin || '';
  currentBrandingState.homeImage = cloudHome || cachedHome || '';

  applyBrandingWallpapersToDom(resolvedLoginSrc, resolvedHomeSrc);

  updateStartupPreloaderProgress(100, 'Aplikasi siap digunakan', 'Selesai');

  setTimeout(() => {
    const preloader = document.getElementById('startupPreloaderOverlay');
    const welcomeStage = document.getElementById('loginWelcomeStage');
    if (preloader) {
      preloader.classList.add('opacity-0', 'pointer-events-none');
      setTimeout(() => preloader.classList.add('hidden'), 450);
    }
    if (welcomeStage) {
      welcomeStage.classList.remove('hidden');
    }
  }, 260);
}

function optimizeWallpaperHighRes(file, maxDimension = 2560) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        let targetW = img.width;
        let targetH = img.height;
        if (targetW > maxDimension || targetH > maxDimension) {
          if (targetW >= targetH) {
            targetH = Math.round((targetH * maxDimension) / targetW);
            targetW = maxDimension;
          } else {
            targetW = Math.round((targetW * maxDimension) / targetH);
            targetH = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl: ev.target.result, width: img.width, height: img.height });
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        let dataUrl = canvas.toDataURL('image/webp', 0.90);
        if (dataUrl.length > 920000) {
          dataUrl = canvas.toDataURL('image/webp', 0.80);
        }
        resolve({ dataUrl, width: targetW, height: targetH });
      };
      img.onerror = () => reject(new Error('Gagal memproses file gambar'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.readAsDataURL(file);
  });
}

async function handleBrandingImageUpload(event, targetType) {
  const file = event.target.files[0];
  if (!file) return;

  const progressBox = document.getElementById('brandingProgressBox');
  const progressLabel = document.getElementById('brandingProgressLabel');
  const progressPercent = document.getElementById('brandingProgressPercent');
  const progressBar = document.getElementById('brandingProgressBar');

  if (progressBox) progressBox.classList.remove('hidden');
  if (progressLabel) progressLabel.innerText = `Memproses resolusi tinggi (${file.name})...`;
  if (progressPercent) progressPercent.innerText = '25%';
  if (progressBar) progressBar.style.width = '25%';

  try {
    const { dataUrl, width, height } = await optimizeWallpaperHighRes(file, 2560);
    let finalStoredUrl = dataUrl;

    if (progressLabel) progressLabel.innerText = `Menyimpan gambar (${width}×${height}px) ke Cloud...`;
    if (progressPercent) progressPercent.innerText = '60%';
    if (progressBar) progressBar.style.width = '60%';

    if (isFirebaseActive && fbStorage) {
      try {
        const storageRef = fbStorage.ref(`branding/${targetType}_wallpaper_${Date.now()}.webp`);
        const uploadTask = storageRef.putString(dataUrl, 'data_url').then(snap => snap.ref.getDownloadURL());
        const timeoutTask = new Promise((_, rej) => setTimeout(() => rej(new Error('Storage timeout')), 4500));
        finalStoredUrl = await Promise.race([uploadTask, timeoutTask]);
      } catch (stErr) {
        console.warn('[Branding Storage] Menggunakan direct Firestore WebP payload:', stErr.message);
      }
    }

    const fieldKey = targetType === 'login' ? 'loginImage' : 'homeImage';
    currentBrandingState[fieldKey] = finalStoredUrl;
    currentBrandingState.updatedAt = Date.now();

    await saveBrandingToIndexedDb(fieldKey, finalStoredUrl);

    if (isFirebaseActive && fbDb) {
      try {
        await fbDb.collection('settings').doc('branding').set({
          [fieldKey]: finalStoredUrl,
          updatedAt: currentBrandingState.updatedAt
        }, { merge: true });
      } catch (dbErr) {
        console.error('[Branding Firestore] Gagal menyimpan metadata branding:', dbErr);
      }
    }

    if (targetType === 'login') {
      const loginEl = document.getElementById('loginBgImg');
      if (loginEl) {
        loginEl.src = finalStoredUrl;
        loginEl.classList.remove('hidden');
      }
    } else {
      const homeEl = document.getElementById('homeBgImg');
      if (homeEl) {
        homeEl.src = finalStoredUrl;
        homeEl.classList.remove('hidden');
      }
    }

    if (progressPercent) progressPercent.innerText = '100%';
    if (progressBar) progressBar.style.width = '100%';
    updateBrandingAdminUI();

    setTimeout(() => {
      if (progressBox) progressBox.classList.add('hidden');
    }, 600);

    showSystemNotice(
      'Tampilan Diperbarui',
      `Gambar ${targetType === 'login' ? 'Login Page' : 'Home Page'} (${width}×${height}px) berhasil disimpan dan akan otomatis tampil sama di semua komputer.`,
      true
    );
  } catch (err) {
    if (progressBox) progressBox.classList.add('hidden');
    showSystemNotice('Gagal Upload Gambar', 'Pastikan berkas gambar valid (PNG, JPG, atau WEBP).');
  } finally {
    event.target.value = '';
  }
}

async function resetBrandingImage(targetType) {
  const label = targetType === 'login' ? 'Login Page' : 'Home Page';
  showSystemConfirm(
    `Reset Gambar ${label}?`,
    `Gambar ${label} akan dikembalikan ke tampilan bawaan aplikasi.`,
    async () => {
      const fieldKey = targetType === 'login' ? 'loginImage' : 'homeImage';
      currentBrandingState[fieldKey] = '';
      await saveBrandingToIndexedDb(fieldKey, '');

      if (isFirebaseActive && fbDb) {
        try {
          await fbDb.collection('settings').doc('branding').set({
            [fieldKey]: '',
            updatedAt: Date.now()
          }, { merge: true });
        } catch (e) {}
      }

      const fallbackSrc = await preloadAndDecodeImage(
        targetType === 'login'
          ? ['assets/login_page.webp', 'login_page.webp', '1.jpg']
          : ['assets/home_page.webp', 'home_page.webp']
      ) || createFallbackWallpaperDataUrl(targetType);

      if (targetType === 'login') {
        const el = document.getElementById('loginBgImg');
        if (el) el.src = fallbackSrc;
      } else {
        const el = document.getElementById('homeBgImg');
        if (el) el.src = fallbackSrc;
      }

      updateBrandingAdminUI();
      showSystemNotice('Gambar Direset', `Gambar ${label} telah dikembalikan ke pengaturan bawaan.`, true);
    }
  );
}

function updateBrandingAdminUI() {
  const loginPreview = document.getElementById('brandingLoginPreviewImg');
  const homePreview = document.getElementById('brandingHomePreviewImg');
  const loginBadge = document.getElementById('brandingLoginMetaBadge');
  const homeBadge = document.getElementById('brandingHomeMetaBadge');

  const loginEl = document.getElementById('loginBgImg');
  const homeEl = document.getElementById('homeBgImg');

  if (loginPreview && loginEl && loginEl.src) loginPreview.src = loginEl.src;
  if (homePreview && homeEl && homeEl.src) homePreview.src = homeEl.src;

  if (loginBadge) {
    loginBadge.innerText = currentBrandingState.loginImage ? 'Custom Cloud Active' : 'Default Bawaan';
    loginBadge.className = currentBrandingState.loginImage
      ? 'text-xs font-mono font-semibold text-emerald-700'
      : 'text-xs font-mono text-slate-500';
  }
  if (homeBadge) {
    homeBadge.innerText = currentBrandingState.homeImage ? 'Custom Cloud Active' : 'Default Bawaan';
    homeBadge.className = currentBrandingState.homeImage
      ? 'text-xs font-mono font-semibold text-emerald-700'
      : 'text-xs font-mono text-slate-500';
  }
}

/* 4. MODUL & USER REGISTRIES */
const SYSTEM_NOTEPAD_MODULE = {
  id: 'sys_notepad',
  title: 'Quick Notepad',
  desc: 'Catatan Cepat & Serah Terima Shift',
  icon: 'file-text',
  gradient: 'bg-gradient-to-tr from-amber-500 to-yellow-400',
  isNotepadModule: true,
  tag: 'Utilitas',
  recommended: true
};

const ADMIN_TRAFFIC_MODULE = {
  id: 'traffic_monitor',
  title: 'Traffic Monitoring',
  desc: 'Analitik Aktivitas User, Modul & Jam Aktif',
  icon: 'activity',
  gradient: 'bg-gradient-to-tr from-emerald-600 to-teal-500',
  isAdminOnly: true,
  openAdminTab: 'traffic',
  tag: 'Pengaturan OS',
  recommended: false
};

const ADMIN_SYSTEM_MODULE = {
  id: 'admin_control',
  title: 'Admin Control Center',
  desc: 'Kelola User, Konfigurasi Modul & Tampilan',
  icon: 'shield',
  gradient: 'bg-gradient-to-tr from-indigo-600 to-purple-600',
  isAdminOnly: true,
  openAdminTab: 'users',
  tag: 'Pengaturan OS',
  recommended: false
};

let MODULE_REGISTRY = [];
let MODULE_METADATA = {};
let activeBlobUrlsMap = {};
const IN_MEMORY_HTML_STORE = {};

function rebuildModuleMetadata() {
  MODULE_METADATA = {};
  MODULE_REGISTRY.forEach(mod => { 
    if (mod && mod.id) {
      if (mod.htmlContent) {
        IN_MEMORY_HTML_STORE[mod.id] = mod.htmlContent;
      } else if (IN_MEMORY_HTML_STORE[mod.id]) {
        mod.htmlContent = IN_MEMORY_HTML_STORE[mod.id];
      }
      MODULE_METADATA[mod.id] = mod; 
    }
  });
  MODULE_METADATA[SYSTEM_NOTEPAD_MODULE.id] = SYSTEM_NOTEPAD_MODULE;
  MODULE_METADATA[ADMIN_TRAFFIC_MODULE.id] = ADMIN_TRAFFIC_MODULE;
  MODULE_METADATA[ADMIN_SYSTEM_MODULE.id] = ADMIN_SYSTEM_MODULE;
}

function sanitizeSavedUrl(raw) {
  if (!raw) return '';
  let url = String(raw).trim();
  if (url.startsWith('/proxy/bei-mrp')) url = url.replace('/proxy/bei-mrp', 'http://www.bei.pt/mrp');
  if (url.startsWith('/proxy/bei-dms')) url = url.replace('/proxy/bei-dms', 'http://www.bei.pt/dms');
  if (url.startsWith('/proxy/bei-qms')) url = url.replace('/proxy/bei-qms', 'http://www.bei.pt/qms');
  return url;
}

function setModuleRegistry(modules) {
  const map = new Map();
  (modules || []).forEach(mod => {
    if (mod && mod.id && mod.id !== 'sys_notepad' && mod.id !== 'admin_control' && mod.id !== 'traffic_monitor') {
      const resolvedHtml = mod.htmlContent || IN_MEMORY_HTML_STORE[mod.id] || '';
      if (resolvedHtml) {
        IN_MEMORY_HTML_STORE[mod.id] = resolvedHtml;
        saveHtmlToIndexedDb(mod.id, resolvedHtml);
      }
      map.set(mod.id, {
        ...mod,
        htmlContent: resolvedHtml,
        file: sanitizeSavedUrl(mod.file)
      });
    }
  });
  MODULE_REGISTRY = Array.from(map.values());
  try {
    localStorage.setItem('entropy_modules_registry', JSON.stringify(MODULE_REGISTRY));
  } catch (e) {
    const compactList = MODULE_REGISTRY.map(m => ({
      ...m,
      htmlContent: m.htmlContent && m.htmlContent.length > 200000 ? '' : m.htmlContent
    }));
    try { localStorage.setItem('entropy_modules_registry', JSON.stringify(compactList)); } catch (e2) {}
  }
  rebuildModuleMetadata();
}

async function resolveModuleHtmlContent(moduleId) {
  const meta = MODULE_METADATA[moduleId];
  if (!meta) return '';

  if (meta.htmlContent && meta.htmlContent.trim()) return meta.htmlContent;
  if (IN_MEMORY_HTML_STORE[moduleId] && IN_MEMORY_HTML_STORE[moduleId].trim()) {
    meta.htmlContent = IN_MEMORY_HTML_STORE[moduleId];
    return meta.htmlContent;
  }

  const cachedHtml = await loadHtmlFromIndexedDb(moduleId);
  if (cachedHtml && cachedHtml.trim()) {
    IN_MEMORY_HTML_STORE[moduleId] = cachedHtml;
    meta.htmlContent = cachedHtml;
    return cachedHtml;
  }

  if (isFirebaseActive && fbDb) {
    try {
      const docSnap = await fbDb.collection('modules').doc(moduleId).get();
      if (docSnap.exists) {
        const data = docSnap.data() || {};
        if (data.htmlContent && data.htmlContent.trim()) {
          IN_MEMORY_HTML_STORE[moduleId] = data.htmlContent;
          meta.htmlContent = data.htmlContent;
          await saveHtmlToIndexedDb(moduleId, data.htmlContent);
          return data.htmlContent;
        }
        if (data.chunkCount && data.chunkCount > 0) {
          const chunkPromises = [];
          for (let i = 0; i < data.chunkCount; i++) {
            chunkPromises.push(fbDb.collection('module_html_chunks').doc(`${moduleId}_chunk_${i}`).get());
          }
          const chunkSnaps = await Promise.all(chunkPromises);
          const assembled = chunkSnaps
            .map(s => (s.exists ? (s.data().content || '') : ''))
            .join('');
          if (assembled.trim()) {
            IN_MEMORY_HTML_STORE[moduleId] = assembled;
            meta.htmlContent = assembled;
            await saveHtmlToIndexedDb(moduleId, assembled);
            return assembled;
          }
        }
      }
    } catch (err) {
      console.warn('[HTML Resolver] Firestore read fallback:', err);
    }
  }

  const resolvedUrl = formatModuleUrl(meta.file);
  if (resolvedUrl && resolvedUrl.startsWith('http')) {
    try {
      const resp = await fetch(resolvedUrl);
      if (resp.ok) {
        const fetchedText = await resp.text();
        if (fetchedText && fetchedText.trim()) {
          IN_MEMORY_HTML_STORE[moduleId] = fetchedText;
          meta.htmlContent = fetchedText;
          await saveHtmlToIndexedDb(moduleId, fetchedText);
          return fetchedText;
        }
      }
    } catch (fetchErr) {
      console.warn('[HTML Resolver] Storage URL fetch fallback:', fetchErr);
    }
  }

  return '';
}

let savedRegistryRaw = null;
try { savedRegistryRaw = JSON.parse(localStorage.getItem('entropy_modules_registry')); } catch (e) {}
setModuleRegistry(Array.isArray(savedRegistryRaw) ? savedRegistryRaw : []);

const DEFAULT_USERS = [
  {
    username: 'higanbana',
    code: 'HIGANBANA',
    name: 'Administrator',
    role: 'admin',
    allowedModules: ['*'],
    pinnedModules: []
  },
  {
    username: 'admin',
    code: 'ADMIN',
    name: 'Super Administrator',
    role: 'admin',
    allowedModules: ['*'],
    pinnedModules: []
  }
];

let USERS_DATABASE = [];

function setUsersDatabase(users) {
  const map = new Map();
  (users || []).forEach(u => {
    if (u && u.username) {
      map.set(u.username.toLowerCase(), {
        ...u,
        allowedModules: Array.isArray(u.allowedModules) ? Array.from(new Set(u.allowedModules)) : [],
        pinnedModules: Array.isArray(u.pinnedModules) ? Array.from(new Set(u.pinnedModules)) : []
      });
    }
  });
  USERS_DATABASE = Array.from(map.values());
  try { localStorage.setItem('entropy_users_db', JSON.stringify(USERS_DATABASE)); } catch (e) {}
}

let savedUsersRaw = null;
try { savedUsersRaw = JSON.parse(localStorage.getItem('entropy_users_db')); } catch (e) {}
setUsersDatabase(Array.isArray(savedUsersRaw) ? savedUsersRaw : DEFAULT_USERS);

if (!USERS_DATABASE.some(u => u.code && u.code.toUpperCase() === 'HIGANBANA')) {
  USERS_DATABASE.unshift(DEFAULT_USERS[0]);
  setUsersDatabase(USERS_DATABASE);
}

let CURRENT_USER = null;

/* 4.1 FAVORIT / PINNED MODULES ENGINE */
function getPinnedStorageKey(username) {
  return `entropy_pinned_modules_${(username || 'guest').toLowerCase()}`;
}

function getPinnedModuleIds() {
  if (!CURRENT_USER) return [];
  let raw = [];
  if (Array.isArray(CURRENT_USER.pinnedModules) && CURRENT_USER.pinnedModules.length > 0) {
    raw = CURRENT_USER.pinnedModules;
  } else {
    try {
      const localRaw = JSON.parse(localStorage.getItem(getPinnedStorageKey(CURRENT_USER.username)));
      if (Array.isArray(localRaw)) raw = localRaw;
    } catch (e) {}
  }

  const seen = new Set();
  const valid = [];
  raw.forEach(id => {
    if (id && !seen.has(id) && MODULE_METADATA[id] && canUserAccessModule(CURRENT_USER, id)) {
      seen.add(id);
      valid.push(id);
    }
  });
  return valid;
}

function isModulePinned(moduleId) {
  return getPinnedModuleIds().includes(moduleId);
}

async function savePinnedModuleIds(ids) {
  if (!CURRENT_USER) return;
  const cleanIds = Array.from(new Set(ids)).filter(id => Boolean(MODULE_METADATA[id]) && canUserAccessModule(CURRENT_USER, id));
  CURRENT_USER.pinnedModules = cleanIds;

  try {
    localStorage.setItem(getPinnedStorageKey(CURRENT_USER.username), JSON.stringify(cleanIds));
  } catch (e) {}

  const updatedUsers = USERS_DATABASE.map(u =>
    u.username === CURRENT_USER.username ? { ...u, pinnedModules: cleanIds } : u
  );
  setUsersDatabase(updatedUsers);

  if (isFirebaseActive && fbDb) {
    try {
      await fbDb.collection('users').doc(CURRENT_USER.username).set({
        pinnedModules: cleanIds
      }, { merge: true });
    } catch (err) {
      console.warn('[Pinned Modules] Cloud sync warning:', err);
    }
  }
}

function togglePinModule(moduleId, event) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  if (!CURRENT_USER || !MODULE_METADATA[moduleId]) return;

  const current = getPinnedModuleIds();
  const exists = current.includes(moduleId);
  const next = exists ? current.filter(id => id !== moduleId) : [...current, moduleId];

  savePinnedModuleIds(next);
  renderLaunchpad();
  renderHomePinnedModules();
}

function launchModuleFromCard(mod) {
  if (!mod) return;
  if (mod.isAdminOnly) {
    openAdminPanel(mod.openAdminTab || 'users');
  } else if (mod.isNotepadModule) {
    openFloatingNotepad();
  } else {
    openModule(mod.id);
  }
}

function renderHomePinnedModules() {
  const container = document.getElementById('homePinnedContainer');
  const grid = document.getElementById('homePinnedGrid');
  const countBadge = document.getElementById('homePinnedCountBadge');
  if (!container || !grid) return;

  if (!CURRENT_USER) {
    grid.innerHTML = '';
    if (countBadge) countBadge.innerText = '0';
    return;
  }

  const pinnedIds = getPinnedModuleIds();
  const pinnedMods = pinnedIds.map(id => MODULE_METADATA[id]).filter(Boolean);
  if (countBadge) countBadge.innerText = String(pinnedMods.length);

  grid.innerHTML = '';
  if (pinnedMods.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-5 px-4 rounded-2xl border border-dashed border-slate-300/90 bg-white/60 text-center flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-slate-500">
        <i data-lucide="star" class="w-4 h-4 text-amber-500 shrink-0"></i>
        <span>Belum ada modul yang di-pin. Buka <strong>Menu Modul (E)</strong> lalu klik ikon ★ pada modul favorit Anda.</span>
      </div>
    `;
    safeCreateIcons();
    return;
  }

  pinnedMods.forEach(mod => {
    const card = document.createElement('div');
    // Compact card border box width (w-14 sm:w-[60px], p-0)
    card.className = 'home-pinned-card group relative p-0 m-0 rounded-2xl bg-transparent border-0 cursor-pointer flex flex-col items-center justify-start text-center transition duration-150 w-14 sm:w-[60px]';
    card.title = mod.title || '';
    card.onclick = () => launchModuleFromCard(mod);

    const iconBoxClass = getModuleIconContainerClass(
      mod,
      'w-12 h-12 sm:w-[52px] sm:h-[52px] aspect-square',
      'rounded-xl sm:rounded-2xl',
      'shadow-sm group-hover:scale-105 group-hover:shadow-md transition-transform'
    );

    card.innerHTML = `
      <div class="relative mb-1 flex items-center justify-center w-12 h-12 sm:w-[52px] sm:h-[52px]">
        <div class="${iconBoxClass}">
          ${renderIconHtml(mod, 'w-5 h-5 sm:w-6 sm:h-6')}
        </div>
        <button type="button" onclick="togglePinModule('${escapeHtml(mod.id)}', event)"
                title="Lepas Pin dari Favorit"
                class="pin-toggle-btn absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-100 hover:bg-rose-100 border border-amber-300 hover:border-rose-300 text-amber-600 hover:text-rose-600 flex items-center justify-center opacity-90 group-hover:opacity-100 shadow-2xs z-10">
          <i data-lucide="star" class="w-2.5 h-2.5 fill-current"></i>
        </button>
      </div>
      <span class="app-icon-bound-label font-semibold text-[9.5px] sm:text-[10px] text-slate-800 group-hover:text-sky-600 transition text-center">${escapeHtml(mod.title)}</span>
    `;
    grid.appendChild(card);
  });

  safeCreateIcons();
}

/* 5. REAL-TIME FIRESTORE SYNC LISTENERS */
function setupFirestoreRealtimeListeners() {
  if (!isFirebaseActive || !fbDb) return;

  fbDb.collection('users').onSnapshot((snapshot) => {
    if (!snapshot.empty) {
      const cloudUsers = [];
      snapshot.forEach(doc => { cloudUsers.push(doc.data()); });
      setUsersDatabase(cloudUsers);
      if (CURRENT_USER) {
        const refreshed = USERS_DATABASE.find(u => u.username === CURRENT_USER.username);
        if (refreshed) {
          const localPinned = getPinnedModuleIds();
          CURRENT_USER = {
            ...refreshed,
            pinnedModules: Array.isArray(refreshed.pinnedModules) && refreshed.pinnedModules.length > 0
              ? refreshed.pinnedModules
              : localPinned
          };
        }
      }
    } else {
      DEFAULT_USERS.forEach(user => {
        fbDb.collection('users').doc(user.username).set(user).catch(console.error);
      });
    }
    renderAdminUsersTable();
    renderAdminModulesTable();
    renderLaunchpad();
    renderHomePinnedModules();
  }, (error) => {
    console.warn("[Firebase Firestore] Users sync listener error:", error);
  });

  fbDb.collection('modules').onSnapshot((snapshot) => {
    if (!snapshot.empty) {
      const cloudModules = [];
      snapshot.forEach(doc => { cloudModules.push(doc.data()); });
      setModuleRegistry(cloudModules);
      renderAdminModulesTable();
      renderLaunchpad();
      renderHomePinnedModules();
      renderDockActiveTabs();
    }
  }, (error) => {
    console.warn("[Firebase Firestore] Modules sync listener error:", error);
  });

  fbDb.collection('settings').doc('branding').onSnapshot(async (docSnap) => {
    if (!docSnap.exists) return;
    const data = docSnap.data() || {};
    if (data.loginImage && data.loginImage !== currentBrandingState.loginImage) {
      currentBrandingState.loginImage = data.loginImage;
      await saveBrandingToIndexedDb('loginImage', data.loginImage);
      const loginEl = document.getElementById('loginBgImg');
      if (loginEl) {
        loginEl.src = data.loginImage;
        loginEl.classList.remove('hidden');
      }
    }
    if (data.homeImage && data.homeImage !== currentBrandingState.homeImage) {
      currentBrandingState.homeImage = data.homeImage;
      await saveBrandingToIndexedDb('homeImage', data.homeImage);
      const homeEl = document.getElementById('homeBgImg');
      if (homeEl) {
        homeEl.src = data.homeImage;
        homeEl.classList.remove('hidden');
      }
    }
    updateBrandingAdminUI();
  }, () => {});

  fbDb.collection('traffic_logs').onSnapshot((snapshot) => {
    if (!snapshot.empty) {
      const cloudLogs = [];
      snapshot.forEach(doc => { cloudLogs.push(doc.data()); });
      cloudLogs.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      const trimmed = cloudLogs.slice(0, 600);
      try { localStorage.setItem('entropy_traffic_logs', JSON.stringify(trimmed)); } catch (e) {}
      const trafficTab = document.getElementById('adminTabContentTraffic');
      if (trafficTab && !trafficTab.classList.contains('hidden')) {
        renderTrafficMonitoringAnalytics();
      }
    }
  }, () => {});
}

/* 6. HELPER IKON (FULL-PICTURE 1:1 ROUNDED SQUARE BORDERLESS + AUTO PLACEHOLDER LOGO BY APP NAME) */
function isImageIcon(iconStr) {
  if (!iconStr) return false;
  return iconStr.startsWith('http') || 
         iconStr.startsWith('blob:') || 
         iconStr.startsWith('data:') || 
         iconStr.startsWith('assets/') || 
         iconStr.startsWith('modules/') || 
         iconStr.startsWith('./') || 
         /\.(webp|png|jpg|jpeg|svg)(\?.*)?$/i.test(iconStr);
}

const AUTO_MODULE_GRADIENTS = [
  'bg-gradient-to-tr from-sky-600 via-blue-600 to-indigo-500',
  'bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-400',
  'bg-gradient-to-tr from-violet-600 via-purple-600 to-fuchsia-500',
  'bg-gradient-to-tr from-rose-600 via-pink-500 to-orange-400',
  'bg-gradient-to-tr from-amber-500 via-orange-500 to-red-500',
  'bg-gradient-to-tr from-cyan-600 via-sky-500 to-blue-500',
  'bg-gradient-to-tr from-indigo-600 via-violet-600 to-purple-500',
  'bg-gradient-to-tr from-teal-600 via-emerald-500 to-lime-500',
  'bg-gradient-to-tr from-fuchsia-600 via-pink-600 to-rose-500',
  'bg-gradient-to-tr from-blue-700 via-indigo-600 to-sky-500',
  'bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-400',
  'bg-gradient-to-tr from-purple-700 via-fuchsia-600 to-pink-500',
  'bg-gradient-to-tr from-green-600 via-emerald-500 to-teal-400',
  'bg-gradient-to-tr from-red-600 via-rose-500 to-pink-500',
  'bg-gradient-to-tr from-slate-800 via-indigo-900 to-sky-700',
  'bg-gradient-to-tr from-lime-600 via-green-500 to-emerald-500',
  'bg-gradient-to-tr from-pink-600 via-rose-500 to-amber-400',
  'bg-gradient-to-tr from-sky-700 via-cyan-600 to-teal-400',
  'bg-gradient-to-tr from-violet-700 via-indigo-600 to-blue-500',
  'bg-gradient-to-tr from-amber-600 via-yellow-500 to-lime-500',
  'bg-gradient-to-tr from-teal-700 via-cyan-600 to-sky-400',
  'bg-gradient-to-tr from-rose-700 via-red-600 to-orange-500',
  'bg-gradient-to-tr from-indigo-700 via-blue-600 to-cyan-400',
  'bg-gradient-to-tr from-emerald-700 via-green-600 to-lime-400'
];

const AUTO_LUCIDE_ICONS = [
  'layers', 'cpu', 'compass', 'sparkles', 'zap', 'globe', 'database', 'bar-chart-3',
  'briefcase', 'clipboard-check', 'folder-kanban', 'pie-chart', 'rocket', 'sliders',
  'terminal', 'trending-up', 'wallet', 'workflow', 'award', 'book-open', 'calendar',
  'cloud', 'code-2', 'credit-card', 'file-text', 'gauge', 'gem', 'hard-drive',
  'hexagon', 'landmark', 'layout-grid', 'package', 'puzzle', 'radar', 'server',
  'shield', 'shopping-bag', 'target', 'truck', 'users'
];

function computeModuleHash(seedStr) {
  const str = String(seedStr || 'modul').trim().toLowerCase();
  let h1 = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h1 ^= str.charCodeAt(i);
    h1 = Math.imul(h1, 16777619);
  }
  return Math.abs(h1);
}

function getAutoModuleGradient(mod) {
  const isSysModule = Boolean(mod && mod.id && String(mod.id).startsWith('_sys_'));
  if (isSysModule && mod.gradient) {
    return mod.gradient;
  }
  const seed = `${mod?.id || ''}::${mod?.title || 'Aplikasi'}`;
  const hash = computeModuleHash(seed);
  return AUTO_MODULE_GRADIENTS[hash % AUTO_MODULE_GRADIENTS.length];
}

function getAutoModuleLucideIcon(mod) {
  if (mod && mod.icon && !isImageIcon(mod.icon) && mod.icon !== 'box') {
    return mod.icon;
  }
  const text = `${mod?.title || ''} ${mod?.tag || ''} ${mod?.id || ''}`.toLowerCase();
  if (/keuangan|uang|biaya|kas|pajak|invoice|billing|harga|budget|kalkulator|finansial|payroll|gaji/.test(text)) return 'wallet';
  if (/laporan|report|rekap|grafik|statistik|analitik|dashboard|chart|kpi|performa/.test(text)) return 'bar-chart-3';
  if (/sheet|spreadsheet|tabel|excel|matrix|data/.test(text)) return 'table-2';
  if (/surat|dokumen|arsip|file|pdf|berkas|kontrak|form|nota|memo/.test(text)) return 'file-text';
  if (/jadwal|kalender|agenda|shift|absensi|cuti|waktu|timeline/.test(text)) return 'calendar-clock';
  if (/stok|gudang|barang|inventori|inventory|logistik|aset|produk|material|fg|raw/.test(text)) return 'package';
  if (/karyawan|pegawai|hrd|sdm|user|member|tim|siswa|operator|personel/.test(text)) return 'users';
  if (/peta|lokasi|wilayah|cabang|gps|rute|tracking|kirim|ekspedisi|kurir/.test(text)) return 'truck';
  if (/pesan|chat|wa|kontak|email|pengumuman|notifikasi|komunikasi/.test(text)) return 'message-square';
  if (/qc|quality|inspeksi|cek|audit|standar|iso|sop|tugas|proyek|kerja|kanban/.test(text)) return 'clipboard-check';
  if (/produksi|mesin|line|pabrik|manufaktur|assembly|maintenance|teknik/.test(text)) return 'cpu';
  if (/toko|jual|beli|order|pos|kasir|transaksi|sales|commerce|po/.test(text)) return 'shopping-bag';
  if (/keamanan|akses|password|izin|proteksi/.test(text)) return 'shield';

  const seed = `${mod?.title || ''}::${mod?.id || 'Aplikasi'}`;
  const hash = computeModuleHash(seed);
  return AUTO_LUCIDE_ICONS[hash % AUTO_LUCIDE_ICONS.length];
}

function getModuleIconContainerClass(mod, baseSizeClass, radiusClass, extraClass = '') {
  const hasCustomPhoto = isImageIcon(mod?.icon);
  const bgClass = hasCustomPhoto ? 'bg-slate-100' : getAutoModuleGradient(mod);
  return `${baseSizeClass} ${radiusClass} ${bgClass} flex items-center justify-center text-white overflow-hidden border-0 p-0 ${extraClass}`;
}

function renderIconHtml(mod, vectorSizeClass = 'w-7 h-7') {
  const lucideIcon = getAutoModuleLucideIcon(mod);
  if (isImageIcon(mod?.icon)) {
    return `<img src="${escapeHtml(mod.icon)}" alt="${escapeHtml(mod.title || 'Modul')}" class="w-full h-full aspect-square object-cover block border-0 m-0 p-0" />`;
  }
  return `<i data-lucide="${escapeHtml(lucideIcon)}" class="${vectorSizeClass} text-white drop-shadow-xs"></i>`;
}

function processImageToSquareDataUrl(file, targetSize = 256) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = targetSize;
        canvas.height = targetSize;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(ev.target.result);
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

        const isPngOrSvg = file.type === 'image/png' || file.type === 'image/svg+xml' || file.type === 'image/webp';
        const outputMime = isPngOrSvg ? 'image/webp' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(outputMime, 0.9);
        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Gagal memproses gambar'));
      img.src = ev.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.readAsDataURL(file);
  });
}

/* 7. HAK AKSES PENGGUNA */
function canUserAccessModule(user, moduleId) {
  if (!user) return false;
  if (moduleId === SYSTEM_NOTEPAD_MODULE.id) return true;
  if (moduleId === ADMIN_SYSTEM_MODULE.id || moduleId === ADMIN_TRAFFIC_MODULE.id) return user.role === 'admin';
  if (user.role === 'admin') return true;
  if (Array.isArray(user.allowedModules) && user.allowedModules.includes('*')) return true;
  return Array.isArray(user.allowedModules) && user.allowedModules.includes(moduleId);
}

function getUserAccessibleModules() {
  if (!CURRENT_USER) return [];
  const seen = new Set();
  const list = [];

  list.push(SYSTEM_NOTEPAD_MODULE);
  seen.add(SYSTEM_NOTEPAD_MODULE.id);

  MODULE_REGISTRY.forEach(mod => {
    if (mod && mod.id && !seen.has(mod.id) && canUserAccessModule(CURRENT_USER, mod.id)) {
      seen.add(mod.id);
      list.push(mod);
    }
  });

  if (CURRENT_USER.role === 'admin') {
    if (!seen.has(ADMIN_TRAFFIC_MODULE.id)) {
      list.push(ADMIN_TRAFFIC_MODULE);
      seen.add(ADMIN_TRAFFIC_MODULE.id);
    }
    if (!seen.has(ADMIN_SYSTEM_MODULE.id)) {
      list.push(ADMIN_SYSTEM_MODULE);
      seen.add(ADMIN_SYSTEM_MODULE.id);
    }
  }

  return list;
}

/* 7.1 URL FORMATTER & HTTP DETECTION */
function isHttpProtocolUrl(rawUrl) {
  if (!rawUrl) return false;
  return String(rawUrl).trim().toLowerCase().startsWith('http://');
}

function formatModuleUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'blm') return 'about:blank';
  let url = sanitizeSavedUrl(rawUrl);

  if (url.includes('docs.google.com/spreadsheets')) {
    try {
      const u = new URL(url);
      if (u.searchParams.get('rm') === 'minimal') {
        u.searchParams.delete('rm');
      }
      return u.toString();
    } catch (e) {
      return url;
    }
  }

  return url;
}

/* 8. TRANSPARENT NATIVE STATE DB BRIDGE & TRAFFIC MONITORING ANALYTICS */
window.addEventListener('message', (event) => {
  if (!event.data || typeof event.data !== 'object') return;
  const { action, type, moduleId, stateKey, payload } = event.data;
  const cmd = action || type;
  
  if (cmd === 'ENTROPY_SAVE_STATE' && moduleId) {
    try {
      const storageKey = `entropy_mod_state_${moduleId}_${stateKey || 'default'}`;
      localStorage.setItem(storageKey, JSON.stringify(payload));
      if (event.source && typeof event.source.postMessage === 'function') {
        event.source.postMessage({ action: 'ENTROPY_STATE_SAVED', type: 'ENTROPY_STATE_SAVED', success: true }, '*');
      }
    } catch(e) {}
  }

  if (cmd === 'ENTROPY_GET_STATE' && moduleId) {
    try {
      const storageKey = `entropy_mod_state_${moduleId}_${stateKey || 'default'}`;
      const raw = localStorage.getItem(storageKey);
      const data = raw ? JSON.parse(raw) : null;
      if (event.source && typeof event.source.postMessage === 'function') {
        event.source.postMessage({ action: 'ENTROPY_STATE_RESTORED', type: 'ENTROPY_STATE_RESTORED', payload: data }, '*');
      }
    } catch(e) {}
  }
});

function getTrafficLogs() {
  try {
    const parsed = JSON.parse(localStorage.getItem('entropy_traffic_logs'));
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveTrafficEvent(eventObj) {
  const logs = getTrafficLogs();
  logs.unshift(eventObj);
  if (logs.length > 600) logs.length = 600;
  try { localStorage.setItem('entropy_traffic_logs', JSON.stringify(logs)); } catch (e) {}

  if (isFirebaseActive && fbDb && eventObj.id) {
    fbDb.collection('traffic_logs').doc(eventObj.id).set(eventObj).catch(() => {});
  }
}

function recordUserSessionHeartbeat(eventType = 'login') {
  if (!CURRENT_USER) return;
  const now = new Date();
  const minutesOfDay = now.getHours() * 60 + now.getMinutes();
  const entry = {
    id: `trf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    eventType,
    username: CURRENT_USER.username,
    userName: CURRENT_USER.name,
    userRole: CURRENT_USER.role,
    moduleId: eventType === 'login' ? '_session_login' : '',
    moduleTitle: eventType === 'login' ? 'Login Sesi Workspace' : '',
    timestamp: now.getTime(),
    minutesOfDay,
    timeStr: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    dateStr: now.toLocaleDateString('id-ID')
  };
  saveTrafficEvent(entry);
}

function recordModuleVisit(moduleId) {
  if (!moduleId || moduleId === 'admin_control' || moduleId === 'traffic_monitor') return;
  logActivityHistory(moduleId);

  if (!CURRENT_USER) return;
  const meta = MODULE_METADATA[moduleId];
  const now = new Date();
  const minutesOfDay = now.getHours() * 60 + now.getMinutes();

  saveTrafficEvent({
    id: `trf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    eventType: 'module_open',
    username: CURRENT_USER.username,
    userName: CURRENT_USER.name,
    userRole: CURRENT_USER.role,
    moduleId,
    moduleTitle: meta ? meta.title : moduleId,
    timestamp: now.getTime(),
    minutesOfDay,
    timeStr: now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    dateStr: now.toLocaleDateString('id-ID')
  });
}

function formatMinutesToHHMM(totalMinutes) {
  const clamped = Math.max(0, Math.min(1439, Math.round(totalMinutes)));
  const hh = String(Math.floor(clamped / 60)).padStart(2, '0');
  const mm = String(clamped % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

function renderTrafficMonitoringAnalytics() {
  const tbody = document.getElementById('adminTrafficTableBody');
  const totalVisitsEl = document.getElementById('trafficStatTotalVisits');
  const topUserEl = document.getElementById('trafficStatTopUser');
  const topModuleEl = document.getElementById('trafficStatTopModule');
  if (!tbody) return;

  const allLogs = getTrafficLogs();
  const moduleLogs = allLogs.filter(l => l.eventType === 'module_open' || (l.moduleId && !l.moduleId.startsWith('_')));

  if (totalVisitsEl) totalVisitsEl.innerText = moduleLogs.length.toLocaleString('id-ID');

  const globalModCounts = {};
  moduleLogs.forEach(l => {
    const key = l.moduleTitle || l.moduleId || 'Unknown';
    globalModCounts[key] = (globalModCounts[key] || 0) + 1;
  });
  const sortedGlobalMods = Object.entries(globalModCounts).sort((a, b) => b[1] - a[1]);
  if (topModuleEl) {
    topModuleEl.innerText = sortedGlobalMods.length > 0
      ? `${sortedGlobalMods[0][0]} (${sortedGlobalMods[0][1]}x)`
      : 'Belum ada data';
  }

  const userStatsMap = {};
  USERS_DATABASE.forEach(u => {
    userStatsMap[u.username] = {
      username: u.username,
      name: u.name,
      role: u.role,
      moduleOpens: 0,
      modCounts: {},
      minutesList: [],
      lastTimestamp: 0,
      lastTimeLabel: '-'
    };
  });

  allLogs.forEach(log => {
    const uname = (log.username || 'unknown').toLowerCase();
    if (!userStatsMap[uname]) {
      userStatsMap[uname] = {
        username: uname,
        name: log.userName || uname,
        role: log.userRole || 'user',
        moduleOpens: 0,
        modCounts: {},
        minutesList: [],
        lastTimestamp: 0,
        lastTimeLabel: '-'
      };
    }
    const st = userStatsMap[uname];
    if (typeof log.minutesOfDay === 'number') {
      st.minutesList.push(log.minutesOfDay);
    }
    if ((log.timestamp || 0) > st.lastTimestamp) {
      st.lastTimestamp = log.timestamp || 0;
      st.lastTimeLabel = `${log.dateStr || ''} ${log.timeStr || ''}`.trim();
    }
    if (log.eventType === 'module_open' || (log.moduleId && !log.moduleId.startsWith('_'))) {
      st.moduleOpens += 1;
      const mName = log.moduleTitle || log.moduleId;
      st.modCounts[mName] = (st.modCounts[mName] || 0) + 1;
    }
  });

  const rankedUsers = Object.values(userStatsMap).sort((a, b) => b.moduleOpens - a.moduleOpens);

  if (topUserEl) {
    const activeTop = rankedUsers.find(u => u.moduleOpens > 0);
    topUserEl.innerText = activeTop ? `${activeTop.name} (${activeTop.moduleOpens}x)` : 'Belum ada data';
  }

  const searchInput = document.getElementById('adminTrafficSearchInput');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const filteredRankedUsers = query
    ? rankedUsers.filter(st => {
        const modNames = Object.keys(st.modCounts).join(' ').toLowerCase();
        return (
          (st.name || '').toLowerCase().includes(query) ||
          (st.username || '').toLowerCase().includes(query) ||
          modNames.includes(query)
        );
      })
    : rankedUsers;

  if (filteredRankedUsers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-10 text-center text-slate-400 text-xs">${query ? 'Tidak ada rekaman traffic yang sesuai pencarian.' : 'Belum ada rekaman traffic pengguna.'}</td></tr>`;
    return;
  }

  tbody.innerHTML = filteredRankedUsers.map((st, idx) => {
    const topMods = Object.entries(st.modCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const modsSummaryHtml = topMods.length > 0
      ? `<div class="space-y-1">${topMods.map(([mTitle, cnt]) => `<div class="text-xs text-slate-700 leading-relaxed flex items-center justify-between gap-3 max-w-xs"><span class="truncate">${escapeHtml(mTitle)}</span><span class="font-mono tabular-nums text-slate-500 shrink-0">${cnt}x</span></div>`).join('')}</div>`
      : '<span class="text-slate-400 italic text-xs">Belum membuka modul</span>';

    let activeHoursText = '<span class="text-slate-400 italic text-xs">Belum tercatat</span>';
    if (st.minutesList.length > 0) {
      const minM = Math.min(...st.minutesList);
      const maxM = Math.max(...st.minutesList);
      const rangeLabel = minM === maxM
        ? `Pukul ${formatMinutesToHHMM(minM)} WIB`
        : `${formatMinutesToHHMM(minM)} – ${formatMinutesToHHMM(maxM)} WIB`;
      activeHoursText = `<span class="inline-flex items-center gap-1.5 font-mono tabular-nums text-xs font-medium text-emerald-700"><i data-lucide="clock" class="w-3.5 h-3.5 shrink-0"></i><span>${rangeLabel}</span></span>`;
    }

    const rankMarker = idx === 0 && !query && st.moduleOpens > 0
      ? '<span class="text-xs font-semibold text-amber-700">· #1 Teraktif</span>'
      : '';

    return `
      <tr class="hover:bg-slate-50/90 transition">
        <td class="px-5 py-4 align-top">
          <div class="font-semibold text-slate-900 text-[13px] leading-snug">${escapeHtml(st.name)}</div>
          <div class="text-xs text-slate-500 font-mono mt-1 flex items-center gap-1.5 flex-wrap">
            <span>@${escapeHtml(st.username)}</span>
            <span aria-hidden="true">·</span>
            <span>${escapeHtml(st.role).toUpperCase()}</span>
            ${rankMarker}
          </div>
        </td>
        <td class="px-5 py-4 align-top whitespace-nowrap">
          <span class="font-mono tabular-nums font-semibold text-xs ${st.moduleOpens > 0 ? 'text-slate-900' : 'text-slate-400'}">
            ${st.moduleOpens}x Buka
          </span>
        </td>
        <td class="px-5 py-4 align-top">${modsSummaryHtml}</td>
        <td class="px-5 py-4 align-top whitespace-nowrap">${activeHoursText}</td>
        <td class="px-5 py-4 align-top text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">${escapeHtml(st.lastTimeLabel)}</td>
      </tr>
    `;
  }).join('');

  safeCreateIcons();
}

function clearTrafficAnalyticsHistory() {
  showSystemConfirm(
    'Reset Log Traffic Monitoring?',
    'Seluruh riwayat statistik pembukaan modul dan jam aktif user akan dikosongkan.',
    () => {
      localStorage.removeItem('entropy_traffic_logs');
      renderTrafficMonitoringAnalytics();
      showSystemNotice('Log Traffic Direset', 'Data traffic monitoring berhasil dikosongkan.', true);
    }
  );
}

function logActivityHistory(moduleId) {
  const meta = MODULE_METADATA[moduleId];
  if (!meta) return;
  let history = [];
  try { history = JSON.parse(localStorage.getItem('entropy_activity_history')) || []; } catch(e) {}
  history.unshift({
    id: moduleId,
    title: meta.title,
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    date: new Date().toLocaleDateString('id-ID'),
    user: CURRENT_USER ? CURRENT_USER.name : 'Unknown'
  });
  if (history.length > 50) history.pop();
  try { localStorage.setItem('entropy_activity_history', JSON.stringify(history)); } catch(e) {}
}

function toggleHistoryDrawer() {
  const drawer = document.getElementById('historyDrawer');
  if (!drawer) return;
  const isHidden = drawer.classList.contains('hidden');
  if (isHidden) {
    renderHistoryList();
    drawer.classList.remove('hidden');
    requestAnimationFrame(() => drawer.classList.remove('translate-x-full'));
  } else {
    drawer.classList.add('translate-x-full');
    setTimeout(() => drawer.classList.add('hidden'), 300);
  }
}

function renderHistoryList() {
  const container = document.getElementById('historyListContainer');
  if (!container) return;
  container.innerHTML = '';
  let history = [];
  try { history = JSON.parse(localStorage.getItem('entropy_activity_history')) || []; } catch(e) {}
  if (history.length === 0) {
    container.innerHTML = '<div class="text-center py-10 text-xs text-slate-400">Belum ada riwayat pembukaan modul.</div>';
    return;
  }
  history.forEach(item => {
    const row = document.createElement('div');
    row.className = 'p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs cursor-pointer hover:bg-sky-50/50 transition';
    row.onclick = () => {
      openModule(item.id);
      toggleHistoryDrawer();
    };
    row.innerHTML = `
      <div class="truncate">
        <h5 class="font-bold text-slate-800 truncate">${escapeHtml(item.title)}</h5>
        <span class="text-[10px] text-slate-400">Oleh ${escapeHtml(item.user)}</span>
      </div>
      <div class="text-right shrink-0">
        <span class="text-[10px] font-mono text-slate-500">${escapeHtml(item.time)}</span>
        <span class="block text-[9px] text-slate-400">${escapeHtml(item.date)}</span>
      </div>
    `;
    container.appendChild(row);
  });
}

function clearHistoryLog() {
  localStorage.removeItem('entropy_activity_history');
  renderHistoryList();
  showSystemNotice('Riwayat Dibersihkan', 'Semua catatan log pembukaan modul telah dihapus.', true);
}

/* 10. LOGIN STAGES & AUTENTIKASI */
function showLoginModalStage() {
  document.getElementById('loginWelcomeStage').classList.add('hidden');
  const modal = document.getElementById('loginModalStage');
  modal.classList.remove('hidden');
  const input = document.getElementById('loginUniqueCode');
  if (input) {
    input.value = '';
    input.focus();
  }
  document.getElementById('loginErrorMsg').classList.add('hidden');
  safeCreateIcons();
}

function hideLoginModalStage() {
  document.getElementById('loginModalStage').classList.add('hidden');
  document.getElementById('loginWelcomeStage').classList.remove('hidden');
}

function triggerLoginShake() {
  const card = document.getElementById('loginCard');
  if (!card) return;
  card.classList.remove('animate-shake');
  void card.offsetWidth;
  card.classList.add('animate-shake');
}

function handleUniqueCodeLogin(e) {
  if (e) e.preventDefault();
  const codeInput = document.getElementById('loginUniqueCode').value.trim();
  const errorEl = document.getElementById('loginErrorMsg');
  const errorTextEl = document.getElementById('loginErrorMsgText');
  if (!codeInput) return;

  const foundUser = USERS_DATABASE.find(u => 
    (u.code && u.code.toLowerCase() === codeInput.toLowerCase()) ||
    (u.username && u.username.toLowerCase() === codeInput.toLowerCase())
  );

  if (!foundUser) {
    if (errorTextEl) errorTextEl.innerText = `Kode akun "${codeInput}" tidak terdaftar.`;
    errorEl.classList.remove('hidden');
    triggerLoginShake();
    return;
  }

  CURRENT_USER = foundUser;
  recordUserSessionHeartbeat('login');
  onLoginSuccess();
}

function onLoginSuccess() {
  document.getElementById('dockUserNameDisplay').innerText = CURRENT_USER.name;
  const radialUserEl = document.getElementById('radialUserNameDisplay');
  if (radialUserEl) radialUserEl.innerText = CURRENT_USER.name;
  const roleBadge = document.getElementById('dockUserRoleBadge');
  if (CURRENT_USER.role === 'admin') {
    roleBadge.innerText = 'ADMIN';
    roleBadge.className = 'text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-amber-100 text-amber-700';
  } else {
    roleBadge.innerText = 'USER';
    roleBadge.className = 'text-[9px] px-1.5 py-0.2 rounded-full font-bold bg-sky-100 text-sky-700';
  }

  document.getElementById('loginOverlay').classList.add('hidden');

  const transitionOverlay = document.getElementById('welcomeTransitionOverlay');
  const transitionBox = document.getElementById('welcomeTransitionBox');
  const welcomeUserText = document.getElementById('welcomeUserNameText');

  if (welcomeUserText) {
    welcomeUserText.innerText = CURRENT_USER.name || 'User';
  }

  if (transitionOverlay && transitionBox) {
    transitionOverlay.classList.remove('hidden');
    requestAnimationFrame(() => {
      transitionOverlay.classList.remove('opacity-0');
      transitionBox.classList.remove('scale-95');
      transitionBox.classList.add('scale-100');
    });

    setTimeout(() => {
      transitionOverlay.classList.add('opacity-0');
      transitionBox.classList.add('scale-105');
      
      setTimeout(() => {
        transitionOverlay.classList.add('hidden');
        transitionBox.classList.remove('scale-100', 'scale-105');
        transitionBox.classList.add('scale-95');
        
        isDockHidden = false;
        syncActiveDockVisibility();
        const homeImg = document.getElementById('homeBgImg');
        if (homeImg) {
          homeImg.classList.remove('cinematic-img');
          void homeImg.offsetWidth;
          homeImg.classList.add('cinematic-img');
        }
      }, 700);
    }, 1500);
  } else {
    isDockHidden = false;
    syncActiveDockVisibility();
  }

  renderLaunchpad();
  renderHomePinnedModules();
  renderDockActiveTabs();
  updateHeaderStatus();
  updateZoomDisplay();
  safeCreateIcons();
}

/* 11. LOGOUT */
function showLogoutConfirm() {
  const modal = document.getElementById('logoutConfirmModal');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function cancelLogout() {
  const modal = document.getElementById('logoutConfirmModal');
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 200);
}

function confirmLogout() {
  cancelLogout();
  if (CURRENT_USER) {
    recordUserSessionHeartbeat('logout');
  }
  const tabsToClose = [...activeTabs];
  tabsToClose.forEach(id => {
    const wrapper = document.getElementById(`wrapper-${id}`);
    if (wrapper) wrapper.remove();
    if (activeBlobUrlsMap[id]) {
      try { URL.revokeObjectURL(activeBlobUrlsMap[id]); } catch (e) {}
      delete activeBlobUrlsMap[id];
    }
  });
  activeTabs = [];
  currentActiveTabId = null;
  CURRENT_USER = null;
  closeFloatingNotepad();

  document.getElementById('emptyWorkspaceState').classList.remove('hidden');
  document.getElementById('headerExternalEditContainer').classList.add('hidden');
  document.getElementById('headerExternalOpenContainer').classList.add('hidden');
  updateHeaderStatus();
  updateZoomDisplay();
  renderHomePinnedModules();
  
  isDockHidden = false;
  document.getElementById('mainAppHeader')?.classList.remove('hidden');
  document.getElementById('macDock')?.classList.add('hidden');
  document.getElementById('dockPullTab')?.classList.add('hidden');
  hideLoginModalStage();
  document.getElementById('loginOverlay').classList.remove('hidden');
  renderDockActiveTabs();
}

/* 12. MINIMIZE TO HOME, ALWAYS-ON OPEN IN NEW TAB & HEADER STATUS */
function minimizeToHome() {
  activeTabs.forEach(id => {
    const wrapper = document.getElementById(`wrapper-${id}`);
    if (wrapper) wrapper.classList.add('hidden');
  });
  currentActiveTabId = null;
  document.getElementById('emptyWorkspaceState').classList.remove('hidden');
  document.getElementById('headerExternalEditContainer').classList.add('hidden');
  document.getElementById('headerExternalOpenContainer').classList.add('hidden');
  updateHeaderStatus();
  renderDockActiveTabs();
  renderHomePinnedModules();
  updateZoomDisplay();
}

async function openModuleInNewTabById(moduleId) {
  const meta = MODULE_METADATA[moduleId];
  if (!meta) return;

  const isUploadedHtml = meta.sourceType === 'html' || Boolean(meta.htmlContent) || Boolean(IN_MEMORY_HTML_STORE[moduleId]);
  if (isUploadedHtml) {
    if (activeBlobUrlsMap[moduleId]) {
      window.open(activeBlobUrlsMap[moduleId], '_blank', 'noopener,noreferrer');
      return;
    }
    const htmlSource = await resolveModuleHtmlContent(moduleId);
    if (htmlSource) {
      const blob = new Blob([htmlSource], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      activeBlobUrlsMap[moduleId] = blobUrl;
      window.open(blobUrl, '_blank', 'noopener,noreferrer');
      return;
    }
  }

  const rawTarget = sanitizeSavedUrl(meta.file);
  if (rawTarget && rawTarget !== 'blm' && rawTarget !== 'about:blank') {
    window.open(rawTarget, '_blank', 'noopener,noreferrer');
  } else {
    showSystemNotice('Tautan Tidak Tersedia', 'Modul ini belum memiliki URL eksternal atau konten HTML yang valid.');
  }
}

function openActiveModuleInNewTab() {
  if (!currentActiveTabId) return;
  openModuleInNewTabById(currentActiveTabId);
}

function updateHeaderStatus() {
  const dot = document.getElementById('headerModuleStatusDot');
  const title = document.getElementById('headerActiveModuleTitle');
  const editContainer = document.getElementById('headerExternalEditContainer');
  const editLink = document.getElementById('headerExternalEditLink');
  const openContainer = document.getElementById('headerExternalOpenContainer');

  if (!currentActiveTabId) {
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-slate-400';
    if (title) title.innerText = 'Workspace Home';
    if (editContainer) editContainer.classList.add('hidden');
    if (openContainer) openContainer.classList.add('hidden');
    return;
  }

  const meta = MODULE_METADATA[currentActiveTabId];
  if (meta) {
    if (dot) dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
    if (title) title.innerText = meta.title;

    if (openContainer) openContainer.classList.remove('hidden');

    if (meta.showEditButton === true && meta.file && meta.file !== 'blm') {
      if (editLink) editLink.href = meta.file;
      if (editContainer) editContainer.classList.remove('hidden');
    } else {
      if (editContainer) editContainer.classList.add('hidden');
    }
  }
}

/* 13. INDEPENDENT PER-TAB ZOOM SYSTEM */
const tabZoomLevels = {};

function getActiveTabZoom(moduleId) {
  return tabZoomLevels[moduleId] || 1.0;
}

function zoomActiveTab(delta) {
  if (!currentActiveTabId) return;
  const current = getActiveTabZoom(currentActiveTabId);
  setTabZoom(currentActiveTabId, current + delta);
}

function resetActiveTabZoom() {
  if (!currentActiveTabId) return;
  setTabZoom(currentActiveTabId, 1.0);
}

function setTabZoom(moduleId, level) {
  level = Math.max(0.5, Math.min(2.0, Math.round(level * 10) / 10));
  tabZoomLevels[moduleId] = level;
  const frame = document.getElementById(`frame-${moduleId}`);
  if (frame) {
    frame.style.transformOrigin = 'top left';
    frame.style.transform = `scale(${level})`;
    frame.style.width = `${(100 / level).toFixed(2)}%`;
    frame.style.height = `${(100 / level).toFixed(2)}%`;
  }
  updateZoomDisplay();
}

function updateZoomDisplay() {
  const badge = document.getElementById('headerZoomBadge');
  const controls = document.getElementById('headerZoomControls');
  if (!currentActiveTabId) {
    if (controls) controls.classList.add('opacity-40', 'pointer-events-none');
    if (badge) badge.innerText = '100%';
    return;
  }
  if (controls) controls.classList.remove('opacity-40', 'pointer-events-none');
  const z = getActiveTabZoom(currentActiveTabId);
  if (badge) badge.innerText = `${Math.round(z * 100)}%`;
}

/* 14. REFRESH TAB */
async function refreshTab(moduleId) {
  if (!moduleId) return;
  const wrapper = document.getElementById(`wrapper-${moduleId}`);
  if (wrapper) {
    wrapper.remove();
    if (activeBlobUrlsMap[moduleId]) {
      try { URL.revokeObjectURL(activeBlobUrlsMap[moduleId]); } catch (e) {}
      delete activeBlobUrlsMap[moduleId];
    }
    await createModuleIframe(moduleId);
    if (currentActiveTabId === moduleId) {
      switchToTab(moduleId);
    } else {
      document.getElementById(`wrapper-${moduleId}`)?.classList.add('hidden');
    }
  }
}

function refreshCurrentTab() {
  if (currentActiveTabId) {
    refreshTab(currentActiveTabId);
  } else if (activeTabs.length > 0) {
    refreshTab(activeTabs[0]);
  }
}

/* 15. FLOATING QUICK NOTEPAD */
let isNotepadPinned = false;
let isNotepadFolded = false;
let isNotepadActiveInDock = false;
let savedNotepadHeight = '430px';

function initNotepadStorage() {
  const textarea = document.getElementById('notepadTextarea');
  const saved = localStorage.getItem('entropy_notepad_content');
  if (textarea) {
    textarea.value = saved !== null ? saved : `# ENTROPY Operational Notes\nTanggal: ${new Date().toLocaleDateString('id-ID')}\n\nCatatan Kerja & Serah Terima:\n- [ ] Pengecekan Material & WIP\n- [ ] Verifikasi Mesin Line\n- [ ] Update Target Output`;
    updateNotepadCounter();
  }
}

function openFloatingNotepad() {
  const win = document.getElementById('floatingNotepadWindow');
  if (!win) return;
  isNotepadActiveInDock = true;
  win.classList.remove('hidden');
  initNotepadStorage();
  renderDockActiveTabs();
  safeCreateIcons();
  setTimeout(() => document.getElementById('notepadTextarea')?.focus(), 50);
}

function closeFloatingNotepad() {
  const win = document.getElementById('floatingNotepadWindow');
  if (win) win.classList.add('hidden');
  isNotepadActiveInDock = false;
  renderDockActiveTabs();
}

function toggleFloatingNotepad() {
  const win = document.getElementById('floatingNotepadWindow');
  if (!win) return;
  if (win.classList.contains('hidden')) openFloatingNotepad();
  else closeFloatingNotepad();
}

function togglePinNotepad() {
  isNotepadPinned = !isNotepadPinned;
  const win = document.getElementById('floatingNotepadWindow');
  const pinBtn = document.getElementById('notepadPinBtn');
  if (isNotepadPinned) {
    win.classList.remove('z-40');
    win.classList.add('z-[70]', 'ring-2', 'ring-amber-500/40');
    pinBtn.className = 'w-6 h-6 rounded-lg text-amber-700 bg-amber-100 flex items-center justify-center transition';
  } else {
    win.classList.remove('z-[70]', 'ring-2', 'ring-amber-500/40');
    win.classList.add('z-40');
    pinBtn.className = 'w-6 h-6 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-slate-200/60 flex items-center justify-center transition';
  }
}

function toggleCollapseNotepad() {
  isNotepadFolded = !isNotepadFolded;
  const win = document.getElementById('floatingNotepadWindow');
  const body = document.getElementById('floatingNotepadBody');
  const foldIcon = document.getElementById('notepadFoldIcon');

  if (isNotepadFolded) {
    savedNotepadHeight = win.style.height || '430px';
    body.classList.add('hidden');
    win.style.height = 'auto';
    win.style.minHeight = '36px';
    foldIcon.setAttribute('data-lucide', 'maximize-2');
  } else {
    body.classList.remove('hidden');
    win.style.height = savedNotepadHeight;
    win.style.minHeight = '230px';
    foldIcon.setAttribute('data-lucide', 'minimize-2');
  }
  safeCreateIcons();
}

function updateNotepadCounter() {
  const textarea = document.getElementById('notepadTextarea');
  const counter = document.getElementById('notepadCharCounter');
  if (!textarea || !counter) return;
  const val = textarea.value;
  const words = val.trim() ? val.trim().split(/\s+/).length : 0;
  counter.innerText = `${val.length} karakter • ${words} kata`;
}

function saveNotepadContent() {
  const textarea = document.getElementById('notepadTextarea');
  const indicator = document.getElementById('notepadSaveIndicator');
  if (!textarea) return;
  localStorage.setItem('entropy_notepad_content', textarea.value);
  updateNotepadCounter();
  if (indicator) {
    indicator.innerText = 'Menyimpan...';
    setTimeout(() => { indicator.innerText = 'Tersimpan'; }, 400);
  }
}

function addNotepadTimestamp() {
  const textarea = document.getElementById('notepadTextarea');
  if (!textarea) return;
  textarea.value += `\n[${new Date().toLocaleTimeString('id-ID')}] `;
  saveNotepadContent();
  textarea.focus();
}

function copyNotepadNotes() {
  const textarea = document.getElementById('notepadTextarea');
  const indicator = document.getElementById('notepadSaveIndicator');
  if (!textarea) return;
  textarea.select();
  document.execCommand('copy');
  if (indicator) {
    indicator.innerText = 'Disalin!';
    setTimeout(() => { indicator.innerText = 'Tersimpan'; }, 1500);
  }
}

function clearNotepadNotes() {
  showSystemConfirm(
    'Hapus Seluruh Catatan?',
    'Tindakan ini akan mengosongkan semua tulisan di dalam Quick Notepad. Apakah Anda ingin melanjutkan?',
    () => {
      const textarea = document.getElementById('notepadTextarea');
      if (textarea) {
        textarea.value = '';
        saveNotepadContent();
      }
    }
  );
}

function setupNotepadWindowDrag() {
  const win = document.getElementById('floatingNotepadWindow');
  const header = document.getElementById('floatingNotepadHeader');
  if (!win || !header) return;

  let isDragging = false;
  let startX, startY, startLeft, startTop;

  header.addEventListener('mousedown', (e) => {
    if (e.target.closest('button')) return;
    isDragging = true;
    const rect = win.getBoundingClientRect();
    
    startX = e.clientX;
    startY = e.clientY;
    startLeft = rect.left;
    startTop = rect.top;

    win.style.bottom = 'auto';
    win.style.right = 'auto';
    win.style.left = `${startLeft}px`;
    win.style.top = `${startTop}px`;

    const onMouseMove = (moveEvent) => {
      if (!isDragging) return;
      let newLeft = startLeft + (moveEvent.clientX - startX);
      let newTop = startTop + (moveEvent.clientY - startY);
      newLeft = Math.max(10, Math.min(window.innerWidth - win.offsetWidth - 10, newLeft));
      newTop = Math.max(10, Math.min(window.innerHeight - win.offsetHeight - 10, newTop));
      win.style.left = `${newLeft}px`;
      win.style.top = `${newTop}px`;
    };

    const onMouseUp = () => {
      isDragging = false;
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
  });
}

/* 16. LAUNCHPAD CONTROLLER */
let currentLaunchpadMode = 'grid';

function toggleLaunchpad() {
  const modal = document.getElementById('launchpadModal');
  if (!modal) return;
  const isHidden = modal.classList.contains('hidden');
  if (isHidden) {
    modal.classList.remove('hidden');
    requestAnimationFrame(() => modal.classList.remove('opacity-0'));
    const searchInput = document.getElementById('launchpadSearch');
    if (searchInput) {
      searchInput.value = '';
      filterLaunchpadModules('');
      setTimeout(() => searchInput.focus(), 50);
    }
  } else {
    modal.classList.add('opacity-0');
    setTimeout(() => modal.classList.add('hidden'), 250);
  }
}

function setLaunchpadViewMode(mode) {
  currentLaunchpadMode = mode === 'list-alpha' ? 'list-alpha' : 'grid';
  const btnGrid = document.getElementById('launchpadBtnGrid');
  const btnListAlpha = document.getElementById('launchpadBtnListAlpha');
  const gridView = document.getElementById('launchpadGrid');
  const alphaView = document.getElementById('launchpadListAlpha');

  [btnGrid, btnListAlpha].forEach(b => {
    if (b) b.className = 'px-2.5 py-1 rounded-lg text-[11px] font-semibold text-slate-500 hover:text-slate-800 transition flex items-center space-x-1.5';
  });
  [gridView, alphaView].forEach(c => {
    if (c) c.classList.add('hidden');
  });

  if (currentLaunchpadMode === 'list-alpha') {
    if (btnListAlpha) btnListAlpha.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-sky-600 shadow-xs transition flex items-center space-x-1.5';
    if (alphaView) alphaView.classList.remove('hidden');
  } else {
    if (btnGrid) btnGrid.className = 'px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-sky-600 shadow-xs transition flex items-center space-x-1.5';
    if (gridView) gridView.classList.remove('hidden');
  }
  renderLaunchpad();
}

function filterLaunchpadModules(query) {
  const q = (query || '').toLowerCase().trim();
  const allowedList = getUserAccessibleModules();
  const filtered = allowedList.filter(mod => {
    return (mod.title && mod.title.toLowerCase().includes(q)) || 
           (mod.desc && mod.desc.toLowerCase().includes(q)) || 
           (mod.tag && mod.tag.toLowerCase().includes(q));
  });

  // Render separate Pinned container at the top of Launchpad
  const pinnedSection = document.getElementById('launchpadPinnedSection');
  const pinnedGrid = document.getElementById('launchpadPinnedGrid');
  const pinnedCountEl = document.getElementById('launchpadPinnedCount');
  const pinnedIds = getPinnedModuleIds();
  const pinnedSet = new Set(pinnedIds);
  const pinnedMods = pinnedIds
    .map(id => filtered.find(m => m.id === id))
    .filter(Boolean);

  if (pinnedCountEl) pinnedCountEl.innerText = String(pinnedIds.length);
  if (pinnedSection && pinnedGrid) {
    pinnedGrid.innerHTML = '';
    if (pinnedMods.length === 0) {
      if (q && pinnedIds.length > 0) {
        pinnedSection.classList.add('hidden');
      } else {
        pinnedSection.classList.remove('hidden');
        pinnedGrid.innerHTML = `
          <div class="col-span-full py-3.5 px-4 rounded-xl border border-dashed border-amber-300/80 bg-white/75 text-center text-[11px] text-slate-500">
            Belum ada modul favorit yang di-pin. Klik ikon <strong class="text-amber-600">★</strong> di pojok kanan atas kartu modul untuk menyematkan di sini &amp; di layar Homepage.
          </div>
        `;
      }
    } else {
      pinnedSection.classList.remove('hidden');
      pinnedMods.forEach(mod => pinnedGrid.appendChild(createLaunchpadCard(mod, true)));
    }
  }

  // Main Grid View: 3-Column Vertical Masonry Grouped by Tag (Adaptive 2x2 / 3x3 / 3xN)
  // Pinned modules remain in their own tag groups as well as appearing in the Pinned section above
  const grid = document.getElementById('launchpadGrid');
  const alphaContainer = document.getElementById('launchpadListAlpha');

  if (grid) {
    grid.innerHTML = '';
    if (filtered.length === 0) {
      grid.innerHTML = `<div class="py-10 text-center text-slate-400 text-xs">Tidak ada modul yang cocok dengan "${escapeHtml(query)}"</div>`;
    } else {
      const tagsMap = {};
      filtered.forEach(mod => {
        const tag = (mod.tag || '').trim() || 'Lainnya';
        if (!tagsMap[tag]) tagsMap[tag] = [];
        tagsMap[tag].push(mod);
      });

      const tagKeys = Object.keys(tagsMap);
      // Fixed 4 horizontal columns for groups (if < 4 groups, they occupy the left columns)
      const numGroupCols = 4;
      const masonryGridClass = 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 items-start w-full';

      const masonryWrapper = document.createElement('div');
      masonryWrapper.className = masonryGridClass;

      const colElements = [];
      const colRowWeights = [];
      for (let c = 0; c < numGroupCols; c++) {
        const colDiv = document.createElement('div');
        colDiv.className = 'flex flex-col gap-2.5 w-full min-w-0';
        masonryWrapper.appendChild(colDiv);
        colElements.push(colDiv);
        colRowWeights.push(0);
      }

      const GROUP_COLOR_THEMES = [
        {
          sectionBg: 'bg-sky-50/55 border-sky-200/85',
          headerBg: 'bg-sky-100/80 border-sky-200/90',
          dot: 'bg-sky-600',
          title: 'text-sky-900',
          badge: 'bg-white/90 text-sky-700 border-sky-200/80'
        },
        {
          sectionBg: 'bg-emerald-50/55 border-emerald-200/85',
          headerBg: 'bg-emerald-100/80 border-emerald-200/90',
          dot: 'bg-emerald-600',
          title: 'text-emerald-900',
          badge: 'bg-white/90 text-emerald-700 border-emerald-200/80'
        },
        {
          sectionBg: 'bg-violet-50/55 border-violet-200/85',
          headerBg: 'bg-violet-100/80 border-violet-200/90',
          dot: 'bg-violet-600',
          title: 'text-violet-900',
          badge: 'bg-white/90 text-violet-700 border-violet-200/80'
        },
        {
          sectionBg: 'bg-rose-50/55 border-rose-200/85',
          headerBg: 'bg-rose-100/80 border-rose-200/90',
          dot: 'bg-rose-600',
          title: 'text-rose-900',
          badge: 'bg-white/90 text-rose-700 border-rose-200/80'
        },
        {
          sectionBg: 'bg-amber-50/55 border-amber-200/85',
          headerBg: 'bg-amber-100/80 border-amber-200/90',
          dot: 'bg-amber-600',
          title: 'text-amber-900',
          badge: 'bg-white/90 text-amber-800 border-amber-200/80'
        },
        {
          sectionBg: 'bg-teal-50/55 border-teal-200/85',
          headerBg: 'bg-teal-100/80 border-teal-200/90',
          dot: 'bg-teal-600',
          title: 'text-teal-900',
          badge: 'bg-white/90 text-teal-700 border-teal-200/80'
        },
        {
          sectionBg: 'bg-indigo-50/55 border-indigo-200/85',
          headerBg: 'bg-indigo-100/80 border-indigo-200/90',
          dot: 'bg-indigo-600',
          title: 'text-indigo-900',
          badge: 'bg-white/90 text-indigo-700 border-indigo-200/80'
        },
        {
          sectionBg: 'bg-orange-50/55 border-orange-200/85',
          headerBg: 'bg-orange-100/80 border-orange-200/90',
          dot: 'bg-orange-600',
          title: 'text-orange-900',
          badge: 'bg-white/90 text-orange-700 border-orange-200/80'
        },
        {
          sectionBg: 'bg-cyan-50/55 border-cyan-200/85',
          headerBg: 'bg-cyan-100/80 border-cyan-200/90',
          dot: 'bg-cyan-600',
          title: 'text-cyan-900',
          badge: 'bg-white/90 text-cyan-700 border-cyan-200/80'
        },
        {
          sectionBg: 'bg-fuchsia-50/55 border-fuchsia-200/85',
          headerBg: 'bg-fuchsia-100/80 border-fuchsia-200/90',
          dot: 'bg-fuchsia-600',
          title: 'text-fuchsia-900',
          badge: 'bg-white/90 text-fuchsia-700 border-fuchsia-200/80'
        },
        {
          sectionBg: 'bg-lime-50/55 border-lime-200/85',
          headerBg: 'bg-lime-100/80 border-lime-200/90',
          dot: 'bg-lime-600',
          title: 'text-lime-900',
          badge: 'bg-white/90 text-lime-800 border-lime-200/80'
        },
        {
          sectionBg: 'bg-blue-50/55 border-blue-200/85',
          headerBg: 'bg-blue-100/80 border-blue-200/90',
          dot: 'bg-blue-600',
          title: 'text-blue-900',
          badge: 'bg-white/90 text-blue-700 border-blue-200/80'
        }
      ];

      tagKeys.forEach((tag, groupIdx) => {
        const groupMods = tagsMap[tag];
        const count = groupMods.length;
        const theme = GROUP_COLOR_THEMES[groupIdx % GROUP_COLOR_THEMES.length];
        // Fixed 3 horizontal columns inside every group regardless of module count,
        // justified left-to-right across the group card container (with < 3 items occupying columns from the left).
        const innerCols = 3;
        const innerGridClass = 'launchpad-group-3col-grid';

        const section = document.createElement('section');
        section.className = `p-1.5 sm:p-2 rounded-2xl border ${theme.sectionBg} space-y-2 w-full shadow-2xs`;
        section.innerHTML = `
          <div class="flex items-center justify-between px-2 py-1 rounded-xl border ${theme.headerBg}">
            <div class="flex items-center space-x-1.5 min-w-0">
              <span class="w-2 h-2 rounded-full ${theme.dot} shrink-0"></span>
              <h4 class="font-extrabold text-[11px] uppercase tracking-wider ${theme.title} truncate">${escapeHtml(tag)}</h4>
            </div>
            <span class="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-md border ${theme.badge} tabular-nums shrink-0">${count}</span>
          </div>
          <div class="${innerGridClass}"></div>
        `;
        const groupGrid = section.querySelector('div:last-child');
        groupMods.forEach(mod => groupGrid.appendChild(createLaunchpadCard(mod, false)));

        // Distribute evenly: place this group into whichever vertical column currently has the smallest row height
        let targetColIdx = 0;
        for (let c = 1; c < numGroupCols; c++) {
          if (colRowWeights[c] < colRowWeights[targetColIdx]) {
            targetColIdx = c;
          }
        }
        colElements[targetColIdx].appendChild(section);
        const estimatedRows = Math.ceil(count / innerCols);
        colRowWeights[targetColIdx] += estimatedRows + 0.75;
      });

      grid.appendChild(masonryWrapper);
    }
  }

  // List A-Z View
  if (alphaContainer) {
    alphaContainer.innerHTML = '';
    if (filtered.length === 0) {
      alphaContainer.innerHTML = `<div class="py-10 text-center text-slate-400 text-xs">Tidak ada modul yang cocok dengan "${escapeHtml(query)}"</div>`;
    } else {
      const sortedAlpha = [...filtered].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
      const alphaMap = {};
      sortedAlpha.forEach(mod => {
        const firstLetter = (mod.title || '').trim().charAt(0).toUpperCase() || '#';
        if (!alphaMap[firstLetter]) alphaMap[firstLetter] = [];
        alphaMap[firstLetter].push(mod);
      });
      Object.keys(alphaMap).sort().forEach(letter => {
        const section = document.createElement('div');
        section.className = 'p-3 rounded-2xl bg-slate-50/70 border border-slate-200/80';
        section.innerHTML = `
          <div class="flex items-center space-x-2 mb-2">
            <span class="w-5 h-5 rounded-lg bg-sky-600 text-white font-black text-[11px] flex items-center justify-center">${letter}</span>
            <span class="text-[9px] px-1.5 py-0.2 rounded-full bg-slate-200/70 font-bold text-slate-600">${alphaMap[letter].length} Modul</span>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2"></div>
        `;
        const listEl = section.querySelector('div:last-child');
        alphaMap[letter].forEach(mod => listEl.appendChild(createLaunchpadListRow(mod)));
        alphaContainer.appendChild(section);
      });
    }
  }
  safeCreateIcons();
}

function renderLaunchpad() {
  const searchInput = document.getElementById('launchpadSearch');
  filterLaunchpadModules(searchInput ? searchInput.value : '');
}

function createLaunchpadCard(mod, isInPinnedContainer = false) {
  const pinned = isModulePinned(mod.id);
  const card = document.createElement('div');
  // Compact transparent borderless hitbox (w-14 sm:w-[60px], p-0)
  card.className = 'module-card group relative p-0 m-0 rounded-2xl bg-transparent border-0 transition duration-150 cursor-pointer flex flex-col items-center justify-start text-center select-none w-14 sm:w-[60px]';
  card.title = mod.title || '';

  card.onclick = () => {
    launchModuleFromCard(mod);
    toggleLaunchpad();
  };

  const iconBoxClass = getModuleIconContainerClass(
    mod,
    'w-12 h-12 sm:w-[52px] sm:h-[52px] aspect-square',
    'rounded-xl sm:rounded-2xl',
    'shadow-sm group-hover:scale-105 group-hover:shadow-md transition-transform'
  );

  const pinBtnClasses = pinned
    ? 'bg-amber-100 border-amber-300 text-amber-600 opacity-100'
    : 'bg-white/95 border-slate-200 text-slate-400 hover:text-amber-500 hover:border-amber-300 opacity-0 group-hover:opacity-100';

  card.innerHTML = `
    <div class="relative mb-1 flex items-center justify-center w-12 h-12 sm:w-[52px] sm:h-[52px]">
      <div class="${iconBoxClass}">
        ${renderIconHtml(mod, 'w-5 h-5 sm:w-6 sm:h-6')}
      </div>
      <button type="button" onclick="togglePinModule('${escapeHtml(mod.id)}', event)"
              title="${pinned ? 'Hapus dari Favorit (Pinned)' : 'Sematkan ke Favorit (Pinned)'}"
              class="pin-toggle-btn absolute -top-1 -right-1 w-4 h-4 rounded-full border ${pinBtnClasses} flex items-center justify-center shadow-2xs z-10">
        <i data-lucide="star" class="w-2.5 h-2.5 ${pinned ? 'fill-amber-400 text-amber-500' : ''}"></i>
      </button>
    </div>
    <span class="app-icon-bound-label font-semibold text-[9.5px] sm:text-[10px] text-slate-800 group-hover:text-sky-600 transition text-center">${escapeHtml(mod.title)}</span>
  `;
  return card;
}

function createLaunchpadListRow(mod) {
  const pinned = isModulePinned(mod.id);
  const row = document.createElement('div');
  row.className = 'flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-sky-50/60 border border-slate-200 hover:border-sky-300 transition duration-150 cursor-pointer shadow-2xs group';
  
  row.onclick = () => {
    launchModuleFromCard(mod);
    toggleLaunchpad();
  };

  const iconBoxClass = getModuleIconContainerClass(mod, 'w-11 h-11 aspect-square', 'rounded-xl', 'shadow-xs shrink-0');
  const pinBtnClasses = pinned
    ? 'bg-amber-100 border-amber-300 text-amber-500'
    : 'bg-slate-50 border-slate-200 text-slate-300 hover:text-amber-500 hover:border-amber-300';

  row.innerHTML = `
    <div class="flex items-center space-x-3 truncate">
      <div class="${iconBoxClass}">
        ${renderIconHtml(mod, 'w-5 h-5')}
      </div>
      <div class="truncate">
        <h5 class="font-bold text-xs text-slate-800 group-hover:text-sky-600 transition truncate leading-tight">${escapeHtml(mod.title)}</h5>
      </div>
    </div>
    <div class="flex items-center space-x-1.5 shrink-0">
      <button type="button" onclick="togglePinModule('${escapeHtml(mod.id)}', event)"
              title="${pinned ? 'Hapus dari Favorit (Pinned)' : 'Sematkan ke Favorit (Pinned)'}"
              class="pin-toggle-btn w-6 h-6 rounded-lg border ${pinBtnClasses} flex items-center justify-center">
        <i data-lucide="star" class="w-3.5 h-3.5 ${pinned ? 'fill-amber-400 text-amber-500' : ''}"></i>
      </button>
      <div class="w-6 h-6 rounded-lg bg-slate-100 group-hover:bg-sky-600 group-hover:text-white flex items-center justify-center text-slate-400 transition">
        <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
      </div>
    </div>
  `;
  return row;
}

/* 17. DOCK & HEADER VISIBILITY ENGINE (FULLSCREEN MODE WITH BOTTOM-RIGHT 1/4 CIRCLE TRIGGER) */
let isDockHidden = false;

function syncActiveDockVisibility() {
  const macDock = document.getElementById('macDock');
  const mainHeader = document.getElementById('mainAppHeader');
  const pullTab = document.getElementById('dockPullTab');

  if (!CURRENT_USER) {
    if (mainHeader) mainHeader.classList.remove('hidden');
    if (macDock) macDock.classList.add('hidden');
    if (pullTab) {
      pullTab.classList.add('hidden');
      pullTab.classList.remove('flex');
    }
    return;
  }

  if (isDockHidden) {
    // Truly hide the entire dock and top header to maximize screen space
    if (macDock) {
      macDock.classList.add('dock-hidden-bottom', 'hidden');
    }
    if (mainHeader) {
      mainHeader.classList.add('hidden');
    }
    if (pullTab) {
      pullTab.classList.remove('hidden');
      pullTab.classList.add('flex');
    }
  } else {
    if (pullTab) {
      pullTab.classList.add('hidden');
      pullTab.classList.remove('flex');
    }
    if (mainHeader) {
      mainHeader.classList.remove('hidden');
    }
    if (macDock) {
      macDock.classList.remove('hidden', 'dock-hidden-bottom');
    }
  }
}

function hideDock() {
  isDockHidden = true;
  syncActiveDockVisibility();
}
function showDock() {
  isDockHidden = false;
  syncActiveDockVisibility();
}
function toggleDock() {
  if (isDockHidden) showDock();
  else hideDock();
}

/* 18. WORKSPACE IFRAME LIFECYCLE */
let activeTabs = [];
let currentActiveTabId = null;
let loadingTimer = null;
let progressInterval = null;

function showHeaderLoading(moduleTitle) {
  const indicator = document.getElementById('headerLoadingIndicator');
  const titleEl = document.getElementById('headerLoadingTitle');
  const barEl = document.getElementById('headerProgressBar');
  const percentEl = document.getElementById('headerLoadingPercent');
  if (!indicator) return;
  if (loadingTimer) clearTimeout(loadingTimer);
  if (progressInterval) clearInterval(progressInterval);
  if (titleEl) titleEl.innerText = moduleTitle || 'Memuat Modul...';
  if (barEl) barEl.style.width = '12%';
  if (percentEl) percentEl.innerText = '12%';
  indicator.classList.remove('hidden');
  indicator.classList.add('flex');
  let progress = 12;
  progressInterval = setInterval(() => {
    if (progress < 85) {
      progress += Math.floor(Math.random() * 10) + 4;
      if (progress > 85) progress = 85;
      if (barEl) barEl.style.width = `${progress}%`;
      if (percentEl) percentEl.innerText = `${progress}%`;
    }
  }, 100);
  loadingTimer = setTimeout(() => { finishHeaderLoading(); }, 3500);
}

function finishHeaderLoading() {
  const indicator = document.getElementById('headerLoadingIndicator');
  const barEl = document.getElementById('headerProgressBar');
  const percentEl = document.getElementById('headerLoadingPercent');
  if (!indicator) return;
  if (progressInterval) clearInterval(progressInterval);
  if (loadingTimer) clearTimeout(loadingTimer);
  if (barEl) barEl.style.width = '100%';
  if (percentEl) percentEl.innerText = '100%';
  setTimeout(() => {
    indicator.classList.add('hidden');
    indicator.classList.remove('flex');
    if (barEl) barEl.style.width = '0%';
  }, 350);
}

function showModuleErrorBlurOverlay(moduleId, statusBadgeText, reasonText, allowDismiss = true) {
  return;
}

function dismissModuleErrorBlurOverlay(moduleId) {
  const overlay = document.getElementById(`err-blur-${moduleId}`);
  if (overlay) overlay.remove();
}

function openModule(moduleId) {
  if (!CURRENT_USER) return;
  if (!canUserAccessModule(CURRENT_USER, moduleId)) return;
  if (moduleId === ADMIN_SYSTEM_MODULE.id || moduleId === ADMIN_TRAFFIC_MODULE.id) {
    const meta = MODULE_METADATA[moduleId];
    openAdminPanel(meta?.openAdminTab || 'users');
    return;
  }
  if (moduleId === SYSTEM_NOTEPAD_MODULE.id) {
    openFloatingNotepad();
    return;
  }
  const meta = MODULE_METADATA[moduleId];
  if (!meta) return;

  recordModuleVisit(moduleId);
  if (!activeTabs.includes(moduleId)) {
    activeTabs.push(moduleId);
    createModuleIframe(moduleId);
  }
  switchToTab(moduleId);
  renderDockActiveTabs();
}

async function createModuleIframe(moduleId) {
  const meta = MODULE_METADATA[moduleId];
  const workspace = document.getElementById('iframeWorkspace');
  const wrapper = document.createElement('div');
  wrapper.id = `wrapper-${moduleId}`;
  wrapper.className = 'module-wrapper absolute inset-0 w-full h-full bg-white overflow-hidden border border-slate-200/60 shadow-2xs transition-all duration-150 flex flex-col select-auto';
  wrapper.addEventListener('contextmenu', (e) => {
    e.stopPropagation();
  });

  const isUploadedHtml = meta.sourceType === 'html' || Boolean(meta.htmlContent);
  const resolvedUrl = formatModuleUrl(meta.file);

  const iframe = document.createElement('iframe');
  iframe.id = `frame-${moduleId}`;
  iframe.className = 'w-full h-full flex-1 border-none bg-white select-auto pointer-events-auto';
  iframe.setAttribute('allow', 'fullscreen; camera; microphone; geolocation; clipboard-read; clipboard-write');

  showHeaderLoading(meta.title);

  iframe.onerror = () => {
    finishHeaderLoading();
  };

  iframe.onload = () => {
    finishHeaderLoading();

    try {
      const storageKey = `entropy_mod_state_${moduleId}_default`;
      const savedState = localStorage.getItem(storageKey);
      if (iframe.contentWindow) {
        iframe.contentWindow.postMessage({
          action: 'ENTROPY_INIT_MODULE',
          type: 'ENTROPY_INIT_MODULE',
          moduleId: moduleId,
          savedState: savedState ? JSON.parse(savedState) : null
        }, '*');
      }
    } catch (err) {}
  };

  wrapper.appendChild(iframe);
  workspace.appendChild(wrapper);

  if (isUploadedHtml) {
    const htmlSource = await resolveModuleHtmlContent(moduleId);

    if (htmlSource) {
      if (activeBlobUrlsMap[moduleId]) {
        try { URL.revokeObjectURL(activeBlobUrlsMap[moduleId]); } catch (e) {}
      }
      const blob = new Blob([htmlSource], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      activeBlobUrlsMap[moduleId] = blobUrl;
      iframe.src = blobUrl;
    } else if (resolvedUrl && resolvedUrl !== 'about:blank') {
      iframe.src = resolvedUrl;
    } else {
      finishHeaderLoading();
    }
  } else {
    iframe.src = resolvedUrl;
  }

  const savedZoom = getActiveTabZoom(moduleId);
  if (savedZoom !== 1.0) setTabZoom(moduleId, savedZoom);
  safeCreateIcons();
}

function switchToTab(moduleId) {
  currentActiveTabId = moduleId;
  document.getElementById('emptyWorkspaceState').classList.add('hidden');
  activeTabs.forEach(id => {
    const wrapper = document.getElementById(`wrapper-${id}`);
    if (!wrapper) return;
    if (id === moduleId) wrapper.classList.remove('hidden');
    else wrapper.classList.add('hidden');
  });
  if (!isNotepadPinned && isNotepadActiveInDock) {
    document.getElementById('floatingNotepadWindow')?.classList.add('hidden');
  }
  updateHeaderStatus();
  renderDockActiveTabs();
  updateZoomDisplay();
}

function closeTab(moduleId, event) {
  if (event) event.stopPropagation();
  const index = activeTabs.indexOf(moduleId);
  if (index === -1) return;
  const wrapper = document.getElementById(`wrapper-${moduleId}`);
  if (wrapper) wrapper.remove();
  if (activeBlobUrlsMap[moduleId]) {
    try { URL.revokeObjectURL(activeBlobUrlsMap[moduleId]); } catch (e) {}
    delete activeBlobUrlsMap[moduleId];
  }
  activeTabs.splice(index, 1);
  delete tabZoomLevels[moduleId];

  if (currentActiveTabId === moduleId) {
    if (activeTabs.length > 0) {
      const nextIndex = Math.max(0, index - 1);
      switchToTab(activeTabs[nextIndex]);
    } else {
      currentActiveTabId = null;
      document.getElementById('emptyWorkspaceState').classList.remove('hidden');
    }
  }
  updateHeaderStatus();
  renderDockActiveTabs();
  updateZoomDisplay();
}

function renderDockActiveTabs() {
  const container = document.getElementById('dockActiveTabsList');
  if (!container) return;
  container.innerHTML = '';

  activeTabs.forEach(id => {
    const meta = MODULE_METADATA[id];
    if (!meta) return;
    const isActive = id === currentActiveTabId;
    const item = document.createElement('div');
    item.className = 'dock-item relative group flex flex-col items-center cursor-pointer';
    
    item.onclick = () => {
      if (isActive) minimizeToHome();
      else switchToTab(id);
    };

    const dockBoxClass = getModuleIconContainerClass(
      meta,
      'w-14 h-14 aspect-square',
      'rounded-2xl',
      `shadow-md transition ${isActive ? 'ring-2 ring-sky-500 ring-offset-2' : 'hover:brightness-105'}`
    );

    item.innerHTML = `
      <button onclick="closeTab('${id}', event)" 
              class="absolute -top-1 -right-1 z-20 w-4 h-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow"
              title="Tutup Modul">
        <i data-lucide="x" class="w-2.5 h-2.5"></i>
      </button>
      <div class="${dockBoxClass}">
        ${renderIconHtml(meta, 'w-7 h-7')}
      </div>
      <span class="absolute -top-8 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-white opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none shadow-md z-30">
        ${escapeHtml(meta.title)} ${isActive ? '(Klik untuk Minimize)' : ''}
      </span>
      <div class="w-1.5 h-1.5 rounded-full mt-1 ${isActive ? 'bg-sky-600' : 'bg-slate-400 opacity-60'} transition-all"></div>
    `;
    container.appendChild(item);
  });

  if (isNotepadActiveInDock) {
    const notepadItem = document.createElement('div');
    notepadItem.className = 'dock-item relative group flex flex-col items-center cursor-pointer';
    notepadItem.onclick = () => {
      const win = document.getElementById('floatingNotepadWindow');
      if (win.classList.contains('hidden')) win.classList.remove('hidden');
      else win.classList.add('hidden');
    };
    notepadItem.innerHTML = `
      <button onclick="event.stopPropagation(); closeFloatingNotepad();" 
              class="absolute -top-1 -right-1 z-20 w-4 h-4 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition shadow"
              title="Tutup Notepad & Lepas dari Dock">
        <i data-lucide="x" class="w-2.5 h-2.5"></i>
      </button>
      <div class="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 flex items-center justify-center shadow-md transition text-white ring-2 ring-amber-400 ring-offset-2">
        <i data-lucide="file-text" class="w-7 h-7"></i>
      </div>
      <span class="absolute -top-8 px-2 py-0.5 rounded text-[11px] font-medium bg-slate-800 text-white opacity-0 group-hover:opacity-100 transition whitespace-nowrap pointer-events-none shadow-md z-30">
        Quick Notepad (Aktif)
      </span>
      <div class="w-1.5 h-1.5 rounded-full mt-1 bg-amber-500"></div>
    `;
    container.appendChild(notepadItem);
  }
  safeCreateIcons();
}

/* 19. ADMIN CONTROL CENTER */
function openAdminPanel(initialTab = 'users') {
  const modal = document.getElementById('adminPanelModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  switchAdminTab(initialTab);
  renderAdminUsersTable();
  renderAdminModulesTable();
  safeCreateIcons();
}

function closeAdminPanel() {
  const modal = document.getElementById('adminPanelModal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 250);
}

function switchAdminTab(tabName) {
  const tabUsers = document.getElementById('adminTabContentUsers');
  const tabModules = document.getElementById('adminTabContentModules');
  const tabTraffic = document.getElementById('adminTabContentTraffic');
  const tabBranding = document.getElementById('adminTabContentBranding');
  const btnUsers = document.getElementById('adminTabBtnUsers');
  const btnModules = document.getElementById('adminTabBtnModules');
  const btnTraffic = document.getElementById('adminTabBtnTraffic');
  const btnBranding = document.getElementById('adminTabBtnBranding');
  const launchBtn = document.getElementById('adminActionLaunchWizardBtn');
  const sectionTitle = document.getElementById('adminSectionTitle');
  const sectionSubtitle = document.getElementById('adminSectionSubtitle');

  const inactiveClass = 'px-3.5 py-2.5 rounded-xl border border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 font-medium text-[13px] transition flex items-center justify-between gap-2.5 whitespace-nowrap shrink-0';
  const activeClass = 'px-3.5 py-2.5 rounded-xl bg-white text-slate-900 shadow-2xs border border-slate-200/80 font-semibold text-[13px] transition flex items-center justify-between gap-2.5 whitespace-nowrap shrink-0';

  [tabUsers, tabModules, tabTraffic, tabBranding].forEach(t => t && t.classList.add('hidden'));
  [btnUsers, btnModules, btnTraffic, btnBranding].forEach(b => {
    if (!b) return;
    b.className = inactiveClass;
    const icon = b.querySelector('svg, i[data-lucide]');
    if (icon) {
      icon.classList.remove('text-sky-600');
      icon.classList.add('text-slate-400');
    }
  });

  const setActiveNavButton = (btn) => {
    if (!btn) return;
    btn.className = activeClass;
    const icon = btn.querySelector('svg, i[data-lucide]');
    if (icon) {
      icon.classList.remove('text-slate-400');
      icon.classList.add('text-sky-600');
    }
  };

  if (tabName === 'users') {
    if (tabUsers) tabUsers.classList.remove('hidden');
    setActiveNavButton(btnUsers);
    if (sectionTitle) sectionTitle.innerText = 'Daftar Pengguna';
    if (sectionSubtitle) sectionSubtitle.innerText = 'Kelola akun karyawan, kode login unik, role, dan izin akses modul.';
    if (launchBtn) {
      launchBtn.classList.remove('hidden');
      launchBtn.className = 'px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-2 whitespace-nowrap shrink-0';
      launchBtn.innerHTML = '<i data-lucide="user-plus" class="w-3.5 h-3.5"></i><span>Tambah User Baru</span>';
      launchBtn.onclick = openCreateUserWizard;
    }
  } else if (tabName === 'modules') {
    if (tabModules) tabModules.classList.remove('hidden');
    setActiveNavButton(btnModules);
    if (sectionTitle) sectionTitle.innerText = 'Konfigurasi Modul & Distribusi';
    if (sectionSubtitle) sectionSubtitle.innerText = 'Atur nama, link sumber, file HTML mandiri, ikon 1:1, dan distribusi akses pengguna.';
    if (launchBtn) {
      launchBtn.classList.remove('hidden');
      launchBtn.className = 'px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition flex items-center gap-2 whitespace-nowrap shrink-0';
      launchBtn.innerHTML = '<i data-lucide="plus-circle" class="w-3.5 h-3.5"></i><span>Daftarkan Modul Baru</span>';
      launchBtn.onclick = openCreateModuleWizard;
    }
  } else if (tabName === 'traffic') {
    if (tabTraffic) tabTraffic.classList.remove('hidden');
    setActiveNavButton(btnTraffic);
    if (sectionTitle) sectionTitle.innerText = 'Traffic Monitoring Pengguna';
    if (sectionSubtitle) sectionSubtitle.innerText = 'Pantau frekuensi akses user, modul terfavorit, serta estimasi jam aktif operasional.';
    if (launchBtn) launchBtn.classList.add('hidden');
    renderTrafficMonitoringAnalytics();
  } else if (tabName === 'branding') {
    if (tabBranding) tabBranding.classList.remove('hidden');
    setActiveNavButton(btnBranding);
    if (sectionTitle) sectionTitle.innerText = 'Tampilan Login & Home';
    if (sectionSubtitle) sectionSubtitle.innerText = 'Kelola gambar latar halaman Login dan Dashboard Home yang tersinkron ke semua perangkat.';
    if (launchBtn) launchBtn.classList.add('hidden');
    updateBrandingAdminUI();
  }
  safeCreateIcons();
}

function copyAdminUserCode(code, btnEl) {
  if (!code || !navigator.clipboard) return;
  navigator.clipboard.writeText(code).then(() => {
    if (!btnEl) return;
    const origHtml = btnEl.innerHTML;
    btnEl.innerHTML = '<i data-lucide="check" class="w-3.5 h-3.5 text-emerald-600"></i>';
    safeCreateIcons();
    setTimeout(() => {
      btnEl.innerHTML = origHtml;
      safeCreateIcons();
    }, 1200);
  }).catch(() => {});
}

function renderAdminUsersTable() {
  const tbody = document.getElementById('adminUsersTableBody');
  const countBadge = document.getElementById('adminTotalUsersBadge');
  const navCountEl = document.getElementById('adminNavCountUsers');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (countBadge) countBadge.innerText = USERS_DATABASE.length;
  if (navCountEl) navCountEl.innerText = USERS_DATABASE.length;

  const searchInput = document.getElementById('adminUserSearchInput');
  const roleFilter = document.getElementById('adminUserRoleFilter');
  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const selectedRole = roleFilter ? roleFilter.value : 'all';

  const filteredUsers = USERS_DATABASE.filter(user => {
    const matchesRole = selectedRole === 'all' || (user.role || 'user') === selectedRole;
    if (!matchesRole) return false;
    if (!query) return true;
    return (
      (user.name || '').toLowerCase().includes(query) ||
      (user.username || '').toLowerCase().includes(query) ||
      (user.code || '').toLowerCase().includes(query)
    );
  });

  if (filteredUsers.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-10 text-center text-slate-400 text-xs">${USERS_DATABASE.length === 0 ? 'Belum ada pengguna terdaftar.' : 'Tidak ada pengguna yang sesuai pencarian atau filter role.'}</td></tr>`;
    return;
  }

  filteredUsers.forEach(user => {
    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/90 transition';

    let modulesAllowedHtml = '';
    if (user.role === 'admin' || (user.allowedModules && user.allowedModules.includes('*'))) {
      modulesAllowedHtml = '<span class="text-emerald-700 font-medium text-xs">Semua Modul (Full Access)</span>';
    } else {
      const validIds = (user.allowedModules || []).filter(id => MODULE_METADATA[id]);
      const names = validIds.map(id => MODULE_METADATA[id].title);
      if (names.length === 0) {
        modulesAllowedHtml = '<span class="text-slate-400 italic text-xs">Belum ada modul</span>';
      } else {
        const previewList = names.slice(0, 3).map(n => escapeHtml(n)).join(', ');
        const extraCount = names.length > 3 ? ` <span class="text-slate-400 font-medium tabular-nums">+${names.length - 3} lainnya</span>` : '';
        modulesAllowedHtml = `<span class="text-xs text-slate-600 leading-relaxed block max-w-sm" title="${escapeHtml(names.join(', '))}">${previewList}${extraCount}</span>`;
      }
    }

    const initials = (user.name || user.username || 'U').trim().slice(0, 2).toUpperCase();
    const isAdmin = user.role === 'admin';

    tr.innerHTML = `
      <td class="px-5 py-4 align-middle">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl ${isAdmin ? 'bg-amber-50 text-amber-700 border border-amber-200/70' : 'bg-slate-100 text-slate-700 border border-slate-200/60'} font-bold text-xs flex items-center justify-center shrink-0">
            ${escapeHtml(initials)}
          </div>
          <div class="min-w-0">
            <div class="font-semibold text-slate-900 text-[13px] leading-snug">${escapeHtml(user.name)}</div>
            <div class="text-xs text-slate-500 font-mono mt-0.5">@${escapeHtml(user.username)}</div>
          </div>
        </div>
      </td>
      <td class="px-5 py-4 align-middle whitespace-nowrap">
        <div class="inline-flex items-center gap-1.5">
          <span class="font-mono tabular-nums font-semibold text-xs text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">${escapeHtml(user.code)}</span>
          <button type="button" onclick="copyAdminUserCode('${escapeHtml(user.code)}', this)" class="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 transition" title="Salin Kode Login">
            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
          </button>
        </div>
      </td>
      <td class="px-5 py-4 align-middle whitespace-nowrap">
        <span class="text-xs font-semibold ${isAdmin ? 'text-amber-700' : 'text-slate-600'}">
          ${isAdmin ? 'Administrator' : 'User'}
        </span>
      </td>
      <td class="px-5 py-4 align-middle">${modulesAllowedHtml}</td>
      <td class="px-5 py-4 align-middle text-right whitespace-nowrap">
        <div class="inline-flex items-center justify-end gap-2">
          <button onclick="editUserWithWizard('${escapeHtml(user.username)}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 font-medium text-xs transition inline-flex items-center gap-1.5" title="Edit Hak Akses">
            <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
            <span>Edit Akses</span>
          </button>
          ${(user.username !== 'admin' && user.username !== 'higanbana') ? `
            <button onclick="deleteUser('${escapeHtml(user.username)}')" class="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition" title="Hapus User">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          ` : ''}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
  safeCreateIcons();
}

function renderAdminModulesTable() {
  const tbody = document.getElementById('adminModulesTableBody');
  const navCountEl = document.getElementById('adminNavCountModules');
  const tagFilterEl = document.getElementById('adminModuleTagFilter');
  const searchInput = document.getElementById('adminModuleSearchInput');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (navCountEl) navCountEl.innerText = MODULE_REGISTRY.length;

  if (tagFilterEl) {
    const currentSelection = tagFilterEl.value || 'all';
    const uniqueTags = Array.from(new Set(MODULE_REGISTRY.map(m => (m.tag || 'Umum').trim()))).sort();
    tagFilterEl.innerHTML = '<option value="all">Semua Kategori</option>' +
      uniqueTags.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    tagFilterEl.value = uniqueTags.includes(currentSelection) ? currentSelection : 'all';
  }

  if (MODULE_REGISTRY.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-10 text-center text-slate-400 text-xs">Belum ada modul yang didaftarkan. Klik tombol "Daftarkan Modul Baru" untuk menambahkan.</td></tr>`;
    return;
  }

  const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
  const selectedTag = tagFilterEl ? tagFilterEl.value : 'all';

  const filteredModules = MODULE_REGISTRY.filter(mod => {
    const modTag = (mod.tag || 'Umum').trim();
    if (selectedTag !== 'all' && modTag !== selectedTag) return false;
    if (!query) return true;
    return (
      (mod.title || '').toLowerCase().includes(query) ||
      (mod.id || '').toLowerCase().includes(query) ||
      modTag.toLowerCase().includes(query) ||
      (mod.file || '').toLowerCase().includes(query) ||
      (mod.fileName || '').toLowerCase().includes(query)
    );
  });

  if (filteredModules.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-10 text-center text-slate-400 text-xs">Tidak ada modul yang sesuai dengan pencarian atau filter kategori.</td></tr>`;
    return;
  }

  const regularUsers = USERS_DATABASE.filter(u => u.role !== 'admin');

  filteredModules.forEach(mod => {
    const isHtml = mod.sourceType === 'html' || Boolean(mod.htmlContent);
    const assignedUsers = regularUsers.filter(u => Array.isArray(u.allowedModules) && (u.allowedModules.includes('*') || u.allowedModules.includes(mod.id)));
    const sourceInfoHtml = isHtml
      ? `
        <div class="text-xs font-semibold text-emerald-700">HTML Mandiri</div>
        <div class="text-xs font-mono text-slate-500 mt-0.5 truncate max-w-[230px]" title="${escapeHtml(mod.fileName || 'index.html')}">${escapeHtml(mod.fileName || 'index.html')}</div>
      `
      : `
        <div class="text-xs font-semibold text-sky-700">Link / URL Aktif</div>
        <div class="text-xs font-mono text-slate-500 mt-0.5 truncate max-w-[230px]" title="${escapeHtml(mod.file || '-')}">${escapeHtml(mod.file || '-')}</div>
      `;

    const tableIconClass = getModuleIconContainerClass(mod, 'w-11 h-11 aspect-square', 'rounded-xl', 'shrink-0 shadow-2xs');

    const tr = document.createElement('tr');
    tr.className = 'hover:bg-slate-50/90 transition';
    tr.innerHTML = `
      <td class="px-5 py-4 align-middle">
        <div class="flex items-center gap-3.5">
          <div class="${tableIconClass}">
            ${renderIconHtml(mod, 'w-5 h-5')}
          </div>
          <div class="min-w-0">
            <div class="font-semibold text-slate-900 text-[13px] leading-snug">${escapeHtml(mod.title)}</div>
            <div class="text-xs text-slate-400 font-mono mt-0.5">${escapeHtml(mod.id)}</div>
          </div>
        </div>
      </td>
      <td class="px-5 py-4 align-middle">${sourceInfoHtml}</td>
      <td class="px-5 py-4 align-middle whitespace-nowrap">
        <span class="text-xs font-medium text-slate-700">${escapeHtml(mod.tag || 'Umum')}</span>
      </td>
      <td class="px-5 py-4 align-middle whitespace-nowrap">
        <span class="text-xs font-semibold text-slate-700 tabular-nums">
          Admin + ${assignedUsers.length} User
        </span>
      </td>
      <td class="px-5 py-4 align-middle text-right whitespace-nowrap">
        <div class="inline-flex items-center justify-end gap-2">
          <button onclick="openModuleDistributeModal('${escapeHtml(mod.id)}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 font-medium text-xs transition inline-flex items-center gap-1.5" title="Atur Distribusi User">
            <i data-lucide="users" class="w-3.5 h-3.5"></i>
            <span>Distribusi</span>
          </button>
          <button onclick="openEditModuleWizard('${escapeHtml(mod.id)}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 text-slate-700 hover:text-sky-700 font-medium text-xs transition inline-flex items-center gap-1.5" title="Konfigurasi Nama, Link Terbaru, Ikon App & HTML">
            <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5"></i>
            <span>Konfigurasi</span>
          </button>
          <button onclick="deleteModule('${escapeHtml(mod.id)}')" class="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition" title="Hapus Modul">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
  safeCreateIcons();
}

async function deleteUser(username) {
  if (username === 'admin' || username === 'higanbana') return;
  showSystemConfirm(
    'Hapus Pengguna',
    `Apakah Anda yakin ingin menghapus akun @${username}? Tindakan ini akan menghapus akun dari Cloud Database.`,
    async () => {
      if (isFirebaseActive && fbDb) {
        try {
          await fbDb.collection('users').doc(username).delete();
        } catch (err) {
          console.error("[Firebase] Error deleting user:", err);
        }
      }
      const filtered = USERS_DATABASE.filter(u => u.username !== username);
      setUsersDatabase(filtered);
      renderAdminUsersTable();
      renderAdminModulesTable();
      showSystemNotice('User Terhapus', `Akun @${username} telah dihapus.`, true);
    }
  );
}

async function deleteModule(moduleId) {
  showSystemConfirm(
    'Hapus Modul',
    `Apakah Anda yakin ingin menghapus modul "${moduleId}"? Modul akan dihapus dari Cloud Firestore.`,
    async () => {
      if (isFirebaseActive && fbDb) {
        try {
          await fbDb.collection('modules').doc(moduleId).delete();
        } catch (err) {
          console.error("[Firebase] Error deleting module:", err);
        }
      }
      delete IN_MEMORY_HTML_STORE[moduleId];
      await saveHtmlToIndexedDb(moduleId, '');
      const filtered = MODULE_REGISTRY.filter(m => m.id !== moduleId);
      setModuleRegistry(filtered);
      await syncModuleAccessAcrossUsers(moduleId, new Set());
      closeTab(moduleId);
      renderAdminModulesTable();
      renderAdminUsersTable();
      renderLaunchpad();
      renderHomePinnedModules();
      showSystemNotice('Modul Dihapus', `Modul "${moduleId}" berhasil dihapus.`, true);
    }
  );
}

/* 20. STEP-BY-STEP USER WIZARD LOGIC */
let currentWizardStep = 1;
let isSubmittingUser = false;

function openCreateUserWizard() {
  currentWizardStep = 1;
  document.getElementById('userWizardForm').reset();
  document.getElementById('wizardOriginalUsername').value = '';
  document.getElementById('wzUsername').removeAttribute('readonly');
  document.getElementById('userWizardHeaderTitle').innerText = 'Tambah Pengguna Baru';
  renderWizardModuleChecklist([]);
  updateWizardStepUI();
  const modal = document.getElementById('userWizardModal');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function editUserWithWizard(username) {
  const user = USERS_DATABASE.find(u => u.username === username);
  if (!user) return;
  currentWizardStep = 2;
  document.getElementById('wizardOriginalUsername').value = user.username;
  document.getElementById('wzName').value = user.name || '';
  document.getElementById('wzUsername').value = user.username;
  document.getElementById('wzUsername').setAttribute('readonly', 'readonly');
  document.getElementById('wzCode').value = user.code || '';
  document.getElementById('wzRole').value = user.role || 'user';
  document.getElementById('userWizardHeaderTitle').innerText = `Edit Hak Akses: ${user.name}`;
  renderWizardModuleChecklist(user.allowedModules || []);
  updateWizardStepUI();
  const modal = document.getElementById('userWizardModal');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function closeUserWizard() {
  const modal = document.getElementById('userWizardModal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 200);
}

function renderWizardModuleChecklist(selectedIds = []) {
  const container = document.getElementById('wizardModuleChecklist');
  if (!container) return;
  container.innerHTML = '';
  if (MODULE_REGISTRY.length === 0) {
    container.innerHTML = '<span class="text-[11px] text-slate-400 p-2 col-span-full">Belum ada modul dalam katalog.</span>';
    return;
  }
  MODULE_REGISTRY.forEach(mod => {
    const isChecked = selectedIds.includes('*') || selectedIds.includes(mod.id);
    const label = document.createElement('label');
    label.className = 'flex items-center space-x-2 p-2 rounded-xl bg-white border border-slate-200 cursor-pointer hover:bg-sky-50 transition';
    label.innerHTML = `
      <input type="checkbox" name="wzModCheck" value="${escapeHtml(mod.id)}" ${isChecked ? 'checked' : ''} class="rounded border-slate-300 text-sky-600 focus:ring-sky-500">
      <span class="text-[11px] text-slate-700 font-medium truncate">${escapeHtml(mod.title)}</span>
    `;
    container.appendChild(label);
  });
}

function toggleWizardCheckboxes(check) {
  document.querySelectorAll('input[name="wzModCheck"]').forEach(cb => cb.checked = check);
}

function toggleWizardRoleCheckboxes(role) {
  const list = document.getElementById('wizardModuleChecklist');
  if (role === 'admin') list.classList.add('opacity-40', 'pointer-events-none');
  else list.classList.remove('opacity-40', 'pointer-events-none');
}

function navigateUserWizard(delta) {
  if (delta === 1) {
    if (currentWizardStep === 1) {
      const name = document.getElementById('wzName').value.trim();
      const username = document.getElementById('wzUsername').value.trim();
      const code = document.getElementById('wzCode').value.trim();
      if (!name || !username || !code) {
        showSystemNotice('Validasi Data', 'Mohon lengkapi Nama, Username, dan Kode Login.');
        return;
      }
    } else if (currentWizardStep === 2) {
      document.getElementById('wzSummaryName').innerText = document.getElementById('wzName').value;
      document.getElementById('wzSummaryUserCode').innerText = `@${document.getElementById('wzUsername').value} (${document.getElementById('wzCode').value})`;
      const role = document.getElementById('wzRole').value;
      document.getElementById('wzSummaryRole').innerText = role;
      if (role === 'admin') {
        document.getElementById('wzSummaryModules').innerText = 'Akses Penuh Seluruh Modul (Administrator)';
      } else {
        const checked = Array.from(document.querySelectorAll('input[name="wzModCheck"]:checked')).map(cb => {
          const m = MODULE_METADATA[cb.value];
          return m ? m.title : cb.value;
        });
        document.getElementById('wzSummaryModules').innerText = checked.length > 0 ? checked.join(', ') : 'Tidak ada modul yang diizinkan.';
      }
    }
  }
  currentWizardStep += delta;
  currentWizardStep = Math.max(1, Math.min(3, currentWizardStep));
  updateWizardStepUI();
}

function updateWizardStepUI() {
  document.getElementById('userWizardStepNumber').innerText = currentWizardStep;
  
  const s1 = document.getElementById('wizardStep1');
  const s2 = document.getElementById('wizardStep2');
  const s3 = document.getElementById('wizardStep3');
  [s1, s2, s3].forEach(s => s.classList.add('hidden'));
  if (currentWizardStep === 1) s1.classList.remove('hidden');
  else if (currentWizardStep === 2) s2.classList.remove('hidden');
  else s3.classList.remove('hidden');

  ['stepDot1', 'stepDot2', 'stepDot3'].forEach((d, idx) => {
    const el = document.getElementById(d);
    if (idx + 1 === currentWizardStep) el.className = 'w-2.5 h-2.5 rounded-full bg-sky-600';
    else el.className = 'w-2.5 h-2.5 rounded-full bg-slate-300';
  });

  const backBtn = document.getElementById('wzBackBtn');
  const cancelBtn = document.getElementById('wzCancelBtn');
  const nextBtn = document.getElementById('wzNextBtn');
  const submitBtn = document.getElementById('wzSubmitBtn');

  if (currentWizardStep === 1) {
    backBtn.classList.add('hidden');
    cancelBtn.classList.remove('hidden');
    nextBtn.classList.remove('hidden');
    submitBtn.classList.add('hidden');
  } else if (currentWizardStep === 2) {
    backBtn.classList.remove('hidden');
    cancelBtn.classList.add('hidden');
    nextBtn.classList.remove('hidden');
    submitBtn.classList.add('hidden');
  } else {
    backBtn.classList.remove('hidden');
    cancelBtn.classList.add('hidden');
    nextBtn.classList.add('hidden');
    submitBtn.classList.remove('hidden');
  }
}

async function handleUserWizardSubmit(e) {
  if (e) e.preventDefault();
  if (isSubmittingUser) return;

  const submitBtn = document.getElementById('wzSubmitBtn');
  const originalUsername = document.getElementById('wizardOriginalUsername').value;
  const username = document.getElementById('wzUsername').value.trim().toLowerCase();
  const code = document.getElementById('wzCode').value.trim().toUpperCase();
  const name = document.getElementById('wzName').value.trim();
  const role = document.getElementById('wzRole').value;

  let allowed = [];
  if (role === 'admin') {
    allowed = ['*'];
  } else {
    allowed = Array.from(document.querySelectorAll('input[name="wzModCheck"]:checked')).map(cb => cb.value);
  }

  const existingUserObj = USERS_DATABASE.find(u => u.username === (originalUsername || username));
  const userData = {
    username,
    code,
    name,
    role,
    allowedModules: allowed,
    pinnedModules: existingUserObj?.pinnedModules || []
  };

  if (!originalUsername && USERS_DATABASE.some(u => u.username === username || (u.code && u.code.toUpperCase() === code))) {
    showSystemNotice('Validasi Gagal', 'Username atau Kode Unik sudah dipakai pengguna lain.');
    return;
  }

  isSubmittingUser = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = 'Menyimpan...';
  }

  try {
    const userList = USERS_DATABASE.filter(u => u.username !== (originalUsername || username));
    userList.push(userData);
    setUsersDatabase(userList);

    if (CURRENT_USER && (CURRENT_USER.username === originalUsername || CURRENT_USER.username === username)) {
      CURRENT_USER = userData;
      document.getElementById('dockUserNameDisplay').innerText = CURRENT_USER.name;
    }

    if (isFirebaseActive && fbDb) {
      try {
        await fbDb.collection('users').doc(username).set(userData, { merge: true });
      } catch (err) {
        console.error("[Firebase Firestore] Error saving user:", err);
      }
    }

    renderAdminUsersTable();
    renderAdminModulesTable();
    renderLaunchpad();
    renderHomePinnedModules();
    closeUserWizard();
    showSystemNotice('Berhasil Disimpan', `Akun ${name} (${code}) berhasil disimpan ke database.`, true);
  } finally {
    isSubmittingUser = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = '✓ Simpan Pengguna';
    }
  }
}

/* 21. MODULE REGISTRATION, CONFIGURATION & 1:1 BORDERLESS ICON ENGINE */
let wizardUploadedHtmlText = '';
let wizardUploadedHtmlFileName = '';
let wizardUploadedIconDataUrl = '';
let wizardPreviewGradient = 'bg-gradient-to-tr from-sky-600 to-indigo-500';
let isSubmittingModule = false;

function updateWizardIconPreviewUI() {
  const box = document.getElementById('modWzIconPreviewBox');
  const statusText = document.getElementById('modWzIconStatusText');
  const resetBtn = document.getElementById('modWzResetIconBtn');
  const titleInput = document.getElementById('modWzTitle');
  const idInput = document.getElementById('modWzId');
  const tagInput = document.getElementById('modWzTag');
  if (!box) return;

  if (wizardUploadedIconDataUrl && isImageIcon(wizardUploadedIconDataUrl)) {
    box.className = 'w-14 h-14 aspect-square rounded-2xl bg-slate-100 flex items-center justify-center shadow-md shrink-0 overflow-hidden border-0 p-0';
    box.innerHTML = `<img src="${escapeHtml(wizardUploadedIconDataUrl)}" alt="Preview Ikon" class="w-full h-full aspect-square object-cover block border-0 m-0 p-0" />`;
    if (statusText) statusText.innerText = '✓ Foto Ikon 1:1 Siap';
    if (resetBtn) resetBtn.classList.remove('hidden');
  } else {
    const sampleTitle = (titleInput && titleInput.value.trim()) ? titleInput.value.trim() : 'Aplikasi Baru';
    const sampleId = (idInput && idInput.value.trim()) ? idInput.value.trim() : sampleTitle.toLowerCase();
    const sampleTag = (tagInput && tagInput.value.trim()) ? tagInput.value.trim() : '';
    const tempMod = { id: sampleId, title: sampleTitle, tag: sampleTag };
    const autoGrad = getAutoModuleGradient(tempMod);
    const autoIcon = getAutoModuleLucideIcon(tempMod);
    box.className = `w-14 h-14 aspect-square rounded-2xl ${autoGrad} flex items-center justify-center text-white shadow-md shrink-0 overflow-hidden border-0 p-0`;
    box.innerHTML = `<i data-lucide="${escapeHtml(autoIcon)}" class="w-7 h-7 text-white drop-shadow-xs"></i>`;
    if (statusText) statusText.innerText = `Ikon Otomatis (${autoIcon})`;
    if (resetBtn) resetBtn.classList.add('hidden');
  }
  safeCreateIcons();
}

async function handleWizardIconUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const statusText = document.getElementById('modWzIconStatusText');
  if (statusText) statusText.innerText = 'Memproses rasio 1:1...';

  try {
    const squareDataUrl = await processImageToSquareDataUrl(file, 256);
    wizardUploadedIconDataUrl = squareDataUrl;
    updateWizardIconPreviewUI();
  } catch (err) {
    if (statusText) statusText.innerText = 'Gagal memproses foto';
    showSystemNotice('Gagal Upload Ikon', 'File gambar tidak dapat diproses. Pastikan format gambar valid (PNG/JPG/WEBP).');
  }
}

function resetWizardIconToDefault() {
  wizardUploadedIconDataUrl = '';
  const fileInput = document.getElementById('modWzIconFileInput');
  if (fileInput) fileInput.value = '';
  updateWizardIconPreviewUI();
}

function openCreateModuleWizard() {
  document.getElementById('moduleWizardForm').reset();
  document.getElementById('modWzEditModeId').value = '';
  document.getElementById('modWizardHeaderTitle').innerText = 'Daftarkan Modul Baru';
  document.getElementById('modWzId').removeAttribute('readonly');
  wizardUploadedHtmlText = '';
  wizardUploadedHtmlFileName = '';
  wizardUploadedIconDataUrl = '';
  wizardPreviewGradient = 'bg-gradient-to-tr from-sky-600 to-indigo-500';
  document.getElementById('modWzFileNameDisplay').innerText = '';
  document.getElementById('modWzUploadProgressContainer').classList.add('hidden');
  updateWizardIconPreviewUI();
  toggleWizardModuleType('link');
  renderModWizardUserChecklist(null);

  const modal = document.getElementById('moduleWizardModal');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

async function openEditModuleWizard(moduleId) {
  const mod = MODULE_METADATA[moduleId];
  if (!mod) return;

  document.getElementById('moduleWizardForm').reset();
  document.getElementById('modWzEditModeId').value = mod.id;
  document.getElementById('modWizardHeaderTitle').innerText = `Konfigurasi Modul: ${mod.title}`;
  document.getElementById('modWzTitle').value = mod.title || '';
  document.getElementById('modWzId').value = mod.id;
  document.getElementById('modWzId').setAttribute('readonly', 'readonly');
  document.getElementById('modWzTag').value = mod.tag || 'Operasional';
  document.getElementById('modWzRecommended').checked = Boolean(mod.recommended);
  document.getElementById('modWzUploadProgressContainer').classList.add('hidden');

  wizardPreviewGradient = mod.gradient || 'bg-gradient-to-tr from-sky-600 to-indigo-500';
  wizardUploadedIconDataUrl = isImageIcon(mod.icon) ? mod.icon : '';
  updateWizardIconPreviewUI();

  const isHtml = mod.sourceType === 'html' || Boolean(mod.htmlContent) || Boolean(IN_MEMORY_HTML_STORE[mod.id]);
  if (isHtml) {
    document.querySelector('input[name="modWzType"][value="upload"]').checked = true;
    toggleWizardModuleType('upload');
    document.getElementById('modWzFileNameDisplay').innerText = 'Memuat informasi berkas HTML...';
    const resolvedHtml = await resolveModuleHtmlContent(mod.id);
    wizardUploadedHtmlText = resolvedHtml || '';
    wizardUploadedHtmlFileName = mod.fileName || `${mod.id}.html`;
    document.getElementById('modWzFileNameDisplay').innerText = wizardUploadedHtmlText
      ? `✓ File HTML Aktif: ${wizardUploadedHtmlFileName} (${(wizardUploadedHtmlText.length / 1024).toFixed(1)} KB) — Pilih file baru jika ingin memperbarui`
      : 'Pilih berkas .html baru untuk memperbarui modul';
  } else {
    wizardUploadedHtmlText = '';
    wizardUploadedHtmlFileName = '';
    document.querySelector('input[name="modWzType"][value="link"]').checked = true;
    toggleWizardModuleType('link');
    document.getElementById('modWzUrl').value = mod.file || '';
    document.getElementById('modWzFileNameDisplay').innerText = '';
  }

  renderModWizardUserChecklist(mod.id);

  const modal = document.getElementById('moduleWizardModal');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function closeModuleWizard() {
  const modal = document.getElementById('moduleWizardModal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 200);
}

function toggleWizardModuleType(type) {
  const linkSec = document.getElementById('modWzLinkSection');
  const uploadSec = document.getElementById('modWzUploadSection');
  const urlInput = document.getElementById('modWzUrl');
  const lblLink = document.getElementById('modWzTypeLabelLink');
  const lblUpload = document.getElementById('modWzTypeLabelUpload');

  if (type === 'upload') {
    linkSec.classList.add('hidden');
    uploadSec.classList.remove('hidden');
    urlInput.removeAttribute('required');
    if (lblUpload) lblUpload.className = 'p-2.5 rounded-2xl border-2 border-sky-500 bg-sky-50/40 flex flex-col cursor-pointer transition';
    if (lblLink) lblLink.className = 'p-2.5 rounded-2xl border-2 border-slate-200 bg-slate-50/40 flex flex-col cursor-pointer transition';
  } else {
    uploadSec.classList.add('hidden');
    linkSec.classList.remove('hidden');
    urlInput.setAttribute('required', 'required');
    if (lblLink) lblLink.className = 'p-2.5 rounded-2xl border-2 border-sky-500 bg-sky-50/40 flex flex-col cursor-pointer transition';
    if (lblUpload) lblUpload.className = 'p-2.5 rounded-2xl border-2 border-slate-200 bg-slate-50/40 flex flex-col cursor-pointer transition';
  }
}

function renderModWizardUserChecklist(editModuleId) {
  const container = document.getElementById('modWzUserChecklist');
  if (!container) return;
  container.innerHTML = '';

  const regularUsers = USERS_DATABASE.filter(u => u.role !== 'admin');
  if (regularUsers.length === 0) {
    container.innerHTML = '<span class="text-[11px] text-slate-400 col-span-full p-1">Belum ada user operator terdaftar (Admin otomatis memiliki akses penuh).</span>';
    return;
  }

  regularUsers.forEach(u => {
    const isChecked = editModuleId
      ? (Array.isArray(u.allowedModules) && (u.allowedModules.includes('*') || u.allowedModules.includes(editModuleId)))
      : true;
    const label = document.createElement('label');
    label.className = 'flex items-center space-x-2 px-2 py-1.5 rounded-lg bg-white border border-slate-200 cursor-pointer hover:bg-sky-50 transition';
    label.innerHTML = `
      <input type="checkbox" name="modWzUserCheck" value="${escapeHtml(u.username)}" ${isChecked ? 'checked' : ''} class="rounded border-slate-300 text-sky-600 focus:ring-sky-500">
      <div class="truncate">
        <span class="text-[11px] font-semibold text-slate-800 block truncate">${escapeHtml(u.name)}</span>
        <span class="text-[9px] font-mono text-slate-400">@${escapeHtml(u.username)}</span>
      </div>
    `;
    container.appendChild(label);
  });
}

function toggleModWizardUserChecks(checked) {
  document.querySelectorAll('input[name="modWzUserCheck"]').forEach(cb => { cb.checked = checked; });
}

function handleWizardHtmlUpload(e) {
  const file = e.target.files[0];
  if (!file) return;

  const displayEl = document.getElementById('modWzFileNameDisplay');
  displayEl.innerText = `Membaca berkas ${file.name}...`;

  const reader = new FileReader();
  reader.onload = function(evt) {
    wizardUploadedHtmlText = evt.target.result || '';
    wizardUploadedHtmlFileName = file.name;
    displayEl.innerText = `✓ Siap Digunakan: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;

    const titleInput = document.getElementById('modWzTitle');
    if (!titleInput.value.trim()) {
      const match = wizardUploadedHtmlText.match(/<title>([^<]+)<\/title>/i);
      if (match && match[1]) {
        titleInput.value = match[1].trim();
      } else {
        titleInput.value = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ');
      }
    }

    const idInput = document.getElementById('modWzId');
    if (!idInput.value.trim() && !idInput.hasAttribute('readonly')) {
      idInput.value = file.name.replace(/\.[^/.]+$/, '').toLowerCase().replace(/[^a-z0-9]/g, '_');
    }
  };
  reader.onerror = function() {
    displayEl.innerText = '❌ Gagal membaca file HTML. Silakan coba pilih ulang file.';
  };
  reader.readAsText(file, 'UTF-8');
}

async function syncModuleAccessAcrossUsers(moduleId, allowedUsernamesSet) {
  const updatedUsers = USERS_DATABASE.map(u => {
    if (u.role === 'admin') return u;
    const currentSet = new Set(Array.isArray(u.allowedModules) ? u.allowedModules : []);
    if (allowedUsernamesSet.has(u.username)) {
      currentSet.add(moduleId);
    } else {
      currentSet.delete(moduleId);
    }
    return {
      ...u,
      allowedModules: Array.from(currentSet)
    };
  });

  setUsersDatabase(updatedUsers);

  if (isFirebaseActive && fbDb) {
    try {
      const batch = fbDb.batch();
      updatedUsers.forEach(u => {
        if (u.role !== 'admin') {
          batch.set(fbDb.collection('users').doc(u.username), u, { merge: true });
        }
      });
      await batch.commit();
    } catch (err) {
      console.warn('[Firebase Firestore] Batch user distribution sync warning:', err);
    }
  }
}

async function handleModuleWizardSubmit(e) {
  if (e) e.preventDefault();
  if (isSubmittingModule) return;

  const submitBtn = document.getElementById('modWzSubmitBtn');
  const editModeId = document.getElementById('modWzEditModeId').value.trim();
  const id = (editModeId || document.getElementById('modWzId').value).trim().toLowerCase().replace(/\s+/g, '_');
  const title = document.getElementById('modWzTitle').value.trim();
  const tag = document.getElementById('modWzTag').value.trim() || 'Operasional';
  const recommended = document.getElementById('modWzRecommended').checked;
  const type = document.querySelector('input[name="modWzType"]:checked').value;

  if (!id || !title) {
    showSystemNotice('Data Belum Lengkap', 'Mohon lengkapi seluruh formulir modul.');
    return;
  }

  if (id === 'admin_control' || id === 'sys_notepad' || id === 'traffic_monitor') {
    showSystemNotice('ID Khusus', 'ID tersebut digunakan oleh sistem internal ENTROPY.');
    return;
  }

  isSubmittingModule = true;
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = 'Memproses...';
    submitBtn.classList.add('opacity-60', 'cursor-not-allowed');
  }

  try {
    const existingMod = MODULE_METADATA[id] || {};
    let finalFileUrl = existingMod.file || '';
    let finalHtmlContent = '';

    if (type === 'upload') {
      if (!wizardUploadedHtmlText) {
        showSystemNotice('Pilih File HTML', 'Silakan pilih berkas .html terlebih dahulu sebelum menyimpan.');
        return;
      }
      finalHtmlContent = wizardUploadedHtmlText;
      IN_MEMORY_HTML_STORE[id] = finalHtmlContent;
      await saveHtmlToIndexedDb(id, finalHtmlContent);

      if (isFirebaseActive && fbStorage) {
        try {
          const progressContainer = document.getElementById('modWzUploadProgressContainer');
          const progressBar = document.getElementById('modWzUploadProgressBar');
          const percentText = document.getElementById('modWzUploadPercentText');
          if (progressContainer) progressContainer.classList.remove('hidden');
          if (progressBar) progressBar.style.width = '45%';
          if (percentText) percentText.innerText = '45%';

          const fileRef = fbStorage.ref(`modules/${id}_${Date.now()}.html`);
          const uploadPromise = fileRef.putString(finalHtmlContent, 'raw', { contentType: 'text/html;charset=utf-8' })
            .then(snap => snap.ref.getDownloadURL());
          const timeoutPromise = new Promise((_, rej) => setTimeout(() => rej(new Error('Storage timeout')), 3500));
          finalFileUrl = await Promise.race([uploadPromise, timeoutPromise]);

          if (progressBar) progressBar.style.width = '100%';
          if (percentText) percentText.innerText = '100%';
        } catch (err) {
          console.warn("[Firebase Storage] Backup skipped, using direct Firestore HTML payload:", err.message);
        }
      }
    } else {
      finalFileUrl = document.getElementById('modWzUrl').value.trim();
      if (!finalFileUrl) {
        showSystemNotice('URL Kosong', 'Mohon masukkan tautan URL web atau Google Sheets.');
        return;
      }
      delete IN_MEMORY_HTML_STORE[id];
      await saveHtmlToIndexedDb(id, '');
    }

    const tempModForAuto = { id, title, tag };
    const chosenGradient = getAutoModuleGradient(tempModForAuto);
    const finalIconValue = wizardUploadedIconDataUrl
      ? wizardUploadedIconDataUrl
      : (!isImageIcon(existingMod.icon) && existingMod.icon && existingMod.icon !== 'box' ? existingMod.icon : getAutoModuleLucideIcon(tempModForAuto));

    const isLargeHtml = type === 'upload' && finalHtmlContent.length > 750000;
    const chunkSize = 700000;
    const totalChunks = isLargeHtml ? Math.ceil(finalHtmlContent.length / chunkSize) : 0;

    const modPayload = {
      id,
      title,
      desc: `Modul operasional ${title}`,
      file: finalFileUrl,
      sourceType: type === 'upload' ? 'html' : 'link',
      htmlContent: type === 'upload' ? finalHtmlContent : '',
      chunkCount: totalChunks,
      fileName: type === 'upload' ? (wizardUploadedHtmlFileName || existingMod.fileName || `${id}.html`) : '',
      icon: finalIconValue,
      gradient: chosenGradient,
      tag,
      recommended,
      showEditButton: type === 'link' && finalFileUrl.includes('docs.google.com')
    };

    const updatedList = [...MODULE_REGISTRY.filter(m => m.id !== id), modPayload];
    setModuleRegistry(updatedList);

    if (isFirebaseActive && fbDb) {
      try {
        const firestorePayload = {
          ...modPayload,
          htmlContent: isLargeHtml ? '' : modPayload.htmlContent
        };
        await fbDb.collection('modules').doc(id).set(firestorePayload);

        if (isLargeHtml) {
          for (let i = 0; i < totalChunks; i++) {
            const slice = finalHtmlContent.slice(i * chunkSize, (i + 1) * chunkSize);
            await fbDb.collection('module_html_chunks').doc(`${id}_chunk_${i}`).set({
              moduleId: id,
              index: i,
              content: slice
            });
          }
        }
      } catch (err) {
        console.error("[Firebase Firestore] Error saving module:", err);
      }
    }

    const checkedUsernames = new Set(
      Array.from(document.querySelectorAll('input[name="modWzUserCheck"]:checked')).map(cb => cb.value)
    );
    await syncModuleAccessAcrossUsers(id, checkedUsernames);

    const existingWrapper = document.getElementById(`wrapper-${id}`);
    if (existingWrapper) {
      existingWrapper.remove();
      if (activeBlobUrlsMap[id]) {
        try { URL.revokeObjectURL(activeBlobUrlsMap[id]); } catch (err) {}
        delete activeBlobUrlsMap[id];
      }
      await createModuleIframe(id);
      if (currentActiveTabId === id) {
        switchToTab(id);
      } else {
        document.getElementById(`wrapper-${id}`)?.classList.add('hidden');
      }
    }

    renderAdminModulesTable();
    renderAdminUsersTable();
    renderLaunchpad();
    renderHomePinnedModules();
    renderDockActiveTabs();
    updateHeaderStatus();
    closeModuleWizard();
    showSystemNotice(
      editModeId ? 'Konfigurasi Diperbarui' : 'Modul Didaftarkan',
      `Modul "${title}" berhasil disimpan dan didistribusikan ke ${checkedUsernames.size} user.`,
      true
    );
  } finally {
    isSubmittingModule = false;
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerText = '✓ Simpan Konfigurasi';
      submitBtn.classList.remove('opacity-60', 'cursor-not-allowed');
    }
  }
}

/* 21.1 QUICK BULK MODULE DISTRIBUTION MODAL */
let activeDistributeModuleId = null;
let tempDistributeUsernames = new Set();

function openModuleDistributeModal(moduleId) {
  const mod = MODULE_METADATA[moduleId];
  if (!mod) return;

  activeDistributeModuleId = moduleId;
  document.getElementById('distModalModuleTitle').innerText = mod.title;
  document.getElementById('distUserSearchInput').value = '';

  tempDistributeUsernames = new Set();
  USERS_DATABASE.forEach(u => {
    if (u.role !== 'admin' && Array.isArray(u.allowedModules) && (u.allowedModules.includes('*') || u.allowedModules.includes(moduleId))) {
      tempDistributeUsernames.add(u.username);
    }
  });

  renderDistributeUserChecklist();
  const modal = document.getElementById('moduleDistributeModal');
  modal.classList.remove('hidden');
  requestAnimationFrame(() => modal.classList.remove('opacity-0'));
  safeCreateIcons();
}

function closeModuleDistributeModal() {
  const modal = document.getElementById('moduleDistributeModal');
  if (!modal) return;
  modal.classList.add('opacity-0');
  setTimeout(() => modal.classList.add('hidden'), 200);
  activeDistributeModuleId = null;
}

function renderDistributeUserChecklist() {
  const container = document.getElementById('distUserChecklistContainer');
  if (!container) return;
  const q = (document.getElementById('distUserSearchInput')?.value || '').toLowerCase().trim();

  const regularUsers = USERS_DATABASE.filter(u =>
    u.role !== 'admin' &&
    ((u.name || '').toLowerCase().includes(q) || (u.username || '').toLowerCase().includes(q) || (u.code || '').toLowerCase().includes(q))
  );

  if (regularUsers.length === 0) {
    container.innerHTML = '<div class="p-4 text-center text-[11px] text-slate-400">Tidak ada user operator yang ditemukan.</div>';
    return;
  }

  container.innerHTML = regularUsers.map(u => {
    const checked = tempDistributeUsernames.has(u.username);
    return `
      <label class="flex items-center justify-between px-3.5 py-2 hover:bg-slate-50 cursor-pointer transition">
        <div class="flex items-center space-x-2.5 min-w-0">
          <input type="checkbox" ${checked ? 'checked' : ''} onchange="toggleSingleDistributeUser('${escapeHtml(u.username)}', this.checked)"
                 class="rounded border-slate-300 text-sky-600 focus:ring-sky-500">
          <div class="truncate">
            <div class="text-[11px] font-bold text-slate-800 truncate">${escapeHtml(u.name)}</div>
            <div class="text-[9.5px] font-mono text-slate-400">@${escapeHtml(u.username)} • ${escapeHtml(u.code)}</div>
          </div>
        </div>
        <span class="text-[9.5px] font-bold px-2 py-0.5 rounded-full ${checked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'} shrink-0">
          ${checked ? 'Diizinkan' : 'Tidak Aktif'}
        </span>
      </label>
    `;
  }).join('');
}

function toggleSingleDistributeUser(username, isChecked) {
  if (isChecked) tempDistributeUsernames.add(username);
  else tempDistributeUsernames.delete(username);
  renderDistributeUserChecklist();
}

function setDistributeAllUsers(selectAll) {
  tempDistributeUsernames.clear();
  if (selectAll) {
    USERS_DATABASE.forEach(u => {
      if (u.role !== 'admin') tempDistributeUsernames.add(u.username);
    });
  }
  renderDistributeUserChecklist();
}

async function saveModuleDistribution() {
  if (!activeDistributeModuleId) return;
  const btn = document.getElementById('distSaveBtn');
  const modTitle = MODULE_METADATA[activeDistributeModuleId]?.title || activeDistributeModuleId;
  if (btn) btn.disabled = true;

  try {
    await syncModuleAccessAcrossUsers(activeDistributeModuleId, tempDistributeUsernames);
    const count = tempDistributeUsernames.size;
    closeModuleDistributeModal();
    renderAdminModulesTable();
    renderAdminUsersTable();
    renderHomePinnedModules();
    showSystemNotice('Distribusi Berhasil', `Akses modul "${modTitle}" telah diperbarui untuk ${count} user.`, true);
  } finally {
    if (btn) btn.disabled = false;
  }
}

/* 22. DOCK PARABOLIC MAGNIFICATION & RADIAL SEMICIRCLE INTERACTIONS */
function setupDockMagnification() {
  const dock = document.getElementById('macDock');
  if (dock) {
    dock.addEventListener('mousemove', (e) => {
      if (isDockHidden) return;
      const items = dock.querySelectorAll('.dock-item');
      items.forEach(item => {
        const rect = item.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const distance = Math.abs(e.clientX - center);
        const maxDistance = 140;
        if (distance < maxDistance) {
          const factor = Math.cos((distance / maxDistance) * (Math.PI / 2));
          const scale = 1 + (0.32 * factor);
          const liftY = -(factor * 8);
          item.style.transform = `translateY(${liftY.toFixed(1)}px) scale(${scale.toFixed(3)})`;
          item.style.margin = `0 ${Math.max(0, (scale - 1) * 6).toFixed(1)}px`;
        } else {
          item.style.transform = 'translateY(0) scale(1)';
          item.style.margin = '0';
        }
      });
    });
    dock.addEventListener('mouseleave', () => {
      const items = dock.querySelectorAll('.dock-item');
      items.forEach(item => {
        item.style.transform = 'translateY(0) scale(1)';
        item.style.margin = '0';
      });
    });
  }
}

/* 23. WINDOW GLOBAL BINDINGS */
window.toggleLaunchpad = toggleLaunchpad;
window.setLaunchpadViewMode = setLaunchpadViewMode;
window.filterLaunchpadModules = filterLaunchpadModules;
window.togglePinModule = togglePinModule;
window.renderHomePinnedModules = renderHomePinnedModules;
window.minimizeToHome = minimizeToHome;
window.openModule = openModule;
window.openModuleInNewTabById = openModuleInNewTabById;
window.openActiveModuleInNewTab = openActiveModuleInNewTab;
window.dismissModuleErrorBlurOverlay = dismissModuleErrorBlurOverlay;
window.switchToTab = switchToTab;
window.closeTab = closeTab;
window.refreshTab = refreshTab;
window.refreshCurrentTab = refreshCurrentTab;
window.zoomActiveTab = zoomActiveTab;
window.resetActiveTabZoom = resetActiveTabZoom;
window.toggleFloatingNotepad = toggleFloatingNotepad;
window.openFloatingNotepad = openFloatingNotepad;
window.closeFloatingNotepad = closeFloatingNotepad;
window.togglePinNotepad = togglePinNotepad;
window.toggleCollapseNotepad = toggleCollapseNotepad;
window.saveNotepadContent = saveNotepadContent;
window.addNotepadTimestamp = addNotepadTimestamp;
window.copyNotepadNotes = copyNotepadNotes;
window.clearNotepadNotes = clearNotepadNotes;
window.hideDock = hideDock;
window.showDock = showDock;
window.toggleDock = toggleDock;
window.showLogoutConfirm = showLogoutConfirm;
window.cancelLogout = cancelLogout;
window.confirmLogout = confirmLogout;
window.showLoginModalStage = showLoginModalStage;
window.hideLoginModalStage = hideLoginModalStage;
window.handleUniqueCodeLogin = handleUniqueCodeLogin;
window.toggleHistoryDrawer = toggleHistoryDrawer;
window.clearHistoryLog = clearHistoryLog;
window.openAdminPanel = openAdminPanel;
window.closeAdminPanel = closeAdminPanel;
window.switchAdminTab = switchAdminTab;
window.copyAdminUserCode = copyAdminUserCode;
window.renderTrafficMonitoringAnalytics = renderTrafficMonitoringAnalytics;
window.clearTrafficAnalyticsHistory = clearTrafficAnalyticsHistory;
window.handleBrandingImageUpload = handleBrandingImageUpload;
window.resetBrandingImage = resetBrandingImage;
window.deleteUser = deleteUser;
window.deleteModule = deleteModule;
window.openCreateUserWizard = openCreateUserWizard;
window.editUserWithWizard = editUserWithWizard;
window.closeUserWizard = closeUserWizard;
window.navigateUserWizard = navigateUserWizard;
window.toggleWizardCheckboxes = toggleWizardCheckboxes;
window.toggleWizardRoleCheckboxes = toggleWizardRoleCheckboxes;
window.handleUserWizardSubmit = handleUserWizardSubmit;
window.openCreateModuleWizard = openCreateModuleWizard;
window.openEditModuleWizard = openEditModuleWizard;
window.closeModuleWizard = closeModuleWizard;
window.toggleWizardModuleType = toggleWizardModuleType;
window.toggleModWizardUserChecks = toggleModWizardUserChecks;
window.handleWizardHtmlUpload = handleWizardHtmlUpload;
window.handleWizardIconUpload = handleWizardIconUpload;
window.resetWizardIconToDefault = resetWizardIconToDefault;
window.updateWizardIconPreviewUI = updateWizardIconPreviewUI;
window.handleModuleWizardSubmit = handleModuleWizardSubmit;
window.openModuleDistributeModal = openModuleDistributeModal;
window.closeModuleDistributeModal = closeModuleDistributeModal;
window.renderDistributeUserChecklist = renderDistributeUserChecklist;
window.toggleSingleDistributeUser = toggleSingleDistributeUser;
window.setDistributeAllUsers = setDistributeAllUsers;
window.saveModuleDistribution = saveModuleDistribution;
window.closeSystemNotice = closeSystemNotice;
window.closeSystemConfirm = closeSystemConfirm;

/* 24. SHORTCUTS (ALT + SPASI, E, ESC) & DOM READY */
window.addEventListener('keydown', (e) => {
  const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
  const isEditable = document.activeElement && (
    document.activeElement.isContentEditable || 
    activeTag === 'input' || 
    activeTag === 'textarea' || 
    activeTag === 'select'
  );

  const loginOverlay = document.getElementById('loginOverlay');
  const isLoginVisible = loginOverlay && !loginOverlay.classList.contains('hidden');

  if (e.ctrlKey && (e.code === 'Space' || e.key === ' ') && !isLoginVisible && CURRENT_USER) {
    e.preventDefault();
    toggleDock();
    return;
  }

  if (e.key === 'Escape') {
    const modal = document.getElementById('launchpadModal');
    if (modal && !modal.classList.contains('hidden')) toggleLaunchpad();
    const loginModal = document.getElementById('loginModalStage');
    if (loginModal && !loginModal.classList.contains('hidden')) hideLoginModalStage();
    const adminModal = document.getElementById('adminPanelModal');
    if (adminModal && !adminModal.classList.contains('hidden')) closeAdminPanel();
    const userWz = document.getElementById('userWizardModal');
    if (userWz && !userWz.classList.contains('hidden')) closeUserWizard();
    const modWz = document.getElementById('moduleWizardModal');
    if (modWz && !modWz.classList.contains('hidden')) closeModuleWizard();
    const distModal = document.getElementById('moduleDistributeModal');
    if (distModal && !distModal.classList.contains('hidden')) closeModuleDistributeModal();
    const historyDrawer = document.getElementById('historyDrawer');
    if (historyDrawer && !historyDrawer.classList.contains('hidden')) toggleHistoryDrawer();
    closeSystemNotice();
    closeSystemConfirm(false);
  }

  if ((e.key === 'e' || e.key === 'E') && !e.ctrlKey && !e.altKey && !e.metaKey) {
    if (!isEditable && !isLoginVisible && CURRENT_USER) {
      e.preventDefault();
      toggleLaunchpad();
    }
  }
});

window.addEventListener('DOMContentLoaded', () => {
  safeCreateIcons();
  initFirebaseIntegration();
  bootstrapBrandingAssets();
  setupDockMagnification();
  setupNotepadWindowDrag();
  initNotepadStorage();
  renderLaunchpad();
  renderHomePinnedModules();
  updateHeaderStatus();
  updateZoomDisplay();
});
