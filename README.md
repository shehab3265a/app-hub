# 📱 App Hub — Personal Android App Storefront

A clean, responsive Arabic RTL web storefront built with vanilla HTML, CSS, and JavaScript to showcase and distribute personal Android (`.apk`) applications via direct cloud download links (GitHub Releases, Cloudflare R2, or Google Drive).

## ✨ Features

* **Separated Client & Owner Roles:**
  * **Client View (`index.html`):** Clean public storefront with instant search, category filtering, and one-click direct APK downloads.
  * **Admin Dashboard (`admin.html`):** Password-protected owner workspace to add, edit, or delete apps, auto-read `.apk` file sizes, convert Google Drive share links into direct download links, and export the updated `apps-data.js` file.
* **Zero-Backend Architecture:** Fully compatible with static hosting like **GitHub Pages**, **Vercel**, or **Netlify**, offloading large `.apk` binaries to external cloud storage.
* **Responsive Dark UI:** Built with modern CSS Grid/Flexbox and Arabic typography (`Cairo`).

## 📂 Project Structure

```text
├── index.html      # Public storefront for users
├── admin.html      # Password-protected owner dashboard
├── apps-data.js    # Centralized app catalog data
├── style.css       # Dark-themed RTL styling
└── script.js       # Storefront logic, filtering, and admin export tools
