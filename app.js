(function () {
  const input = document.getElementById("url-input");
  const hint = document.getElementById("url-hint");
  const sizeRange = document.getElementById("size-range");
  const sizeValue = document.getElementById("size-value");
  const btnGen = document.getElementById("btn-generate");
  const btnDl = document.getElementById("btn-download");
  const errorEl = document.getElementById("error-msg");
  const canvas = document.getElementById("qr-canvas");
  const placeholder = document.getElementById("placeholder");
  const previewFrame = document.getElementById("preview-frame");

  function normalizeUrl(raw) {
    const trimmed = raw.trim();
    if (!trimmed) return "";
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return "https://" + trimmed.replace(/^\/+/, "");
  }

  function isValidHttpUrl(string) {
    try {
      const u = new URL(string);
      return u.protocol === "http:" || u.protocol === "https:";
    } catch {
      return false;
    }
  }

  function setError(msg) {
    if (msg) {
      errorEl.textContent = msg;
      errorEl.hidden = false;
    } else {
      errorEl.hidden = true;
      errorEl.textContent = "";
    }
  }

  function updateSizeLabel() {
    sizeValue.textContent = sizeRange.value;
  }

  function showQr(has) {
    placeholder.hidden = has;
    canvas.hidden = !has;
    previewFrame.classList.toggle("has-qr", has);
    btnDl.disabled = !has;
  }

  function drawQr(url) {
    if (typeof qrcode !== "function") {
      throw new Error("QR script did not load. Use a local web server or check your network.");
    }

    const size = parseInt(sizeRange.value, 10);
    const qr = qrcode(0, "M");
    qr.addData(url);
    qr.make();

    const modules = qr.getModuleCount();
    const margin = Math.max(8, Math.floor(size * 0.04));
    const cell = Math.floor((size - 2 * margin) / modules);
    const qrPixels = cell * modules;
    const offset = Math.floor((size - qrPixels) / 2);

    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#0c0f14";

    for (let row = 0; row < modules; row++) {
      for (let col = 0; col < modules; col++) {
        if (qr.isDark(row, col)) {
          ctx.fillRect(offset + col * cell, offset + row * cell, cell, cell);
        }
      }
    }
  }

  function generate() {
    setError("");
    const url = normalizeUrl(input.value);
    if (!url) {
      setError("Enter a URL or domain.");
      showQr(false);
      return;
    }
    if (!isValidHttpUrl(url)) {
      setError("That doesn’t look like a valid http(s) URL.");
      showQr(false);
      return;
    }

    try {
      drawQr(url);
      showQr(true);
    } catch (e) {
      setError(
        e && e.message
          ? e.message
          : "Could not create QR code. Try a shorter URL or different link."
      );
      showQr(false);
    }
  }

  function downloadPng() {
    if (canvas.hidden) return;
    const link = document.createElement("a");
    const safe = (input.value.trim() || "qrcode").slice(0, 40).replace(/[^\w.-]+/g, "-");
    link.download = "qr-" + safe + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  sizeRange.addEventListener("input", updateSizeLabel);
  sizeRange.addEventListener("change", function () {
    if (!canvas.hidden && input.value.trim()) generate();
  });

  btnGen.addEventListener("click", generate);
  btnDl.addEventListener("click", downloadPng);

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") generate();
  });

  updateSizeLabel();
})();
