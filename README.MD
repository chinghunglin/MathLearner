# 學數研究（MathLearner）

專為國小學生與家長設計的數學學習單產生器與離線對答案系統。  
採用 **確定性偽隨機數演算法（Mulberry32 PRNG）** 與 **特徵碼編解碼**，無需後端伺服器與資料庫，純靜態部署即可在任何裝置上透過特徵碼、Code 128 一維條碼或 QR Code 100% 還原對應考卷與解答卷。

已經發布到    https://chinghunglin.github.io/MathLearner

本機開發啟動 npm run dev
本機開啟網站 http://localhost:5173
---

## 一、電腦端啟動方式

### 環境需求
- Node.js 20 以上（建議 v22+）

### 1. 安裝相依套件（首次使用）
```powershell
npm install
```

### 2. 本機開發啟動（列印考卷用）
```powershell
npm run dev
```
啟動後用瀏覽器開啟終端機顯示的網址（預設 `http://localhost:5173`）。

### 3. 開放區域網路連線（同路由器手機測試）
```powershell
npm run dev -- --host
```
啟動後會顯示 `Network: http://192.168.x.x:5173/`，同一台路由器下的手機（連 Wi-Fi）即可透過該網址開啟。

> **注意**：瀏覽器安全規範要求「開啟手機鏡頭掃碼」必須在 **HTTPS** 或 `localhost` 環境下才能運作。區域網路純 `http://192.168.x.x` 只能手動輸入特徵碼，若要使用鏡頭掃碼請參考下方「正式部署（免費 HTTPS）」。

### 4. 執行測試與正式版打包
```powershell
# 執行核心演算法與設定驗證單元測試
npm test

# 編譯 TypeScript 並打包正式版靜態網站（含 PWA 離線快取）
npm run build

# 本機預覽正式版打包結果（dist/）
npm run preview
```

---

## 二、手機使用與離線對答案方式

### 推薦做法：免費靜態部署 + PWA 離線安裝（電腦關機、無網路也能對答案）

1. **打包靜態檔**
   ```powershell
   npm run build
   ```
   產出物全部位於 `dist/` 資料夾。

2. **免費部署取得 HTTPS 網址（二選一）**
   - **Cloudflare Pages（最簡單）**：登入 Cloudflare Dashboard → Workers & Pages → Create → Pages → Direct Upload，直接拖曳上傳 `dist/` 資料夾即可獲得 `https://xxx.pages.dev` 網址。
   - **GitHub Pages**：將 `dist/` 發布至 GitHub Pages 分支即可獲得 `https://<帳號>.github.io/<專案>/`。

3. **設定考卷 QR Code 網址前綴**
   - 在電腦打開網站 → 進入導覽列 **「網站設定」** → 在 **「預設 QR Code 基底網址」** 填入上述正式 HTTPS 網址。
   - 之後電腦列印出來的每一張考卷，右上角 QR Code 都會自動指向該網址。

4. **手機安裝為離線 App（PWA）**
   - **Android（Chrome）**：用手機 Chrome 開啟你的正式網址 → 右上角選單 → 點「**安裝應用程式**」或「**加到主畫面**」。
   - **iOS（Safari）**：用 Safari 開啟網址 → 下方分享鈕 → 點「**加入主畫面**」。

5. **日常批改流程（支援完全離線）**
   - **有網路時**：直接用手機內建相機掃描考卷右上角 QR Code，1 秒跳轉開啟專屬答案卷。
   - **無網路 / 飛航模式 / 電腦已關機**：直接點開手機桌面上的 **「學數研究」** 圖示 → 進入 **「掃碼對答案」** → 點 **「開啟鏡頭掃描」**，對準考卷上的 **QR Code** 或 **Code 128 一維條碼**，本機立即用演算法算出完整解答，完全不耗流量、不連回電腦。
   - **條碼無法掃描時**：直接手動輸入條碼下方的明碼特徵碼（例如 `V1-VA-M22AV-32-8F3A9C12`），或用 USB 條碼槍掃入後按 Enter。

6. **答案卷檢視模式**
   - **精簡清單（手機推薦）**：一題一列快速核對，點擊任一題可展開直式進退位過程。
   - **完整直式答案卷**：與紙本考卷 1:1 對應排版，並標註進位（`1`）與退位（`•`）提示。

---

## 三、特徵碼規格（跨平台參考）

```text
V1-VA-{OP}{DA}{DB}{CB}{DM}-{CNT}-{SEED_HEX}
範例：V1-VA-M22AV-32-8F3A9C12
```

| 區段 | 說明 |
| :--- | :--- |
| `V1` | 出題演算法版本號（確保未來改版舊考卷仍可正確還原） |
| `VA` | 工具代號（`VA` = 直式加減 Vertical Add/Sub） |
| `OP` | 運算類型：`A` 加法 / `S` 減法 / `M` 混合 |
| `DA` / `DB` | 第一數 / 第二數位數（`1`～`4`） |
| `CB` | 進退位規則：`A` 隨機 / `N` 不進退位 / `R` 必須進退位 / `C` 連續進退位 |
| `DM` | 題目格式：`V` 直式已列好 / `H` 橫式（自行列直式） |
| `CNT` | 總題數（`01`～`200`） |
| `SEED_HEX` | 32-bit 無號整數種子（8 位大寫十六進位，餵入 Mulberry32 PRNG） |

---

## 四、未來打包為原生 Android APK（選配）

本專案核心演算法與前端完全靜態，若未來需要獨立 `.apk` 檔案，可直接使用 Capacitor 包裝 `dist/`：

```powershell
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap init "學數研究" tw.mathlearner.app --web-dir dist
npx cap add android
npm run build
npx cap sync android
npx cap open android
```
