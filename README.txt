TMB 2027 網站資料分離版

請將本 ZIP 內六個檔案直接放到 GitHub Pages 專案根目錄，覆蓋同名檔案：
index.html、tmb.html、tmb.css、tmb.js、tmb.json、README.txt。

本次修正：
1. 每日健行資料、出發準備文字、交通備案、依用途分類的交通說明、沿線巴士與纜車清單，全部移至 tmb.json。
2. tmb.js 不再保存上述行程文字，只負責讀取 JSON 並呈現網頁。
3. 8/17 抵達 Chamonix 的文字與連結改由 tmb.json 的 arrivalOptions 控制。
4. 新增 siteConfig 區塊集中存放網站交通資料。

日後修改文字請優先編輯 tmb.json。tmb.js 僅在需要改變資料呈現方式或互動功能時才需要修改。

注意：請六個檔案一起更新，避免 HTML、CSS、JS、JSON 版本不一致。上傳後以 Ctrl+F5 強制重新載入。
