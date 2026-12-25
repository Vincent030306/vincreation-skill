// Tempel di konsol/alat JavaScript browser pada halaman video TikTok yang sedang terbuka.
// Hanya membaca halaman yang tampil. Tidak mengunduh video dan tidak butuh login.

// STAT(): akun | id | tayang | like | share | simpan | durasi | tanggal
window.STAT = () => {
  const d = JSON.parse(document.getElementById("__UNIVERSAL_DATA_FOR_REHYDRATION__").textContent);
  const i = d.__DEFAULT_SCOPE__["webapp.video-detail"].itemInfo.itemStruct, s = i.stats;
  return [i.author.uniqueId, i.id, s.playCount, s.diggCount, s.shareCount, s.collectCount,
    i.video.duration, new Date(i.createTime * 1000).toISOString().slice(0, 10)].join(" | ");
};

// TANGGAL("7705198977251020052"): tanggal unggah dari ID, tanpa membuka videonya
window.TANGGAL = id => new Date(Number(BigInt(id) >> 32n) * 1000).toISOString().slice(0, 10);

// LEMBAR(): susun frame pembuka jadi satu layar berlabel detik, lalu ambil screenshot.
// Untuk tengah video: await LEMBAR(Array.from({length: 21}, (_, i) => 12 + i * 3))
window.LEMBAR = async (detik = [0, .4, .8, 1.2, 1.6, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 9, 10, 11], kolom = 7) => {
  const v = [...document.querySelectorAll("video")].sort((a, b) => b.clientHeight - a.clientHeight)[0];
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  v.muted = true; v.loop = true; v.pause();
  document.getElementById("lembar")?.remove();
  const c = Object.assign(document.createElement("canvas"), {id: "lembar", width: innerWidth * 2, height: innerHeight * 2});
  c.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:2147483647;background:#111";
  document.body.appendChild(c);
  const g = c.getContext("2d"), w = c.width / kolom, h = w * v.videoHeight / v.videoWidth;
  for (const [i, t] of detik.entries()) {
    v.currentTime = t;
    await Promise.race([new Promise(r => v.addEventListener("seeked", r, {once: true})), tunggu(3500)]);
    await tunggu(120);
    const x = i % kolom * w, y = Math.floor(i / kolom) * h;
    g.drawImage(v, x, y, w, h);
    g.fillStyle = "#000"; g.fillRect(x, y, 62, 30);
    g.fillStyle = "#ff0"; g.font = "22px sans-serif"; g.fillText(t.toFixed(1), x + 6, y + 22);
  }
  return v.duration;
};
