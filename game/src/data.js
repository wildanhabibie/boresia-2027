// BORESIA: data from original 38-card roster, revised for bilingual simulation.
// Revisi 11 Des 2026: lore disambungkan, teks intent dihitung ulang dari efeknya, nama gambar disesuaikan.
const CARDS = [
 {
  "id": 1,
  "name": "Foreign Investment",
  "ap": 2,
  "dmg": 6,
  "art": "policy_01.png",
  "cat": "Economy",
  "text": "Modal, lapangan kerja, kapasitas produksi. Risiko ketergantungan.",
  "fx": {
   "eco": 4,
   "debt": 1
  },
  "idName": "Investasi Asing",
  "enText": "Investment and jobs; dependency risk.",
  "cost": 6,
  "cooldown": 2
 },
 {
  "id": 2,
  "name": "National Industrialization",
  "ap": 3,
  "dmg": 8,
  "art": "policy_02.png",
  "cat": "Economy",
  "text": "Kapasitas industri domestik. Perlu modal, tenaga terampil, waktu.",
  "fx": {
   "eco": 5,
   "trust": 1
  },
  "idName": "Industrialisasi Nasional",
  "enText": "Build domestic industry over time.",
  "cost": 18,
  "cooldown": 5
 },
 {
  "id": 3,
  "name": "Resource Nationalization",
  "ap": 4,
  "dmg": 12,
  "art": "policy_03.png",
  "cat": "Economy",
  "text": "Kendali negara atas sumber daya. Risiko sengketa kontrak.",
  "fx": {
   "eco": 3,
   "sov": 4,
   "trust": -2
  },
  "idName": "Nasionalisasi Sumber Daya",
  "enText": "Control resources; contract dispute risk.",
  "cost": 14,
  "cooldown": 6
 },
 {
  "id": 4,
  "name": "Foreign Loan",
  "ap": 1,
  "dmg": 3,
  "art": "policy_04.png",
  "cat": "Economy",
  "text": "Kas instan. Menciptakan utang, bunga, dan jadwal pembayaran.",
  "fx": {
   "debt": 9,
   "eco": 1
  },
  "idName": "Pinjaman Luar Negeri",
  "enText": "Immediate cash, future debt service.",
  "cost": -35,
  "cooldown": 2
 },
 {
  "id": 5,
  "name": "Fuel Subsidies",
  "ap": 2,
  "dmg": 4,
  "art": "policy_05.png",
  "cat": "Economy",
  "text": "Menekan biaya hidup jangka pendek. Menambah pengeluaran rutin.",
  "fx": {
   "welfare": 4,
   "trust": 2,
   "debt": 2
  },
  "idName": "Subsidi BBM",
  "enText": "Lower living costs at fiscal expense.",
  "cost": 12,
  "cooldown": 2
 },
 {
  "id": 6,
  "name": "Tax Reform",
  "ap": 2,
  "dmg": 7,
  "art": "policy_06.png",
  "cat": "Economy",
  "text": "Potensi pendapatan dan efisiensi pajak. Risiko penolakan.",
  "fx": {
   "eco": 2,
   "debt": -2,
   "trust": -1
  },
  "idName": "Reformasi Pajak",
  "enText": "Raise recurring revenue; political resistance.",
  "cost": 4,
  "cooldown": 4
 },
 {
  "id": 7,
  "name": "Megaproject",
  "ap": 4,
  "dmg": 11,
  "art": "policy_07.png",
  "cat": "Economy",
  "text": "Infrastruktur strategis. Risiko keterlambatan dan korupsi.",
  "fx": {
   "eco": 5,
   "trust": 3,
   "corr": 2
  },
  "idName": "Proyek Raksasa",
  "enText": "Major infrastructure with cost and corruption risks.",
  "cost": 32,
  "cooldown": 8
 },
 {
  "id": 8,
  "name": "Mineral Export Ban",
  "ap": 3,
  "dmg": 8,
  "art": "policy_08.png",
  "cat": "Economy",
  "text": "Industri pengolahan domestik. Risiko penurunan ekspor.",
  "fx": {
   "eco": 3,
   "sov": 3,
   "trust": -1
  },
  "idName": "Larangan Ekspor Mineral",
  "enText": "Develop domestic processing; near-term export losses.",
  "cost": 8,
  "cooldown": 4
 },
 {
  "id": 9,
  "name": "Free School Meals",
  "ap": 2,
  "dmg": 5,
  "art": "policy_09.png",
  "cat": "Welfare",
  "text": "Nutrisi pelajar. Bergantung pada pengadaan dan logistik.",
  "fx": {
   "welfare": 5,
   "trust": 3
  },
  "idName": "Makan Gratis di Sekolah",
  "enText": "Improve nutrition with procurement safeguards.",
  "cost": 12,
  "cooldown": 4
 },
 {
  "id": 10,
  "name": "Universal Healthcare",
  "ap": 3,
  "dmg": 7,
  "art": "policy_10.png",
  "cat": "Welfare",
  "text": "Akses kesehatan. Butuh fasilitas, tenaga medis, anggaran.",
  "fx": {
   "welfare": 6,
   "trust": 2,
   "debt": 2
  },
  "idName": "Kesehatan Universal",
  "enText": "Expand healthcare capacity and coverage.",
  "cost": 18,
  "cooldown": 5
 },
 {
  "id": 11,
  "name": "Education Reform",
  "ap": 3,
  "dmg": 8,
  "art": "policy_11.png",
  "cat": "Welfare",
  "text": "SDM dan produktivitas jangka panjang.",
  "fx": {
   "welfare": 4,
   "eco": 3,
   "inst": 3
  },
  "idName": "Reformasi Pendidikan",
  "enText": "Improve skills and future productivity.",
  "cost": 16,
  "cooldown": 5
 },
 {
  "id": 12,
  "name": "Affordable Housing",
  "ap": 2,
  "dmg": 5,
  "art": "policy_12.png",
  "cat": "Welfare",
  "text": "Mengurangi beban perumahan. Risiko konflik tanah.",
  "fx": {
   "welfare": 5,
   "trust": 2
  },
  "idName": "Perumahan Terjangkau",
  "enText": "Expand housing; land disputes possible.",
  "cost": 14,
  "cooldown": 4
 },
 {
  "id": 13,
  "name": "Food Import",
  "ap": 1,
  "dmg": 3,
  "art": "policy_13.png",
  "cat": "Welfare",
  "text": "Mengatasi kelangkaan pangan. Menekan produsen domestik.",
  "fx": {
   "welfare": 3,
   "eco": -1
  },
  "idName": "Impor Pangan",
  "enText": "Relieve shortages; pressure local producers.",
  "cost": 7,
  "cooldown": 1
 },
 {
  "id": 14,
  "name": "Rural Development",
  "ap": 2,
  "dmg": 5,
  "art": "policy_14.png",
  "cat": "Welfare",
  "text": "Konektivitas, pelayanan publik, ekonomi daerah.",
  "fx": {
   "welfare": 4,
   "unity": 3
  },
  "idName": "Pembangunan Desa",
  "enText": "Improve connectivity and local services.",
  "cost": 12,
  "cooldown": 3
 },
 {
  "id": 15,
  "name": "Cabinet Reshuffle",
  "ap": 2,
  "dmg": 6,
  "art": "policy_15.png",
  "cat": "Politics",
  "text": "Ganti menteri berdasarkan kompetensi dan integritas.",
  "fx": {
   "inst": 4,
   "corr": -3
  },
  "idName": "Perombakan Kabinet",
  "enText": "Replace ministers and improve delivery.",
  "cost": 3,
  "cooldown": 3
 },
 {
  "id": 16,
  "name": "Technocratic Cabinet",
  "ap": 3,
  "dmg": 8,
  "art": "policy_16.png",
  "cat": "Politics",
  "text": "Meningkatkan kompetensi. Mengurangi dukungan elite.",
  "fx": {
   "inst": 5,
   "trust": -1,
   "par": -2
  },
  "idName": "Kabinet Teknokrat",
  "enText": "Improve expertise; political resistance.",
  "cost": 6,
  "cooldown": 5
 },
 {
  "id": 17,
  "name": "Political Coalition",
  "ap": 1,
  "dmg": 4,
  "art": "policy_17.png",
  "cat": "Politics",
  "text": "Dukungan parlemen. Dapat menimbulkan tuntutan konsesi.",
  "fx": {
   "trust": 3,
   "inst": 2,
   "par": 3
  },
  "idName": "Koalisi Politik",
  "enText": "Secure parliamentary support at a cost.",
  "cost": 4,
  "cooldown": 2
 },
 {
  "id": 18,
  "name": "Anti-Corruption Commission",
  "ap": 3,
  "dmg": 10,
  "art": "policy_18.png",
  "cat": "Politics",
  "text": "Penyelidikan independen. Menghadapi perlawanan kepentingan.",
  "fx": {
   "corr": -6,
   "trust": 3,
   "inst": 3
  },
  "idName": "Komisi Antikorupsi",
  "enText": "Strengthen independent investigations.",
  "cost": 7,
  "cooldown": 5
 },
 {
  "id": 19,
  "name": "Dynasty Politics",
  "ap": 2,
  "dmg": 5,
  "art": "policy_19.png",
  "cat": "Politics",
  "text": "Jaringan loyalitas penguasa. Risiko pelemahan meritokrasi.",
  "fx": {
   "trust": -3,
   "inst": -2,
   "unity": 1,
   "par": 2
  },
  "idName": "Politik Dinasti",
  "enText": "Trade merit for political loyalty.",
  "cost": 3,
  "cooldown": 3
 },
 {
  "id": 20,
  "name": "National Audit",
  "ap": 2,
  "dmg": 7,
  "art": "policy_20.png",
  "cat": "Politics",
  "text": "Mengungkap penyimpangan pusat dan daerah.",
  "fx": {
   "corr": -5,
   "trust": 2
  },
  "idName": "Audit Nasional",
  "enText": "Expose misuse of public funds.",
  "cost": 4,
  "cooldown": 2
 },
 {
  "id": 21,
  "name": "Bureaucratic Reform",
  "ap": 3,
  "dmg": 8,
  "art": "policy_21.png",
  "cat": "Politics",
  "text": "Efisiensi administrasi dan kapasitas implementasi.",
  "fx": {
   "inst": 5,
   "corr": -3
  },
  "idName": "Reformasi Birokrasi",
  "enText": "Improve administrative capacity.",
  "cost": 8,
  "cooldown": 5
 },
 {
  "id": 22,
  "name": "Media Regulation",
  "ap": 2,
  "dmg": 5,
  "art": "policy_22.png",
  "cat": "Politics",
  "text": "Mengatur ekosistem informasi. Dampak sesuai pengawasan.",
  "fx": {
   "trust": -2,
   "inst": 2,
   "lib": -3
  },
  "idName": "Regulasi Media",
  "enText": "Regulate media; civil liberties at risk.",
  "cost": 3,
  "cooldown": 3
 },
 {
  "id": 23,
  "name": "Xin Partnership",
  "ap": 2,
  "dmg": 6,
  "art": "policy_23.png",
  "cat": "Diplomacy",
  "text": "Investasi dan kerja sama Xin. Risiko ketergantungan.",
  "fx": {
   "eco": 4,
   "sov": -2
  },
  "idName": "Kemitraan Xin",
  "enText": "Attract Xin investment; dependency risk.",
  "cost": 5,
  "cooldown": 3
 },
 {
  "id": 24,
  "name": "United Border Alliance",
  "ap": 3,
  "dmg": 8,
  "art": "policy_24.png",
  "cat": "Diplomacy",
  "text": "Kerja sama keamanan dan teknologi.",
  "fx": {
   "sov": 3,
   "eco": 2
  },
  "idName": "Aliansi United Border",
  "enText": "Security cooperation with United Border.",
  "cost": 10,
  "cooldown": 4
 },
 {
  "id": 25,
  "name": "Maritime Agreement",
  "ap": 2,
  "dmg": 7,
  "art": "policy_25.png",
  "cat": "Diplomacy",
  "text": "Rundingkan hak maritim, perikanan, pelayaran, energi.",
  "fx": {
   "sov": 5,
   "trust": 1
  },
  "idName": "Perjanjian Maritim",
  "enText": "Negotiate maritime rights and jurisdiction.",
  "cost": 5,
  "cooldown": 3
 },
 {
  "id": 26,
  "name": "Naval Modernization",
  "ap": 3,
  "dmg": 8,
  "art": "policy_26.png",
  "cat": "Diplomacy",
  "text": "Kapasitas pengawasan laut bertahap. Biaya fiskal.",
  "fx": {
   "sov": 5,
   "debt": 3
  },
  "idName": "Modernisasi Angkatan Laut",
  "enText": "Improve maritime monitoring over time.",
  "cost": 20,
  "cooldown": 5
 },
 {
  "id": 27,
  "name": "Independent Diplomacy",
  "ap": 2,
  "dmg": 6,
  "art": "policy_27.png",
  "cat": "Diplomacy",
  "text": "Fleksibilitas hubungan luar negeri.",
  "fx": {
   "sov": 3,
   "trust": 2
  },
  "idName": "Diplomasi Independen",
  "enText": "Diversify foreign relations.",
  "cost": 3,
  "cooldown": 2
 },
 {
  "id": 28,
  "name": "Regional Summit",
  "ap": 1,
  "dmg": 4,
  "art": "policy_28.png",
  "cat": "Diplomacy",
  "text": "Mediasi dan koordinasi regional. Tidak menjamin kesepakatan.",
  "fx": {
   "unity": 3,
   "sov": 1
  },
  "idName": "KTT Regional",
  "enText": "Seek multilateral mediation.",
  "cost": 3,
  "cooldown": 1
 },
 {
  "id": 29,
  "name": "Trade Retaliation",
  "ap": 2,
  "dmg": 6,
  "art": "policy_29.png",
  "cat": "Diplomacy",
  "text": "Merespons tekanan dagang. Risiko perang dagang.",
  "fx": {
   "eco": -2,
   "sov": 4
  },
  "idName": "Retaliasi Dagang",
  "enText": "Respond to foreign trade pressure.",
  "cost": 5,
  "cooldown": 2
 },
 {
  "id": 30,
  "name": "Military Expansion",
  "ap": 4,
  "dmg": 12,
  "art": "policy_30.png",
  "cat": "Diplomacy",
  "text": "Kesiapan pertahanan. Pengeluaran besar.",
  "fx": {
   "sov": 5,
   "debt": 4,
   "trust": -1
  },
  "idName": "Ekspansi Militer",
  "enText": "Expand defense at a fiscal cost.",
  "cost": 26,
  "cooldown": 5
 },
 {
  "id": 31,
  "name": "Regional Autonomy",
  "ap": 3,
  "dmg": 8,
  "art": "policy_31.png",
  "cat": "Unity",
  "text": "Kewenangan lebih luas kepada pemerintah daerah.",
  "fx": {
   "unity": 6,
   "trust": 2
  },
  "idName": "Otonomi Daerah",
  "enText": "Expand regional powers.",
  "cost": 7,
  "cooldown": 4
 },
 {
  "id": 32,
  "name": "Revenue Sharing",
  "ap": 2,
  "dmg": 6,
  "art": "policy_32.png",
  "cat": "Unity",
  "text": "Pembagian pendapatan sumber daya pusat-daerah.",
  "fx": {
   "unity": 5,
   "eco": -1
  },
  "idName": "Bagi Hasil Pendapatan",
  "enText": "Share resource revenues with regions.",
  "cost": 10,
  "cooldown": 3
 },
 {
  "id": 33,
  "name": "National Dialogue",
  "ap": 2,
  "dmg": 6,
  "art": "policy_33.png",
  "cat": "Unity",
  "text": "Perundingan dengan daerah, masyarakat, kelompok politik.",
  "fx": {
   "unity": 5,
   "trust": 3
  },
  "idName": "Dialog Nasional",
  "enText": "Negotiate with regional and civic groups.",
  "cost": 4,
  "cooldown": 1
 },
 {
  "id": 34,
  "name": "Emergency Powers",
  "ap": 2,
  "dmg": 7,
  "art": "policy_34.png",
  "cat": "Unity",
  "text": "Kewenangan sementara. Risiko pelemahan institusi.",
  "fx": {
   "unity": 2,
   "inst": -3,
   "trust": -2,
   "lib": -3
  },
  "idName": "Kekuasaan Darurat",
  "enText": "Temporary executive powers; institutional risk.",
  "cost": 3,
  "cooldown": 3
 },
 {
  "id": 35,
  "name": "Centralization",
  "ap": 3,
  "dmg": 7,
  "art": "policy_35.png",
  "cat": "Unity",
  "text": "Memperbesar koordinasi pusat. Risiko ketidakpuasan daerah.",
  "fx": {
   "unity": -3,
   "inst": 4
  },
  "idName": "Sentralisasi",
  "enText": "Increase central coordination; local discontent.",
  "cost": 5,
  "cooldown": 4
 },
 {
  "id": 36,
  "name": "Constitutional Reform",
  "ap": 4,
  "dmg": 12,
  "art": "policy_36.png",
  "cat": "Unity",
  "text": "Perubahan konstitusi melalui proses politik dan hukum.",
  "fx": {
   "inst": 5,
   "unity": 3,
   "trust": 2
  },
  "idName": "Reformasi Konstitusi",
  "enText": "Amend constitution through legal process.",
  "cost": 8,
  "cooldown": 6
 },
 {
  "id": 37,
  "name": "Federalization",
  "ap": 5,
  "dmg": 16,
  "art": "policy_37.png",
  "cat": "Unity",
  "text": "Republik menjadi federasi setelah prasyarat terpenuhi.",
  "fx": {
   "unity": 6,
   "inst": 4
  },
  "idName": "Federalisasi",
  "enText": "Create a federation if legal conditions are met.",
  "cost": 12,
  "cooldown": 99
 },
 {
  "id": 38,
  "name": "Independence Referendum",
  "ap": 5,
  "dmg": 15,
  "art": "policy_38.png",
  "cat": "Unity",
  "text": "Penentuan status wilayah melalui mekanisme hukum.",
  "fx": {
   "trust": 2,
   "sov": -2
  },
  "idName": "Referendum Kemerdekaan",
  "enText": "Negotiate a binding vote on regional status.",
  "cost": 8,
  "cooldown": 99
 }
];
const STARTER = [
 1,
 4,
 5,
 6,
 13,
 14,
 15,
 17,
 27,
 33
];
const STAT0 = {
 "eco": 64,
 "trust": 58,
 "unity": 76,
 "sov": 81,
 "welfare": 43,
 "corr": 67,
 "debt": 52,
 "inst": 46
};
const STAT_LABEL = {
 "eco": "ECONOMY",
 "trust": "PUBLIC TRUST",
 "unity": "NATIONAL UNITY",
 "sov": "SOVEREIGNTY",
 "welfare": "WELFARE",
 "corr": "CORRUPTION",
 "debt": "DEBT PRESSURE",
 "inst": "INSTITUTIONS"
};
const ENEMIES = {
 "debt_mountain": {
  "name": "THE DEBT MOUNTAIN",
  "art": "debt_mountain.png",
  "hp": 22,
  "desc": "Tumpukan utang, bunga, dan jatuh tempo menindih republik.",
  "intents": [
   {
    "label": "INTEREST DUE",
    "idLabel": "BUNGA JATUH TEMPO",
    "text": "Debt +4, Economy -3",
    "fx": {
     "debt": 4,
     "eco": -3
    }
   },
   {
    "label": "CREDIT FREEZE",
    "idLabel": "PEMBEKUAN KREDIT",
    "text": "Economy -4, Trust -2",
    "fx": {
     "eco": -4,
     "trust": -2
    }
   },
   {
    "label": "AUSTERITY DEMAND",
    "idLabel": "TUNTUTAN PENGHEMATAN",
    "text": "Welfare -3, Trust -2",
    "fx": {
     "welfare": -3,
     "trust": -2
    }
   }
  ],
  "idName": "Gunung Utang",
  "enDesc": "Debt obligations strain public finances.",
  "aff": [
   "Economy",
   "Politics"
  ],
  "preferred": [
   6,
   20,
   21,
   2
  ]
 },
 "governors_revolt": {
  "name": "THE GOVERNORS' REVOLT",
  "art": "governor.png",
  "hp": 19,
  "desc": "Para gubernur menuntut perubahan hubungan fiskal pusat-daerah.",
  "intents": [
   {
    "label": "FISCAL DEMAND",
    "idLabel": "TUNTUTAN FISKAL",
    "text": "Unity -3, Economy -2",
    "fx": {
     "unity": -3,
     "eco": -2
    }
   },
   {
    "label": "REGIONAL BLOCKADE",
    "idLabel": "BLOKADE DAERAH",
    "text": "Economy -3, Welfare -2",
    "fx": {
     "eco": -3,
     "welfare": -2
    }
   },
   {
    "label": "AUTONOMY ULTIMATUM",
    "idLabel": "ULTIMATUM OTONOMI",
    "text": "Unity -4",
    "fx": {
     "unity": -4
    }
   }
  ],
  "idName": "Pemberontakan Gubernur",
  "enDesc": "Regional leaders demand a fair fiscal settlement.",
  "aff": [
   "Unity",
   "Welfare"
  ],
  "preferred": [
   31,
   32,
   33,
   14,
   20
  ]
 },
 "student_revolution": {
  "name": "THE STUDENT REVOLUTION",
  "art": "student_leader.gif",
  "hp": 18,
  "desc": "Demonstrasi mahasiswa meluas dari kampus ke jalanan ibu kota.",
  "intents": [
   {
    "label": "CAMPUS OCCUPATION",
    "idLabel": "PENDUDUKAN KAMPUS",
    "text": "Trust -3, Institutions -2",
    "fx": {
     "trust": -3,
     "inst": -2
    }
   },
   {
    "label": "STREET MARCH",
    "idLabel": "PAWAI JALANAN",
    "text": "Unity -2, Trust -3",
    "fx": {
     "unity": -2,
     "trust": -3
    }
   },
   {
    "label": "VIRAL MANIFESTO",
    "idLabel": "MANIFESTO VIRAL",
    "text": "Trust -4",
    "fx": {
     "trust": -4
    }
   }
  ],
  "idName": "Gelombang Mahasiswa",
  "enDesc": "Student demonstrations demand accountability.",
  "aff": [
   "Politics",
   "Welfare"
  ],
  "preferred": [
   18,
   20,
   21,
   33,
   11
  ]
 },
 "oligarch_ultimatum": {
  "name": "THE OLIGARCH'S ULTIMATUM",
  "art": "oligarch.png",
  "hp": 21,
  "desc": "Konsorsium nikel Sulvara mengancam menarik seluruh investasinya.",
  "intents": [
   {
    "label": "CAPITAL FLIGHT",
    "idLabel": "PELARIAN MODAL",
    "text": "Economy -4, Debt +2",
    "fx": {
     "eco": -4,
     "debt": 2
    }
   },
   {
    "label": "MEDIA BLACKOUT",
    "idLabel": "PEMADAMAN MEDIA",
    "text": "Trust -3, Corruption +2",
    "fx": {
     "trust": -3,
     "corr": 2
    }
   },
   {
    "label": "CONTRACT THREAT",
    "idLabel": "ANCAMAN KONTRAK",
    "text": "Sovereignty -3, Economy -2",
    "fx": {
     "sov": -3,
     "eco": -2
    }
   }
  ],
  "idName": "Ultimatum Oligark",
  "enDesc": "The Sulvara nickel consortium threatens to pull all of its investment.",
  "aff": [
   "Economy",
   "Politics"
  ],
  "preferred": [
   18,
   20,
   3,
   6,
   8
  ]
 },
 "xin_sea": {
  "name": "THE NORTHERN XIN SEA DISPUTE",
  "art": "naval.png",
  "hp": 23,
  "desc": "Xin memperluas patroli di perairan sengketa dan mencegat nelayan Malukor dan Sulvara.",
  "intents": [
   {
    "label": "PATROL EXPANSION",
    "idLabel": "PERLUASAN PATROLI",
    "text": "Sovereignty -4, Economy -2",
    "fx": {
     "sov": -4,
     "eco": -2
    }
   },
   {
    "label": "FISHING BLOCKADE",
    "idLabel": "BLOKADE NELAYAN",
    "text": "Economy -3, Welfare -2",
    "fx": {
     "eco": -3,
     "welfare": -2
    }
   },
   {
    "label": "DIPLOMATIC PRESSURE",
    "idLabel": "TEKANAN DIPLOMATIK",
    "text": "Sovereignty -3, Trust -2",
    "fx": {
     "sov": -3,
     "trust": -2
    }
   }
  ],
  "idName": "Sengketa Laut Xin Utara",
  "enDesc": "Xin expands patrols in disputed waters and intercepts fishers from Malukor and Sulvara.",
  "aff": [
   "Diplomacy"
  ],
  "preferred": [
   25,
   26,
   27,
   28
  ]
 },
 "pandemic": {
  "name": "THE GREAT PANDEMIC",
  "art": "pandemic.png",
  "hp": 20,
  "desc": "Wabah menguji kapasitas sistem kesehatan dan ekonomi.",
  "intents": [
   {
    "label": "OUTBREAK SURGE",
    "idLabel": "LONJAKAN WABAH",
    "text": "Welfare -4, Economy -2",
    "fx": {
     "welfare": -4,
     "eco": -2
    }
   },
   {
    "label": "HOSPITAL STRAIN",
    "idLabel": "RUMAH SAKIT KEWALAHAN",
    "text": "Welfare -3, Trust -2",
    "fx": {
     "welfare": -3,
     "trust": -2
    }
   },
   {
    "label": "SUPPLY COLLAPSE",
    "idLabel": "PASOKAN RUNTUH",
    "text": "Economy -4",
    "fx": {
     "eco": -4
    }
   }
  ],
  "idName": "Pandemi Besar",
  "enDesc": "An outbreak strains health services and livelihoods.",
  "aff": [
   "Welfare"
  ],
  "preferred": [
   10,
   13,
   14,
   9
  ]
 },
 "pavora": {
  "name": "THE PAVORA INDEPENDENCE CRISIS",
  "art": "pavora_leader.png",
  "hp": 25,
  "desc": "Sora Mandira, Ketua Dewan Rakyat Pavora, menuntut penentuan status, dan Tolesi membawanya ke forum regional. Dunia menonton.",
  "intents": [
   {
    "label": "REFERENDUM THREAT",
    "idLabel": "ANCAMAN REFERENDUM",
    "text": "Unity -4, Sovereignty -2",
    "fx": {
     "unity": -4,
     "sov": -2
    }
   },
   {
    "label": "FOREIGN MEDDLING",
    "idLabel": "CAMPUR TANGAN ASING",
    "text": "Sovereignty -3, Unity -2",
    "fx": {
     "sov": -3,
     "unity": -2
    }
   },
   {
    "label": "STATUS RALLY",
    "idLabel": "UNJUK RASA STATUS",
    "text": "Unity -4, Trust -2",
    "fx": {
     "unity": -4,
     "trust": -2
    }
   }
  ],
  "idName": "Krisis Kemerdekaan Pavora",
  "enDesc": "Sora Mandira, Chair of the Pavora People's Council, demands a settlement on its status, and Tolesi takes it to a regional forum. The world watches.",
  "aff": [
   "Unity",
   "Welfare"
  ],
  "preferred": [
   31,
   32,
   33,
   36,
   37,
   38
  ]
 },
 "dissolution": {
  "name": "THE DISSOLUTION OF BORESIA",
  "art": "dissolution.png",
  "hp": 31,
  "desc": "Krisis konstitusional dan teritorial mengancam keberlangsungan republik.",
  "intents": [
   {
    "label": "CONSTITUTIONAL COLLAPSE",
    "idLabel": "KONSTITUSI RUNTUH",
    "text": "Institutions -4, Unity -3",
    "fx": {
     "inst": -4,
     "unity": -3
    }
   },
   {
    "label": "TERRITORIAL FRACTURE",
    "idLabel": "WILAYAH RETAK",
    "text": "Unity -4, Sovereignty -4",
    "fx": {
     "unity": -4,
     "sov": -4
    }
   },
   {
    "label": "THE FINAL HOUR",
    "idLabel": "JAM TERAKHIR",
    "text": "Trust -4, Economy -4",
    "fx": {
     "trust": -4,
     "eco": -4
    }
   }
  ],
  "idName": "Krisis Pembubaran Boresia",
  "enDesc": "A constitutional and territorial crisis threatens the republic.",
  "aff": [
   "Unity",
   "Politics"
  ],
  "preferred": [
   31,
   32,
   33,
   36,
   37,
   18
  ]
 },
 "tairen": {
  "name": "THE TAIREN STRAIT CRISIS",
  "idName": "Krisis Selat Tairen",
  "desc": "Xin mengklaim Tairen; pemerintahan Tairen mempertahankan administrasi mandiri. United Border terlibat dalam persaingan strategis. Pasokan cip Boresia terganggu.",
  "enDesc": "Xin claims Tairen, whose government maintains self-rule. United Border is involved in the strategic rivalry. Boresian chip supplies are disrupted.",
  "hp": 23,
  "art": "tairen_strait.png",
  "aff": [
   "Diplomacy",
   "Economy"
  ],
  "preferred": [
   27,
   28,
   1,
   2,
   25,
   24
  ],
  "intents": [
   {
    "label": "CHIP SHORTAGE",
    "fx": {
     "eco": -4,
     "welfare": -2
    },
    "idLabel": "KELANGKAAN CIP",
    "text": "Economy -4, Welfare -2"
   },
   {
    "label": "DIPLOMATIC PRESSURE",
    "idLabel": "TEKANAN DIPLOMATIK",
    "fx": {
     "sov": -3,
     "trust": -2
    },
    "text": "Sovereignty -3, Trust -2"
   }
  ]
 },
 "singora_banker": {
  "name": "THE SINGORA BANKER",
  "idName": "Bankir Singora",
  "art": "singora_banker.png",
  "hp": 24,
  "desc": "Lucian Vey, bankir Singora yang menyimpan rekening rahasia pejabat Boresia, menagih utang lama dan mengancam membuka daftar nasabahnya.",
  "enDesc": "Lucian Vey, the Singora banker who holds Boresian officials' secret accounts, calls in old debts and threatens to publish the client list.",
  "aff": [
   "Politics",
   "Economy"
  ],
  "preferred": [
   18,
   20,
   6
  ],
  "intents": [
   {
    "label": "CALLED-IN LOANS",
    "idLabel": "TAGIHAN UTANG LAMA",
    "fx": {
     "debt": 4,
     "eco": -2
    },
    "text": "Debt +4, Economy -2"
   },
   {
    "label": "CLIENT LIST LEAK",
    "idLabel": "BOCORAN DAFTAR NASABAH",
    "fx": {
     "trust": -3,
     "corr": 3
    },
    "text": "Trust -3, Corruption +3"
   },
   {
    "label": "CAPITAL FREEZE",
    "idLabel": "PEMBEKUAN DANA",
    "fx": {
     "eco": -3,
     "inst": -2
    },
    "text": "Economy -3, Institutions -2"
   }
  ]
 }
};
const EVENTS = [
 {
  "title": "THE SCHOOL MEAL SCANDAL",
  "text": "Setelah kasus keracunan di sekolah, penyidik menemukan pengadaan makanan sekolah bermasalah. Media menuntut jawaban.",
  "a": {
   "label": "Audit the suppliers",
   "fx": {
    "corr": -4,
    "trust": 2
   },
   "idLabel": "Audit pemasok",
   "cost": 4
  },
  "b": {
   "label": "Blame the regions",
   "fx": {
    "unity": -3,
    "trust": -2
   },
   "idLabel": "Salahkan daerah",
   "cost": 0
  },
  "idName": "Skandal Makan Sekolah",
  "id": "school_meal_scandal",
  "art": "event_food_poisoning.gif",
  "enText": "After the school poisoning case, investigators find the school meal procurement was rigged. The media demands answers."
 },
 {
  "title": "THE SINGORA ACCOUNTS",
  "text": "Penyelidikan menemukan aset pejabat di luar negeri.",
  "a": {
   "label": "Seize and prosecute",
   "fx": {
    "corr": -5,
    "trust": 3
   },
   "idLabel": "Proses hukum dan penyitaan",
   "cost": 3
  },
  "b": {
   "label": "Quiet settlement",
   "fx": {
    "corr": 2,
    "trust": -3
   },
   "idLabel": "Kesepakatan tertutup",
   "cost": 0
  },
  "idName": "Rekening Singora",
  "id": "singora_accounts",
  "art": "event_singora_accounts.gif",
  "enText": "Investigators find officials’ overseas assets."
 },
 {
  "title": "THE NUSARA DROUGHT",
  "text": "Kekeringan mengancam pangan dan kehidupan masyarakat Nusara.",
  "a": {
   "label": "Emergency food aid",
   "fx": {
    "welfare": 4,
    "debt": 2
   },
   "idLabel": "Bantuan pangan darurat",
   "cost": 8
  },
  "b": {
   "label": "Wait for rain",
   "fx": {
    "welfare": -5,
    "trust": -2
   },
   "idLabel": "Tunggu hujan",
   "cost": 0
  },
  "idName": "Kekeringan Nusara",
  "id": "nusara_drought",
  "art": "event_nusara_drought.gif",
  "enText": "Drought threatens Nusara food supplies."
 },
 {
  "title": "THE SULVARA NICKEL BOOM",
  "text": "Harga mineral melonjak. Investor berebut konsesi.",
  "a": {
   "label": "Auction the concessions",
   "fx": {
    "eco": 5,
    "corr": 2
   },
   "idLabel": "Lelang konsesi",
   "cost": 1
  },
  "b": {
   "label": "State-run extraction",
   "fx": {
    "eco": 3,
    "sov": 2
   },
   "idLabel": "Ekstraksi oleh negara",
   "cost": 5
  },
  "idName": "Ledakan Nikel Sulvara",
  "id": "sulvara_nickel",
  "art": "event_sulvara_nickel.gif",
  "enText": "Nickel prices surge; investors seek concessions."
 },
 {
  "title": "THE GREAT BRAIN DRAIN",
  "text": "Gelombang kedua tenaga profesional meninggalkan Boresia. Rumah sakit dan kampus mulai kosong.",
  "a": {
   "label": "Retention grants",
   "fx": {
    "eco": 3,
    "debt": 2
   },
   "idLabel": "Insentif retensi",
   "cost": 7
  },
  "b": {
   "label": "Let them go",
   "fx": {
    "eco": -4,
    "trust": -2
   },
   "idLabel": "Biarkan pergi",
   "cost": 0
  },
  "idName": "Arus Talenta Keluar",
  "id": "talent_outflow",
  "art": "event_brain_drain.gif",
  "enText": "A second wave of professionals leaves Boresia. Hospitals and campuses start to empty."
 },
 {
  "title": "THE FALUVIR INCIDENT",
  "text": "Perselisihan daring berkembang menjadi ketegangan diplomatik.",
  "a": {
   "label": "Summit diplomacy",
   "fx": {
    "sov": 2,
    "trust": 1
   },
   "idLabel": "Diplomasi regional",
   "cost": 2
  },
  "b": {
   "label": "Retaliate online",
   "fx": {
    "sov": -2,
    "trust": -2
   },
   "idLabel": "Balas secara daring",
   "cost": 0
  },
  "idName": "Insiden Faluvir",
  "id": "faluvir_incident",
  "art": "event_faluvir_incident.gif",
  "enText": "Online disputes escalate into diplomatic tension."
 },
 {
  "title": "THE SILICON SHORTAGE",
  "idName": "Kelangkaan Cip",
  "id": "chip_shortage",
  "art": "event_chip_shortage.gif",
  "text": "Ketegangan Selat Tairen mengganggu pasokan cip.",
  "enText": "Tensions in the Tairen Strait disrupt chip supplies.",
  "a": {
   "label": "Diversify suppliers",
   "idLabel": "Diversifikasi pemasok",
   "fx": {
    "eco": 2,
    "sov": 2
   },
   "cost": 7
  },
  "b": {
   "label": "Accept higher costs",
   "idLabel": "Terima biaya tinggi",
   "fx": {
    "eco": -4,
    "welfare": -2
   },
   "cost": 0
  }
 },
 {
  "title": "THE VOHENG CAMPS",
  "idName": "Kamp Pengungsi Voheng",
  "id": "voheng_refugees",
  "art": "event_refugees_monmor.gif",
  "text": "Gelombang kedua pengungsi dari konflik Monmor tiba di kamp Voheng. Kamp penuh dan daerah sekitar mulai resah.",
  "enText": "A second wave of refugees from the Monmor conflict reaches the Voheng camps. The camps are full and nearby towns grow restless.",
  "a": {
   "label": "Coordinate humanitarian aid",
   "idLabel": "Koordinasi bantuan kemanusiaan",
   "fx": {
    "trust": 2,
    "sov": 1
   },
   "cost": 5
  },
  "b": {
   "label": "Request regional assistance",
   "idLabel": "Minta bantuan regional",
   "fx": {
    "welfare": -1
   },
   "cost": 1
  }
 },
 {
  "title": "THE TOLESIAN RESOLUTION",
  "idName": "Resolusi Tolesi",
  "id": "tolesi_resolution",
  "art": "event_tolesi_resolution.gif",
  "text": "Tolesi mengangkat status Pavora di forum internasional.",
  "enText": "Tolesi raises Pavora’s status in a regional forum.",
  "a": {
   "label": "Open dialogue",
   "idLabel": "Buka dialog",
   "fx": {
    "unity": 3,
    "sov": 1
   },
   "cost": 3
  },
  "b": {
   "label": "Issue formal protest",
   "idLabel": "Ajukan protes resmi",
   "fx": {
    "unity": -1,
    "sov": 2
   },
   "cost": 0
  }
 },
 {
  "title": "THE KALDOR FOREST CRISIS",
  "idName": "Krisis Hutan Kaldor",
  "id": "kaldor_crisis",
  "art": "event_forest_fire.gif",
  "text": "Api di Hutan Kaldor padam, tapi lahan rusak memicu konflik warga dan kerugian ekonomi.",
  "enText": "The Kaldor fires are out, but the damaged land sparks local conflict and economic losses.",
  "a": {
   "label": "Fund restoration",
   "idLabel": "Danai pemulihan",
   "fx": {
    "welfare": 3,
    "unity": 2
   },
   "cost": 8
  },
  "b": {
   "label": "Delay action",
   "idLabel": "Tunda tindakan",
   "fx": {
    "welfare": -3,
    "trust": -3
   },
   "cost": 0
  }
 }
];
const REGIONS = [["Javerra",36,82,56,"Industry / capital","Industri / ibu kota"],["Samora",19,71,47,"Oil / estates","Minyak / perkebunan"],["Kaldor",15,68,54,"Forests / minerals","Hutan / mineral"],["Sulvara",12,66,49,"Nickel / fisheries","Nikel / perikanan"],["Pavora",8,43,60,"Copper / gold","Tembaga / emas"],["Malukor",5,69,44,"Maritime trade","Perdagangan laut"],["Nusara",5,65,42,"Tourism / agriculture","Pariwisata / pertanian"]];
const NATIONS = [["Republic of Xin",62,"Industry, disputed waters","Industri, sengketa laut"],["United Border",54,"Security, technology","Keamanan, teknologi"],["Frogensia",45,"Border trade, rival","Dagang perbatasan, rival"],["Singora",68,"Finance","Keuangan"],["Faluvir",49,"Digital disputes","Perselisihan digital"],["Monmor",40,"Conflict, refugees","Konflik, pengungsi"],["Elephana",57,"Monarchy, tourism","Monarki, pariwisata"],["Tolesi",33,"Historical tensions, Pavora","Ketegangan historis, Pavora"],["Kamboidte",55,"Investment","Investasi"],["Voitnum",53,"Manufacturing rival","Pesaing manufaktur"],["North Korda",32,"Xin partner","Mitra Xin"],["Austraven",57,"Regional security","Keamanan kawasan"],["Vostark",48,"Energy, defense","Energi, pertahanan"],["Nipporan",72,"Manufacturing","Manufaktur"],["Indrava",60,"Large market","Pasar besar"],["South Korda",65,"Electronics","Elektronik"],["Euravian Union",62,"Trade standards","Standar perdagangan"],["Al-Qamari",66,"Energy investment","Investasi energi"],["Republic of Tairen",51,"Self-rule, chips, Xin dispute","Pemerintahan mandiri, cip, sengketa Xin"]];
