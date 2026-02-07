fetch("products.json")
  .then(res => res.json())
  .then(data => {
    ALL_PRODUCTS = data;
    renderProducts(data);
  });
document.getElementById("searchInput").addEventListener("input", e => {
  const keyword = e.target.value.toLowerCase().trim();

  const filtered = ALL_PRODUCTS.filter(p => {
    return (
      p.ten_sp?.toLowerCase().includes(keyword) ||
      p.ma_sp?.toLowerCase().includes(keyword)
    );
  });

  renderProducts(filtered);
});

function formatPrice(v) {
  if (v == null) return "-";
  return v.toLocaleString("vi-VN") + "k";
}

function renderProducts(products) {
  const container = document.getElementById("product-list");
  container.innerHTML = "";

  products.forEach(p => {
    const imgUrl = p.anh?.split(",")[0]?.trim();
    if (!imgUrl) return;

    const card = document.createElement("div");
    card.className = "product-card";

    card.innerHTML = `
      <div class="image-box">
        <img src="${imgUrl}" crossorigin="anonymous">
        <div class="overlay">
          <div class="name">${p.ten_sp}</div>
          <div>Vừa: ${formatPrice(p.gia?.vua)}</div>
          <div>Lớn: ${formatPrice(p.gia?.lon)}</div>
          <div>VIP: ${formatPrice(p.gia?.vip)}</div>
          <div class="muted">Thùng: ${p.so_cai_thung} cái</div>
        </div>
      </div>
      <div class="actions">
        <button class="download-btn">⬇ Tải ảnh</button>
      </div>
    `;

    card.querySelector(".download-btn").onclick = () =>
      downloadImage(p, imgUrl);

    container.appendChild(card);
  });
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";

  words.forEach(word => {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });

  if (line) lines.push(line);
  return lines;
}
function downloadImage(p, imgUrl) {
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.src = imgUrl;

  image.onload = () => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    canvas.width = image.width;
    canvas.height = image.height;
    ctx.drawImage(image, 0, 0);

    /* ==== TỈ LỆ GIỐNG UI ==== */
    const padding = image.width * 0.03;
    const boxW = image.width * 0.55;
    const fontSize = image.width * 0.035;
    const lineH = fontSize * 1.4;

    const rawLines = [
      { text: p.ten_sp, bold: true },
      { text: `Vừa: ${formatPrice(p.gia?.vua)}` },
      { text: `Lớn: ${formatPrice(p.gia?.lon)}` },
      { text: `VIP: ${formatPrice(p.gia?.vip)}` },
      { text: `Thùng: ${p.so_cai_thung} cái` }
    ];

    /* ==== WRAP THẬT ==== */
    let lines = [];
    rawLines.forEach(item => {
      ctx.font = `${item.bold ? "bold " : ""}${fontSize}px Arial`;
      wrapText(ctx, item.text, boxW - padding * 2)
        .forEach(t => lines.push({ text: t, bold: item.bold }));
    });

    const boxH = lines.length * lineH + padding * 2;
    const x = image.width - boxW - padding;
    const y = image.height - boxH - padding;

    /* nền */
    ctx.fillStyle = "rgba(0,0,0,0.65)";
    roundRect(ctx, x, y, boxW, boxH, 26);
    ctx.fill();

    /* chữ */
    ctx.fillStyle = "#fff";
    let ty = y + padding + lineH * 0.8;

    lines.forEach(line => {
      ctx.font = `${line.bold ? "bold " : ""}${fontSize}px Arial`;
      ctx.fillText(line.text, x + padding, ty);
      ty += lineH;
    });

    /* ==== TÊN FILE ==== */
    const fileNameRaw = p.ma_sp || p.ten_sp || "san-pham";
    const safeName = fileNameRaw
      .toLowerCase()
      .replace(/[^a-z0-9à-ỹ]+/gi, "-")
      .replace(/^-+|-+$/g, "");

    const a = document.createElement("a");
    a.download = safeName + ".png";
    a.href = canvas.toDataURL("image/png");
    a.click();
  };
}


function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
let ALL_PRODUCTS = [];
