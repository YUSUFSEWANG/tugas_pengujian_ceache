const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const SERVER_NAME = process.env.SERVER_NAME || 'cuaca-server';

const zonaWaktu = {
  WIB:  { label: 'WIB (Waktu Indonesia Barat)',   offset: 7,  kota: ['jakarta','bandung','medan','surabaya','yogyakarta','palembang','pekanbaru','pontianak'] },
  WITA: { label: 'WITA (Waktu Indonesia Tengah)',  offset: 8,  kota: ['makassar','bali','lombok','balikpapan','samarinda','manado','palu','kupang'] },
  WIT:  { label: 'WIT (Waktu Indonesia Timur)',    offset: 9,  kota: ['jayapura','sorong','ambon','ternate','merauke','manokwari','fakfak','nabire'] },
};

const dataCuaca = {
  // WIB
  jakarta:    { kota: 'Jakarta',    suhu: 29, kondisi: 'Hujan Ringan',  kelembaban: 85, angin: '8 km/h',  zona: 'WIB' },
  bandung:    { kota: 'Bandung',    suhu: 22, kondisi: 'Berkabut',      kelembaban: 90, angin: '5 km/h',  zona: 'WIB' },
  medan:      { kota: 'Medan',      suhu: 30, kondisi: 'Hujan Deras',   kelembaban: 88, angin: '20 km/h', zona: 'WIB' },
  surabaya:   { kota: 'Surabaya',   suhu: 31, kondisi: 'Cerah',         kelembaban: 70, angin: '15 km/h', zona: 'WIB' },
  yogyakarta: { kota: 'Yogyakarta', suhu: 27, kondisi: 'Mendung',       kelembaban: 82, angin: '10 km/h', zona: 'WIB' },
  palembang:  { kota: 'Palembang',  suhu: 33, kondisi: 'Cerah Berawan', kelembaban: 78, angin: '7 km/h',  zona: 'WIB' },
  pekanbaru:  { kota: 'Pekanbaru',  suhu: 34, kondisi: 'Panas Terik',   kelembaban: 65, angin: '6 km/h',  zona: 'WIB' },
  pontianak:  { kota: 'Pontianak',  suhu: 28, kondisi: 'Hujan Sedang',  kelembaban: 91, angin: '9 km/h',  zona: 'WIB' },
  // WITA
  makassar:   { kota: 'Makassar',   suhu: 32, kondisi: 'Cerah Berawan', kelembaban: 75, angin: '12 km/h', zona: 'WITA' },
  bali:       { kota: 'Bali',       suhu: 33, kondisi: 'Cerah',         kelembaban: 68, angin: '18 km/h', zona: 'WITA' },
  lombok:     { kota: 'Lombok',     suhu: 31, kondisi: 'Cerah Berawan', kelembaban: 72, angin: '14 km/h', zona: 'WITA' },
  balikpapan: { kota: 'Balikpapan', suhu: 30, kondisi: 'Hujan Ringan',  kelembaban: 83, angin: '11 km/h', zona: 'WITA' },
  samarinda:  { kota: 'Samarinda',  suhu: 29, kondisi: 'Mendung',       kelembaban: 86, angin: '8 km/h',  zona: 'WITA' },
  manado:     { kota: 'Manado',     suhu: 28, kondisi: 'Hujan Ringan',  kelembaban: 89, angin: '16 km/h', zona: 'WITA' },
  palu:       { kota: 'Palu',       suhu: 35, kondisi: 'Panas Terik',   kelembaban: 60, angin: '10 km/h', zona: 'WITA' },
  kupang:     { kota: 'Kupang',     suhu: 34, kondisi: 'Cerah',         kelembaban: 63, angin: '22 km/h', zona: 'WITA' },
  // WIT
  jayapura:   { kota: 'Jayapura',   suhu: 27, kondisi: 'Hujan Deras',   kelembaban: 92, angin: '13 km/h', zona: 'WIT' },
  sorong:     { kota: 'Sorong',     suhu: 29, kondisi: 'Mendung',        kelembaban: 87, angin: '11 km/h', zona: 'WIT' },
  ambon:      { kota: 'Ambon',      suhu: 28, kondisi: 'Hujan Sedang',  kelembaban: 90, angin: '15 km/h', zona: 'WIT' },
  ternate:    { kota: 'Ternate',    suhu: 30, kondisi: 'Cerah Berawan', kelembaban: 80, angin: '17 km/h', zona: 'WIT' },
  merauke:    { kota: 'Merauke',    suhu: 31, kondisi: 'Cerah',         kelembaban: 71, angin: '19 km/h', zona: 'WIT' },
  manokwari:  { kota: 'Manokwari',  suhu: 28, kondisi: 'Hujan Ringan',  kelembaban: 88, angin: '12 km/h', zona: 'WIT' },
  fakfak:     { kota: 'Fakfak',     suhu: 27, kondisi: 'Berkabut',      kelembaban: 93, angin: '8 km/h',  zona: 'WIT' },
  nabire:     { kota: 'Nabire',     suhu: 29, kondisi: 'Mendung',       kelembaban: 85, angin: '10 km/h', zona: 'WIT' },
};

const daftarKota = Object.keys(dataCuaca);

function getWaktuLokal(zona) {
  const offset = zonaWaktu[zona].offset;
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  const lokal = new Date(utc + offset * 3600000);
  return {
    zona: zona,
    label: zonaWaktu[zona].label,
    waktu: lokal.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    tanggal: lokal.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
  };
}

let kotaCounter = 0;
app.get('/cuaca', (req, res) => {
  let kota;
  if (req.query.kota) {
    kota = req.query.kota.toLowerCase();
  } else {
    kota = daftarKota[kotaCounter % daftarKota.length];
    kotaCounter++;
  }

  const cuaca = dataCuaca[kota];
  if (!cuaca) {
    return res.status(404).json({
      status: 'error',
      pesan: `Kota "${kota}" tidak ditemukan`,
      kota_tersedia: daftarKota,
      server: SERVER_NAME,
    });
  }

  const waktu = getWaktuLokal(cuaca.zona);
  const delay = parseInt(req.query.delay) || 0;

  setTimeout(() => {
    res.json({
      status: 'sukses',
      server: SERVER_NAME,
      timestamp: new Date().toISOString(),
      waktu_lokal: waktu,
      data: cuaca,
    });
  }, delay);
});

app.get('/cuaca/semua', (req, res) => {
  const delay = Math.floor(Math.random() * 2000) + 500;
  setTimeout(() => {
    const hasil = daftarKota.map(k => ({
      ...dataCuaca[k],
      waktu_lokal: getWaktuLokal(dataCuaca[k].zona),
    }));
    res.json({
      status: 'sukses',
      server: SERVER_NAME,
      timestamp: new Date().toISOString(),
      processing_ms: delay,
      total: hasil.length,
      data: hasil,
    });
  }, delay);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', server: SERVER_NAME });
});

app.listen(PORT, () => {
  console.log(`[${SERVER_NAME}] Berjalan di port ${PORT}`);
});
