export const CONFIDENCE_LEVELS = [
  { id: 'ragu', label: 'Ragu' },
  { id: 'cukup_yakin', label: 'Cukup yakin' },
  { id: 'yakin', label: 'Yakin' },
]

export const PRACTICE_MODULES = {
  'barisan-deret': {
    id: 'barisan-deret',
    title: 'Barisan dan deret',
    subject: 'Matematika',
    chapter: 'Bab 3',
    defaultStartIndex: 6,
    initialAnswers: {
      1: { selected: 'B', confidence: 'yakin', checked: true },
      2: { selected: 'C', confidence: 'yakin', checked: true },
      3: { selected: 'B', confidence: 'ragu', checked: true },
      4: { selected: 'D', confidence: 'cukup_yakin', checked: true },
      5: { selected: 'A', confidence: 'cukup_yakin', checked: true },
      6: { selected: 'B', confidence: 'yakin', checked: true },
    },
    questions: [
      {
        id: 1,
        level: 'Level C1',
        prompt: 'Nilai beda (b) dari barisan aritmetika 5, 9, 13, 17, ... adalah?',
        formula: 'b = U₂ − U₁ = U₃ − U₂',
        options: [
          { letter: 'A', value: '3' },
          { letter: 'B', value: '4' },
          { letter: 'C', value: '5' },
          { letter: 'D', value: '6' },
        ],
        correctOption: 'B',
        hint: 'Kurangkan suku kedua dengan suku pertama (9 − 5) untuk memperoleh selisih tetapnya.',
        explanation:
          'Pada barisan aritmetika 5, 9, 13, 17, ..., beda antar suku adalah b = 9 − 5 = 4.',
      },
      {
        id: 2,
        level: 'Level C2',
        prompt: 'Suku ke-5 dari barisan geometri 2, 6, 18, 54, ... adalah?',
        formula: 'Uₙ = a · rⁿ⁻¹',
        options: [
          { letter: 'A', value: '108' },
          { letter: 'B', value: '144' },
          { letter: 'C', value: '162' },
          { letter: 'D', value: '180' },
        ],
        correctOption: 'C',
        hint: 'Tentukan rasio r = 6 ÷ 2 = 3, lalu kalikan suku ke-4 (54) dengan rasio tersebut.',
        explanation:
          'Diketahui suku pertama a = 2 dan rasio r = 6 / 2 = 3. Maka U₅ = 2 × 3⁴ = 2 × 81 = 162.',
      },
      {
        id: 3,
        level: 'Level C2',
        prompt:
          'Diketahui barisan aritmetika dengan suku pertama a = 4 dan beda b = 5. Nilai suku ke-8 adalah?',
        formula: 'U₈ = a + (8 − 1) · b',
        options: [
          { letter: 'A', value: '39' },
          { letter: 'B', value: '40' },
          { letter: 'C', value: '44' },
          { letter: 'D', value: '35' },
        ],
        correctOption: 'A',
        hint: 'Substitusikan a = 4, b = 5, dan n = 8 ke dalam rumus Uₙ = a + (n − 1)b.',
        explanation:
          'U₈ = 4 + (8 − 1) × 5 = 4 + 7 × 5 = 4 + 35 = 39.',
      },
      {
        id: 4,
        level: 'Level C3',
        prompt:
          'Perhatikan pola susunan noktah segitiga di bawah ini. Banyak noktah pada pola ke-6 adalah?',
        visual: {
          type: 'triangular-dots',
          caption: 'Pola ke-1 (1), Pola ke-2 (3), Pola ke-3 (6), Pola ke-4 (10)',
        },
        options: [
          { letter: 'A', value: '15' },
          { letter: 'B', value: '18' },
          { letter: 'C', value: '20' },
          { letter: 'D', value: '21' },
        ],
        correctOption: 'D',
        hint: 'Pertambahan noktah setiap pola berturut-turut +2, +3, +4, +5, +6 atau gunakan rumus Uₙ = n(n + 1) / 2.',
        explanation:
          'Pola bilangan segitiga mengikuti Uₙ = n(n + 1) / 2. Untuk n = 6, diperoleh U₆ = 6 × 7 / 2 = 21 noktah.',
      },
      {
        id: 5,
        level: 'Level C3',
        prompt:
          'Diketahui rumus suku ke-n suatu barisan adalah Uₙ = 2n² − 3. Nilai dari U₄ − U₂ adalah?',
        formula: 'Uₙ = 2n² − 3',
        options: [
          { letter: 'A', value: '20' },
          { letter: 'B', value: '22' },
          { letter: 'C', value: '24' },
          { letter: 'D', value: '26' },
        ],
        correctOption: 'C',
        hint: 'Hitung nilai U₄ dan U₂ terlebih dahulu secara terpisah, kemudian kurangkan hasilnya.',
        explanation:
          'U₄ = 2(4²) − 3 = 32 − 3 = 29 dan U₂ = 2(2²) − 3 = 8 − 3 = 5. Jadi, U₄ − U₂ = 29 − 5 = 24.',
      },
      {
        id: 6,
        level: 'Level C3',
        prompt: 'Jumlah 6 suku pertama dari deret aritmetika 4 + 7 + 10 + ... adalah?',
        formula: 'Sₙ = (n / 2) × (2a + (n − 1)b)',
        options: [
          { letter: 'A', value: '63' },
          { letter: 'B', value: '69' },
          { letter: 'C', value: '72' },
          { letter: 'D', value: '75' },
        ],
        correctOption: 'B',
        hint: 'Gunakan a = 4, b = 3, dan n = 6 pada rumus jumlah deret aritmetika Sₙ.',
        explanation:
          'Diketahui a = 4, b = 7 − 4 = 3, n = 6. Maka S₆ = (6 / 2) × (2(4) + 5(3)) = 3 × (8 + 15) = 3 × 23 = 69.',
      },
      {
        id: 7,
        level: 'Level C3',
        prompt: 'Suku ke-7 dari barisan aritmetika 3, 7, 11, 15, ... adalah?',
        options: [
          { letter: 'A', value: '23' },
          { letter: 'B', value: '27' },
          { letter: 'C', value: '31' },
          { letter: 'D', value: '28' },
        ],
        correctOption: 'B',
        hint: 'Tentukan suku pertama (a = 3) dan beda (b = 7 − 3 = 4), lalu hitung U₇ = a + 6b.',
        explanation:
          'Diketahui a = 3 dan b = 7 − 3 = 4. Maka U₇ = 3 + (7 − 1) × 4 = 3 + 24 = 27.',
      },
      {
        id: 8,
        level: 'Level C3',
        prompt:
          'Balok disusun bertingkat: baris terbawah berisi 12 balok, baris di atasnya 10 balok, lalu 8 balok, dan seterusnya berkurang 2 balok tiap tingkat. Jika tersusun 5 tingkat, jumlah seluruh balok adalah?',
        visual: {
          type: 'stacked-blocks',
          caption: 'Ilustrasi susunan balok bertingkat (12, 10, 8, ...)',
        },
        options: [
          { letter: 'A', value: '36' },
          { letter: 'B', value: '40' },
          { letter: 'C', value: '42' },
          { letter: 'D', value: '45' },
        ],
        correctOption: 'B',
        hint: 'Ini membentuk deret aritmetika dengan a = 12, b = −2, dan n = 5.',
        explanation:
          'Banyak balok tiap tingkat adalah 12, 10, 8, 6, 4. Jumlahnya S₅ = 12 + 10 + 8 + 6 + 4 = 40 balok.',
      },
      {
        id: 9,
        level: 'Level C4',
        prompt:
          'Suku ke-3 dan suku ke-6 suatu barisan aritmetika berturut-turut adalah 11 dan 23. Suku ke-10 barisan tersebut adalah?',
        formula: 'U₃ = a + 2b = 11  |  U₆ = a + 5b = 23',
        options: [
          { letter: 'A', value: '31' },
          { letter: 'B', value: '35' },
          { letter: 'C', value: '37' },
          { letter: 'D', value: '39' },
        ],
        correctOption: 'D',
        hint: 'Eliminasi a dengan mengurangkan U₆ − U₃ = 3b untuk mendapatkan nilai beda b terlebih dahulu.',
        explanation:
          'U₆ − U₃ = 3b = 23 − 11 = 12, sehingga b = 4. Lalu a = 11 − 2(4) = 3. Maka U₁₀ = 3 + 9(4) = 39.',
      },
      {
        id: 10,
        level: 'Level C4',
        prompt: 'Jumlah deret geometri tak hingga 18 + 6 + 2 + ... adalah?',
        formula: 'S∞ = a / (1 − r),  untuk |r| < 1',
        options: [
          { letter: 'A', value: '27' },
          { letter: 'B', value: '24' },
          { letter: 'C', value: '30' },
          { letter: 'D', value: '36' },
        ],
        correctOption: 'A',
        hint: 'Cari rasio r = 6 / 18 = 1/3, kemudian masukkan ke rumus S∞ = a / (1 − r).',
        explanation:
          'Diketahui a = 18 dan r = 6 / 18 = 1/3. Maka S∞ = 18 / (1 − 1/3) = 18 / (2/3) = 18 × 3 / 2 = 27.',
      },
    ],
  },
  'sistem-gerak': {
    id: 'sistem-gerak',
    title: 'Sistem gerak manusia',
    subject: 'Biologi',
    chapter: 'Bab 2',
    defaultStartIndex: 0,
    initialAnswers: {},
    questions: [
      {
        id: 1,
        level: 'Level C1',
        prompt: 'Alat gerak aktif pada sistem gerak manusia adalah?',
        options: [
          { letter: 'A', value: 'Tulang rawan' },
          { letter: 'B', value: 'Otot' },
          { letter: 'C', value: 'Sendi' },
          { letter: 'D', value: 'Ligamen' },
        ],
        correctOption: 'B',
        hint: 'Alat gerak aktif memiliki kemampuan berkontraksi dan berelaksasi untuk menggerakkan tulang.',
        explanation:
          'Otot disebut alat gerak aktif karena dapat berkontraksi dan berelaksasi sehingga menggerakkan tulang (alat gerak pasif).',
      },
      {
        id: 2,
        level: 'Level C2',
        prompt:
          'Sendi yang memungkinkan gerakan ke segala arah, seperti hubungan antara tulang lengan atas dan gelang bahu, adalah?',
        visual: {
          type: 'ball-socket-joint',
          caption: 'Ilustrasi pertemuan kepala tulang berbentuk bola dengan mangkuk sendi',
        },
        options: [
          { letter: 'A', value: 'Sendi engsel' },
          { letter: 'B', value: 'Sendi putar' },
          { letter: 'C', value: 'Sendi peluru' },
          { letter: 'D', value: 'Sendi pelana' },
        ],
        correctOption: 'C',
        hint: 'Bentuk ujung tulangnya menyerupai bola dan mangkuk sehingga gerakannya sangat leluasa.',
        explanation:
          'Sendi peluru menghubungkan tulang berbentuk bulat dengan tulang berbentuk mangkuk, memungkinkan gerakan ke segala arah (contoh: bahu dan panggul).',
      },
      {
        id: 3,
        level: 'Level C2',
        prompt: 'Jenis tulang berikut yang termasuk tulang pipa adalah?',
        options: [
          { letter: 'A', value: 'Tulang paha (femur)' },
          { letter: 'B', value: 'Tulang belikat (skapula)' },
          { letter: 'C', value: 'Tulang dahi (frontal)' },
          { letter: 'D', value: 'Tulang pergelangan tangan (karpal)' },
        ],
        correctOption: 'A',
        hint: 'Tulang pipa berbentuk panjang, silindris, dan memiliki rongga sumsum di tengahnya.',
        explanation:
          'Tulang paha (femur) merupakan contoh tulang pipa karena berbentuk silindris panjang dengan dua ujung membulat.',
      },
      {
        id: 4,
        level: 'Level C3',
        prompt:
          'Ketika lengan bawah diluruskan, kerja otot bisep dan trisep yang terjadi secara antagonis adalah?',
        options: [
          { letter: 'A', value: 'Bisep kontraksi, trisep kontraksi' },
          { letter: 'B', value: 'Bisep relaksasi, trisep kontraksi' },
          { letter: 'C', value: 'Bisep kontraksi, trisep relaksasi' },
          { letter: 'D', value: 'Bisep relaksasi, trisep relaksasi' },
        ],
        correctOption: 'B',
        hint: 'Saat lengan ditekuk bisep berkontraksi; maka saat diluruskan, keadaan keduanya berbalik.',
        explanation:
          'Gerak meluruskan lengan (ekstensi) terjadi ketika otot trisep berkontraksi dan otot bisep berelaksasi.',
      },
      {
        id: 5,
        level: 'Level C3',
        prompt:
          'Kelainan tulang belakang yang melengkung ke arah samping kiri atau kanan sehingga tubuh tampak miring disebut?',
        options: [
          { letter: 'A', value: 'Kifosis' },
          { letter: 'B', value: 'Lordosis' },
          { letter: 'C', value: 'Skoliosis' },
          { letter: 'D', value: 'Osteoporosis' },
        ],
        correctOption: 'C',
        hint: 'Ingat perbedaannya: kifosis (membungkuk ke belakang), lordosis (ke depan), dan satu lagi ke samping.',
        explanation:
          'Skoliosis adalah kelainan tulang belakang yang melengkung ke samping membentuk huruf S atau C.',
      },
      {
        id: 6,
        level: 'Level C2',
        prompt:
          'Jaringan ikat kuat yang menghubungkan antara tulang dengan tulang pada persendian disebut?',
        options: [
          { letter: 'A', value: 'Tendon' },
          { letter: 'B', value: 'Ligamen' },
          { letter: 'C', value: 'Fasia' },
          { letter: 'D', value: 'Kondrosit' },
        ],
        correctOption: 'B',
        hint: 'Tendon menghubungkan otot ke tulang, sedangkan penghubung antar tulang memiliki nama berbeda.',
        explanation:
          'Ligamen adalah jaringan ikat fibrosa yang menghubungkan tulang dengan tulang sekaligus menstabilkan sendi.',
      },
      {
        id: 7,
        level: 'Level C2',
        prompt: 'Proses perubahan tulang rawan menjadi tulang keras disebut?',
        options: [
          { letter: 'A', value: 'Osifikasi' },
          { letter: 'B', value: 'Artikulasi' },
          { letter: 'C', value: 'Resorpsi' },
          { letter: 'D', value: 'Kalsifikasi' },
        ],
        correctOption: 'A',
        hint: 'Istilahnya berasal dari kata "os" yang berarti tulang.',
        explanation:
          'Osifikasi adalah proses pembentukan tulang keras dari tulang rawan oleh sel osteoblas.',
      },
      {
        id: 8,
        level: 'Level C3',
        prompt: 'Ciri utama otot polos yang membedakannya dari otot lurik adalah?',
        options: [
          { letter: 'A', value: 'Berinti banyak di tepi dan bekerja sadar' },
          { letter: 'B', value: 'Berbentuk gelendong, berinti satu di tengah, bekerja tak sadar' },
          { letter: 'C', value: 'Bercabang dan terdapat hanya di jantung' },
          { letter: 'D', value: 'Melekat pada rangka dan cepat lelah' },
        ],
        correctOption: 'B',
        hint: 'Otot polos ditemukan pada organ dalam seperti lambung dan usus.',
        explanation:
          'Otot polos berbentuk gelendong, memiliki satu inti di tengah, tidak bergaris melintang, dan bekerja secara tidak sadar (involunter).',
      },
      {
        id: 9,
        level: 'Level C2',
        prompt: 'Sendi yang terdapat pada siku dan lutut sehingga hanya bergerak satu arah adalah?',
        options: [
          { letter: 'A', value: 'Sendi geser' },
          { letter: 'B', value: 'Sendi putar' },
          { letter: 'C', value: 'Sendi engsel' },
          { letter: 'D', value: 'Sendi peluru' },
        ],
        correctOption: 'C',
        hint: 'Cara kerjanya mirip dengan engsel pintu yang membuka dan menutup satu arah.',
        explanation:
          'Sendi engsel memungkinkan gerakan satu arah (fleksi dan ekstensi), contohnya pada siku dan lutut.',
      },
      {
        id: 10,
        level: 'Level C3',
        prompt:
          'Kekurangan vitamin D dan kalsium pada anak-anak dapat menyebabkan tulang kaki melengkung membentuk huruf O atau X. Kelainan ini disebut?',
        options: [
          { letter: 'A', value: 'Rakitis' },
          { letter: 'B', value: 'Artritis' },
          { letter: 'C', value: 'Fraktura' },
          { letter: 'D', value: 'Atrofi' },
        ],
        correctOption: 'A',
        hint: 'Kelainan ini terjadi pada masa pertumbuhan tulang akibat tulang kurang mengeras.',
        explanation:
          'Rakitis disebabkan oleh kekurangan vitamin D atau kalsium sehingga tulang melunak dan membengkok.',
      },
      {
        id: 11,
        level: 'Level C4',
        prompt:
          'Pada mekanisme kontraksi otot, zat energi utama yang langsung digunakan oleh aktin dan miosin untuk bergeser adalah?',
        options: [
          { letter: 'A', value: 'Glikogen' },
          { letter: 'B', value: 'ATP' },
          { letter: 'C', value: 'Asam laktat' },
          { letter: 'D', value: 'Kreatin' },
        ],
        correctOption: 'B',
        hint: 'Molekul pembawa energi siap pakai di dalam sel.',
        explanation:
          'Kontraksi otot memerlukan energi langsung dari pemecahan ATP (Adenosin Trifosfat) menjadi ADP dan fosfat.',
      },
      {
        id: 12,
        level: 'Level C3',
        prompt:
          'Kelompok tulang berikut yang termasuk dalam rangka aksial (sumbu tubuh) adalah?',
        options: [
          { letter: 'A', value: 'Tulang lengan atas, tulang hasta, dan tulang pengumpil' },
          { letter: 'B', value: 'Tulang paha, tulang kering, dan tulang betis' },
          { letter: 'C', value: 'Tengkorak, tulang belakang, tulang dada, dan rusuk' },
          { letter: 'D', value: 'Tulang selangka, tulang belikat, dan tulang panggul' },
        ],
        correctOption: 'C',
        hint: 'Rangka aksial berfungsi melindungi organ vital seperti otak, jantung, dan paru-paru.',
        explanation:
          'Rangka aksial meliputi tengkorak, tulang belakang (vertebra), tulang dada (sternum), dan tulang rusuk (kosta).',
      },
    ],
  },
}
