// ===================================
// DATABASE MIXBERS
// ===================================

let dbMixBers;

function bukaDatabaseKalbe() {

  return new Promise((resolve, reject) => {

    const request = indexedDB.open("DatabaseMixBers", 1);

    request.onupgradeneeded = function(e) {

      const database = e.target.result;

      if (!database.objectStoreNames.contains("riwayatMixing")) {

        database.createObjectStore("riwayatMixing", {
          keyPath: "id",
          autoIncrement: true
        });

      }

    };

    request.onsuccess = function(e) {

      dbMixBers = e.target.result;

      console.log("Database Kalbe berhasil dibuka");

      resolve(dbMixBers);

    };

    request.onerror = function(e) {

      console.error("Gagal membuka database:", e.target.error);

      reject(e.target.error);

    };

  });

}

// Membuka database saat aplikasi dijalankan
//bukaDatabaseKalbe();
bukaDatabaseKalbe().then(() => {
  
  console.log("Database siap digunakan");
  
});

let modeEditRiwayat = false;
let idRiwayatDiedit = null;
let tanggalRiwayatDiedit = null;
let semuaRiwayatMixing = [];

const btnMenu = document.getElementById("btnMenu");
const menuDropdown = document.getElementById("menuDropdown");

const btnTentang = document.getElementById("btnTentang");
const modalTentang = document.getElementById("modalTentang");
const btnTutupTentang = document.getElementById("btnTutupTentang");

const btnPengaturan = document.getElementById("btnPengaturan");
const modalPengaturan = document.getElementById("modalPengaturan");
const btnTutupPengaturan = document.getElementById("btnTutupPengaturan");

const btnBagikanAplikasi = document.getElementById("btnBagikanAplikasi");
const btnDukungan = document.getElementById("btnDukungan");

const inputBiayaTambahan = document.getElementById("inputBiayaTambahan");
const inputBeratKarung = document.getElementById("inputBeratKarung");
const inputBagiRataLiter = document.getElementById("inputBagiRataLiter");
const btnSimpanPengaturan = document.getElementById("btnSimpanPengaturan");

const btnHitungUlang = document.getElementById("btnHitungUlang");
const btnSimpanMixing = document.getElementById("btnSimpanMixing");

const inputTujuanMixing = document.getElementById("tujuanMixing");

const modalDetailRiwayat = document.getElementById("modalDetailRiwayat");
const isiDetailRiwayat = document.getElementById("isiDetailRiwayat");
const btnTutupDetail = document.getElementById("btnTutupDetail");

const inputCariRiwayat = document.getElementById("inputCariRiwayat");

const daftarBeras = document.getElementById("daftarBeras");
const btnTambah = document.getElementById("btnTambah");
const jumlahJenis = document.getElementById("jumlahJenis");

const inputBerat = document.getElementById("beratKarung");
const inputBiaya = document.getElementById("biayaTambahan");

const totalKarung = document.getElementById("totalKarung");
const rataKarung = document.getElementById("rataKarung");
const hasilModalKilo = document.getElementById("hasilModalKilo");
const hasilModalLiter = document.getElementById("hasilModalLiter");

// Nilai pengaturan awal
let biayaTambahan = Number(
  localStorage.getItem("kalbeBiayaTambahan") ?? 10000
);

let beratKarung = Number(
  localStorage.getItem("kalbeBeratKarung") ?? 50
);

let bagiRataLiter = Number(
  localStorage.getItem("kalbeBagiRataLiter") ?? 60
);

// Membuat baris beras
function tambahBarisBeras(fokusInput = false) {
  const baris = document.createElement("div");

  baris.className = "baris-beras";

  baris.innerHTML = `
    <input
      type="text"
      class="nama-beras"
      placeholder="Nama beras"
      >

    <input
      type="text"
      class="harga-beras"
      placeholder="Modal /karung"
      inputmode="numeric"
      min="0"
      >

    <input
      type="text"
      class="jumlah-beras"
      placeholder="Jumlah"
      inputmode="numeric"
      min="1"
      value="1"
      >

    <button class="btnHapus" type="button">
      <i class="fa-solid fa-xmark"></i>
    </button>
  `;

  daftarBeras.appendChild(baris);
  
  if (fokusInput) {
    const inputs = document.querySelectorAll(".nama-beras");
    inputs[inputs.length - 1].focus();
  }

  updateJumlahJenis();
}

// Memperbarui jumlah jenis beras
function updateJumlahJenis() {

  const total = daftarBeras.querySelectorAll(".baris-beras").length;

  jumlahJenis.textContent = `${total} jenis`;
  
  const inputTujuanMixing = document.getElementById("tujuanMixing");
  const barisBeras = document.querySelectorAll(".baris-beras");
  
  inputTujuanMixing.addEventListener("input", () => {
    formatTeks(inputTujuanMixing);
  });

  for (const baris of barisBeras) {
    const namaBeras = baris.querySelector(".nama-beras");
    const hargaBeras = baris.querySelector(".harga-beras");
    const jumlahBeras = baris.querySelector(".jumlah-beras");
    
    namaBeras.addEventListener("focusin", () => {
      namaBeras.select();
    });
    hargaBeras.addEventListener("focusin", () => {
      hargaBeras.select();
    });
    jumlahBeras.addEventListener("focusin", () => {
      jumlahBeras.select();
    });
    
    namaBeras.addEventListener("input", () => {
      formatTeks(namaBeras);
    });
  }
}

// Tombol tambah
btnTambah.addEventListener("click", function() {
  tambahBarisBeras(true);
});

// Hapus baris
daftarBeras.addEventListener("click", function(e) {

  const tombol = e.target.closest(".btnHapus");

  if (!tombol) return;

  tombol.closest(".baris-beras").remove();

  updateJumlahJenis();

});

// Baris pertama
tambahBarisBeras();

function formatTeks(input) {
  const posisiKursor = input.selectionStart;
  
  input.value = input.value.replace(
    /(^|\s)(\p{L})/gu,
    (cocok, spasi, huruf) => {
      return spasi + huruf.toLocaleUpperCase("id-ID");
    }
  );
  
  input.setSelectionRange(posisiKursor, posisiKursor);
}

// Format rupiah
function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(angka);
}

// Format angka
function formatAngka(angka) {
  const nilai = String(angka).replace(/\D/g, "");
  
  if (!nilai) return "";
  
  return new Intl.NumberFormat("id-ID").format(Number(nilai));
}

daftarBeras.addEventListener("input", function(e) {
  
  if (!e.target.classList.contains("harga-beras")) return;
  
  const input = e.target;
  const posisi = input.selectionStart;
  const sebelum = input.value.slice(0, posisi);
  
  const jumlahDigit = sebelum.replace(/\D/g, "").length;
  
  input.value = formatAngka(input.value);
  
  // Pertahankan posisi kursor
  let posisiBaru = 0;
  let digitTerhitung = 0;
  
  while (posisiBaru < input.value.length &&
    digitTerhitung < jumlahDigit) {
    
    if (/\d/.test(input.value[posisiBaru])) {
      digitTerhitung++;
    }
    
    posisiBaru++;
  }
  
  input.setSelectionRange(posisiBaru, posisiBaru);
  
});

// Hitung modal mixing
function hitungMixing() {

  const barisBeras = daftarBeras.querySelectorAll(".baris-beras");

  let jumlahKarung = 0;
  let totalHarga = 0;

  barisBeras.forEach(baris => {
    
    const harga = Number(
      baris.querySelector(".harga-beras").value.replace(/\./g, "")
    ) || 0;

    const jumlah = Number(
      baris.querySelector(".jumlah-beras").value
    ) || 0;

    if (harga > 600000 && jumlah > 0) {
      totalHarga += harga * jumlah;
      jumlahKarung += jumlah;
    }

  });

  const berat = beratKarung;
  const liter = bagiRataLiter;
  const biaya = biayaTambahan;

  totalKarung.textContent = jumlahKarung;

  if (jumlahKarung === 0 || berat <= 0) {
    rataKarung.textContent = "Rp 0";
    hasilModalKilo.textContent = "Rp 0";
    hasilModalLiter.textContent = "Rp 0";
    return;
  }

  // Rata-rata harga per karung
  const rataRata = totalHarga / jumlahKarung;

  // Tambahkan biaya satu kali
  const hargaAkhir = rataRata + biaya;

  // Modal per kilogram
  const modalKg = hargaAkhir / berat;
  // Modal per Litee
  const modalLt = hargaAkhir / liter;

  rataKarung.textContent = formatRupiah(Math.ceil(hargaAkhir / 100) * 100);
  hasilModalKilo.textContent = formatRupiah(Math.ceil(modalKg / 10) * 10);
  hasilModalLiter.textContent = formatRupiah(Math.ceil(modalLt / 10) * 10);

}

// Perubahan input
daftarBeras.addEventListener("input", hitungMixing);

// Hitung ulang saat baris ditambah atau dihapus
const tambahBarisLama = tambahBarisBeras;

tambahBarisBeras = function(fokusInput = false) {
  tambahBarisLama(fokusInput);
  hitungMixing();
};

daftarBeras.addEventListener("click", hitungMixing);

hitungMixing();

// Buka dan tutup dropdown
btnMenu.addEventListener("click", function(e) {
  e.stopPropagation();
  menuDropdown.classList.toggle("aktif");
});

// Tutup ketika klik di luar menu
document.addEventListener("click", function(e) {
  if (!e.target.closest(".header-menu")) {
    menuDropdown.classList.remove("aktif");
  }
});

// Tutup setelah memilih menu
menuDropdown.querySelectorAll("button").forEach(button => {
  button.addEventListener("click", function() {
    menuDropdown.classList.remove("aktif");
  });
});

// ===================================
// SIMPAN RIWAYAT MIXING
// ===================================

btnHitungUlang.addEventListener("click", async function() {
  const oke = await alertCustom(
    "Peringatan",
    "Jika klik [Oke] data perhitungan saat ini akan kembali ke kondisi awal!",
    true,
    "peringatan",
    "Oke"
  );
  
  if (!oke) return;
  
  modeEditRiwayat = false;
  idRiwayatDiedit = null;
  tanggalRiwayatDiedit = null;
  
  resetFormMixing();
});

btnSimpanMixing.addEventListener("click", async function() {

  if (!dbMixBers) {
    alertCustom(
      "Informasi",
      "Database belum siap."
    );
    return;
  }
  
  const tujuanMixing = inputTujuanMixing.value.trim();

  if (!tujuanMixing) {
    const oke = await alertCustom(
      "Perhatian",
      "Nama atau tujuan perhitungan wajib diisi!"
    );
    if (!oke) return;
    inputTujuanMixing.focus();
    return;
  }

  const barisBeras = daftarBeras.querySelectorAll(".baris-beras");

  const daftar = [];
  let totalHarga = 0;
  let jumlahKarung = 0;

  // Ambil data setiap beras
  for (const baris of barisBeras) {

    const nama = baris.querySelector(".nama-beras").value.trim();
    const hargaInput = baris.querySelector(".harga-beras").value;
    const jumlahInput = baris.querySelector(".jumlah-beras").value;

    // Lewati baris yang benar-benar kosong
    if (!nama && !hargaInput && !jumlahInput) continue;

    const harga = Number(hargaInput.replace(/\./g, ""));
    const jumlah = Number(jumlahInput);

    if (!nama || !hargaInput || !jumlahInput ||
        !Number.isFinite(harga) || harga <= 0 ||
        !Number.isFinite(jumlah) || jumlah <= 0) {
      alertCustom(
        "Perhatian",
        "Periksa kembali nama, modal, dan jumlah beras."
      );
      return;
    }

    daftar.push({
      nama,
      harga,
      jumlah,
      subtotal: harga * jumlah
    });

    totalHarga += harga * jumlah;
    jumlahKarung += jumlah;

  }

  if (daftar.length === 0) {
    alertCustom(
      "Perhatian",
      "Masukkan data beras terlebih dahulu atau klik tombol tambah jenis beras."
    );
    return;
  }

  const berat = beratKarung;
  const liter = bagiRataLiter;
  const biaya = biayaTambahan;

  if (!Number.isFinite(berat) || berat <= 0 ||
      !Number.isFinite(liter) || liter <= 0 ||
      !Number.isFinite(biaya) || biaya < 0) {

    alertCustom(
      "Perhatian",
      "Pengaturan berat karung, isi liter per karung atau biaya tambahan tidak valid. Bukan menu klik pengaturan."
    );
    return;
  }

  // Perhitungan hasil
  const rataRata = Math.ceil((totalHarga / jumlahKarung) / 100) * 100;
  const hargaAkhir = rataRata + biaya;
  const modalKg = Math.ceil((hargaAkhir / berat) / 10) * 10;
  const modalLt = Math.ceil((hargaAkhir / liter) / 10) * 10;

  // Data yang akan disimpan
  const dataMixing = {
    ...(modeEditRiwayat ? { id: idRiwayatDiedit } : {}),
    
    tanggal: modeEditRiwayat ?
      tanggalRiwayatDiedit :
      new Date().toISOString(),
    
    tujuanMixing: tujuanMixing,
    daftarBeras: daftar,
    totalKarung: jumlahKarung,
    totalModal: totalHarga,
    beratKarung: berat,
    isiLiter: liter,
    biayaTambahan: biaya,
    rataKarung: hargaAkhir,
    modalPerKg: modalKg,
    modalPerLt: modalLt
  };

  // Simpan ke IndexedDB
  const sedangEdit = modeEditRiwayat;

  const transaksi = dbMixBers.transaction(
    ["riwayatMixing"],
    "readwrite"
  );
  
  const store = transaksi.objectStore("riwayatMixing");
  
  if (sedangEdit) {
    store.put(dataMixing);
  } else {
    store.add(dataMixing);
  }

  transaksi.oncomplete = function() {
    
    if (sedangEdit) {
      tampilkanDetailRiwayat(idRiwayatDiedit);
    } else {
      btnRiwayat.click();
    }
    
    modeEditRiwayat = false;
    idRiwayatDiedit = null;
    tanggalRiwayatDiedit = null;
    
    resetFormMixing();
    
    btnSimpanMixing.innerHTML = `
      <i class="fa-solid fa-floppy-disk"></i>
      Simpan Mixing
    `;
    
    alertCustom(
      "Berhasil",
      sedangEdit ?
      "Data hasil perhitungan berhasil diperbarui!" :
      "Data hasil perhitungan berhasil disimpan!",
      false,
      "berhasil"
    );
  };

  transaksi.onerror = function() {
    alertCustom(
      "Gagal",
      "Gagal menyimpan data hasil perhitungan.",
      false,
      "error",
      "Coba Lagi"
    );
    console.error(transaksi.error);
  };

});

// Tampilkan halaman riwayat
function tampilkanRiwayat() {

  if (!dbMixBers) return;

  daftarRiwayat.innerHTML = "";

  const transaksi = dbMixBers.transaction(
    ["riwayatMixing"],
    "readonly"
  );

  const store = transaksi.objectStore("riwayatMixing");
  const request = store.getAll();

  request.onsuccess = function() {

    semuaRiwayatMixing = request.result;
    
    semuaRiwayatMixing.sort(
      (a, b) => new Date(b.tanggal) - new Date(a.tanggal)
    );

    if (semuaRiwayatMixing.length === 0) {
      daftarRiwayat.innerHTML = `
        <div class="kosong-riwayat">
          <i class="fa-solid fa-clock-rotate-left"></i>
          <p>Belum ada data hitungan</p>
        </div>
      `;
      return;
    }

    semuaRiwayatMixing.forEach(item => {

      const tanggal = new Date(item.tanggal);

      const tanggalFormat = tanggal.toLocaleString("id-ID", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });

      const elemen = document.createElement("div");

      elemen.className = "item-riwayat";
      
      elemen.dataset.id = item.id;
      elemen.style.cursor = "pointer";
      
      let banding = item.daftarBeras.map(beras => `${beras.jumlah}`).join(" &plus; ");
      
      elemen.innerHTML = `
        <div class="tanggal">${tanggalFormat}</div>
      
        <div class="tujuan">
          ${escapeHTML(item.tujuanMixing || "-")}
        </div>
      
        <div class="modal">
          <div class="col">
            <div>
              <span>Modal per kilo</span>
              <strong>${formatRupiah(item.modalPerKg || 0)}</strong>
            </div>
            <div>
              <span>Modal per liter</span>
              <strong>${formatRupiah(item.modalPerLt || 0)}</strong>
            </div>
          </div>
        </div>
      
        <div class="info">
          ${item.daftarBeras.length} jenis beras · ${item.totalKarung} kali { ${banding} }
        </div>
      `;

      daftarRiwayat.appendChild(elemen);

    });

  };

}

// Tombol kembali
btnKembali.addEventListener("click", function() {
  halamanRiwayat.classList.remove("aktif");
});

// Tombol menu Riwayat Mixing
document.getElementById("btnRiwayat")
  .addEventListener("click", function() {
    menuDropdown.classList.remove("aktif");
    bukaRiwayatDenganHistory();
    tampilkanRiwayat();
  });

// Mengamankan teks nama beras saat ditampilkan
function escapeHTML(teks) {
  return String(teks)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function tampilkanDetailRiwayat(id) {
  const transaksi = dbMixBers.transaction(
    ["riwayatMixing"],
    "readonly"
  );
  
  const store = transaksi.objectStore("riwayatMixing");
  const request = store.get(Number(id));
  
  request.onsuccess = function() {
    const item = request.result;
    
    if (!item) return;
    
    const daftarBerasHTML = item.daftarBeras.map((beras, index) => `
      <div class="detail-beras">
        <div class="nama">
          ${index + 1}. ${escapeHTML(beras.nama)} { ${beras.jumlah} }
        </div>
        <div class="rincian">
          ${formatRupiah(beras.harga).replace(/^Rp\s/, "")} x ${beras.jumlah} = ${formatRupiah(beras.subtotal)}
        </div>
      </div>
    `).join("");
    
    const tanggal = new Date(item.tanggal);
    
    const tanggalFormat = tanggal.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    
    isiDetailRiwayat.innerHTML = `
      <div class="detail-card">
        <h3>Informasi Data</h3>
        <div class="detail-total">
          <span>Tanggal</span>
          <strong>${tanggalFormat.replace(" pukul", ",")}</strong>
        </div>
        <div class="detail-total">
          <span>Digunakan untuk</span>
          <strong>${escapeHTML(item.tujuanMixing || "-")}</strong>
        </div>
        <div class="detail-total">
          <span>Jumlah jenis beras</span>
          <strong>${item.daftarBeras.length} jenis</strong>
        </div>
        <div class="detail-total">
          <span>Total banding</span>
          <strong>${item.totalKarung} kali</strong>
        </div>
      </div>
      
      <div class="detail-card">
        <h3>Rincian Modal Per Karung</h3>
        <table>
          <caption>${item.tujuanMixing}</caption>
          <thead>
            <tr>
              <th class="left">Berat</th>
              <th class="right">Modal</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="left">5 kg</td>
              <td class="right">${formatRupiah(Math.ceil(((item.modalPerKg * 5) + 3000) / 100) * 100).replace(/^Rp\s/, "")}</td>
            </tr>
            <tr>
              <td class="left">10 kg</td>
              <td class="right">${formatRupiah(Math.ceil(((item.modalPerKg * 10) + 3000) / 100) * 100).replace(/^Rp\s/, "")}</td>
            </tr>
            <tr>
              <td class="left">20 kg</td>
              <td class="right">${formatRupiah(Math.ceil(((item.modalPerKg * 20) + 4000) / 100) * 100).replace(/^Rp\s/, "")}</td>
            </tr>
            <tr>
              <td class="left">25 kg</td>
              <td class="right">${formatRupiah(Math.ceil(((item.modalPerKg * 25) + 5000) / 100) * 100).replace(/^Rp\s/, "")}</td>
            </tr>
            <tr>
              <td class="left">50 kg</td>
              <td class="right">${formatRupiah(Math.ceil(((item.totalModal / item.totalKarung) + item.biayaTambahan) / 100) * 100).replace(/^Rp\s/, "")}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="detail-card">
        <h3>Rincian Beras</h3>
        ${daftarBerasHTML}
      </div>

      <div class="detail-card">
        <h3>Rincian Perhitungan</h3>
        <div class="detail-total">
          <span>Total modal</span>
          <strong>${formatRupiah(item.totalModal)}</strong>
        </div>
        <div class="detail-total">
          <span>Berat per karung</span>
          <strong>${item.beratKarung} kg</strong>
        </div>
        <div class="detail-total">
          <span>Isi per karung</span>
          <strong>${item.isiLiter} liter</strong>
        </div>
        <div class="detail-total">
          <span>Biaya tambahan</span>
          <strong>${formatRupiah(item.biayaTambahan)}</strong>
        </div>
        <div class="detail-total">
          <span>Modal per karung</span>
          <strong>${formatRupiah(item.rataKarung)}</strong>
        </div>
      </div>

      <div class="detail-hasil">
        <span>Modal per kilo</span>
        <strong>${formatRupiah(item.modalPerKg || 0)}</strong>
      </div>
      
      <div class="detail-hasil liter">
        <span>Modal per liter</span>
        <strong>${formatRupiah(item.modalPerLt || 0)}</strong>
      </div>
      
      <div class="aksi-detail">
      
        <button type="button" id="btnEditRiwayat">
          <i class="fa-solid fa-pen-to-square"></i>
          Edit Riwayat
        </button>
      
        <button type="button" id="btnGunakanLagi">
          <i class="fa-solid fa-rotate-right"></i>
          Gunakan Lagi
        </button>
        
        <button type="button" id="btnBagikanMixing">
        <i class="fa-solid fa-share-nodes"></i>
        Bagikan Hasil
      </button>
      
        <button type="button" id="btnHapusRiwayat">
          <i class="fa-solid fa-trash-can"></i>
          Hapus Riwayat
        </button>
      
      </div>
    `;
    
    modalDetailRiwayat.classList.add("aktif");
    
    document.getElementById("btnEditRiwayat").addEventListener("click", function() {
  
      modeEditRiwayat = true;
      idRiwayatDiedit = item.id;
      tanggalRiwayatDiedit = item.tanggal;
      
      // Muat kembali tujuan Mixing
      inputTujuanMixing.value = item.tujuanMixing || "";
      
      // Kosongkan daftar beras
      daftarBeras.innerHTML = "";
      
      // Muat komposisi beras
      item.daftarBeras.forEach(beras => {
        tambahBarisBeras();
        
        const baris = daftarBeras.lastElementChild;
        
        baris.querySelector(".nama-beras").value = beras.nama;
        baris.querySelector(".harga-beras").value = formatAngka(beras.harga);
        baris.querySelector(".jumlah-beras").value = beras.jumlah;
      });
  
      updateJumlahJenis();
      hitungMixing();
      
      // Tutup halaman detail dan riwayat
      modalDetailRiwayat.classList.remove("aktif");
      halamanRiwayat.classList.remove("aktif");
  
      // Ubah teks tombol simpan
      btnSimpanMixing.innerHTML = `
        <i class="fa-solid fa-floppy-disk"></i>
        Simpan Perubahan
      `;
      
    });
    
    document.getElementById("btnGunakanLagi").addEventListener("click", function() {
      
      // Isi kembali tujuan Mixing
      inputTujuanMixing.value = item.tujuanMixing || "";
      
      // Kosongkan daftar beras saat ini
      daftarBeras.innerHTML = "";
      
      // Masukkan kembali semua beras dari riwayat
      item.daftarBeras.forEach(beras => {
        tambahBarisBeras();
        
        const baris = daftarBeras.lastElementChild;
        
        baris.querySelector(".nama-beras").value = beras.nama;
        baris.querySelector(".harga-beras").value = formatAngka(beras.harga);
        baris.querySelector(".jumlah-beras").value = beras.jumlah;
      });
      
      // Perbarui jumlah jenis dan hasil perhitungan
      updateJumlahJenis();
      hitungMixing();
      
      // Tutup halaman detail dan riwayat
      modalDetailRiwayat.classList.remove("aktif");
      halamanRiwayat.classList.remove("aktif");
      
    });

    document.getElementById("btnBagikanMixing")
      .addEventListener("click", async function() {
        
        const teksLaporan = buatLaporanMixing(item);
        
        if (navigator.share) {
          try {
            await navigator.share({
              title: "Hasil Hitungan App MBer",
              text: teksLaporan
            });
          } catch (error) {
            if (error.name !== "AbortError") {
              alertCustom(
                "Gagal",
                "Gagal membagikan hasil perhitungan.",
                false,
                "error",
                "Coba Lagi"
              );
              console.error(error);
            }
          }
        } else {
          const url = "https://wa.me/?text=" +
            encodeURIComponent(teksLaporan);
          
          window.open(url, "_blank");
        }
        
      });

    document.getElementById("btnHapusRiwayat").addEventListener("click", async function() {
  
      const yakin = await alertCustom(
        "Konfirmasi Hapus",
        "Apakah kamu yakin ingin menghapus data hasil perhitungan ini?",
        true,
        "hapus",
        "Hapus"
      );
  
      if (!yakin) return;
  
      const transaksi = dbMixBers.transaction(
        ["riwayatMixing"],
        "readwrite"
      );
  
      const store = transaksi.objectStore("riwayatMixing");
      
      store.delete(item.id);
  
      transaksi.oncomplete = function() {
        modalDetailRiwayat.classList.remove("aktif");
        
        // Perbarui daftar riwayat
        tampilkanRiwayat();
        
        alertCustom(
          "Berhasil",
          "Data hasil perhitungan berhasil dihapus.",
          false,
          "berhasil"
        );
      };
  
      transaksi.onerror = function() {
        alertCustom(
          "Gagal",
          "Gagal menghapus data hasil perhitungan.",
          false,
          "error",
          "Coba Lagi"
        );
        console.error(transaksi.error);
      };
  
    });
    
  };
}

daftarRiwayat.addEventListener("click", function(e) {
  const kartu = e.target.closest(".item-riwayat");
  
  if (!kartu) return;
  
  bukaDetailDenganHistory(kartu.dataset.id);
});

btnTutupDetail.addEventListener("click", function() {
  modalDetailRiwayat.classList.remove("aktif");
});

function resetFormMixing() {
  
  // Kosongkan tujuan Mixing
  inputTujuanMixing.value = "";
  
  // Kosongkan daftar beras
  daftarBeras.innerHTML = "";
  
  // Buat satu baris beras kosong
  tambahBarisBeras();
  
  // Reset seluruh hasil perhitungan
  totalKarung.textContent = "0";
  rataKarung.textContent = formatRupiah(0);
  hasilModalKilo.textContent = formatRupiah(0);
  hasilModalLiter.textContent = formatRupiah(0);
  
  // Perbarui jumlah jenis
  updateJumlahJenis();
  
  // Hitung ulang
  hitungMixing();
}

inputCariRiwayat.addEventListener("input", function() {
  tampilkanHasilPencarian();
});

function tampilkanHasilPencarian() {
  
  const kataKunci = inputCariRiwayat.value
    .trim()
    .toLowerCase();
  
  daftarRiwayat.innerHTML = "";
  
  const hasil = semuaRiwayatMixing.filter(item => {
    
    const cocokTujuan = (item.tujuanMixing || "")
      .toLowerCase()
      .includes(kataKunci);
    
    const cocokBeras = item.daftarBeras.some(beras =>
      beras.nama.toLowerCase().includes(kataKunci)
    );
    
    return cocokTujuan || cocokBeras;
  });
  
  if (hasil.length === 0) {
    daftarRiwayat.innerHTML = `
      <div class="kosong-riwayat">
        <i class="fa-solid fa-magnifying-glass"></i>
        <p>Data hitungan tidak ditemukan</p>
      </div>
    `;
    return;
  }
  
  hasil.forEach(item => {
    
    const tanggal = new Date(item.tanggal);
    
    const tanggalFormat = tanggal.toLocaleString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    
    const elemen = document.createElement("div");
    elemen.className = "item-riwayat";
    elemen.dataset.id = item.id;
    elemen.style.cursor = "pointer";
    
    elemen.innerHTML = `
      <div class="tanggal">${tanggalFormat}</div>

      <div class="tujuan">
        ${escapeHTML(item.tujuanMixing || "-")}
      </div>

      <div class="modal">
        <div class="col">
          <div>
            <span>Modal per kilo</span>
            <strong>${formatRupiah(item.modalPerKg || 0)}</strong>
          </div>
          <div>
            <span>Modal per liter</span>
            <strong>${formatRupiah(item.modalPerLt || 0)}</strong>
          </div>
        </div>
      </div>

      <div class="info">
        ${item.daftarBeras.length} jenis beras ·
        ${item.totalKarung} karung
      </div>
    `;
    
    daftarRiwayat.appendChild(elemen);
  });
}

function buatLaporanMixing(item) {
  
  const backtikBuka = "* ```";
  const backtikTutup = "```";
  
  let teks = `# *${item.tujuanMixing}*\n`;
  
  item.daftarBeras.forEach((beras, index) => {
    
    const tanda = index === item.daftarBeras.length - 1 ?
      "" :
      " +";
    
    teks += `${backtikBuka}${beras.nama} ${formatRupiah(beras.harga).replace(/^Rp\s/, "").trim()} x ${beras.jumlah}${backtikTutup}\n`;
    
  });
  
  teks += `\n# *Rincian Perhitungan*\n`;
  
  teks += `${backtikBuka}${formatRupiah(item.totalModal).replace(/^Rp\s/, "").trim()} ÷ ${item.totalKarung}${backtikTutup}\n`;
  
  teks += `${backtikBuka}${formatRupiah(Math.ceil((item.totalModal / item.totalKarung) / 100) * 100).replace(/^Rp\s/, "").trim()} + ${formatRupiah(item.biayaTambahan).replace(/^Rp\s/, "").trim()}${backtikTutup}\n`;
  
  teks += `${backtikBuka}${formatRupiah(item.rataKarung).replace(/^Rp\s/, "").trim()} ÷ ${item.beratKarung} = ${formatRupiah(item.modalPerKg).replace(/^Rp\s/, "").trim()}${backtikTutup}\n`;
  
  teks += `${backtikBuka}${formatRupiah(item.rataKarung).replace(/^Rp\s/, "").trim()} ÷ ${item.isiLiter ? item.isiLiter : "60"} = ${formatRupiah(item.modalPerLt).replace(/^Rp\s/, "").trim()}${backtikTutup}\n\n`;
  
  teks += `# *Modal Karungan*\n`;
  
  teks += `${backtikBuka}5 kg   =>   ${formatRupiah(Math.ceil(((item.modalPerKg * 5) + 3000) / 100) * 100).replace(/^Rp\s/, "").trim()}${backtikTutup}\n`;
  
  teks += `${backtikBuka}10 kg  =>  ${formatRupiah(Math.ceil(((item.modalPerKg * 10) + 3000) / 100) * 100).replace(/^Rp\s/, "").trim()}${backtikTutup}\n`;
  
  teks += `${backtikBuka}20 kg  =>  ${formatRupiah(Math.ceil(((item.modalPerKg * 20) + 4000) / 100) * 100).replace(/^Rp\s/, "").trim()}${backtikTutup}\n`;
  
  teks += `${backtikBuka}25 kg  =>  ${formatRupiah(Math.ceil(((item.modalPerKg * 25) + 5000) / 100) * 100).replace(/^Rp\s/, "").trim()}${backtikTutup}\n`;
  
  teks += `${backtikBuka}50 kg  =>  ${formatRupiah(Math.ceil(((item.totalModal / item.totalKarung) + item.biayaTambahan) / 100) * 100).replace(/^Rp\s/, "").trim()}${backtikTutup}\n\n`;
  
  teks += `# *Modal Kilo & Liter*\n`;
  teks += `${backtikBuka}Modal /kilo${backtikTutup} *${formatRupiah(item.modalPerKg).replace(/^Rp\s/, "").trim()}*\n`;
  teks += `${backtikBuka}Modal /liter${backtikTutup} *${formatRupiah(item.modalPerLt).replace(/^Rp\s/, "").trim()}*\n\n`;
  
  teks += `_Dibuat dan dikirim via *App MBer*_\n_https://arnadi86.github.io/app-mber/_`;
  
  return teks;
}

/* MENJAGA HEADER SAAT KEYBOARD ANDROID MUNCUL */

const headerKalbe = document.querySelector(".header");
const viewportKalbe = window.visualViewport;

function jagaPosisiHeader() {
  if (!headerKalbe || !viewportKalbe) return;

  const offsetAtas = viewportKalbe.offsetTop;

  headerKalbe.style.transform =
    `translate3d(0, ${offsetAtas}px, 0)`;
}

if (viewportKalbe) {
  viewportKalbe.addEventListener(
    "scroll",
    jagaPosisiHeader
  );

  viewportKalbe.addEventListener(
    "resize",
    jagaPosisiHeader
  );

  window.addEventListener(
    "scroll",
    jagaPosisiHeader
  );

  jagaPosisiHeader();
}

// MENJAGA POSISI CONTAINER BERAS SAAT KEYBOARD MUNCUL

const containerBeras = document.querySelector(".card.card-add");

function jagaPosisiContainerBeras() {
  if (!containerBeras || !viewportKalbe) return;
  
  const offsetAtas = viewportKalbe.offsetTop;
  const tinggiViewport = viewportKalbe.height;
  
  containerBeras.style.transform =
    `translate3d(0, ${offsetAtas}px, 0)`;
  
  // Sesuaikan tinggi container dengan area layar yang terlihat
  containerBeras.style.height =
    `${Math.max(0, tinggiViewport - 215)}px`;
  
  containerBeras.style.maxHeight =
    `${Math.max(0, tinggiViewport - 215)}px`;
  
  containerBeras.style.minHeight = "0";
}

if (viewportKalbe) {
  viewportKalbe.addEventListener(
    "scroll",
    jagaPosisiContainerBeras
  );
  
  viewportKalbe.addEventListener(
    "resize",
    jagaPosisiContainerBeras
  );
  
  window.addEventListener(
    "scroll",
    jagaPosisiContainerBeras
  );
  
  jagaPosisiContainerBeras();
}

// TOMBOL TAMBAH BERAS SAAT KEYBOARD MUNCUL

const areaTombolTambah = document.querySelector(".btn-tambah");

const parentAsliTombol = areaTombolTambah.parentNode;
const posisiAsliTombol = areaTombolTambah.nextSibling;

function aturTombolTambahKeyboard() {
  if (!areaTombolTambah || !viewportKalbe) return;
  
  const keyboardTerbuka =
    viewportKalbe.height < window.innerHeight - 150;
  
  if (keyboardTerbuka) {
    
    // Pindahkan tombol ke body agar tidak terpotong card
    if (areaTombolTambah.parentNode !== document.body) {
      document.body.appendChild(areaTombolTambah);
    }
    
    areaTombolTambah.classList.add("keyboard-aktif");
    
    const posisiAtas =
      viewportKalbe.offsetTop + viewportKalbe.height + 8;
    
    areaTombolTambah.style.setProperty(
      "--posisi-tombol-keyboard",
      `${posisiAtas}px`
    );
    
  } else {
    
    // Kembalikan tombol ke posisi HTML semula
    areaTombolTambah.classList.remove("keyboard-aktif");
    
    areaTombolTambah.style.removeProperty(
      "--posisi-tombol-keyboard"
    );
    
    if (areaTombolTambah.parentNode !== parentAsliTombol) {
      parentAsliTombol.insertBefore(
        areaTombolTambah,
        posisiAsliTombol
      );
    }
  }
}

if (viewportKalbe) {
  viewportKalbe.addEventListener(
    "resize",
    aturTombolTambahKeyboard
  );
  
  viewportKalbe.addEventListener(
    "scroll",
    aturTombolTambahKeyboard
  );
  
  window.addEventListener(
    "resize",
    aturTombolTambahKeyboard
  );
}

/* =================================
   NAVIGASI TOMBOL KEMBALI ANDROID
================================= */

// Tandai halaman awal App MBer
history.replaceState(
  { kalbeView: "awal" },
  "",
  location.href
);

// Buka halaman Riwayat
function bukaRiwayatDenganHistory() {
  history.pushState(
    { kalbeView: "riwayat" },
    "",
    location.href
  );

  halamanRiwayat.classList.add("aktif");
}

// Buka Detail Mixing
function bukaDetailDenganHistory(id) {
  history.pushState(
    { kalbeView: "detail" },
    "",
    location.href
  );

  tampilkanDetailRiwayat(id);
}

// Deteksi tombol kembali Android
window.addEventListener("popstate", function(e) {

  const halaman = e.state?.kalbeView || "awal";

  // Kembali ke halaman awal
  if (halaman === "awal") {
    modalDetailRiwayat.classList.remove("aktif");
    halamanRiwayat.classList.remove("aktif");
  }

  // Kembali dari detail ke riwayat
  else if (halaman === "riwayat") {
    modalDetailRiwayat.classList.remove("aktif");
    halamanRiwayat.classList.add("aktif");
  }

  // Tetap berada di detail
  else if (halaman === "detail") {
    halamanRiwayat.classList.add("aktif");
    modalDetailRiwayat.classList.add("aktif");
  }

});


/* =================================
   INSTAL APLIKASI App MBer
================================= */

const btnInstal = document.getElementById("btnInstal");

let promptInstal = null;

// Tangkap permintaan instalasi dari browser
window.addEventListener("beforeinstallprompt", function(e) {
  e.preventDefault();

  promptInstal = e;

  // Tampilkan tombol instal
  btnInstal.style.display = "flex";
});

// Klik tombol instal

function deteksiPerangkatIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function sudahTerinstal() {
  return window.matchMedia("(display-mode: standalone)").matches ||
         window.navigator.standalone === true;
}

btnInstal.addEventListener("click", async function() {

  if (sudahTerinstal()) {
    alertCustom(
      "App MBer Sudah Terpasang",
      "Aplikasi Kalbe sudah tersedia di perangkat Anda.",
      false,
      "info"
    );
    return;
  }

  if (deteksiPerangkatIOS()) {
    alertCustom(
      "Instal App MBer di iPhone",
      "1. Buka menu Bagikan di Safari.\n\n2. Pilih Tambahkan ke Layar Utama.\n\n3. Aktifkan Buka sebagai App jika tersedia.\n\n4. Tekan Tambahkan.",
      false,
      "info"
    );
    return;
  }

  if (!promptInstal) {
    alertCustom(
      "Instal App MBer",
      "Silakan gunakan menu instalasi pada browser Anda.",
      false,
      "info"
    );
    return;
  }

  promptInstal.prompt();

  const hasil = await promptInstal.userChoice;

  promptInstal = null;

  if (hasil.outcome === "accepted") {
    btnInstal.style.display = "none";
  }

});

// Deteksi aplikasi berhasil diinstal
window.addEventListener("appinstalled", function() {

  btnInstal.style.display = "none";

  alertCustom(
    "Instalasi Berhasil",
    "App MBer berhasil dipasang di perangkat Anda!",
    false,
    "berhasil"
  );

});

btnTentang.addEventListener("click", function() {
  menuDropdown.classList.remove("aktif");
  modalTentang.classList.add("aktif");
});

btnTutupTentang.addEventListener("click", function() {
  modalTentang.classList.remove("aktif");
});

// Buka modal pengaturan
btnPengaturan.addEventListener("click", function() {
  menuDropdown.classList.remove("aktif");
  
  inputBiayaTambahan.value = biayaTambahan;
  inputBeratKarung.value = beratKarung;
  inputBagiRataLiter.value = bagiRataLiter;

  modalPengaturan.classList.add("aktif");
});

// Tutup modal
btnTutupPengaturan.addEventListener("click", function() {
  modalPengaturan.classList.remove("aktif");
});

// Simpan pengaturan
btnSimpanPengaturan.addEventListener("click", function() {
  const biaya = Number(inputBiayaTambahan.value);
  const berat = Number(inputBeratKarung.value);
  const nilaiLiter = Number(inputBagiRataLiter.value);

  if (
    inputBiayaTambahan.value.trim() === "" ||
    inputBeratKarung.value.trim() === "" ||
    inputBagiRataLiter.value.trim() === "" ||
    !Number.isFinite(biaya) ||
    !Number.isFinite(berat) ||
    !Number.isFinite(nilaiLiter) ||
    biaya < 0 ||
    berat <= 0 ||
    nilaiLiter <= 0
  ) {
    alertCustom(
      "Pengaturan Tidak Valid",
      "Biaya tambahan tidak boleh negatif, berat karung dan bagi rata liter harus lebih dari 0.",
      false,
      "peringatan"
    );
    return;
  }

  biayaTambahan = biaya;
  beratKarung = berat;
  bagiRataLiter = nilaiLiter;

  localStorage.setItem("kalbeBiayaTambahan", biayaTambahan);
  localStorage.setItem("kalbeBeratKarung", beratKarung);
  localStorage.setItem("kalbeBagiRataLiter", bagiRataLiter);

  modalPengaturan.classList.remove("aktif");

  alertCustom(
    "Berhasil",
    "Pengaturan berhasil disimpan.",
    false,
    "berhasil"
  );
});

btnBagikanAplikasi.addEventListener("click", async function() {

  menuDropdown.classList.remove("aktif");

  const dataBagikan = {
    title: "App MBer",
    text: "Coba aplikasi Kalbe! Aplikasi praktis untuk menghitung modal beras mudah dan praktis.",
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(dataBagikan);
    } else {
      await navigator.clipboard.writeText(dataBagikan.url);

      alertCustom(
        "Berhasil",
        "Link aplikasi Kalbe berhasil disalin. Silakan bagikan kepada teman Anda.",
        false,
        "berhasil"
      );
    }

  } catch (error) {
    if (error.name !== "AbortError") {
      alertCustom(
        "Gagal Membagikan",
        "Maaf, aplikasi tidak dapat dibagikan.",
        false,
        "error",
        "Coba Lagi"
      );
    }
  }

});

btnDukungan.addEventListener("click", async () => {
  const lanjut = await alertCustom(
    "Dukungan Anda",
    `Dukung Pengembangan App MBer❤️
    
    App MBer dibuat untuk membantu Anda menghitung modal beras campuran dengan lebih mudah, praktis, dan efisien.

    Aplikasi ini dapat digunakan secara gratis.Jika App MBer bermanfaat dan membantu pekerjaan Anda, Anda dapat memberikan dukungan secara sukarela untuk membantu pengembangan dan pemeliharaan aplikasi ini.

    Tidak ada kewajiban untuk berdonasi.Dukungan sekecil apa pun sangat berarti dan menjadi penyemangat untuk terus mengembangkan App MBer agar semakin baik.

    Terima kasih telah menggunakan App MBer dan menjadi bagian dari perjalanan pengembangannya🙏`,
    true,
    "info",
    "Kirim Dukungan",
    "Nanti Saja"
  );
  
  if (!lanjut) return;
  
  window.open(
    "https://saweria.co/siapdan",
    "_blank"
  );
  
});

// ===================================
// MODAL KALKULATOR
// ===================================

const btnKalkulator = document.getElementById("btnKalkulator");
const btnTutupKalkulator = document.getElementById("btnTutupKalkulator");
const modalKalkulator = document.getElementById("modalKalkulator");

btnKalkulator.addEventListener("click", function() {
  modalKalkulator.classList.add("aktif");
  menuDropdown.classList.remove("aktif");
});

btnTutupKalkulator.addEventListener("click", function() {
  modalKalkulator.classList.remove("aktif");
});


const kalkulatorLayar = document.getElementById("kalkulatorLayar");
const kalkulatorRiwayat = document.getElementById("kalkulatorRiwayat");
const tombolKalkulator = document.querySelector(".kalkulator-tombol");

let angkaSekarang = "0";
let angkaSebelumnya = null;
let operatorKalkulator = null;
let menungguAngka = false;

function tampilkanAngkaKalkulator() {
  const angka = Number(angkaSekarang);

  kalkulatorLayar.textContent = Number.isFinite(angka)
    ? angka.toLocaleString("id-ID", {
        maximumFractionDigits: 8
      })
    : "Error";
}

function resetKalkulator() {
  angkaSekarang = "0";
  angkaSebelumnya = null;
  operatorKalkulator = null;
  menungguAngka = false;

  kalkulatorRiwayat.textContent = "";
  tampilkanAngkaKalkulator();
}

function masukkanAngka(nilai) {
  if (menungguAngka) {
    angkaSekarang = nilai === "." ? "0." : nilai;
    menungguAngka = false;
  } else if (nilai === ".") {
    if (!angkaSekarang.includes(".")) {
      angkaSekarang += ".";
    }
  } else {
    angkaSekarang =
      angkaSekarang === "0" ? nilai : angkaSekarang + nilai;
  }

  tampilkanAngkaKalkulator();
}

function pilihOperator(operator) {
  const angka = Number(angkaSekarang);

  if (operatorKalkulator !== null && !menungguAngka) {
    hitungHasilKalkulator();
  }

  angkaSebelumnya = Number(angkaSekarang);
  operatorKalkulator = operator;
  menungguAngka = true;

  kalkulatorRiwayat.textContent =
    angkaSebelumnya.toLocaleString("id-ID") +
    " " + operator;
}

function hitungHasilKalkulator() {
  if (operatorKalkulator === null || angkaSebelumnya === null) return;

  const angkaKedua = Number(angkaSekarang);
  let hasil;

  switch (operatorKalkulator) {
    case "+":
      hasil = angkaSebelumnya + angkaKedua;
      break;

    case "-":
      hasil = angkaSebelumnya - angkaKedua;
      break;

    case "*":
      hasil = angkaSebelumnya * angkaKedua;
      break;

    case "/":
      if (angkaKedua === 0) {
        kalkulatorLayar.textContent = "Tidak bisa dibagi 0";
        resetKalkulator();
        kalkulatorLayar.textContent = "Error";
        return;
      }

      hasil = angkaSebelumnya / angkaKedua;
      break;
  }

  hasil = Number(hasil.toPrecision(12));

  kalkulatorRiwayat.textContent =
    angkaSebelumnya.toLocaleString("id-ID") +
    " " + operatorKalkulator + " " +
    angkaKedua.toLocaleString("id-ID") + " =";

  angkaSekarang = String(hasil);
  angkaSebelumnya = null;
  operatorKalkulator = null;
  menungguAngka = true;

  tampilkanAngkaKalkulator();
}

tombolKalkulator.addEventListener("click", function(e) {
  const tombol = e.target.closest("button");
  if (!tombol) return;

  const nilai = tombol.dataset.value;
  const aksi = tombol.dataset.action;

  if (nilai !== undefined && aksi === undefined) {
    masukkanAngka(nilai);
    return;
  }

  switch (aksi) {
    case "clear":
      resetKalkulator();
      break;

    case "hapus":
      if (!menungguAngka) {
        angkaSekarang =
          angkaSekarang.length > 1
            ? angkaSekarang.slice(0, -1)
            : "0";

        if (angkaSekarang === "-") angkaSekarang = "0";
        tampilkanAngkaKalkulator();
      }
      break;

    case "operator":
      pilihOperator(nilai);
      break;

    case "hasil":
      hitungHasilKalkulator();
      break;

    case "persen":
      angkaSekarang = String(Number(angkaSekarang) / 100);
      tampilkanAngkaKalkulator();
      break;

    case "tanda":
      angkaSekarang = String(-Number(angkaSekarang));
      tampilkanAngkaKalkulator();
      break;

    case "desimal":
      masukkanAngka(".");
      break;
  }
});

document.addEventListener("copy", e => {
  e.preventDefault();
});

document.addEventListener("cut", e => {
  e.preventDefault();
});

document.addEventListener("paste", e => {
  if (!e.target.matches("input, textarea")) {
    e.preventDefault();
  }
});

document.addEventListener("contextmenu", function(e) {
  if (!e.target.matches("input, textarea")) {
    e.preventDefault();
  }
});

document.addEventListener("keydown", function(e) {
  if (
    e.key === "F5" ||
    ((e.ctrlKey || e.metaKey) &&
      e.key.toLowerCase() === "r")
  ) {
    e.preventDefault();
  }
});

// =================================
// CUSTOM ALERT App MBer
// =================================

function alertCustom(
  judul,
  pesan,
  konfirmasi = false,
  jenis = "info",
  teksTombolOK = null,
  teksTombolBatal = null
) {
  
  return new Promise(resolve => {
    
    // Simpan fungsi penyelesaian
    alertSelesai = resolve;
    
    const ikon = {
      info: "fa-circle-info",
      berhasil: "fa-circle-check",
      peringatan: "fa-triangle-exclamation",
      error: "fa-circle-xmark",
      hapus: "fa-trash-can",
      konfirmasi: "fa-circle-question"
    };
    
    alertJudul.textContent = judul;
    alertPesan.textContent = pesan;
    
    alertIcon.className = `alert-icon ${jenis}`;
    alertIcon.innerHTML = `
      <i class="fa-solid ${ikon[jenis] || ikon.info}"></i>
    `;
    
    // Atur tombol
    btnAlertBatal.style.display = konfirmasi ? "block" : "none";
    
    btnAlertOK.textContent =
      teksTombolOK || (konfirmasi ? "Lanjut" : "Mengerti");
    
    btnAlertBatal.textContent =
      teksTombolBatal || "Batal";
    
    btnAlertOK.style.background =
      jenis === "hapus" ? "#dc2626" : "#1688c9";
    
    modalAlert.classList.add("aktif");
  });
}

// Tombol OK
btnAlertOK.addEventListener("click", function() {
  if (!alertSelesai) return;
  
  const selesai = alertSelesai;
  alertSelesai = null;
  
  modalAlert.classList.remove("aktif");
  selesai(true);
});

// Tombol Batal
btnAlertBatal.addEventListener("click", function() {
  if (!alertSelesai) return;
  
  const selesai = alertSelesai;
  alertSelesai = null;
  
  modalAlert.classList.remove("aktif");
  selesai(false);
});

document.addEventListener("DOMContentLoaded", async function() {
  
  // Lewati konfirmasi jika aplikasi dibuka melalui shortcut
  const shortcut = [
    "#riwayat",
    "#tentang",
    "#pengaturan",
    "#bagikan",
    "#dukungan"
  ];
  
  if (shortcut.includes(location.hash)) return;
  
  const terakhirKonfirmasi = Number(
    localStorage.getItem("kalbeKonfirmasiRiwayat") || 0
  );
  
  const tujuhHari = 7 * 24 * 60 * 60 * 1000;
  
  if (Date.now() - terakhirKonfirmasi < tujuhHari) {
    return;
  }
  
  const oke = await alertCustom(
    "Konfirmasi",
    "Tetap di halaman utama atau lanjut ke data tersimpan?",
    true,
    "info",
    "Lanjut",
    "Tetap"
  );
  
  // Simpan waktu konfirmasi, baik OK maupun Batal
  localStorage.setItem(
    "kalbeKonfirmasiRiwayat",
    Date.now()
  );
  
  if (!oke) return;
  
  btnRiwayat.click();
  
});

// ===================================
// JALANKAN SHORTCUT APLIKASI
// ===================================

document.addEventListener("DOMContentLoaded", function() {
  
  switch (location.hash) {
    
    case "#riwayat":
      bukaDatabaseKalbe().then(() => {
        document.getElementById("btnRiwayat").click();
      });
      break;
      
    case "#tentang":
      btnTentang.click();
      break;
      
    case "#pengaturan":
      btnPengaturan.click();
      break;
      
    case "#bagikan":
      alertCustom(
        "Bagikan Aplikasi",
        "Tekan tombol Bagikan untuk membagikan App MBer.",
        true,
        "info",
        "Bagikan Sekarang",
        "Nanti"
      ).then(() => {
        btnBagikanAplikasi.click();
      });
      break;
      
    case "#dukungan":
      btnDukungan.click();
      break;
      
  }
  
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registrasi = await navigator.serviceWorker.register("./sw.js");

      console.log("Service Worker berhasil didaftarkan!");

      let modalPembaruanMuncul = false;
      let sudahReload = false;

      // Mengambil identitas versi Service Worker
      function ambilVersi(sw) {
        return new Promise(resolve => {
          if (!sw) return resolve(null);

          const kanal = new MessageChannel();

          kanal.port1.onmessage = event => {
            resolve(event.data);
            kanal.port1.close();
          };

          sw.postMessage("CEK_VERSI", [kanal.port2]);

          setTimeout(() => resolve(null), 2000);
        });
      }
      
      const swAktifKalbe = registrasi.active;
      const versiAktifKalbe = await ambilVersi(swAktifKalbe);
      
      if (versiAktifKalbe) {
        document.getElementById("versiApp").textContent =
          versiAktifKalbe.replace("mber-v", "");
      }

      // Menawarkan pembaruan
      async function tawarkanPembaruan(swBaru) {
        if (modalPembaruanMuncul || !swBaru) return;

        const versiBaru = await ambilVersi(swBaru);
        if (!versiBaru) return;

        const versiDitawarkan =
          localStorage.getItem("kalbeVersiDitawarkan");

        const tanggalDitolak =
          localStorage.getItem("kalbeTanggalDitolak");

        const hariIni = new Date().toLocaleDateString("en-CA");

        // Versi berbeda berarti pembaruan baru
        const pembaruanBaru = versiDitawarkan !== versiBaru;

        // Jika versi sama dan sudah ditolak hari ini, jangan tampilkan
        if (
          !pembaruanBaru &&
          tanggalDitolak === hariIni
        ) {
          return;
        }

        modalPembaruanMuncul = true;

        localStorage.setItem("kalbeVersiDitawarkan", versiBaru);

        const konfirmasi = await alertCustom(
          "Pembaruan Tersedia",
          `Versi terbaru App MBer ${localStorage.getItem("kalbeVersiDitawarkan").replace("mber-", "")} sudah tersedia. Apakah Anda ingin memperbarui aplikasi sekarang?`,
          true,
          "konfirmasi",
          "Perbarui",
          "Nanti Saja"
        );

        modalPembaruanMuncul = false;

        if (konfirmasi) {
          localStorage.removeItem("kalbeTanggalDitolak");
          swBaru.postMessage("AKTIFKAN_UPDATE");
        } else {
          localStorage.setItem("kalbeTanggalDitolak", hariIni);
        }
      }

      // Periksa pembaruan yang sudah menunggu
      if (registrasi.waiting) {
        await tawarkanPembaruan(registrasi.waiting);
      }

      // Periksa pembaruan dari server
      await registrasi.update();

      // Pantau Service Worker baru
      registrasi.addEventListener("updatefound", () => {
        const swBaru = registrasi.installing;

        if (!swBaru) return;

        swBaru.addEventListener("statechange", () => {
          if (
            swBaru.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            tawarkanPembaruan(swBaru);
          }
        });
      });

      // Pantau aktivasi versi baru
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        () => {
          if (sudahReload) return;

          sudahReload = true;
          window.location.reload();
        }
      );

    } catch (error) {
      console.error("Service Worker gagal:", error);
    }
  });
}