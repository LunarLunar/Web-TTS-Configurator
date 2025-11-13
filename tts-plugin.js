// tts-plugin.js
// ES module: export default class TTSPlugin
// 使用：import TTSPlugin from "./tts-plugin.js";

export default class TTSPlugin {
  /**
   * 建構子
   * @param {Object} opts
   *  - ttsEndpoint: 後端 TTS endpoint (POST, 接受 {text,lang,voiceName,rate,pitch}，回傳 {disabled:boolean, message?:string, audioContent?:base64})
   *  - preferGoogle: 是否優先呼叫後端 (boolean)
   *  - lang, voiceName, rate, pitch, volume: 瀏覽器 TTS 或後端參數
   *  - dailyLimitHandler(message): 當後端回傳 disabled 時被呼叫
   *  - onStart/onEnd/onError: 事件回調
   */
  constructor(opts = {}) {
    this.ttsEndpoint = opts.ttsEndpoint || "/tts";
    this.preferGoogle = typeof opts.preferGoogle === "boolean" ? opts.preferGoogle : true;
    this.lang = opts.lang || "zh-TW";
    this.voiceName = opts.voiceName || "";
    this.rate = typeof opts.rate === "number" ? opts.rate : 1;
    this.pitch = typeof opts.pitch === "number" ? opts.pitch : 1;
    this.volume = typeof opts.volume === "number" ? opts.volume : 1;

    this.dailyLimitHandler = typeof opts.dailyLimitHandler === "function" ? opts.dailyLimitHandler : null;
    this.onStart = typeof opts.onStart === "function" ? opts.onStart : ()=>{};
    this.onEnd = typeof opts.onEnd === "function" ? opts.onEnd : ()=>{};
    this.onError = typeof opts.onError === "function" ? opts.onError : ()=>{};

    this._audio = null; // HTMLAudioElement for server mp3
    this._speechUtter = null; // SpeechSynthesisUtterance for browser TTS
    this._speaking = false;
    this._googleDisabled = false; // set when server reports disabled (quota)
  }

  // 動態設定
  setParams(params = {}) {
    if (typeof params.preferGoogle !== "undefined") this.preferGoogle = params.preferGoogle;
    if (params.lang) this.lang = params.lang;
    if (params.voiceName) this.voiceName = params.voiceName;
    if (typeof params.rate !== "undefined") this.rate = params.rate;
    if (typeof params.pitch !== "undefined") this.pitch = params.pitch;
    if (typeof params.volume !== "undefined") this.volume = params.volume;
  }

  // 立刻停止任何正在播放的語音
  stop() {
    // 停 server mp3
    if (this._audio) {
      try {
        this._audio.pause();
        this._audio.currentTime = 0;
      } catch (e) {}
      this._audio = null;
    }
    // 停瀏覽器 TTS
    if (window.speechSynthesis && this._speechUtter) {
      try { window.speechSynthesis.cancel(); } catch(e) {}
      this._speechUtter = null;
    }
    if (this._speaking) {
      this._speaking = false;
      try { this.onEnd(); } catch(e) {}
    }
  }

  /**
   * 主接口：把 AI 的文字丟進來
   * @param {string} text
   * @param {object} options 可選 {forceBrowserFallback:boolean}
   * @returns {Promise<void>}
   */
  async speak(text, options = {}) {
    if (!text || typeof text !== "string") return;

    // 中斷目前播放（必要：當使用者立即發下句）
    this.stop();

    const forceBrowserFallback = Boolean(options.forceBrowserFallback);
    const tryGoogle = this.preferGoogle && !this._googleDisabled && !forceBrowserFallback;

    if (tryGoogle) {
      try {
        this._speaking = true;
        try { this.onStart(); } catch(e){}

        const payload = {
          text,
          lang: this.lang,
          voiceName: this.voiceName,
          rate: this.rate,
          pitch: this.pitch
        };

        const resp = await fetch(this.ttsEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        if (!resp.ok) {
          const t = await resp.text().catch(()=>"");
          throw new Error("TTS server error: " + (t || resp.status));
        }

        const data = await resp.json();

        // 後端明確回傳 disabled (eg. quota exceeded)
        if (data && data.disabled) {
          this._googleDisabled = true;
          if (this.dailyLimitHandler) {
            try { this.dailyLimitHandler(data.message || "TTS disabled"); } catch(e){}
          }
          // fallback to browser
          await this._speakWithBrowser(text).catch(()=>{});
          return;
        }

        if (!data || !data.audioContent) throw new Error("no audioContent");

        // play base64 mp3
        const src = "data:audio/mp3;base64," + data.audioContent;
        const audio = new Audio(src);
        audio.volume = this.volume;
        audio.onended = () => {
          this._audio = null;
          this._speaking = false;
          try { this.onEnd(); } catch(e){}
        };
        audio.onerror = (e) => {
          this._audio = null;
          this._speaking = false;
          try { this.onError(e); } catch(err){}
          // fallback
          this._speakWithBrowser(text).catch(()=>{});
        };
        this._audio = audio;
        await audio.play();
        return;
      } catch (err) {
        // Google TTS 嘗試失敗 -> fallback browser
        this._speaking = false;
        try { this.onError(err); } catch(e){}
        return this._speakWithBrowser(text);
      }
    } else {
      // 直接使用瀏覽器內建 TTS
      return this._speakWithBrowser(text);
    }
  }

  // 內部使用：瀏覽器 speechSynthesis
  _speakWithBrowser(text) {
    return new Promise((resolve, reject) => {
      if (!window.speechSynthesis) {
        const err = new Error("speechSynthesis not supported");
        try { this.onError(err); } catch(e){}
        return reject(err);
      }
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = this.lang;
      utter.rate = this.rate;
      utter.pitch = this.pitch;
      utter.volume = this.volume;

      utter.onstart = () => {
        this._speechUtter = utter;
        this._speaking = true;
        try { this.onStart(); } catch(e){}
      };
      utter.onend = () => {
        this._speechUtter = null;
        this._speaking = false;
        try { this.onEnd(); } catch(e){}
        resolve();
      };
      utter.onerror = (e) => {
        this._speechUtter = null;
        this._speaking = false;
        try { this.onError(e); } catch(err){}
        reject(e);
      };

      // 試著選擇匹配 voice（若可用）
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length) {
        const match = voices.find(v => (this.voiceName && v.name === this.voiceName) || v.lang === this.lang);
        if (match) utter.voice = match;
      }

      try {
        window.speechSynthesis.speak(utter);
      } catch (e) {
        this._speechUtter = null;
        this._speaking = false;
        try { this.onError(e); } catch(err){}
        reject(e);
      }
    });
  }
}
