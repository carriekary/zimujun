/* 小野字幕君 — 極簡 Service Worker
 * 目的：讓 index.html 的註冊成功、消除 404，但不改變任何網路行為。
 *
 * 刻意「不」註冊 fetch 處理器：
 *  - 本頁是單檔且頻繁改版，快取 index.html 會讓使用者一直拿到舊版；
 *  - 劇集其實是 HLS 影片串流（m3u8 / .ts），快取片段會吃掉 iPhone 的
 *    儲存與記憶體，正是「無法顯示網頁」的風險來源；
 *  - kuromoji 字典、CDN 程式庫、Google 字體也一律走網路，
 *    避免不透明（opaque）回應長期佔用 Cache Storage。
 */
'use strict';

self.addEventListener('install', function () {
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf('xiaoye-') === 0;   // 只清自己前綴的舊快取，不動同網域其它應用
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

// 沒有 fetch 監聽：所有請求直接走網路，行為等同沒有 Service Worker。
