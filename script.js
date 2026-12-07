// كلمة مرور لوحة الإدارة (غيّرها لكلمة مرور خاصة بك قبل الرفع على GitHub)
const ADMIN_PASSWORD = "1234";

const role = document.body.dataset.role; // "client" أو "admin"
const STORAGE_KEY = "admin_draft_apps_v2";
let apps = [];

const appsGrid = document.getElementById("appsGrid");
const appsCount = document.getElementById("appsCount");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

function init() {
  if (role === "client") {
    apps = typeof STORE_APPS !== "undefined" ? [...STORE_APPS] : [];
    renderApps();
  } else if (role === "admin") {
    setupAdminAuth();
  }
}

// نظام دخول لوحة الإدارة
function setupAdminAuth() {
  const authGate = document.getElementById("authGate");
  const adminWorkspace = document.getElementById("adminWorkspace");
  const loginForm = document.getElementById("loginForm");

  if (sessionStorage.getItem("is_admin_logged") === "true") {
    authGate.classList.add("hidden");
    adminWorkspace.classList.remove("hidden");
    loadAdminApps();
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const pass = document.getElementById("adminPassInput").value;
    if (pass === ADMIN_PASSWORD) {
      sessionStorage.setItem("is_admin_logged", "true");
      authGate.classList.add("hidden");
      adminWorkspace.classList.remove("hidden");
      loadAdminApps();
      showToast("أهلاً بك في لوحة الإدارة");
    } else {
      showToast("❌ كلمة المرور غير صحيحة");
    }
  });
}

function loadAdminApps() {
  const savedDraft = localStorage.getItem(STORAGE_KEY);
  if (savedDraft) {
    try {
      apps = JSON.parse(savedDraft);
    } catch {
      apps = typeof STORE_APPS !== "undefined" ? [...STORE_APPS] : [];
    }
  } else {
    apps = typeof STORE_APPS !== "undefined" ? [...STORE_APPS] : [];
  }
  renderApps();
}

function saveAdminDraft() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
}

function renderApps() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  const filtered = apps.filter(app => {
    const matchesQuery =
      app.name.toLowerCase().includes(query) ||
      app.description.toLowerCase().includes(query);
    const matchesCat = category === "all" || app.category === category;
    return matchesQuery && matchesCat;
  });

  appsCount.textContent = filtered.length;
  appsGrid.innerHTML = "";

  if (filtered.length === 0) {
    emptyState.classList.remove("hidden");
    return;
  }
  emptyState.classList.add("hidden");

  filtered.forEach(app => {
    const isImageIcon = app.icon && (app.icon.startsWith("http") || app.icon.startsWith("data:"));
    const iconHtml = isImageIcon
      ? `<img src="${escapeHtml(app.icon)}" alt="${escapeHtml(app.name)}">`
      : escapeHtml(app.icon || "📱");

    const variantsCount = app.iconVariants && app.iconVariants.length > 0
      ? `<span class="badge">${app.iconVariants.length} مقاسات أيقونة</span>`
      : "";

    const card = document.createElement("div");
    card.className = "app-card";
    card.innerHTML = `
      <div>
        <div class="app-card-top">
          <div class="app-icon">${iconHtml}</div>
          <div class="app-title-area">
            <h4>${escapeHtml(app.name)}</h4>
            <div class="app-badges">
              <span class="badge badge-cat">${escapeHtml(app.category)}</span>
              <span class="badge">${escapeHtml(app.version)}</span>
              <span class="badge">${escapeHtml(app.size)}</span>
              ${role === "admin" ? variantsCount : ""}
            </div>
          </div>
        </div>
        <p class="app-desc" style="margin-top: 14px;">${escapeHtml(app.description)}</p>
      </div>

      <div>
        <div class="app-meta">
          <span>النظام: Android</span>
          <span>الصيغة: APK مباشر</span>
        </div>

        <div class="card-actions" style="margin-top: 12px;">
          <a href="${escapeHtml(app.downloadUrl)}"
             download="${escapeHtml(app.name)}.apk"
             target="_blank"
             rel="noopener noreferrer"
             class="btn btn-download"
             onclick="showToast('جاري بدء تحميل ${escapeHtml(app.name)}...')">
             ⬇️ تحميل التطبيق (${escapeHtml(app.size)})
          </a>

          ${role === "admin" ? `
            <div class="admin-controls">
              <button class="btn btn-secondary" onclick="openEditModal('${app.id}')">✏️ تعديل</button>
              <button class="btn btn-danger" onclick="deleteApp('${app.id}')">🗑️ حذف</button>
            </div>
          ` : ""}
        </div>
      </div>
    `;
    appsGrid.appendChild(card);
  });
}

// أحداث خاصة بصفحة الإدارة فقط
if (role === "admin") {
  const appModal = document.getElementById("appModal");
  const appForm = document.getElementById("appForm");
  const modalTitle = document.getElementById("modalTitle");

  // إدارة الأيقونات متعددة المقاسات
  let currentIconVariants = [];
  const appIconInput = document.getElementById("appIcon");
  const mainIconPreview = document.getElementById("mainIconPreview");
  const uploadedIconsList = document.getElementById("uploadedIconsList");

  function updateMainIconPreview(val) {
    const clean = (val || "📱").trim();
    if (clean.startsWith("http") || clean.startsWith("data:")) {
      mainIconPreview.innerHTML = `<img src="${escapeHtml(clean)}" alt="icon">`;
    } else {
      mainIconPreview.textContent = clean;
    }
  }

  appIconInput.addEventListener("input", (e) => {
    updateMainIconPreview(e.target.value);
  });

  function renderUploadedIcons() {
    if (currentIconVariants.length === 0) {
      uploadedIconsList.classList.add("hidden");
      uploadedIconsList.innerHTML = "";
      return;
    }

    uploadedIconsList.classList.remove("hidden");
    uploadedIconsList.innerHTML = currentIconVariants.map((item, idx) => `
      <div class="icon-size-chip">
        <img src="${item.dataUrl}" alt="${item.sizeLabel}">
        <div>
          <strong>${item.sizeLabel}</strong>
          <span class="format-tag">${item.format}</span>
        </div>
        <button type="button" class="remove-chip-btn" onclick="removeIconVariant(${idx})" title="حذف المقاس">&times;</button>
      </div>
    `).join("");

    // اختيار أكبر مقاس تلقائياً كأيقونة رئيسية للتطبيق
    const sorted = [...currentIconVariants].sort((a, b) => (b.width * b.height) - (a.width * a.height));
    if (sorted[0]) {
      appIconInput.value = sorted[0].dataUrl;
      updateMainIconPreview(sorted[0].dataUrl);
    }
  }

  window.removeIconVariant = function (index) {
    currentIconVariants.splice(index, 1);
    if (currentIconVariants.length === 0) {
      appIconInput.value = "📱";
      updateMainIconPreview("📱");
    }
    renderUploadedIcons();
  };

  document.getElementById("iconFilesInput").addEventListener("change", async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    let duplicatesRemoved = 0;
    let addedCount = 0;

    for (const file of files) {
      const ext = file.name.split(".").pop().toLowerCase();
      const allowed = ["ico", "png", "jpg", "jpeg", "webp", "svg"];
      if (!allowed.includes(ext)) {
        showToast(`⚠️ صيغة غير مدعومة: ${file.name}`);
        continue;
      }

      try {
        const iconObj = await readAndProcessImage(file, ext);
        const existingIdx = currentIconVariants.findIndex(v => v.sizeLabel === iconObj.sizeLabel);
        if (existingIdx !== -1) {
          currentIconVariants.splice(existingIdx, 1);
          duplicatesRemoved++;
        }
        currentIconVariants.push(iconObj);
        addedCount++;
      } catch {
        showToast(`❌ تعذر قراءة الصورة: ${file.name}`);
      }
    }

    renderUploadedIcons();
    e.target.value = "";

    if (duplicatesRemoved > 0) {
      showToast(`✅ تم رفع ${addedCount} صورة وحذف ${duplicatesRemoved} مقاس متكرر تلقائيًا`);
    } else if (addedCount > 0) {
      showToast(`✅ تم إضافة ${addedCount} مقاس للأيقونة بنجاح`);
    }
  });

  function readAndProcessImage(file, ext) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const rawDataUrl = event.target.result;
        const img = new Image();
        img.onload = () => {
          const width = img.naturalWidth || 64;
          const height = img.naturalHeight || 64;
          const sizeLabel = `${width}x${height}`;

          let finalDataUrl = rawDataUrl;
          if (ext !== "ico" && ext !== "svg" && (width > 256 || height > 256)) {
            const canvas = document.createElement("canvas");
            const scale = 256 / Math.max(width, height);
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            finalDataUrl = canvas.toDataURL(ext === "jpg" || ext === "jpeg" ? "image/jpeg" : "image/png", 0.85);
          }

          resolve({
            sizeLabel,
            width,
            height,
            format: ext,
            dataUrl: finalDataUrl
          });
        };
        img.onerror = reject;
        img.src = rawDataUrl;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  document.getElementById("openAddModalBtn").addEventListener("click", () => {
    appForm.reset();
    document.getElementById("appId").value = "";
    document.getElementById("appIcon").value = "📱";
    currentIconVariants = [];
    renderUploadedIcons();
    updateMainIconPreview("📱");
    modalTitle.textContent = "إضافة تطبيق جديد";
    appModal.classList.remove("hidden");
  });

  window.openEditModal = function (id) {
    const app = apps.find(a => a.id === id);
    if (!app) return;

    document.getElementById("appId").value = app.id;
    document.getElementById("appName").value = app.name;
    document.getElementById("appCategory").value = app.category;
    document.getElementById("appVersion").value = app.version;
    document.getElementById("appSize").value = app.size;
    document.getElementById("appIcon").value = app.icon;
    document.getElementById("appDesc").value = app.description;
    document.getElementById("appDownloadUrl").value = app.downloadUrl;

    currentIconVariants = app.iconVariants ? [...app.iconVariants] : [];
    renderUploadedIcons();
    updateMainIconPreview(app.icon);

    modalTitle.textContent = "تعديل بيانات التطبيق";
    appModal.classList.remove("hidden");
  };

  window.deleteApp = function (id) {
    const app = apps.find(a => a.id === id);
    if (!app) return;
    if (confirm(`هل أنت متأكد من حذف تطبيق "${app.name}"؟`)) {
      apps = apps.filter(a => a.id !== id);
      saveAdminDraft();
      renderApps();
      showToast("تم حذف التطبيق (تذكّر تحميل apps-data.js المحدّث)");
    }
  };

  document.getElementById("localApkInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const sizeInMB = (file.size / (1024 * 1024)).toFixed(1) + " MB";
    document.getElementById("appSize").value = sizeInMB;
    const nameInput = document.getElementById("appName");
    if (!nameInput.value.trim()) {
      nameInput.value = file.name.replace(/\.apk$/i, "");
    }
    showToast(`تم قراءة حجم الملف: ${sizeInMB}`);
  });

  document.getElementById("convertDriveBtn").addEventListener("click", () => {
    const urlInput = document.getElementById("appDownloadUrl");
    const val = urlInput.value.trim();
    const match = val.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || val.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      urlInput.value = `https://drive.google.com/uc?export=download&id=${match[1]}`;
      showToast("✅ تم تحويل رابط Google Drive إلى رابط تحميل مباشر!");
    } else {
      showToast("⚠️ تأكد من لصق رابط مشاركة Google Drive صحيح أولاً");
    }
  });

  appForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const id = document.getElementById("appId").value;

    const appData = {
      id: id || "app-" + Date.now(),
      name: document.getElementById("appName").value.trim(),
      category: document.getElementById("appCategory").value,
      version: document.getElementById("appVersion").value.trim(),
      size: document.getElementById("appSize").value.trim(),
      icon: document.getElementById("appIcon").value.trim() || "📱",
      iconVariants: [...currentIconVariants],
      description: document.getElementById("appDesc").value.trim(),
      downloadUrl: document.getElementById("appDownloadUrl").value.trim()
    };

    if (id) {
      const index = apps.findIndex(a => a.id === id);
      if (index !== -1) apps[index] = appData;
      showToast("تم التعديل! اضغط تحميل apps-data.js لرفعه على GitHub");
    } else {
      apps.unshift(appData);
      showToast("تمت الإضافة! اضغط تحميل apps-data.js لرفعه على GitHub");
    }

    saveAdminDraft();
    renderApps();
    appModal.classList.add("hidden");
  });

  // تحميل ملف apps-data.js جاهزاً للرفع على GitHub
  document.getElementById("downloadDataFileBtn").addEventListener("click", () => {
    const fileContent = `const STORE_APPS = ${JSON.stringify(apps, null, 2)};\n`;
    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "apps-data.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("💾 تم تحميل ملف apps-data.js — ارفعه في GitHub لتحديث الموقع");
  });

  document.getElementById("closeModalBtn").addEventListener("click", () => appModal.classList.add("hidden"));
  document.getElementById("cancelModalBtn").addEventListener("click", () => appModal.classList.add("hidden"));
}

searchInput.addEventListener("input", renderApps);
categoryFilter.addEventListener("change", renderApps);

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.classList.add("hidden"), 3200);
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

init();
