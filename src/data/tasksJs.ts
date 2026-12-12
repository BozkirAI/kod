import type { CurriculumTask } from '../types';

export const JS_TASKS: CurriculumTask[] = [
  // KOLAY (4)
  {
    id: 'js-01',
    code: 'JS-01',
    track: 'js',
    difficulty: 'kolay',
    title: 'Sıcaklık Dönüştürücü (C → F)',
    curriculum: 'Web Programlama · Fonksiyonlar ve Aritmetik',
    description:
      '`celciusToFahrenheit(c)` fonksiyonunu yazın. `F = (c * 9 / 5) + 32` formülüyle sonucu döndürmelidir.',
    starterCode: `function celciusToFahrenheit(c) {\n  // Santigrat dereceyi Fahrenheit'a cevirin\n}\n`,
    bugHuntCode: `function celciusToFahrenheit(c) {\n  return (c * 5 / 9) + 32;\n}\n`,
    bugHuntPrompt: 'Kesir oranı ters (`5 / 9` yerine `9 / 5`) yazılmış.',
    solutionCode: `function celciusToFahrenheit(c) {\n  return (c * 9) / 5 + 32;\n}\n`,
    hints: [
      'Formül: `(c * 9) / 5 + 32`.',
      '0 °C = 32 °F ve 100 °C = 212 °F olmalıdır.',
      'Sonucu `return` ile döndürdüğünüzden emin olun.'
    ],
    tests: [
      { id: 't1', label: '0 °C', runnerCode: 'console.log(celciusToFahrenheit(0));', expectedOutput: '32' },
      { id: 't2', label: '100 °C', runnerCode: 'console.log(celciusToFahrenheit(100));', expectedOutput: '212' },
      { id: 't3', label: '25 °C', runnerCode: 'console.log(celciusToFahrenheit(25));', expectedOutput: '77' }
    ]
  },
  {
    id: 'js-02',
    code: 'JS-02',
    track: 'js',
    difficulty: 'kolay',
    title: 'Dizi Ortalaması',
    curriculum: 'Web Programlama · Diziler ve Döngüler',
    description:
      '`ortalama(dizi)` fonksiyonunu yazın. Sayı dizisinin aritmetik ortalamasını döndürün; dizi boşsa `0` döndürmelidir.',
    starterCode: `function ortalama(dizi) {\n  // Bos dizi icin 0, diger durumlarda aritmetik ortalama dondurun\n}\n`,
    bugHuntCode: `function ortalama(dizi) {\n  let toplam = 0;\n  for (const s of dizi) toplam += s;\n  return toplam / dizi.length;\n}\n`,
    bugHuntPrompt: 'Boş dizi geldiğinde `0 / 0` işlemi `NaN` döndürüyor.',
    solutionCode: `function ortalama(dizi) {\n  if (dizi.length === 0) return 0;\n  let toplam = 0;\n  for (const s of dizi) toplam += s;\n  return toplam / dizi.length;\n}\n`,
    hints: [
      'Fonksiyonun başında `if (dizi.length === 0) return 0;` kontrolü ekleyin.',
      'Elemanları toplayıp `dizi.length` değerine bölün.',
      '[10, 20, 30] için sonuç `20` olmalıdır.'
    ],
    tests: [
      { id: 't1', label: 'Normal dizi', runnerCode: 'console.log(ortalama([10, 20, 30]));', expectedOutput: '20' },
      { id: 't2', label: 'Boş dizi', runnerCode: 'console.log(ortalama([]));', expectedOutput: '0' },
      { id: 't3', label: 'Ondalıklı ortalama', runnerCode: 'console.log(ortalama([5, 10]));', expectedOutput: '7.5' }
    ]
  },
  {
    id: 'js-03',
    code: 'JS-03',
    track: 'js',
    difficulty: 'kolay',
    title: 'FizzBuzz Dizisi',
    curriculum: 'Algoritma Temelleri · Koşul Sırası',
    description:
      '`fizzBuzz(n)` fonksiyonunu yazın. 1’den `n`’ye kadar sayıları döndüren bir dizi oluşturun: 15’in katıysa `"FizzBuzz"`, 3’ün katıysa `"Fizz"`, 5’in katıysa `"Buzz"`, aksi halde sayının kendisi.',
    starterCode: `function fizzBuzz(n) {\n  // 1..n icin FizzBuzz dizisi dondurun\n}\n`,
    bugHuntCode: `function fizzBuzz(n) {\n  const sonuc = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 3 === 0) sonuc.push("Fizz");\n    else if (i % 5 === 0) sonuc.push("Buzz");\n    else if (i % 15 === 0) sonuc.push("FizzBuzz");\n    else sonuc.push(i);\n  }\n  return sonuc;\n}\n`,
    bugHuntPrompt: 'Koşulların sırası yanlış olduğu için 15 sayısı `"FizzBuzz"` yerine `"Fizz"` oluyor.',
    solutionCode: `function fizzBuzz(n) {\n  const sonuc = [];\n  for (let i = 1; i <= n; i++) {\n    if (i % 15 === 0) sonuc.push("FizzBuzz");\n    else if (i % 3 === 0) sonuc.push("Fizz");\n    else if (i % 5 === 0) sonuc.push("Buzz");\n    else sonuc.push(i);\n  }\n  return sonuc;\n}\n`,
    hints: [
      'En özel koşul olan `i % 15 === 0` (hem 3 hem 5) her zaman en başta kontrol edilmelidir.',
      'Ardından sırasıyla `i % 3 === 0` ve `i % 5 === 0` dallarını yazın.',
      'Döngü `1`den `n` dahil ilerlemelidir.'
    ],
    tests: [
      { id: 't1', label: 'n = 5', runnerCode: 'console.log(JSON.stringify(fizzBuzz(5)));', expectedOutput: '[1,2,"Fizz",4,"Buzz"]' },
      { id: 't2', label: '15. eleman FizzBuzz', runnerCode: 'const r = fizzBuzz(15); console.log(r[14]);', expectedOutput: 'FizzBuzz' }
    ]
  },
  {
    id: 'js-04',
    code: 'JS-04',
    track: 'js',
    difficulty: 'kolay',
    title: 'Metni Ters Çevirme',
    curriculum: 'Web Programlama · String & Dizi Metotları',
    description:
      '`tersCevir(metin)` fonksiyonunu yazın. Verilen metnin karakterlerini sondan başa sıralayarak döndürün.',
    starterCode: `function tersCevir(metin) {\n  // Metni tersine cevirip dondurun\n}\n`,
    bugHuntCode: `function tersCevir(metin) {\n  return metin.split(" ").reverse().join(" ");\n}\n`,
    bugHuntPrompt: '`split(" ")` karakterleri değil kelimeleri bölüyor.',
    solutionCode: `function tersCevir(metin) {\n  return metin.split("").reverse().join("");\n}\n`,
    hints: [
      'Karakterlere bölmek için boşluk yerine boş dize `""` kullanın: `metin.split("")`.',
      'Diziyi `.reverse()` ile ters çevirin.',
      '`.join("")` ile tekrar metne dönüştürün.'
    ],
    tests: [
      { id: 't1', label: 'bozkir', runnerCode: 'console.log(tersCevir("bozkir"));', expectedOutput: 'rikzob' },
      { id: 't2', label: 'kod 101', runnerCode: 'console.log(tersCevir("kod 101"));', expectedOutput: '101 dok' }
    ]
  },

  // ORTA (4)
  {
    id: 'js-05',
    code: 'JS-05',
    track: 'js',
    difficulty: 'orta',
    title: 'Tekrarları Temizleme (Unique)',
    curriculum: 'Algoritma · Veri Tekilleştirme',
    description:
      '`tekrarsiz(dizi)` fonksiyonunu yazın. Elemanların ilk görülme sırasını koruyarak tekrarlanan elemanları kaldıran yeni bir dizi döndürün.',
    starterCode: `function tekrarsiz(dizi) {\n  // Ilk gorulme sirasini koruyarak benzersiz dizi dondurun\n}\n`,
    bugHuntCode: `function tekrarsiz(dizi) {\n  const sonuc = [];\n  for (const x of dizi) {\n    if (sonuc.includes(x)) sonuc.push(x);\n  }\n  return sonuc;\n}\n`,
    bugHuntPrompt: '`includes` koşulundaki mantık ters yazılmış; `!` değilleme operatörü eksik.',
    solutionCode: `function tekrarsiz(dizi) {\n  const sonuc = [];\n  for (const x of dizi) {\n    if (!sonuc.includes(x)) sonuc.push(x);\n  }\n  return sonuc;\n}\n`,
    hints: [
      'Eleman sonuç dizisinde YOKSA (`!sonuc.includes(x)`) eklenmelidir.',
      'Alternatif olarak `Array.from(new Set(dizi))` da sırayı korur.',
      '[3, 1, 3, 2, 1] → [3, 1, 2] olmalıdır.'
    ],
    tests: [
      { id: 't1', label: 'Sayı dizisi', runnerCode: 'console.log(JSON.stringify(tekrarsiz([3, 1, 3, 2, 1])));', expectedOutput: '[3,1,2]' },
      { id: 't2', label: 'Metin dizisi', runnerCode: 'console.log(JSON.stringify(tekrarsiz(["a", "b", "a"])));', expectedOutput: '["a","b"]' }
    ]
  },
  {
    id: 'js-06',
    code: 'JS-06',
    track: 'js',
    difficulty: 'orta',
    title: 'Sayısal Sıralama (Comparator)',
    curriculum: 'Web Programlama · Array.sort Tuzakları',
    description:
      '`sayisalSirala(dizi)` fonksiyonunu yazın. Orijinal diziyi bozmadan sayıları küçükten büyüğe sıralı yeni bir dizi olarak döndürün.',
    starterCode: `function sayisalSirala(dizi) {\n  // Orijinal diziyi bozmadan kucukten buyuge siralayin\n}\n`,
    bugHuntCode: `function sayisalSirala(dizi) {\n  return [...dizi].sort();\n}\n`,
    bugHuntPrompt: 'JS’de parametresiz `.sort()` sayıları metin gibi alfabetik sıralar (`100` değeri `20`den önce gelir).',
    solutionCode: `function sayisalSirala(dizi) {\n  return [...dizi].sort((a, b) => a - b);\n}\n`,
    hints: [
      'Orijinal diziyi korumak için `[...dizi]` kopyasını alın.',
      'Sayısal karşılaştırma için `.sort((a, b) => a - b)` kullanın.',
      '[100, 20, 3] → [3, 20, 100] çıkmalıdır.'
    ],
    tests: [
      { id: 't1', label: 'Çok basamaklı sayılar', runnerCode: 'console.log(JSON.stringify(sayisalSirala([100, 20, 3, 45])));', expectedOutput: '[3,20,45,100]' },
      { id: 't2', label: 'Orijinal dizi bozulmamalı', runnerCode: 'const a = [9, 1]; sayisalSirala(a); console.log(JSON.stringify(a));', expectedOutput: '[9,1]' }
    ]
  },
  {
    id: 'js-07',
    code: 'JS-07',
    track: 'js',
    difficulty: 'orta',
    title: 'En Uzun Kelimeyi Bul',
    curriculum: 'Algoritma · String Bölme ve Karşılaştırma',
    description:
      '`enUzunKelime(cumle)` fonksiyonunu yazın. Boşluklarla ayrılmış kelimelerden en uzun olanını döndürün (eşitlikte ilk gelen kazanır).',
    starterCode: `function enUzunKelime(cumle) {\n  // Cumledeki en uzun kelimeyi dondurun\n}\n`,
    bugHuntCode: `function enUzunKelime(cumle) {\n  const kelimeler = cumle.trim().split(/\\s+/);\n  let enUzun = "";\n  for (const k of kelimeler) {\n    if (k.length >= enUzun.length) enUzun = k;\n  }\n  return enUzun;\n}\n`,
    bugHuntPrompt: '`>=` kullanıldığı için eşit uzunluktaki kelimelerde ilk gelen yerine son gelen seçiliyor.',
    solutionCode: `function enUzunKelime(cumle) {\n  const kelimeler = cumle.trim().split(/\\s+/);\n  let enUzun = "";\n  for (const k of kelimeler) {\n    if (k.length > enUzun.length) enUzun = k;\n  }\n  return enUzun;\n}\n`,
    hints: [
      'Cümleyi `cumle.trim().split(/\\s+/)` ile kelimelere ayırın.',
      'Eşitlikte ilk kelimenin korunması için kesin büyüktür (`>`) kullanın.',
      'Örnek: `"kod lab veri"` için `"veri"` dönmelidir.'
    ],
    tests: [
      { id: 't1', label: 'Farklı uzunluklar', runnerCode: 'console.log(enUzunKelime("BozkirEdu acik kaynak kodlama"));', expectedOutput: 'BozkirEdu' },
      { id: 't2', label: 'Eşit uzunlukta ilk kelime', runnerCode: 'console.log(enUzunKelime("masa kasa yasa"));', expectedOutput: 'masa' }
    ]
  },
  {
    id: 'js-08',
    code: 'JS-08',
    track: 'js',
    difficulty: 'orta',
    title: 'Anagram Kontrolü',
    curriculum: 'Algoritma · Karakter Frekansı',
    description:
      '`anagramMi(a, b)` fonksiyonunu yazın. Boşlukları yok sayarak ve küçük/büyük harf duyarsız biçimde iki metnin aynı harflerden oluşup oluşmadığını (`true`/`false`) döndürün.',
    starterCode: `function anagramMi(a, b) {\n  // Iki metnin anagram olup olmadigini kontrol edin\n}\n`,
    bugHuntCode: `function anagramMi(a, b) {\n  const s1 = a.toLowerCase().split("").sort().join("");\n  const s2 = b.toLowerCase().split("").sort().join("");\n  return s1 === s2;\n}\n`,
    bugHuntPrompt: 'Boşluk karakterleri temizlenmediği için çok kelimeli anagramlar yanlış değerlendiriliyor.',
    solutionCode: `function anagramMi(a, b) {\n  const norm = (s) => s.replace(/\\s+/g, "").toLowerCase().split("").sort().join("");\n  return norm(a) === norm(b);\n}\n`,
    hints: [
      'Önce `replace(/\\s+/g, "")` ile tüm boşlukları kaldırın.',
      'Metni küçük harfe çevirip harfleri sıralayın (`split("").sort().join("")`).',
      'İki normalize edilmiş dize eşitse anagramdır.'
    ],
    tests: [
      { id: 't1', label: 'Kelime anagramı', runnerCode: 'console.log(anagramMi("Kira", "Arki"));', expectedOutput: 'true' },
      { id: 't2', label: 'Boşluklu anagram', runnerCode: 'console.log(anagramMi("dormitory", "dirty room"));', expectedOutput: 'true' },
      { id: 't3', label: 'Anagram değil', runnerCode: 'console.log(anagramMi("kod", "kodu"));', expectedOutput: 'false' }
    ]
  },

  // ZOR (4)
  {
    id: 'js-09',
    code: 'JS-09',
    track: 'js',
    difficulty: 'zor',
    title: 'Diziyi Parçalara Böl (Chunk)',
    curriculum: 'Algoritma · Dilimleme ve Adım Kontrolü',
    description:
      '`parcala(dizi, boyut)` fonksiyonunu yazın. Diziyi her biri en fazla `boyut` eleman içeren alt dizilere bölerek döndürün.',
    starterCode: `function parcala(dizi, boyut) {\n  // Ornek: parcala([1,2,3,4,5], 2) -> [[1,2],[3,4],[5]]\n}\n`,
    bugHuntCode: `function parcala(dizi, boyut) {\n  const sonuc = [];\n  for (let i = 0; i < dizi.length; i++) {\n    sonuc.push(dizi.slice(i, i + boyut));\n  }\n  return sonuc;\n}\n`,
    bugHuntPrompt: 'Döngü sayacı `i += boyut` yerine `i++` artırıldığı için çakışan pencereler üretiliyor.',
    solutionCode: `function parcala(dizi, boyut) {\n  if (boyut <= 0) return [];\n  const sonuc = [];\n  for (let i = 0; i < dizi.length; i += boyut) {\n    sonuc.push(dizi.slice(i, i + boyut));\n  }\n  return sonuc;\n}\n`,
    hints: [
      'Döngü her adımda `boyut` kadar ilerlemelidir: `i += boyut`.',
      'Her adımda `dizi.slice(i, i + boyut)` parçasını sonuca ekleyin.',
      'Son parça daha az eleman içerebilir; `.slice()` bunu otomatik yönetir.'
    ],
    tests: [
      { id: 't1', label: '5 eleman, boyut 2', runnerCode: 'console.log(JSON.stringify(parcala([1, 2, 3, 4, 5], 2)));', expectedOutput: '[[1,2],[3,4],[5]]' },
      { id: 't2', label: 'Tam bölünen 6 eleman', runnerCode: 'console.log(JSON.stringify(parcala([1, 2, 3, 4, 5, 6], 3)));', expectedOutput: '[[1,2,3],[4,5,6]]' }
    ]
  },
  {
    id: 'js-10',
    code: 'JS-10',
    track: 'js',
    difficulty: 'zor',
    title: 'Kabarcık Sıralama (Bubble Sort)',
    curriculum: 'MTAL 11. Sınıf · Sıralama Algoritmaları',
    description:
      '`bubbleSort(dizi)` fonksiyonunu yerleşik `.sort()` kullanmadan yazın. Yeni bir dizi üzerinde küçükten büyüğe sıralama yapıp döndürün.',
    starterCode: `function bubbleSort(dizi) {\n  // .sort() kullanmadan Bubble Sort uygulayin\n}\n`,
    bugHuntCode: `function bubbleSort(dizi) {\n  const arr = [...dizi];\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = 0; j < arr.length - 1; j++) {\n      if (arr[j] < arr[j + 1]) {\n        const tmp = arr[j];\n        arr[j] = arr[j + 1];\n        arr[j + 1] = tmp;\n      }\n    }\n  }\n  return arr;\n}\n`,
    bugHuntPrompt: 'Karşılaştırma yönü ters olduğu için dizi küçükten büyüğe değil büyükten küçüğe sıralanıyor.',
    solutionCode: `function bubbleSort(dizi) {\n  const arr = [...dizi];\n  for (let i = 0; i < arr.length - 1; i++) {\n    for (let j = 0; j < arr.length - 1 - i; j++) {\n      if (arr[j] > arr[j + 1]) {\n        const tmp = arr[j];\n        arr[j] = arr[j + 1];\n        arr[j + 1] = tmp;\n      }\n    }\n  }\n  return arr;\n}\n`,
    hints: [
      'Küçükten büyüğe sıralamak için soldaki sağdakinden büyükse (`arr[j] > arr[j + 1]`) yer değiştirin.',
      'Her dış tur sonunda en büyük eleman sona yerleşir, iç döngü `arr.length - 1 - i` sınırına kadar gidebilir.',
      'Kopya dizi `const arr = [...dizi]` üzerinde çalışın.'
    ],
    tests: [
      { id: 't1', label: 'Karışık dizi', runnerCode: 'console.log(JSON.stringify(bubbleSort([5, 1, 4, 2, 8])));', expectedOutput: '[1,2,4,5,8]' },
      { id: 't2', label: 'Negatif ve sıfır', runnerCode: 'console.log(JSON.stringify(bubbleSort([0, -3, 7, -1])));', expectedOutput: '[-3,-1,0,7]' }
    ]
  },
  {
    id: 'js-11',
    code: 'JS-11',
    track: 'js',
    difficulty: 'zor',
    title: 'İç İçe Dizi Düzleştirme (Flatten)',
    curriculum: 'Algoritma · Özyineleme (Recursion)',
    description:
      '`duzlestir(dizi)` fonksiyonunu yerleşik `.flat()` kullanmadan özyinelemeli olarak yazın. Herhangi bir derinlikteki iç içe dizileri tek boyutlu diziye dönüştürün.',
    starterCode: `function duzlestir(dizi) {\n  // Ornek: [1, [2, [3, 4]], 5] -> [1, 2, 3, 4, 5]\n}\n`,
    bugHuntCode: `function duzlestir(dizi) {\n  const sonuc = [];\n  for (const item of dizi) {\n    if (Array.isArray(item)) {\n      for (const alt of item) sonuc.push(alt);\n    } else {\n      sonuc.push(item);\n    }\n  }\n  return sonuc;\n}\n`,
    bugHuntPrompt: 'Kod yalnızca 1 seviye derinliği düzleştiriyor; daha derin iç içe diziler düzleşmeden kalıyor.',
    solutionCode: `function duzlestir(dizi) {\n  const sonuc = [];\n  for (const item of dizi) {\n    if (Array.isArray(item)) {\n      sonuc.push(...duzlestir(item));\n    } else {\n      sonuc.push(item);\n    }\n  }\n  return sonuc;\n}\n`,
    hints: [
      'Bir elemanın dizi olup olmadığını `Array.isArray(item)` ile kontrol edin.',
      'Eğer diziyse fonksiyonun kendisini özyinelemeli çağırın: `duzlestir(item)`.',
      'Dönen elemanları `sonuc.push(...duzlestir(item))` ile ekleyin.'
    ],
    tests: [
      { id: 't1', label: '3 seviye derinlik', runnerCode: 'console.log(JSON.stringify(duzlestir([1, [2, [3, 4]], 5])));', expectedOutput: '[1,2,3,4,5]' },
      { id: 't2', label: 'Boş alt diziler', runnerCode: 'console.log(JSON.stringify(duzlestir([[], [1], [[2]]])));', expectedOutput: '[1,2]' }
    ]
  },
  {
    id: 'js-12',
    code: 'JS-12',
    track: 'js',
    difficulty: 'zor',
    title: 'Kategoriye Göre Gruplama',
    curriculum: 'Web Programlama · Nesne Haritalama ve Veri İşleme',
    description:
      '`grupla(ogeler, anahtar)` fonksiyonunu yazın. Nesnelerden oluşan `ogeler` dizisini verilen `anahtar` alanına göre `{ deger: [ogeler...] }` biçiminde gruplayıp döndürün.',
    starterCode: `function grupla(ogeler, anahtar) {\n  // Nesne dizisini verilen anahtara gore gruplayin\n}\n`,
    bugHuntCode: `function grupla(ogeler, anahtar) {\n  const sonuc = {};\n  for (const item of ogeler) {\n    const k = item[anahtar];\n    sonuc[k] = [item];\n  }\n  return sonuc;\n}\n`,
    bugHuntPrompt: 'Aynı gruba gelen her yeni eleman önceki elemanları silip diziyi yeniden oluşturuyor.',
    solutionCode: `function grupla(ogeler, anahtar) {\n  const sonuc = {};\n  for (const item of ogeler) {\n    const k = item[anahtar];\n    if (!sonuc[k]) sonuc[k] = [];\n    sonuc[k].push(item);\n  }\n  return sonuc;\n}\n`,
    hints: [
      'Her öğenin grup anahtarını `const k = item[anahtar]` ile alın.',
      'Eğer `sonuc[k]` henüz yoksa boş dizi `[]` olarak başlatın.',
      'Ardından `sonuc[k].push(item)` ile öğeyi gruba ekleyin.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Sınıf gruplama',
        runnerCode:
          'const g = grupla([{ad:"Ali", s:"10A"}, {ad:"Ayse", s:"10B"}, {ad:"Can", s:"10A"}], "s"); console.log(g["10A"].length, g["10B"].length);',
        expectedOutput: '2 1'
      },
      {
        id: 't2',
        label: 'Sıra korunumu',
        runnerCode:
          'const g = grupla([{ad:"Ali", s:"10A"}, {ad:"Can", s:"10A"}], "s"); console.log(g["10A"].map(x => x.ad).join(","));',
        expectedOutput: 'Ali,Can'
      }
    ]
  }
];
