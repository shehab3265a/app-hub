// البيانات الافتراضية للتطبيقات (يمكنك استبدالها بالكود المصدّر عند رفع الموقع على الاستضافة)
const DEFAULT_APPS = [
  {
    id: "app-1",
    name: "FitLife Gym Tracker",
    category: "رياضة وصحة",
    version: "v1.2.0",
    size: "28.5 MB",
    icon: "🏋️",
    description: "تطبيق متكامل لتتبع تمارين الجيم والأوزان والعدّات حسب العضلات مع مؤقت راحة وإحصائيات تقدم بدون الحاجة للإنترنت.",
    downloadUrl: "https://github.com/username/releases/download/v1.2.0/fitlife.apk",
    downloadsCount: 142
  },
  {
    id: "app-2",
    name: "مفكرة المحامي الذكية",
    category: "إنتاجية",
    version: "v2.0.1",
    size: "34.0 MB",
    icon: "⚖️",
    description: "نظام إدارة القضايا ومواعيد الجلسات وبيانات الموكلين يعمل بالكامل أوفلاين مع تنبيهات ذكية وتقارير منظمة.",
    downloadUrl: "https://github.com/username/releases/download/v2.0.1/lawyer-app.apk",
    downloadsCount: 89
  },
  {
    id: "app-3",
    name: "StreamSat Guide",
    category: "أدوات",
    version: "v1.0.5",
    size: "19.2 MB",
    icon: "📡",
    description: "دليل ترددات القنوات الرياضية وجدول المباريات اليومي مع إشعارات فورية قبل بداية أهم اللقاءات.",
    downloadUrl: "https://github.com/username/releases/download/v1.0.5/streamsat.apk",
    downloadsCount: 215
  }
];

const STORAGE_KEY = "my_personal_app_hub_v1";
let apps = [];
let adminMode = false;
let tempBlobUrl = null;

// عناصر DOM
const appsGrid = document.getElementById("appsGrid");
const appsCount = document.getElementById("appsCount");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");

// عناصر النوافذ المنبثقة
const appModal = document.getElementById("appModal");
const appForm = document.getElementById("appForm");
const modalTitle = document.getElementById("modalTitle");
const toggleAdminBtn = document.getElementById("toggleAdminBtn");
const adminBadge = document.getElementById("adminBadge");

// تهيئة التطبيق عند التحميل
function init() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      apps = JSON.parse(saved);
    } catch {
      apps = [...DEFAULT_APPS];
    }
  } else {
    apps = [...DEFAULT_APPS];
    saveApps();
  }
  renderApps();
}

function saveApps() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(apps));
}

// عرض البطاقات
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
            </div>
          </div>
        </div>
        <p class="app-desc" style="margin-top: 14px;">${escapeHtml(app.description)}</p>
      </div>

      <div>
        <div class="app-meta">
          <span>صيغة الملف: APK</span>
          <span>مرات التحميل: <strong id="dl-count-${app.id}">${app.downloadsCount || 0}</strong></span>
        </div>

        <div class="card-actions" style="margin-top: 12px;">
          <a href="${escapeHtml(app.downloadUrl)}"
             download="${escapeHtml(app.name)}.apk"
             target="_blank"
             rel="noopener noreferrer"
             class="btn btn-download"
             onclick="handleDownloadClick('${app.id}')">
             ⬇️ تحميل التطبيق (${escapeHtml(app.size)})
          </a>

          ${adminMode ? `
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

// زيادة عداد التحميلات
window.handleDownloadClick = function (id) {
  const app = apps.find(a => a.id === id);
  if (app) {
    app.downloadsCount = (app.downloadsCount || 0) + 1;
    saveApps();
    const countEl = document.getElementById(`dl-count-${id}`);
    if (countEl) countEl.textContent = app.downloadsCount;
    showToast(`بدأ تحميل ${app.name}...`);
  }
};

// تفعيل / إلغاء وضع الإدارة
toggleAdminBtn.addEventListener("click", () => {
  adminMode = !adminMode;
  toggleAdminBtn.classList.toggle("active", adminMode);
  adminBadge.classList.toggle("hidden", !adminMode);
  renderApps();
  showToast(adminMode ? "تم تفعيل وضع الإدارة (تعديل وحذف)" : "تم إغلاق وضع الإدارة");
});

// فتح نافذة الإضافة
document.getElementById("openAddModalBtn").addEventListener("click", () => {
  appForm.reset();
  document.getElementById("appId").value = "";
  document.getElementById("appIcon").value = "📱";
  modalTitle.textContent = "إضافة تطبيق جديد";
  tempBlobUrl = null;
  appModal.classList.remove("hidden");
});

// فتح نافذة التعديل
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

  modalTitle.textContent = "تعديل بيانات التطبيق";
  appModal.classList.remove("hidden");
};

// حذف تطبيق
window.deleteApp = function (id) {
  const app = apps.find(a => a.id === id);
  if (!app) return;
  if (confirm(`هل أنت متأكد من حذف تطبيق "${app.name}"؟`)) {
    apps = apps.filter(a => a.id !== id);
    saveApps();
    renderApps();
    showToast("تم حذف التطبيق بنجاح");
  }
};

// قراءة ملف APK محلي لملء الحجم والاسم تلقائياً
document.getElementById("localApkInput").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const sizeInMB = (file.size / (1024 * 1024)).toFixed(1) + " MB";
  document.getElementById("appSize").value = sizeInMB;

  const nameInput = document.getElementById("appName");
  if (!nameInput.value.trim()) {
    nameInput.value = file.name.replace(/\.apk$/i, "");
  }

  // إنشاء رابط مؤقت للتجربة المحلية
  if (tempBlobUrl) URL.revokeObjectURL(tempBlobUrl);
  tempBlobUrl = URL.createObjectURL(file);

  const urlInput = document.getElementById("appDownloadUrl");
  if (!urlInput.value.trim()) {
    urlInput.value = tempBlobUrl;
  }

  document.getElementById("localFileStatus").textContent =
    `✅ تم قراءة الملف "${file.name}" (${sizeInMB}). يمكنك الآن استبدال الرابط برابط GitHub/Cloudflare قبل النشر.`;
  showToast(`تم قراءة حجم الملف: ${sizeInMB}`);
});

// تحويل رابط مشاركة Google Drive إلى رابط تحميل مباشر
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

// حفظ التطبيق (إضافة أو تعديل)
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
    description: document.getElementById("appDesc").value.trim(),
    downloadUrl: document.getElementById("appDownloadUrl").value.trim(),
    downloadsCount: id ? (apps.find(a => a.id === id)?.downloadsCount || 0) : 0
  };

  if (id) {
    const index = apps.findIndex(a => a.id === id);
    if (index !== -1) apps[index] = appData;
    showToast("تم تحديث بيانات التطبيق بنجاح");
  } else {
    apps.unshift(appData);
    showToast("تمت إضافة التطبيق إلى متجرك!");
  }

  saveApps();
  renderApps();
  appModal.classList.add("hidden");
});

// إغلاق النوافذ
document.getElementById("closeModalBtn").addEventListener("click", () => appModal.classList.add("hidden"));
document.getElementById("cancelModalBtn").addEventListener("click", () => appModal.classList.add("hidden"));

// تصدير البيانات للكود
const exportModal = document.getElementById("exportModal");
document.getElementById("exportDataBtn").addEventListener("click", () => {
  const code = `const DEFAULT_APPS = ${JSON.stringify(apps, null, 2)};`;
  document.getElementById("exportCodeArea").value = code;
  exportModal.classList.remove("hidden");
});

document.getElementById("closeExportBtn").addEventListener("click", () => exportModal.classList.add("hidden"));

document.getElementById("copyExportBtn").addEventListener("click", () => {
  const area = document.getElementById("exportCodeArea");
  area.select();
  navigator.clipboard.writeText(area.value);
  showToast("📋 تم نسخ كود التطبيقات إلى الحافظة!");
});

// البحث والفلترة
searchInput.addEventListener("input", renderApps);
categoryFilter.addEventListener("change", renderApps);

// إشعار Toast
function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3200);
}

// حماية النصوص من XSS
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