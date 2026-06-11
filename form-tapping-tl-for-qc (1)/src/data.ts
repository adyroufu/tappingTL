export type DetailParameter = {
  id: string;
  text: string;
};

export type ObjekPenilaian = {
  id: string;
  name: string;
  weight: number;
  details: DetailParameter[];
};

export type AspekPenilaian = {
  id: string;
  name: string;
  objeks: ObjekPenilaian[];
};

export const evaluationData: AspekPenilaian[] = [
  {
    id: 'attitude-compliance',
    name: 'Attitude Compliance',
    objeks: [
      {
        id: 'sikap-layanan',
        name: 'Sikap Layanan',
        weight: 15,
        details: [
          { id: 'sl-1', text: 'Menuliskan salam' },
          { id: 'sl-2', text: 'Menuliskan nama online di chat untuk perkenalan' },
          { id: 'sl-3', text: 'Menawarkan bantuan' },
          { id: 'sl-4', text: 'Mengucapkan permohonan maaf jika interaksi terkait komplain' },
          { id: 'sl-5', text: 'Melakukan profiling awal sebagai bentuk engagement dengan pelanggan' },
          { id: 'sl-6', text: 'Menawarkan bantuan lain, jika kebutuhan pelanggan sudah terlayani (FCR atau eskalasi)' },
          { id: 'sl-7', text: 'Edukasi menyampaikan bahwa akan ada penilaian survey ke pelanggan' },
          { id: 'sl-8', text: 'Closing greeting dengan mengucapkan terima kasih' },
          { id: 'sl-9', text: 'Ucapan perhatian kepada pelanggan dengan memberikan Buddy Closing' },
        ],
      },
      {
        id: 'pendengar-yang-baik',
        name: 'Pendengar yang Baik',
        weight: 15,
        details: [
          { id: 'pb-1', text: 'Menggunakan gaya bahasa yang sesuai dengan channel pelanggan' },
          { id: 'pb-2', text: 'Menunjukkan empati dalam permasalahan pelanggan' },
          { id: 'pb-3', text: 'Menggunakan tanda baca yang mendukung kalimat yang dicantumkan' },
          { id: 'pb-4', text: 'Tidak ada typo yang dapat merubah arti' },
          { id: 'pb-5', text: '1st Respon 2mnt' },
          { id: 'pb-6', text: '2nd Respon max 4 menit untuk 1 bucket (max 12 mnt untuk 3 bucket)' },
        ],
      },
      {
        id: 'magic-word',
        name: 'Magic Word',
        weight: 10,
        details: [
          { id: 'mw-1', text: 'Menggunakan kalimat yang mengandung apresiasi/empati untuk menciptakan hubungan' },
          { id: 'mw-2', text: 'Mengucapkan permohonan maaf jika interaksi terkait komplain dengan CERIA' },
          { id: 'mw-3', text: 'Mengucapkan terima kasih pada momen yang tepat sebagai apresiasi pelanggan' },
          { id: 'mw-4', text: 'Magic Word disesuaikan dengan kebutuhan (namun Bapak/Ibu jangan khawatir...)' },
        ],
      },
      {
        id: 'kestabilan-emosi',
        name: 'Kestabilan Emosi',
        weight: 15,
        details: [
          { id: 'ke-1', text: 'Menggunakan gaya penulisan tetap sopan, tidak sarkastik, tidak defensif' },
          { id: 'ke-2', text: 'Petugas tetap tenang tidak terpancing emosi saat menghadapi pelanggan' },
          { id: 'ke-3', text: 'Tidak membantah atau menyalahkan pelanggan' },
          { id: 'ke-4', text: 'Tidak menunjukkan perubahan sikap dari awal hingga akhir percakapan' },
          { id: 'ke-5', text: 'Menggunakan kalimat yang menenangkan dan tidak memperkeruh situasi' },
        ],
      },
      {
        id: 'ramah-dan-sopan',
        name: 'Ramah dan Sopan',
        weight: 10,
        details: [
          { id: 'rs-1', text: 'Membuka percakapan dengan salam dan sapaan sopan' },
          { id: 'rs-2', text: 'Menunjukkan keramahan dan kesopanan melalui pemilihan kata dan emoji' },
          { id: 'rs-3', text: 'Menggunakan pemilihan kata yang positif dan empatik' },
          { id: 'rs-4', text: 'Salam penutup yang disampaikan dengan ramah' },
        ],
      },
      {
        id: 'percaya-diri',
        name: 'Percaya Diri dan Tidak Ragu-Ragu',
        weight: 5,
        details: [
          { id: 'pd-1', text: 'Merespon pelanggan dengan tulisan yang terstruktur secara jelas dan tidak ambigu' },
          { id: 'pd-2', text: 'Menyampaikan informasi secara tegas, terstruktur, dan tanpa keraguan' },
          { id: 'pd-3', text: 'Menyampaikan solusi dengan menggunakan kalimat positif, pasti, dan yakin' },
        ],
      },
    ],
  },
  {
    id: 'skill-compliance',
    name: 'Skill Compliance',
    objeks: [
      {
        id: 'gali-informasi',
        name: 'Gali Informasi',
        weight: 30,
        details: [
          { id: 'gi-1', text: 'Menunjukkan pemahaman dan menguasai hal yang ditanyakan pelanggan' },
          { id: 'gi-2', text: 'Menggunakan gaya bahasa yang sesuai dengan channel pelanggan' },
          { id: 'gi-3', text: 'Menggunakan tanda baca yang mendukung kalimat yang dicantumkan' },
          { id: 'gi-4', text: 'Tidak ada typo yang dapat merubah arti' },
          { id: 'gi-5', text: 'Menunjukkan empati atas keluhan pelanggan' },
          { id: 'gi-6', text: 'Melakukan permintaan maaf atas keluhan yang dirasakan pelanggan' },
          { id: 'gi-7', text: 'Memastikan validasi data pelanggan sudah benar sesuai dengan SOP' },
          { id: 'gi-8', text: 'Mengajukan pertanyaan klarifikasi dengan sopan' },
          { id: 'gi-9', text: 'Menunjukkan rasa ingin tahu terhadap inti masalah untuk mencari akar penyebab' },
          { id: 'gi-10', text: 'Melakukan pengecekan history case interaksi pelanggan terakhir' },
        ],
      },
      {
        id: 'analisa-permasalahan',
        name: 'Analisa Permasalahan',
        weight: 15,
        details: [
          { id: 'ap-1', text: 'Melakukan pengecekan Kelengkapan dokumen ke DSC' },
          { id: 'ap-2', text: 'Menggali data tambahan yang diperlukan dengan benar sesuai interaksi pelanggan' },
          { id: 'ap-3', text: 'Melakukan penggalian informasi fokus ke permasalahan pelanggan dan ditanyakan' },
          { id: 'ap-4', text: 'Melakukan konfirmasi ulang kepada pelanggan atas detail permasalahan' },
          { id: 'ap-5', text: 'Melakukan identifikasi, verifikasi, dan analisa permasalahan/kebutuhan pelanggan' },
          { id: 'ap-6', text: 'Mengkonfirmasi MSISDN pelanggan sesuai dengan yang tertera di DSC' },
          { id: 'ap-7', text: 'Melakukan pengecekan Kelengkapan dokumen FLP dan melakukan upload dokumen' },
          { id: 'ap-8', text: 'Agent melakukan pengecekan history interaksi dan permasalahan pelanggan di DSC' },
          { id: 'ap-9', text: 'Agent melakukan pengecekan di aplikasi dan atau sumber informasi lainnya' },
          { id: 'ap-10', text: 'Menindaklanjuti keluhan pelanggan' },
        ],
      },
      {
        id: 'kejelasan-informasi',
        name: 'Kejelasan Informasi',
        weight: 15,
        details: [
          { id: 'ki-1', text: 'Memastikan case solved sesuai dengan SLA Pelanggan' },
          { id: 'ki-2', text: 'Lakukan analisa alternatif solusi jika diperlukan dengan menghubungi team leader' },
          { id: 'ki-3', text: 'Jika tidak dimungkinkan FCR maka lakukan eskalasi sesuai ketentuan' },
          { id: 'ki-4', text: 'Pastikan eskalasi sesuai dengan tujuan PIC Solver yang benar' },
          { id: 'ki-5', text: 'Menggunakan bahasa umum dan menyesuaikan dengan profile pelanggan' },
          { id: 'ki-6', text: 'Informasi disampaikan secara runut dan logis' },
          { id: 'ki-7', text: 'Menyampaikan informasi sesuai data/fakta yang tidak menyesatkan, salah, atau spekulasi' },
          { id: 'ki-8', text: 'Memastikan pemahaman pelanggan' },
          { id: 'ki-9', text: 'Menyampaikan informasi tanpa terkesan menggurui, ragu-ragu, dan buru-buru' },
          { id: 'ki-10', text: 'Memberikan informasi SLA sesuai dengan proses permintaan pelanggan (Eskalasi)' },
        ],
      },
      {
        id: 'serving-time',
        name: 'Serving Time, Handling Time, Holding Time',
        weight: 10,
        details: [
          { id: 'st-1', text: 'Diperbolehkan menggunakan bahasa daerah setempat dalam kondisi tertentu' },
          { id: 'st-2', text: 'Tidak menggunakan istilah teknis Telkomsel (DSC, BC, PSB, dll)' },
          { id: 'st-3', text: 'Memberikan tanggapan sesuai konteks interaksi pelanggan' },
          { id: 'st-4', text: 'Diperbolehkan memberikan link official yang memperjelas interaksi' },
          { id: 'st-5', text: 'Identifikasi terhadap handling time pelanggan pada Aplikasi yang digunakan' },
          { id: 'st-6', text: 'Holding time tidak membuat pelanggan menunggu terlalu lama dan maksimal 1 kali' },
          { id: 'st-7', text: 'Memberikan solusi yang sesuai dan pelayanan pelanggan tidak bertele-tele dan efektif' },
          { id: 'st-8', text: 'Apabila membutuhkan waktu pengecekan silahkan infokan ke pelanggan' },
          { id: 'st-9', text: 'Apabila dalam waktu 5 mnt masih membutuhkan waktu maka sapa kembali pelanggan' },
          { id: 'st-10', text: 'Apabila dalam waktu 5 mnt kedua masih membutuhkan waktu maka tawarkan pelan...' },
        ],
      },
      {
        id: 'dokumentasi',
        name: 'Dokumentasi',
        weight: 30,
        details: [
          { id: 'dk-1', text: 'Kesesuaian dengan KIP' },
          { id: 'dk-2', text: 'Double KIP' },
          { id: 'dk-3', text: 'Akurasi Visit / MAU' },
          { id: 'dk-4', text: 'Kesesuaian dengan Notes KIP di KMS' },
          { id: 'dk-5', text: 'Kesesuaian Tiket' },
        ],
      },
    ],
  },
  {
    id: 'knowledge-compliance',
    name: 'Knowledge Compliance',
    objeks: [
      {
        id: 'fcr',
        name: 'FCR atau Ketepatan Eskalasi',
        weight: 40,
        details: [
          { id: 'fcr-1', text: 'Memastikan case pelanggan solved (FCR) di depan untuk interaksi informasi & Permintaan' },
          { id: 'fcr-2', text: 'Memastikan dan memberikan solusi sesuai dengan kebutuhan pelanggan dan SOP' },
          { id: 'fcr-3', text: 'Menawarkan bantuan lain, jika kebutuhan pelanggan sudah terlayani' },
          { id: 'fcr-4', text: 'Melakukan pengukuran case jika dibutuhkan eskalasi' },
          { id: 'fcr-5', text: 'Eksekusi tiket yang ada di pool berdasarkan SLA' },
          { id: 'fcr-6', text: 'Tidak membiarkan tiket di pool terlalu lama dan menjadi OSLA' },
          { id: 'fcr-7', text: 'Rutin melakukan monitoring tiket eskalasi' },
          { id: 'fcr-8', text: 'Melakukan konfirmasi jika tiket telah solved kepada pelanggan' },
          { id: 'fcr-9', text: 'Melakukan Eskalasi Tiket berdasarkan dgn urgensi' },
        ],
      },
      {
        id: 'alternatif-solusi',
        name: 'Alternatif Solusi & Problem Solving',
        weight: 35,
        details: [
          { id: 'as-1', text: 'Jika tidak dimungkinkan FCR maka lakukan eskalasi sesuai ketentuan' },
          { id: 'as-2', text: 'Interaksi berlangsung efektif dan efesien, tidak menyampaikan solusi berulang' },
          { id: 'as-3', text: 'Memberikan solusi utama yang relevan sesuai dengan kebutuhan pelanggan' },
          { id: 'as-4', text: 'Menawarkan solusi alternatif apabila solusi utama tidak memungkinkan' },
          { id: 'as-5', text: 'Memberikan alternatif solusi yang tidak terakomodir pada SOP dengan berkoordinasi' },
          { id: 'as-6', text: 'Memberikan solusi yang tepat sesuai dengan identifikasi dan analisa masalah' },
        ],
      },
      {
        id: 'konfirmasi-akad',
        name: 'Konfirmasi / Akad (Permintaan)',
        weight: 10,
        details: [
          { id: 'ka-1', text: 'Jika tidak dimungkinkan FCR maka lakukan eskalasi sesuai ketentuan' },
          { id: 'ka-2', text: 'Pastikan eskalasi sesuai dengan tujuan PIC Solver yang benar' },
          { id: 'ka-3', text: 'Verifikasi pemahaman dan persetujuan pelanggan atas tindakan yang akan dilakukan' },
          { id: 'ka-4', text: 'Melakukan konfirmasi (akad) terhadap eksekusi yang dilakukan oleh CS/agent' },
          { id: 'ka-5', text: 'Mengkonfirmasi ulang terkait permasalah pelanggan dan memastikan permasalahannya' },
          { id: 'ka-6', text: 'Jika terdapat tiket, menginfokan ID tiket, SLA & cara pengecekan tiket melalui MyTsel' },
        ],
      },
      {
        id: 'edukasi-layanan',
        name: 'Edukasi layanan',
        weight: 10,
        details: [
          { id: 'el-1', text: 'Setelah proses dilakukan, petugas memastikan pelanggan sudah memahami hasil' },
          { id: 'el-2', text: 'Dalam proses konfirmasi, harus mengandung sapaan pelanggan (kaka, Bapak/Ibu)' },
          { id: 'el-3', text: 'Mendapatkan persetujuan dari pelanggan' },
          { id: 'el-4', text: 'Memberikan edukasi INPS / edukasi lainnya sesuai dengan materi edukasi' },
          { id: 'el-5', text: 'Menginformasikan pelanggan bahwa akan ada survey' },
          { id: 'el-6', text: 'Menjelaskan pelanggan kemungkinan akan menerima SMS Survey' },
          { id: 'el-7', text: 'Menginformasikan pelanggan perihal seasonal program (Promo, Product, Paket)' },
          { id: 'el-8', text: 'Tidak mengarahkan utk mengisi angka tertentu dalam survey NPS' },
          { id: 'el-9', text: 'Mengedukasi shifting to digital MyTelkomsel, MyOrbit, Virtual Assistant & MyGraPARI' },
        ],
      },
      {
        id: 'cross-selling',
        name: 'Cross Selling (Non Komplain)',
        weight: 5,
        details: [
          { id: 'cs-1', text: 'Mengedukasi layanan Contact Center resmi Telkomsel (Call Center 188)' },
          { id: 'cs-2', text: 'Melakukan advokasi cross/up selling dan retensi sesuai profile dan keinginan pelanggan' },
        ],
      },
    ],
  },
];
