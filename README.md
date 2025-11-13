[中文說明](#中文說明) | [English Instructions](#english-instructions)

# TTS 全參數控制面板與程式碼產生器

這是一個方便的文字轉語音（TTS）工具，讓您可以細膩地調整各種語音參數，並一鍵產生可直接在您網頁中使用的獨立 JavaScript 程式碼。

## Live Demo

[點擊此處查看線上範例](https://github.com/LunarLunar/Web-TTS-Configurator/index.html)  
*(請將上方連結替換為您部署的實際網址)*

---

<a name="中文說明"></a>

## 📖 中文說明

### 介面總覽

您可以透過下方的控制面板，直觀地調整所有語音設定。

![介面說明](images/pic_x1.png)

### 核心功能：產生並匯出程式碼

本工具最主要的目的，就是讓您在調整到滿意的語音設定後，直接產生一段乾淨、可重複使用的程式碼。

![匯出語法](images/pic_x2.png)

### 🚀 如何使用匯出的程式碼

1.  **開啟 `index.html`**：在瀏覽器中打開這個工具頁面。
2.  **調整參數**：根據您的需求，設定語言 (`lang`)、語速 (`rate`)、音調 (`pitch`) 等參數。
3.  **產生程式碼**：點擊頁面右下方的綠色按鈕「產生並匯出程式碼」。
4.  **複製程式碼**：將文字框中產生的所有程式碼完整複製下來。
5.  **貼到您的專案**：在您自己的 HTML 檔案中，找到 `<body>` 標籤的結尾，在它前面加上 `<script>` 標籤，並將複製的程式碼貼在中間。如下所示：
    ```html
    ...
        <script>
          // 將複製的程式碼完整貼在此處
        </script>
    </body>
    </html>
    ```
6.  **呼叫函式**：現在，您可以在您網頁的任何地方，透過呼叫 `speak()` 函式來播放語音。
    ```javascript
    // 範例：播放一段歡迎詞
    speak('歡迎來到我的網站！');

    // 範例：點擊按鈕時播放
    const myButton = document.getElementById('my-button');
    myButton.addEventListener('click', () => {
      speak('您點擊了按鈕。');
    });
    ```

### 🛠️ 工具用途與客製化建議

#### 用途
此工具旨在解決在網頁上實現 TTS 的兩個主要需求：
*   **簡易前端方案**：快速、免費地利用訪客瀏覽器內建的語音引擎，不需任何後端設定。
*   **高品質後端方案**：提供一個方便的介面來測試與設定參數，以便與您自己架設的 Google TTS 後端服務對接。

#### 調整與建議
*   **簡易模式（僅瀏覽器）**：
    *   匯出的程式碼預設使用瀏覽器內建的語音功能，完全免費且無需伺服器。
    *   **建議**：語音品質與語言支援度取決於使用者的瀏覽器。通常，Chrome 瀏覽器提供最佳的品質與最廣泛的聲音選擇。

*   **進階模式（搭配 Google TTS 後端）**：
    *   若要使用 Google WaveNet 等高品質、真人般的語音，您需要自行架設一個後端伺服器來呼叫 Google Cloud Text-to-Speech API。
    *   **設定**：在控制面板的「後端 TTS Endpoint」欄位，填入您伺服器的網址（例如 `https://your-api.com/tts`），並勾選「優先使用後端 Google TTS」。
    *   **建議**：此模式適用於需要穩定、高品質語音的專業應用或商業產品。這需要您擁有 Google Cloud 帳號並啟用相關 API，會產生費用。

---

<a name="english-instructions"></a>

[LIVE DEMO](https://github.com/LunarLunar/Web-TTS-Configurator/index.html)  

## 📖 English Instructions

### Interface Overview

You can intuitively adjust all voice settings through the control panel shown below.

![Interface Description](images/pic_x1.png)

### Core Feature: Generate and Export Code

The primary purpose of this tool is to generate a clean, reusable piece of code after you have configured the voice settings to your satisfaction.

![Export Code](images/pic_x2.png)

### 🚀 How to Use the Exported Code

1.  **Open `index.html`**: Open this tool page in your browser.
2.  **Adjust Parameters**: Set the language (`lang`), rate, pitch, and other parameters according to your needs.
3.  **Generate Code**: Click the green "產生並匯出程式碼" (Generate and Export Code) button at the bottom right of the page.
4.  **Copy the Code**: Copy the entire code generated in the text area.
5.  **Paste into Your Project**: In your own HTML file, add a `<script>` tag just before the closing `</body>` tag and paste the copied code inside it. Like this:
    ```html
    ...
        <script>
          // Paste the entire copied code here
        </script>
    </body>
    </html>
    ```
6.  **Call the Function**: Now, you can play speech anywhere on your webpage by calling the `speak()` function.
    ```javascript
    // Example: Play a welcome message
    speak('Welcome to my website!');

    // Example: Play on a button click
    const myButton = document.getElementById('my-button');
    myButton.addEventListener('click', () => {
      speak('You clicked the button.');
    });
    ```

### 🛠️ Tool Purpose and Customization Advice

#### Purpose
This tool is designed to address two main needs for implementing TTS on a webpage:
*   **Simple Frontend Solution**: Quickly and freely utilize the visitor's browser-native speech engine without any backend setup.
*   **High-Quality Backend Solution**: Provide a convenient interface for testing and configuring parameters to integrate with your own self-hosted Google TTS backend service.

#### Adjustments and Recommendations
*   **Simple Mode (Browser-Only)**:
    *   The exported code, by default, uses the browser's built-in speech capabilities, which is completely free and requires no server.
    *   **Recommendation**: The voice quality and language support depend on the user's browser. Generally, the Chrome browser offers the best quality and the widest selection of voices.

*   **Advanced Mode (with Google TTS Backend)**:
    *   To use high-quality, human-like voices such as Google WaveNet, you will need to set up your own backend server to call the Google Cloud Text-to-Speech API.
    *   **Configuration**: In the control panel, fill in your server's URL in the "後端 TTS Endpoint" field (e.g., `https://your-api.com/tts`) and check the "優先使用後端 Google TTS" (Prefer backend Google TTS) box.
    *   **Recommendation**: This mode is suitable for professional applications or commercial products that require stable, high-quality speech. This requires you to have a Google Cloud account with the relevant API enabled and will incur costs.
