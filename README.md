# Berry Lottery ♡ 莓果抽獎所

一個粉色莓果系、Coquette 字體風格、可直接部署到 GitHub Pages 的抽獎小工具。

## 功能
- 每行一位參加者，支援直接貼上名單
- 自訂獎項名稱與各獎項名額
- 一次抽出所有獎項
- 同一輪抽獎中，每位參加者最多中獎一次
- 抽獎動畫、得獎卡片與莓果彩帶效果
- 匯出 CSV 得獎名單
- 獎項、名單與結果會儲存在目前瀏覽器的 localStorage

## 部署到 GitHub Pages
1. 在 GitHub 建立一個新的 Repository（例如 `berry-lottery`）。
2. 將 `index.html` 和 `README.md` 上傳到 Repository 根目錄。
3. 開啟 Repository 的 **Settings → Pages**。
4. 在 **Build and deployment** 選擇 **Deploy from a branch**。
5. Branch 選 `main`，資料夾選 `/ (root)`，按 **Save**。
6. 等待部署完成，GitHub Pages 會提供網站網址。

## 注意
- 資料保存在使用者自己的瀏覽器，不會自動同步到其他裝置或其他人的瀏覽器。
- 抽獎採用瀏覽器端隨機洗牌，適合一般活動與朋友間抽獎；不應作為需具備第三方可驗證、公平性稽核或法規要求的正式抽獎系統。
