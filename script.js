

const URL_API =
    "https://script.google.com/macros/s/AKfycbwe_AcxOXB1EkrrEXxfuOCTB0hv-uasRdtr0Y1M9qgImLh5N5U2-CEQikgPExCOYYsEvw/exec";



// MENU PELANGGAN DIAMBIL DARI MASTER_MENU
let menuLt1 = [];

// ======================================
// MENGAMBIL MENU DARI MASTER_MENU
// ======================================

function ambilMenuPelangganJSONP() {

    return new Promise(function(resolve, reject) {

        const callbackName =
            "callbackMenuPelangganRH_" + Date.now();

        const script = document.createElement("script");

        let selesai = false;

        function bersihkan() {

            if (selesai) return;

            selesai = true;

            clearTimeout(timer);

            delete window[callbackName];

            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        }

        const timer = setTimeout(function() {

            bersihkan();

            reject(
                new Error("Waktu mengambil daftar menu habis.")
            );

        }, 15000);

        window[callbackName] = function(data) {

            bersihkan();

            if (
                !data ||
                data.status !== "success" ||
                !Array.isArray(data.menu)
            ) {
                reject(
                    new Error("Data menu dari server tidak valid.")
                );
                return;
            }

            resolve(data.menu);

        };

        script.onerror = function() {

            bersihkan();

            reject(
                new Error("Gagal menghubungi server menu.")
            );

        };

        script.src =
            URL_API +
            "?action=menuPelanggan&callback=" +
            callbackName +
            "&t=" +
            Date.now();

        document.head.appendChild(script);

    });
}

const menuLt2 = [
    {
        nama: "Mie Gacoan Ori",
        harga: 12000
    },

    {
        nama: "Mie Gacoan Pedas",
        harga: 12000
    },

    {
        nama: "Baso Malang",
        harga: 15000
    },

    {
        nama: "Mie Yamin",
        harga: 15000
    },

    {
        nama: "Es Teh Manis",
        harga: 4000
    },

    {
        nama: "Es Teh Tawar/Hangat",
        harga: 2000
    },

    {
        nama: "Infuse Water",
        harga: 3000
    },

    {
        nama: "Air Mineral",
        harga: 4000
    },

    {
        nama: "Black Kopi",
        harga: 10000
    }
];


let jumlahMenuLt2 = [
    0, 0, 0,
    0, 0, 0,
    0, 0, 0
];


let dataNama = "";

let dataMeja = "";

let idMejaQR = "";

let dataCatatan = "";

let lantaiPelanggan = "";

let modeOrder = "KUNCI_LANTAI";
// STATUS KETERSEDIAAN MENU LT1
let statusMenuPelanggan = {};
let statusMenuPelangganSiap = false;

// PENGATURAN LANTAI
const LANTAI2_AKTIF = false;
// MEMBACA IDENTITAS MEJA DARI QR
function ambilIdentitasMejaQR() {

    const parameterURL =
        new URLSearchParams(window.location.search);

    const meja =
        String(parameterURL.get("meja") || "")
        .trim()
        .toUpperCase();

    const daftarMejaLt1 = [
    "L1-01",
    "L1-02",
    "L1-03",
    "L1-04",
    "L1-05",
    "L1-06",
    "L1-07",
    "L1-08",
    "L1-09",
    "L1-10",
    "L1-11",
    "L1-12",
    "L1-13",
    "L1-14",
    "L1-15"
];
    if (!daftarMejaLt1.includes(meja)) {

        document.getElementById("menu").innerHTML = `
            <h2>⚠️ QR MEJA TIDAK VALID</h2>
            <p>Silakan pindai QR meja Ramen Hokage yang tersedia.</p>
        `;

        return false;
    }

    idMejaQR = meja;
    dataMeja = meja;
    lantaiPelanggan = "LT. 1";

    return true;
}

function cekModeOrder() {

    if (modeOrder === "KUNCI_LANTAI") {

        return "KUNCI_LANTAI";

    }

    if (modeOrder === "GABUNGAN") {

        return "GABUNGAN";

    }

}


function pilihLantai() {

    if (!LANTAI2_AKTIF) {
        setLantaiPelanggan("LT. 1");
        return;
    }

    document.getElementById("menu").innerHTML = `

        <h3>ANDA DUDUK DI LANTAI?</h3>

        <button onclick="setLantaiPelanggan('LT. 1')">
            🪑 LT. 1
        </button>

        <button onclick="setLantaiPelanggan('LT. 2')">
            🪑 LT. 2
        </button>

    `;
}

function setLantaiPelanggan(lantai) {

    lantaiPelanggan = lantai;

    let mode =
        cekModeOrder();

    if (mode === "KUNCI_LANTAI") {

        if (lantai === "LT. 1") {

            tampilLantai1();

        } else if (lantai === "LT. 2") {

            tampilLantai2();

        }

    }

    if (mode === "GABUNGAN") {

    tampilMenuGabungan();

}

}



function ambilModeDariServer() {

    const kunciCache = "modeOrderRamenHokage";

    // BACA MODE TERAKHIR DARI BROWSER
    const modeTersimpan = localStorage.getItem(kunciCache);

    if (
        modeTersimpan === "KUNCI_LANTAI" ||
        modeTersimpan === "GABUNGAN"
    ) {
        modeOrder = LANTAI2_AKTIF
            ? modeTersimpan
            : "KUNCI_LANTAI";

        console.log("Mode dari cache:", modeOrder);

const waktuMulaiMenu = performance.now();

pilihLantai();

requestAnimationFrame(function() {
    requestAnimationFrame(function() {
        console.log(
            "Waktu tampil menu dari cache:",
            (performance.now() - waktuMulaiMenu).toFixed(2),
            "ms"
        );
    });
});
    } else {

        document.getElementById("menu").innerHTML = `
            <h2>⏳ Memuat pengaturan Ramen Hokage...</h2>
        `;

    }

    // AMBIL MODE TERBARU DARI GOOGLE SHEETS
    fetch(URL_API)

        .then(function(response) {
            if (!response.ok) {
                throw new Error("Respons server tidak berhasil.");
            }

            return response.json();
        })

        .then(function(data) {

            if (
                data.modeOrder !== "KUNCI_LANTAI" &&
                data.modeOrder !== "GABUNGAN"
            ) {
                throw new Error("Mode dari server tidak valid.");
            }

            // SIMPAN MODE TERBARU KE BROWSER
            localStorage.setItem(
                kunciCache,
                data.modeOrder
            );

            const modeTerbaru = LANTAI2_AKTIF
                ? data.modeOrder
                : "KUNCI_LANTAI";

            console.log("Mode terbaru dari server:", modeTerbaru);

            // PERBARUI MODE UNTUK PENGGUNAAN BERIKUTNYA
            modeOrder = modeTerbaru;

        })

        .catch(function(error) {

            console.log(
                "Gagal mengambil mode terbaru:",
                error
            );

        });

}


function resetPesanan() {

    jumlahMenuLt1 = Array(menuLt1.length).fill(0);

    jumlahMenuLt2 = [
        0, 0, 0,
        0, 0, 0,
        0, 0, 0
    ];

}



function tampilLantai1() {

    let tampilanMenu = `
        <h2>🍜 MENU RAMEN HOKAGE</h2>
    `;

    // KELOMPOK MENU MAKANAN
    tampilanMenu += `
        <div class="menu-section">
            <h2 class="judul-kategori">🍜 MAKANAN</h2>
            <div class="menu-container">
    `;

    menuLt1.forEach(function(menu, index) {

        if (
            String(menu.kategori).toLowerCase() === "makanan"
        ) {

            tampilanMenu += `
                <div class="menu-item">
                    <h3>${menu.nama}</h3>

                    <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                    <div class="kontrol-jumlah">

                        <button class="btn-kurang"
                            onclick="ubahJumlah(${index}, -1)">−</button>

                        <span id="jumlah-${index}">
                            ${jumlahMenuLt1[index]}
                        </span>

                        ${tombolTambahMenuLt1(index)}

                    </div>
                </div>
            `;
        }

    });

    tampilanMenu += `
            </div>
        </div>
    `;

    // KELOMPOK MENU MINUMAN
    tampilanMenu += `
        <div class="menu-section">
            <h2 class="judul-kategori">🥤 MINUMAN</h2>
            <div class="menu-container">
    `;

    menuLt1.forEach(function(menu, index) {

        if (
            String(menu.kategori).toLowerCase() === "minuman"
        ) {

            tampilanMenu += `
                <div class="menu-item">
                    <h3>${menu.nama}</h3>

                    <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                    <div class="kontrol-jumlah">

                        <button class="btn-kurang"
                            onclick="ubahJumlah(${index}, -1)">−</button>

                        <span id="jumlah-${index}">
                            ${jumlahMenuLt1[index]}
                        </span>

                        ${tombolTambahMenuLt1(index)}

                    </div>
                </div>
            `;
        }

    });

    tampilanMenu += `
            </div>
        </div>
    `;

    // TOTAL PESANAN
    tampilanMenu += `
        <h2 id="totalOrder">TOTAL: Rp0</h2>
    `;

    // KERANJANG
    tampilanMenu += `
        <div id="keranjang">
            <h2>🛒 PESANAN ANDA</h2>
            <div id="daftarPesanan"></div>
        </div>
    `;

    // DATA PEMESAN
    tampilanMenu += `
        <div id="dataPemesan">

            <h2>👤 DATA PEMESAN</h2>

            <p>Nama Pelanggan</p>

            <input
                type="text"
                id="namaPelanggan"
                placeholder="Masukkan nama"
            >

            <p>Nomor Meja</p>

            <div class="info-meja">
                ${idMejaQR}
            </div>

            <p>Catatan</p>

            <textarea
                id="catatanPesanan"
                placeholder="Contoh: Tidak pedas"
            ></textarea>

            <br><br>

            <button onclick="simpanDataPemesan()">
                LANJUT
            </button>

        </div>
    `;

    document.getElementById("menu").innerHTML = tampilanMenu;

    hitungTotal();

    tampilkanKeranjang();

}


function tampilLantai2() {

    let tampilanMenu = `
        <h2>🍜 MENU RAMEN HOKAGE</h2>
    `;

    // KELOMPOK MENU MAKANAN
    tampilanMenu += `
        <div class="menu-section">
            <h2 class="judul-kategori">🍜 MAKANAN</h2>
            <div class="menu-container">
    `;

    for (let index = 0; index <= 3; index++) {

        let menu = menuLt2[index];

        tampilanMenu += `
            <div class="menu-item">
                <h3>${menu.nama}</h3>

                <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                <button class="btn-kurang"
                    onclick="ubahJumlahLt2(${index}, -1)">−</button>

                <span id="jumlah-lt2-${index}">
                    ${jumlahMenuLt2[index]}
                </span>

                <button class="btn-tambah"
                    onclick="ubahJumlahLt2(${index}, 1)">+</button>
</div>
            </div>
        `;
    }

    tampilanMenu += `
            </div>
        </div>
    `;


    // KELOMPOK MENU MINUMAN
    tampilanMenu += `
        <div class="menu-section">
            <h2 class="judul-kategori">🥤 MINUMAN</h2>
            <div class="menu-container">
    `;

    for (let index = 4; index <= 8; index++) {

        let menu = menuLt2[index];

        tampilanMenu += `
            <div class="menu-item">
                <h3>${menu.nama}</h3>

                <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                <div class="kontrol-jumlah">
<button class="btn-kurang"
                    onclick="ubahJumlahLt2(${index}, -1)">−</button>

                <span id="jumlah-lt2-${index}">
                    ${jumlahMenuLt2[index]}
                </span>

                <button class="btn-tambah"
                    onclick="ubahJumlahLt2(${index}, 1)">+</button>
</div>
            </div>
        `;
    }

    tampilanMenu += `
            </div>
        </div>
    `;


    // TOTAL PESANAN
    tampilanMenu += `
        <h2 id="totalOrderLt2">TOTAL: Rp0</h2>
    `;


    // KERANJANG
    tampilanMenu += `
        <div id="keranjangLt2">
            <h2>🛒 PESANAN ANDA</h2>
            <div id="daftarPesananLt2"></div>
        </div>
    `;


    // DATA PEMESAN
    tampilanMenu += `
        <div id="dataPemesan">

            <h2>👤 DATA PEMESAN</h2>

            <p>Nama Pelanggan</p>

            <input
                type="text"
                id="namaPelanggan"
                placeholder="Masukkan nama"
            >

            <p>Nomor Meja</p>

            <input
                type="text"
                id="nomorMeja"
                placeholder="Contoh: 05"
            >

            <p>Catatan</p>

            <textarea
                id="catatanPesanan"
                placeholder="Contoh: Tidak pedas"
            ></textarea>

            <br><br>

            <button onclick="simpanDataPemesan()">
                LANJUT
            </button>

        </div>
    `;

    document.getElementById("menu").innerHTML = tampilanMenu;

    hitungTotalLt2();

    tampilkanKeranjangLt2();

}



function tampilMenuGabungan() {

    let tampilanMenu = `
        <p class="mode-gabungan">
            MODE GABUNGAN
        </p>

        <hr>

        <div class="menu-section">
            <h2 class="judul-kategori">🍜 MAKANAN</h2>

            <h3>MENU LANTAI 1</h3>
            <div class="menu-container">
    `;

    // MAKANAN LANTAI 1: INDEX 0 SAMPAI 8
    menuLt1.forEach(function(menu, index) {

        if (index >= 0 && index <= 8) {

            tampilanMenu += `
                <div class="menu-item">
                    <h3>${menu.nama}</h3>

                    <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                    <div class="kontrol-jumlah">
<button class="btn-kurang"
                    onclick="ubahJumlahGabunganLt1(${index}, -1)">−</button>

                    <span id="jumlah-gabung-lt1-${index}">
                        ${jumlahMenuLt1[index]}
                    </span>

                    <button class="btn-tambah"
                    onclick="ubahJumlahGabunganLt1(${index}, 1)">+</button>
</div>
                </div>
            `;
        }

    });

    tampilanMenu += `
            </div>

            <h3>MENU LANTAI 2</h3>
            <div class="menu-container">
    `;

    // MAKANAN LANTAI 2: INDEX 0 SAMPAI 3
    menuLt2.forEach(function(menu, index) {

        if (index >= 0 && index <= 3) {

            tampilanMenu += `
                <div class="menu-item">
                    <h3>${menu.nama}</h3>

                    <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                    <div class="kontrol-jumlah">
<button class="btn-kurang"
                    onclick="ubahJumlahGabunganLt2(${index}, -1)">−</button>

                    <span id="jumlah-gabung-lt2-${index}">
                        ${jumlahMenuLt2[index]}
                    </span>

                    <button class="btn-tambah"
                    onclick="ubahJumlahGabunganLt2(${index}, 1)">+</button>
</div>
                </div>
            `;
        }

    });

    tampilanMenu += `
            </div>
        </div>

        <div class="menu-section">
            <h2 class="judul-kategori">🥤 MINUMAN</h2>

            <h3>MENU LANTAI 1</h3>
            <div class="menu-container">
    `;

    // MINUMAN LANTAI 1: INDEX 9 SAMPAI 12
    menuLt1.forEach(function(menu, index) {

        if (index >= 9 && index <= 12) {

            tampilanMenu += `
                <div class="menu-item">
                    <h3>${menu.nama}</h3>

                    <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                    <div class="kontrol-jumlah">
<button class="btn-kurang"
                    onclick="ubahJumlahGabunganLt1(${index}, -1)">−</button>

                    <span id="jumlah-gabung-lt1-${index}">
                        ${jumlahMenuLt1[index]}
                    </span>

                    <button class="btn-tambah"
                    onclick="ubahJumlahGabunganLt1(${index}, 1)">+</button>
</div>
                </div>
            `;
        }

    });

    tampilanMenu += `
            </div>

            <h3>MENU LANTAI 2</h3>
            <div class="menu-container">
    `;

    // MINUMAN LANTAI 2: INDEX 4 SAMPAI 8
    menuLt2.forEach(function(menu, index) {

        if (index >= 4 && index <= 8) {

            tampilanMenu += `
                <div class="menu-item">
                    <h3>${menu.nama}</h3>

                    <p>Rp${menu.harga.toLocaleString("id-ID")}</p>

                    <div class="kontrol-jumlah">
<button class="btn-kurang"
                    onclick="ubahJumlahGabunganLt2(${index}, -1)">−</button>

                    <span id="jumlah-gabung-lt2-${index}">
                        ${jumlahMenuLt2[index]}
                    </span>

                    <button class="btn-tambah"
                    onclick="ubahJumlahGabunganLt2(${index}, 1)">+</button>
</div>
                </div>
            `;
        }

    });

    tampilanMenu += `
            </div>
        </div>

        <h2 id="totalOrderGabungan">
            TOTAL: Rp0
        </h2>

        <div id="keranjangGabungan">
            <h2>🛒 PESANAN ANDA</h2>
            <div id="daftarPesananGabungan"></div>
        </div>

        <div id="dataPemesan">

            <h2>👤 DATA PEMESAN</h2>

            <p>Nama Pelanggan</p>

            <input
                type="text"
                id="namaPelanggan"
                placeholder="Masukkan nama"
            >

            <p>Nomor Meja</p>

            <input
                type="text"
                id="nomorMeja"
                placeholder="Contoh: 05"
            >

            <p>Catatan</p>

            <textarea
                id="catatanPesanan"
                placeholder="Contoh: Tidak pedas"
            ></textarea>

            <br><br>

            <button onclick="simpanDataPemesan()">
                LANJUT
            </button>

        </div>
    `;

    document.getElementById("menu").innerHTML =
        tampilanMenu;

    hitungTotalGabungan();

    tampilkanKeranjangGabungan();

}


function ubahJumlahGabunganLt1(index, perubahan) {

    jumlahMenuLt1[index] =
        jumlahMenuLt1[index] + perubahan;

    if (jumlahMenuLt1[index] < 0) {

        jumlahMenuLt1[index] = 0;

    }

    document.getElementById(
        "jumlah-gabung-lt1-" + index
    ).innerHTML =
        jumlahMenuLt1[index];

    hitungTotalGabungan();

    tampilkanKeranjangGabungan();

}


function ubahJumlahGabunganLt2(index, perubahan) {

    jumlahMenuLt2[index] =
        jumlahMenuLt2[index] + perubahan;

    if (jumlahMenuLt2[index] < 0) {

        jumlahMenuLt2[index] = 0;

    }

    document.getElementById(
        "jumlah-gabung-lt2-" + index
    ).innerHTML =
        jumlahMenuLt2[index];

    hitungTotalGabungan();

    tampilkanKeranjangGabungan();

}


function hitungTotalGabungan() {

    let total = 0;

    menuLt1.forEach(function(menu, index) {

        total =
            total +
            (menu.harga * jumlahMenuLt1[index]);

    });

    menuLt2.forEach(function(menu, index) {

        total =
            total +
            (menu.harga * jumlahMenuLt2[index]);

    });

    document.getElementById("totalOrderGabungan").innerHTML =
        "TOTAL: Rp" +
        total.toLocaleString("id-ID");

}


function tampilkanKeranjangGabungan() {

    let pesananLt1 =
        ambilPesananLt1();

    let pesananLt2 =
        ambilPesananLt2();

    let semuaPesanan =
        pesananLt1.concat(pesananLt2);

    let daftar = "";

    semuaPesanan.forEach(function(menu) {

        daftar += `
            <p>
                <strong>${menu.nama}</strong>
                <br>
                ${menu.jumlah} ×
                Rp${menu.harga.toLocaleString("id-ID")}
                =
                Rp${menu.subtotal.toLocaleString("id-ID")}
            </p>
        `;

    });

    document.getElementById(
        "daftarPesananGabungan"
    ).innerHTML = daftar;

}


function ubahJumlahLt2(index, perubahan) {

    jumlahMenuLt2[index] =
        jumlahMenuLt2[index] + perubahan;

    if (jumlahMenuLt2[index] < 0) {
        jumlahMenuLt2[index] = 0;
    }

    document.getElementById(
        "jumlah-lt2-" + index
    ).innerHTML =
        jumlahMenuLt2[index];

    hitungTotalLt2();

    tampilkanKeranjangLt2();
}


function ambilPesananLt2() {

    let daftarPesananLt2 = [];

    menuLt2.forEach(function(menu, index) {

        if (jumlahMenuLt2[index] > 0) {

            let jumlah =
                jumlahMenuLt2[index];

            let subtotal =
                menu.harga * jumlah;

            daftarPesananLt2.push({
                nama: menu.nama,
                harga: menu.harga,
                jumlah: jumlah,
                subtotal: subtotal
            });
        }
    });

    return daftarPesananLt2;
}

function ambilPesananLt1() {

    let daftarPesananLt1 = [];

    menuLt1.forEach(function(menu, index) {

        if (jumlahMenuLt1[index] > 0) {

            let jumlah =
                jumlahMenuLt1[index];

            let subtotal =
                menu.harga * jumlah;

            daftarPesananLt1.push({
            id: menu.id,
            nama: menu.nama,
            harga: menu.harga,
            jumlah: jumlah,
            subtotal: subtotal
            });
        }
    });

    return daftarPesananLt1;
}


function hitungTotalLt2() {

    let total = 0;

    menuLt2.forEach(function(menu, index) {

        total =
            total +
            (menu.harga * jumlahMenuLt2[index]);
    });

    document.getElementById("totalOrderLt2").innerHTML =
        "TOTAL: Rp" +
        total.toLocaleString("id-ID");
}


function tampilkanKeranjangLt2() {

    let daftar = "";

    menuLt2.forEach(function(menu, index) {

        if (jumlahMenuLt2[index] > 0) {

            let subtotal =
                menu.harga * jumlahMenuLt2[index];

            daftar += `
                <p>
                    ${menu.nama}
                    <br>
                    ${jumlahMenuLt2[index]} ×
                    Rp${menu.harga.toLocaleString("id-ID")}
                    =
                    Rp${subtotal.toLocaleString("id-ID")}
                </p>
            `;
        }
    });

    document.getElementById("daftarPesananLt2").innerHTML =
        daftar;
}


// JUMLAH RAMEN BEEF
let jumlahBeef = 0;


// TOMBOL +
function tambahRamenBeef() {

    jumlahBeef = jumlahBeef + 1;

    document.getElementById("jumlahRamenBeef").innerHTML = jumlahBeef;
}


// TOMBOL -
function kurangRamenBeef() {

    if (jumlahBeef > 0) {

        jumlahBeef = jumlahBeef - 1;

        document.getElementById("jumlahRamenBeef").innerHTML = jumlahBeef;
    }
}


// JUMLAH RAMEN BEEF LT. 2
let jumlahBeefLt2 = 0;


// TOMBOL + LT. 2
function tambahRamenBeefLt2() {

    jumlahBeefLt2 = jumlahBeefLt2 + 1;

    document.getElementById("jumlahRamenBeefLt2").innerHTML = jumlahBeefLt2;
}


// TOMBOL - LT. 2
function kurangRamenBeefLt2() {

    if (jumlahBeefLt2 > 0) {

        jumlahBeefLt2 = jumlahBeefLt2 - 1;

        document.getElementById("jumlahRamenBeefLt2").innerHTML = jumlahBeefLt2;
    }
}


let jumlahMenuLt1 = [];


function ubahJumlah(index, perubahan) {

    // CEGAH PENAMBAHAN MENU YANG BELUM TERSEDIA
    if (
        perubahan > 0 &&
        (
            !statusMenuPelangganSiap ||
            statusMenuPelanggan[menuLt1[index].nama] !== "TERSEDIA"
        )
    ) {
        alert("Maaf, menu " + menuLt1[index].nama +
              " belum tersedia atau sedang habis.");
        return;
    }

    jumlahMenuLt1[index] = jumlahMenuLt1[index] + perubahan;

    if (jumlahMenuLt1[index] < 0) {
        jumlahMenuLt1[index] = 0;
    }

    document.getElementById("jumlah-" + index).innerHTML =
        jumlahMenuLt1[index];

    hitungTotal();
    tampilkanKeranjang();
}
       
function hitungTotal() {

    let total = 0;

    menuLt1.forEach(function(menu, index) {

        total = total + (menu.harga * jumlahMenuLt1[index]);
    });

    document.getElementById("totalOrder").innerHTML =
        "TOTAL: Rp" + total.toLocaleString("id-ID");
}


function tampilkanKeranjang() {

    let daftar = "";

    menuLt1.forEach(function(menu, index) {

        if (jumlahMenuLt1[index] > 0) {

            let subtotal =
                menu.harga * jumlahMenuLt1[index];

            daftar += `
                <p>
                    ${menu.nama}
                    <br>
                    ${jumlahMenuLt1[index]} ×
                    Rp${menu.harga.toLocaleString("id-ID")}
                    =
                    Rp${subtotal.toLocaleString("id-ID")}
                </p>
            `;
        }
    });

    document.getElementById("daftarPesanan").innerHTML = daftar;
}



function kembaliKeMenu() {

    let mode = cekModeOrder();

    if (mode === "GABUNGAN") {

        tampilMenuGabungan();

    } else if (mode === "KUNCI_LANTAI") {

        if (lantaiPelanggan === "LT. 1") {

            tampilLantai1();

        } else if (lantaiPelanggan === "LT. 2") {

            tampilLantai2();

        } else {

            pilihLantai();

        }
    }

    // PULIHKAN DATA PELANGGAN
    const namaInput = document.getElementById("namaPelanggan");
    const mejaInput = document.getElementById("nomorMeja");
    const catatanInput = document.getElementById("catatanPesanan");

    if (namaInput) namaInput.value = dataNama;
    if (mejaInput) mejaInput.value = dataMeja;
    if (catatanInput) catatanInput.value = dataCatatan;

}


function simpanDataPemesan() {

    let nama =
    document.getElementById("namaPelanggan").value;

    let meja = idMejaQR;

    let catatan =
        document.getElementById("catatanPesanan").value;


    if (nama.trim() === "" || !idMejaQR) {

    alert("Nama pelanggan wajib diisi atau QR meja tidak valid!");

    return;
}
    let pesananLt1 = ambilPesananLt1();
    let pesananLt2 = ambilPesananLt2();

    if (pesananLt1.length === 0 && pesananLt2.length === 0) {

        alert("Silakan pilih minimal 1 menu terlebih dahulu!");

        return;
    }


    dataNama = nama;

    dataMeja = meja;

    dataCatatan = catatan;

    
    let konfirmasi = `
        <h2>🧾 KONFIRMASI PESANAN</h2>

        <div class="data-konfirmasi">

    <div class="data-baris">
        <span class="data-label">Nama</span>
        <span class="data-titikdua">:</span>
        <span class="data-nilai">${nama}</span>
    </div>

    <div class="data-baris">
        <span class="data-label">Nomor Meja</span>
        <span class="data-titikdua">:</span>
        <span class="data-nilai">${meja}</span>
    </div>

    <div class="data-baris">
        <span class="data-label">Catatan</span>
        <span class="data-titikdua">:</span>
        <span class="data-nilai">${catatan}</span>
    </div>

</div>

<hr>

        <h3>🛒 PESANAN</h3>

        <div id="konfirmasiPesanan"></div>

        <h2 id="konfirmasiTotal">TOTAL: Rp0</h2>

        <br>

        <button onclick="kembaliKeMenu()">
        ← KEMBALI
        </button>

        <button class="btn-kirim-order" onclick="kirimOrder()">
        KIRIM ORDER
        </button>
    `;


    document.getElementById("menu").innerHTML = konfirmasi;

    tampilkanPesananKonfirmasi();
}


function tampilkanPesananKonfirmasi() {

    let pesananLt1 =
        ambilPesananLt1();

    let pesananLt2 =
        ambilPesananLt2();

    let semuaPesanan =
        pesananLt1.concat(pesananLt2);

    let daftar = "";

    let total = 0;

    semuaPesanan.forEach(function(menu) {

        total =
            total + menu.subtotal;

        daftar += `
            <p>
                <strong>${menu.nama}</strong>
                <br>
                ${menu.jumlah} ×
                Rp${menu.harga.toLocaleString("id-ID")}
                =
                Rp${menu.subtotal.toLocaleString("id-ID")}
            </p>
        `;
    });

    document.getElementById("konfirmasiPesanan").innerHTML =
        daftar;

    document.getElementById("konfirmasiTotal").innerHTML =
        "TOTAL: Rp" +
        total.toLocaleString("id-ID");
}


function ambilStatusKedaiJSONP() {

    return new Promise(function(resolve, reject) {

        const namaCallback =
            "callbackStatusKedaiRH_" +
            Date.now();

        const script =
            document.createElement("script");

        let selesai = false;

        function bersihkan() {

            if (selesai) return;

            selesai = true;

            clearTimeout(timer);

            delete window[namaCallback];

            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        }

        const timer = setTimeout(function() {

            bersihkan();

            reject(
                new Error("Waktu pemeriksaan status kedai habis.")
            );

        }, 10000);

        window[namaCallback] = function(data) {

            bersihkan();

            resolve(data);
        };

        script.onerror = function() {

            bersihkan();

            reject(
                new Error("Gagal membaca status kedai.")
            );
        };

        script.src =
            URL_API +
            "?action=statusKedai&callback=" +
            namaCallback +
            "&t=" +
            Date.now();

        document.head.appendChild(script);

    });
}

function ambilStatusMenuPelangganJSONP() {

    return new Promise(function(resolve, reject) {

        const namaCallback =
            "callbackStatusMenuRH_" + Date.now();

        const script = document.createElement("script");

        let selesai = false;

        function bersihkan() {
            if (selesai) return;

            selesai = true;
            clearTimeout(timer);
            delete window[namaCallback];

            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        }

        const timer = setTimeout(function() {
            bersihkan();
            reject(new Error("Waktu membaca status menu habis."));
        }, 10000);

        window[namaCallback] = function(data) {
            bersihkan();

            if (!data || data.status !== "success" ||
                !Array.isArray(data.menu)) {
                reject(new Error("Data status menu tidak valid."));
                return;
            }

            resolve(data.menu);
        };

        script.onerror = function() {
            bersihkan();
            reject(new Error("Gagal membaca status menu."));
        };

        script.src =
            URL_API +
            "?action=statusMenu&callback=" +
            namaCallback +
            "&t=" + Date.now();

        document.head.appendChild(script);
    });
}

// MEMBUAT TOMBOL TAMBAH SESUAI STATUS MENU LT1
function tombolTambahMenuLt1(index) {

    const menu = menuLt1[index];

    const tersedia =
        statusMenuPelanggan[menu.nama] === "TERSEDIA";

    return `
        <button
            id="tambah-menu-${index}"
            class="btn-tambah"
            ${tersedia ? "" : "disabled"}
            onclick="ubahJumlah(${index}, 1)">
            +
        </button>

        <small
            id="status-habis-${index}"
            class="status-menu-habis"
            style="display:${tersedia ? "none" : "inline"}">
            HABIS
        </small>
    `;
}

function perbaruiTampilanStatusMenu() {

    menuLt1.forEach(function(menu, index) {

        const tersedia =
            statusMenuPelanggan[menu.nama] === "TERSEDIA";

        const tombolTambah =
            document.getElementById("tambah-menu-" + index);

        const labelHabis =
            document.getElementById("status-habis-" + index);

        if (tombolTambah) {
            tombolTambah.disabled = !tersedia;
        }

        if (labelHabis) {
            labelHabis.style.display =
                tersedia ? "none" : "inline";
        }

    });

}

let timerPantauStatusMenu = null;
let sedangMemeriksaStatusMenu = false;

// PEMBARUAN STATUS MENU OTOMATIS
function mulaiPantauStatusMenuOtomatis() {

    if (timerPantauStatusMenu !== null) {
        clearInterval(timerPantauStatusMenu);
    }

    timerPantauStatusMenu = setInterval(function() {

        if (sedangMemeriksaStatusMenu) {
            return;
        }

        sedangMemeriksaStatusMenu = true;

        ambilStatusMenuPelangganJSONP()

            .then(function(daftarMenu) {

                const statusTerbaru = {};

                daftarMenu.forEach(function(menu) {
                    statusTerbaru[menu.nama] = menu.status;
                });

                statusMenuPelanggan = statusTerbaru;
                statusMenuPelangganSiap = true;

                perbaruiTampilanStatusMenu();

                console.log(
                    "Status menu berhasil diperbarui otomatis:",
                    statusMenuPelanggan
                );

            })

            .catch(function(error) {

                console.log(
                    "Gagal memperbarui status menu otomatis:",
                    error
                );

            })

            .finally(function() {
                sedangMemeriksaStatusMenu = false;
            });

    }, 10000);

}

function cekStatusOrderJSONP(nomorOrder) {

    return new Promise(function(resolve, reject) {

        const callbackName =
            "callbackStatusOrder_" + Date.now();

        const script = document.createElement("script");

        const timeout = setTimeout(function() {
            bersihkan();
            reject(new Error("Waktu pemeriksaan status habis."));
        }, 10000);

        function bersihkan() {
            clearTimeout(timeout);
            delete window[callbackName];

            if (script.parentNode) {
                script.parentNode.removeChild(script);
            }
        }

        window[callbackName] = function(data) {
            bersihkan();
            resolve(data);
        };

        script.onerror = function() {
            bersihkan();
            reject(new Error("Gagal membaca status order."));
        };

        script.src =
            URL_API +
            "?action=cekStatusOrder" +
            "&nomorOrder=" + encodeURIComponent(nomorOrder) +
            "&callback=" + callbackName;

        document.body.appendChild(script);

    });

}


function pantauStatusOrder(nomorOrder, percobaan) {

    percobaan = percobaan || 0;

    return cekStatusOrderJSONP(nomorOrder)

        .then(function(data) {

            if (data.status !== "success") {
                throw new Error(data.pesan || "Status tidak dapat dibaca.");
            }

            const status = String(
                data.statusOrder || ""
            ).toUpperCase();

            if (status === "DITERIMA") {
                return data;
            }

            if (status === "DITOLAK") {
                return data;
            }

            if (percobaan >= 20) {
                throw new Error("Status order belum dapat dipastikan.");
            }

            return new Promise(function(resolve) {
                setTimeout(resolve, 1000);
            }).then(function() {
                return pantauStatusOrder(
                    nomorOrder,
                    percobaan + 1
                );
            });

        });

}



function kirimOrder() {

    // PERIKSA STATUS KEDAI MELALUI JSONP
    ambilStatusKedaiJSONP()

        .then(function(status) {

            // JIKA KEDAI TUTUP
            if (
                status.status !== "success" ||
                status.kedaiAktif !== true
            ) {

                alert(
                    "MAAF, KEDAI SEDANG TUTUP.\n\n" +
                    "Pesanan belum dapat diterima."
                );

                return;
            }

            // SUSUN DATA PESANAN
            let nomorOrder = "RH-" + Date.now();

            let pesananLt1 = ambilPesananLt1();
            let pesananLt2 = ambilPesananLt2();

            let daftarPesanan =
                pesananLt1.concat(pesananLt2);

            if (daftarPesanan.length === 0) {
                alert("Silakan pilih minimal 1 menu.");
                return;
            }

            let total = 0;

            daftarPesanan.forEach(function(menu) {
                total += menu.subtotal;
            });

            let dataOrder = {
                nomorOrder: nomorOrder,
                nama: dataNama,
                meja: dataMeja,
                lantaiPelanggan: lantaiPelanggan,
                catatan: dataCatatan,
                pesanan: daftarPesanan,
                total: total,
                statusOrder: "BARU"
            };

            // KIRIM PESANAN KE CORE
            return fetch(URL_API, {
                method: "POST",
                mode: "no-cors",
                body: JSON.stringify(dataOrder)
            })

                .then(function() {

                    // TAMPILKAN PROSES PEMERIKSAAN
                    document.getElementById("menu").innerHTML = `
                        <div id="orderBerhasil">
                            <h2>⏳ MEMERIKSA PESANAN...</h2>
                            <p>Mohon tunggu, kami sedang memastikan pesanan diterima.</p>
                            <p>Nomor Order: <strong>${nomorOrder}</strong></p>
                        </div>
                    `;

                    // BACA STATUS DARI LOG_ORDER
                    return pantauStatusOrder(nomorOrder);

                })

                .then(function(hasil) {

                    if (hasil.statusOrder === "DITERIMA") {

                        document.getElementById("menu").innerHTML = `
                            <div id="orderBerhasil">
                                <h2>✅ PESANAN DITERIMA</h2>
                                <p>Nomor Order: <strong>${nomorOrder}</strong></p>
                                <p>${hasil.pesan}</p>
                                <p>Terima kasih kawan! 😊</p>
                            </div>
                        `;

                    
} else if (hasil.statusOrder === "DITOLAK") {

    document.getElementById("menu").innerHTML = `
        <div id="orderBerhasil">
            <h2>⚠️ PESANAN BELUM DITERIMA</h2>
            <p>Nomor Order: <strong>${nomorOrder}</strong></p>
            <p>${hasil.pesan}</p>
            <p>Silakan pilih menu pengganti atau hapus menu yang habis.</p>

            <button onclick="kembaliKeMenu()">
                ← KEMBALI PILIH MENU
            </button>
        </div>
    `;

}
})

      .catch(function(error) {

                    console.log(
                        "Gagal memeriksa atau mengirim order:",
                        error
                    );

                    document.getElementById("menu").innerHTML = `
                        <div id="orderBerhasil">
                            <h2>⏳ STATUS PESANAN BELUM DAPAT DIPASTIKAN</h2>
                            <p>Nomor Order: <strong>${nomorOrder}</strong></p>
                            <p>Pesanan mungkin sudah diterima server, tetapi statusnya belum berhasil dibaca.</p>
                            <p>Jangan kirim ulang dahulu. Silakan minta kasir memeriksa nomor order ini.</p>
                        </div>
                    `;

                });

        })

        .catch(function(error) {

            console.log(
                "Gagal memeriksa status kedai:",
                error
            );

            alert(
                "Mohon maaf, kami sudah tutup. " +
                "Pesanan Anda tidak bisa diproses."
            );

        });

}



function pesanLagi() {

    resetPesanan();

    dataNama = "";
    dataMeja = idMejaQR;
    dataCatatan = "";
    
    pilihLantai();
}

if (ambilIdentitasMejaQR()) {

    document.getElementById("menu").innerHTML = `
        <h2>⏳ Memuat menu Ramen Hokage...</h2>
    `;

    Promise.all([
        ambilMenuPelangganJSONP(),
        ambilStatusMenuPelangganJSONP()
    ])

    .then(function(hasil) {

        const daftarMenu = hasil[0];
        const daftarStatus = hasil[1];

        // SIMPAN MENU DARI MASTER_MENU
        menuLt1 = daftarMenu.map(function(menu) {

            return {
                id: menu.id,
                nama: menu.nama,
                harga: Number(menu.harga),
                kategori: menu.kategori,
                photo: menu.photo
            };

        });

        // SESUAIKAN JUMLAH PESANAN
        jumlahMenuLt1 = Array(menuLt1.length).fill(0);

        // SIMPAN STATUS KETERSEDIAAN MENU
        statusMenuPelanggan = {};

        daftarStatus.forEach(function(menu) {
            statusMenuPelanggan[menu.nama] = menu.status;
        });

        statusMenuPelangganSiap = true;

        console.log("Menu berhasil dimuat:", menuLt1);
        console.log("Status menu:", statusMenuPelanggan);

        // MODE ORDER LANGSUNG UNTUK LANTAI 1
modeOrder = "KUNCI_LANTAI";

// TAMPILKAN MENU TANPA MENUNGGU SERVER PENGATURAN
pilihLantai();

// MULAI PEMANTAUAN STATUS MENU
mulaiPantauStatusMenuOtomatis();

    })

    .catch(function(error) {

        console.error("Gagal memuat menu:", error);

        document.getElementById("menu").innerHTML = `
            <h2>⚠️ MENU BELUM DAPAT DIMUAT</h2>
            <p>${error.message}</p>
            <p>Silakan muat ulang halaman.</p>
        `;

    });

}
