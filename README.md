# 北義大利鐵道慢旅行 2027

這是一個可部署到 GitHub Pages 的純靜態網站，包含首頁儀表板、26 天行程、城市文化、美食文化及交通官方連結。

## 本機預覽

以瀏覽器直接開啟 `index.html` 可能因瀏覽器限制無法載入 `data.json`。建議在此資料夾執行：

```bash
python -m http.server 8000
```

再開啟 http://localhost:8000 。

## 發布到 GitHub Pages

1. 建立一個 GitHub repository，例如 `italy-rail-2027`。
2. 將本資料夾內所有檔案上傳到 repository 根目錄。
3. 到 Settings → Pages。
4. 在 Build and deployment 選擇 Deploy from a branch，選 `main` 與 `/(root)`，儲存。
5. 等待部署完成後，GitHub Pages 會顯示網站網址。

GitHub Pages 是公開網站，發布前請勿放入護照、訂位代碼、住宿門鎖密碼或其他私人資料。

## 資料更新

每日行程資料集中在 `data.json`。網站樣式在 `style.css`，互動程式在 `app.js`。

## 注意

交通時間、票價、營運班次、景點開放時間及預約規則均須在出發前依官方資訊更新。本網站目前是可操作的第一版導覽原型，不代表已完成逐站實時班次核對。
\n\nTopic modal fix: selecting Culture, Food, or Transport in the day-by-day filters now opens only sections belonging to that topic. The All tab continues to show the full day.\n