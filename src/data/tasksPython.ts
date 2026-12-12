import type { CurriculumTask } from '../types';

export const PYTHON_TASKS: CurriculumTask[] = [
  // KOLAY (4)
  {
    id: 'py-01',
    code: 'PY-01',
    track: 'python',
    difficulty: 'kolay',
    title: 'Dikdörtgen Alanı ve Çevresi',
    curriculum: 'MTAL 9. Sınıf · Değişkenler ve Aritmetik',
    description:
      '`dikdortgen_hesapla(en, boy)` fonksiyonunu yazın. Fonksiyon `(alan, cevre)` biçiminde bir demet (tuple) döndürmelidir.',
    starterCode: `def dikdortgen_hesapla(en, boy):\n    # alan ve cevre degerlerini hesaplayip (alan, cevre) dondurun\n    pass\n`,
    bugHuntCode: `def dikdortgen_hesapla(en, boy):\n    alan = en + boy\n    cevre = 2 * (en + boy)\n    return (alan, cevre)\n`,
    bugHuntPrompt: 'Alan hesabı yanlış operatörle yazılmış. Hatalı satırı bulup düzeltin.',
    solutionCode: `def dikdortgen_hesapla(en, boy):\n    alan = en * boy\n    cevre = 2 * (en + boy)\n    return (alan, cevre)\n`,
    hints: [
      'Dikdörtgen alanı en * boy, çevresi 2 * (en + boy) formülüyle hesaplanır.',
      'İki değeri tek seferde döndürmek için `return (alan, cevre)` yazabilirsiniz.',
      'Örnek: en=4, boy=5 için sonuç `(20, 18)` olmalıdır.'
    ],
    tests: [
      { id: 't1', label: '4 x 5 dikdörtgen', runnerCode: 'print(dikdortgen_hesapla(4, 5))', expectedOutput: '(20, 18)' },
      { id: 't2', label: '10 x 3 dikdörtgen', runnerCode: 'print(dikdortgen_hesapla(10, 3))', expectedOutput: '(30, 26)' },
      { id: 't3', label: '7 x 7 kare', runnerCode: 'print(dikdortgen_hesapla(7, 7))', expectedOutput: '(49, 28)' }
    ]
  },
  {
    id: 'py-02',
    code: 'PY-02',
    track: 'python',
    difficulty: 'kolay',
    title: 'Not Harfi ve Geçme Durumu',
    curriculum: 'MTAL 9. Sınıf · Koşullu Yapılar (if/elif/else)',
    description:
      '`not_durumu(puan)` fonksiyonunu yazın: 85 ve üzeri `"Pekiyi"`, 70-84 arası `"Iyi"`, 50-69 arası `"Gecti"`, 50 altı `"Kaldi"` döndürmelidir.',
    starterCode: `def not_durumu(puan):\n    # Kosul yapilarini buraya yazin\n    pass\n`,
    bugHuntCode: `def not_durumu(puan):\n    if puan > 85:\n        return "Pekiyi"\n    elif puan >= 70:\n        return "Iyi"\n    elif puan >= 50:\n        return "Gecti"\n    else:\n        return "Kaldi"\n`,
    bugHuntPrompt: 'Sınır değer (85 puan) yanlış değerlendiriliyor. Karşılaştırma operatörünü inceleyin.',
    solutionCode: `def not_durumu(puan):\n    if puan >= 85:\n        return "Pekiyi"\n    elif puan >= 70:\n        return "Iyi"\n    elif puan >= 50:\n        return "Gecti"\n    else:\n        return "Kaldi"\n`,
    hints: [
      'En yüksek aralıktan başlayarak `if / elif / else` zinciri kurun.',
      '85, 70 ve 50 değerleri aralıklara dahildir; `>=` operatörünü kullanın.',
      '50 altındaki tüm değerler için `else` bloğu `"Kaldi"` döndürmelidir.'
    ],
    tests: [
      { id: 't1', label: '85 sınır değeri', runnerCode: 'print(not_durumu(85))', expectedOutput: 'Pekiyi' },
      { id: 't2', label: '72 puan', runnerCode: 'print(not_durumu(72))', expectedOutput: 'Iyi' },
      { id: 't3', label: '50 sınır değeri', runnerCode: 'print(not_durumu(50))', expectedOutput: 'Gecti' },
      { id: 't4', label: '42 puan', runnerCode: 'print(not_durumu(42))', expectedOutput: 'Kaldi' }
    ]
  },
  {
    id: 'py-03',
    code: 'PY-03',
    track: 'python',
    difficulty: 'kolay',
    title: 'Çift Sayıların Toplamı',
    curriculum: 'MTAL 9. Sınıf · for Döngüsü ve Mod (%)',
    description:
      '`cift_toplam(n)` fonksiyonunu yazın. 1’den `n`’ye kadar (n dahil) tüm çift tam sayıların toplamını döndürmelidir.',
    starterCode: `def cift_toplam(n):\n    # 1..n araligindaki cift sayilari toplayin\n    pass\n`,
    bugHuntCode: `def cift_toplam(n):\n    toplam = 0\n    for i in range(1, n):\n        if i % 2 == 0:\n            toplam += i\n    return toplam\n`,
    bugHuntPrompt: 'Üst sınır `n` dahil edilmiyor (off-by-one hatası). `range` bitiş değerini kontrol edin.',
    solutionCode: `def cift_toplam(n):\n    toplam = 0\n    for i in range(1, n + 1):\n        if i % 2 == 0:\n            toplam += i\n    return toplam\n`,
    hints: [
      '`range(1, n + 1)` ifadesi `n` sayısını da döngüye dahil eder.',
      'Bir sayının çift olup olmadığını `i % 2 == 0` koşuluyla kontrol edin.',
      'Toplam değişkenini döngüden önce `0` olarak başlatın.'
    ],
    tests: [
      { id: 't1', label: 'n = 10', runnerCode: 'print(cift_toplam(10))', expectedOutput: '30' },
      { id: 't2', label: 'n = 7', runnerCode: 'print(cift_toplam(7))', expectedOutput: '12' },
      { id: 't3', label: 'n = 1', runnerCode: 'print(cift_toplam(1))', expectedOutput: '0' }
    ]
  },
  {
    id: 'py-04',
    code: 'PY-04',
    track: 'python',
    difficulty: 'kolay',
    title: 'Listedeki En Büyük Eleman',
    curriculum: 'MTAL 9. Sınıf · Listeler ve Döngü',
    description:
      '`en_buyuk_bul(sayilar)` fonksiyonunu yazın. Boş olmayan sayı listesindeki en büyük sayıyı döndürün (negatif sayıları da doğru işlemelidir).',
    starterCode: `def en_buyuk_bul(sayilar):\n    # Listenin en buyuk elemanini dondurun\n    pass\n`,
    bugHuntCode: `def en_buyuk_bul(sayilar):\n    en_buyuk = 0\n    for s in sayilar:\n        if s > en_buyuk:\n            en_buyuk = s\n    return en_buyuk\n`,
    bugHuntPrompt: 'Tüm elemanları negatif olan listelerde başlangıç değeri `0` hatalı sonuç veriyor.',
    solutionCode: `def en_buyuk_bul(sayilar):\n    en_buyuk = sayilar[0]\n    for s in sayilar:\n        if s > en_buyuk:\n            en_buyuk = s\n    return en_buyuk\n`,
    hints: [
      'Başlangıç değerini `0` yapmak yerine listenin ilk elemanı olan `sayilar[0]` seçin.',
      'Döngüde her elemanı `en_buyuk` ile karşılaştırın; büyükse güncelleyin.',
      'Tüm sayılar negatif olsa bile `sayilar[0]` ile başlamak doğru sonucu garanti eder.'
    ],
    tests: [
      { id: 't1', label: 'Pozitif liste', runnerCode: 'print(en_buyuk_bul([3, 19, 7, 2]))', expectedOutput: '19' },
      { id: 't2', label: 'Negatif liste', runnerCode: 'print(en_buyuk_bul([-12, -5, -30, -8]))', expectedOutput: '-5' },
      { id: 't3', label: 'Tek elemanlı', runnerCode: 'print(en_buyuk_bul([42]))', expectedOutput: '42' }
    ]
  },

  // ORTA (4)
  {
    id: 'py-05',
    code: 'PY-05',
    track: 'python',
    difficulty: 'orta',
    title: 'Sesli Harf Sayacı',
    curriculum: 'Lise Algoritma · Metin (String) İşleme',
    description:
      '`sesli_say(metin)` fonksiyonunu yazın. Verilen metindeki sesli harflerin (`a, e, ı, i, o, ö, u, ü` — büyük/küçük duyarsız) toplam sayısını döndürün.',
    starterCode: `def sesli_say(metin):\n    # Metindeki Turkce sesli harf sayisini dondurun\n    pass\n`,
    bugHuntCode: `def sesli_say(metin):\n    sesliler = "aeiou"\n    sayac = 0\n    for ch in metin:\n        if ch in sesliler:\n            sayac += 1\n    return sayac\n`,
    bugHuntPrompt: 'Büyük harfler ve Türkçe sesli harfler (`ı, ö, ü`) sayılmıyor.',
    solutionCode: `def sesli_say(metin):\n    sesliler = "aeıioöuüAEIİOÖUÜ"\n    sayac = 0\n    for ch in metin:\n        if ch in sesliler:\n            sayac += 1\n    return sayac\n`,
    hints: [
      'Hem küçük hem büyük Türkçe sesli harfleri kontrol kümesine ekleyin.',
      'Türkçe sesli harfler: `a, e, ı, i, o, ö, u, ü` ve büyük karşılıkları.',
      'Her karakter için `if ch in sesliler:` kontrolü yeterlidir.'
    ],
    tests: [
      { id: 't1', label: 'BozkırEdu', runnerCode: 'print(sesli_say("BozkırEdu"))', expectedOutput: '4' },
      { id: 't2', label: 'Üniversite', runnerCode: 'print(sesli_say("Üniversite"))', expectedOutput: '5' },
      { id: 't3', label: 'Sessiz metin', runnerCode: 'print(sesli_say("krt"))', expectedOutput: '0' }
    ]
  },
  {
    id: 'py-06',
    code: 'PY-06',
    track: 'python',
    difficulty: 'orta',
    title: 'Palindrom Kelime Kontrolü',
    curriculum: 'MTAL 10. Sınıf · String Dilimleme ve Mantık',
    description:
      '`palindrom_mu(metin)` fonksiyonunu yazın. Boşlukları yok sayarak ve büyük/küçük harf duyarsız biçimde metnin tersten okunuşuyla aynı olup olmadığını (`True`/`False`) döndürün.',
    starterCode: `def palindrom_mu(metin):\n    # Bosluklari temizleyip kucultun ve tersi ile karsilastirin\n    pass\n`,
    bugHuntCode: `def palindrom_mu(metin):\n    temiz = metin.lower()\n    return temiz == temiz[::-1]\n`,
    bugHuntPrompt: 'Kelime içindeki boşluklar temizlenmediği için cümle palindromları yanlış dönüyor.',
    solutionCode: `def palindrom_mu(metin):\n    temiz = metin.replace(" ", "").lower()\n    return temiz == temiz[::-1]\n`,
    hints: [
      'Önce `metin.replace(" ", "")` ile tüm boşlukları kaldırın.',
      'Ardından `.lower()` ile küçük harfe dönüştürün.',
      'Python’da bir metnin tersi `temiz[::-1]` ile alınır.'
    ],
    tests: [
      { id: 't1', label: 'Tek kelime', runnerCode: 'print(palindrom_mu("Kabak"))', expectedOutput: 'True' },
      { id: 't2', label: 'Boşluklu ifade', runnerCode: 'print(palindrom_mu("Ali papila"))', expectedOutput: 'True' },
      { id: 't3', label: 'Palindrom değil', runnerCode: 'print(palindrom_mu("Bozkir"))', expectedOutput: 'False' }
    ]
  },
  {
    id: 'py-07',
    code: 'PY-07',
    track: 'python',
    difficulty: 'orta',
    title: 'Faktöriyel Hesaplama',
    curriculum: 'MTAL 10. Sınıf · Fonksiyonlar ve Döngüler',
    description:
      '`faktoriyel(n)` fonksiyonunu yazın. `n >= 0` için `n!` değerini döndürmelidir (`0! = 1`).',
    starterCode: `def faktoriyel(n):\n    # n! degerini hesaplayin\n    pass\n`,
    bugHuntCode: `def faktoriyel(n):\n    sonuc = 0\n    for i in range(1, n + 1):\n        sonuc *= i\n    return sonuc\n`,
    bugHuntPrompt: 'Çarpma işleminin etkisiz elemanı yanlış başlatılmış; sonuç sürekli 0 çıkıyor.',
    solutionCode: `def faktoriyel(n):\n    sonuc = 1\n    for i in range(1, n + 1):\n        sonuc *= i\n    return sonuc\n`,
    hints: [
      'Çarpım akümülatörü `1` ile başlamalıdır (`0` ile başlarsa her çarpım 0 olur).',
      '`n == 0` durumunda `range(1, 1)` boş kalır ve `sonuc = 1` doğrudan döner.',
      '5! = 120 değerini test ederek kontrol edin.'
    ],
    tests: [
      { id: 't1', label: '0!', runnerCode: 'print(faktoriyel(0))', expectedOutput: '1' },
      { id: 't2', label: '5!', runnerCode: 'print(faktoriyel(5))', expectedOutput: '120' },
      { id: 't3', label: '7!', runnerCode: 'print(faktoriyel(7))', expectedOutput: '5040' }
    ]
  },
  {
    id: 'py-08',
    code: 'PY-08',
    track: 'python',
    difficulty: 'orta',
    title: 'Kelime Frekans Sözlüğü',
    curriculum: 'MTAL 10. Sınıf · Sözlükler (dict)',
    description:
      '`kelime_say(cumle)` fonksiyonunu yazın. Cümledeki her kelimenin (küçük harfe çevrilmiş) kaç kez geçtiğini bir sözlük olarak döndürün.',
    starterCode: `def kelime_say(cumle):\n    # Ornek: "kod ve kod" -> {'kod': 2, 've': 1}\n    pass\n`,
    bugHuntCode: `def kelime_say(cumle):\n    sonuc = {}\n    for k in cumle.lower().split():\n        sonuc[k] = 1\n    return sonuc\n`,
    bugHuntPrompt: 'Aynı kelime tekrar geldiğinde sayaç artmak yerine hep 1 olarak sıfırlanıyor.',
    solutionCode: `def kelime_say(cumle):\n    sonuc = {}\n    for k in cumle.lower().split():\n        sonuc[k] = sonuc.get(k, 0) + 1\n    return sonuc\n`,
    hints: [
      'Cümleyi `cumle.lower().split()` ile kelimelere ayırın.',
      'Bir anahtarın mevcut değerini güvenle okumak için `sonuc.get(k, 0)` kullanın.',
      'Her eşleşmede `sonuc[k] = sonuc.get(k, 0) + 1` yapın.'
    ],
    tests: [
      { id: 't1', label: 'Tekrarlı cümle', runnerCode: 'd = kelime_say("Kod ve kod yaz")\nprint(d["kod"], d["ve"], d["yaz"])', expectedOutput: '2 1 1' },
      { id: 't2', label: 'Büyük/küçük farkı', runnerCode: 'd = kelime_say("SQL sql Sql")\nprint(d["sql"])', expectedOutput: '3' }
    ]
  },

  // ZOR (4)
  {
    id: 'py-09',
    code: 'PY-09',
    track: 'python',
    difficulty: 'zor',
    title: 'Asal Sayı Üreteci',
    curriculum: 'Lise Algoritma · Asallık ve Optimizasyon',
    description:
      '`asallar(limit)` fonksiyonunu yazın. `2`’den `limit` değerine kadar (limit dahil) tüm asal sayıları liste halinde döndürün.',
    starterCode: `def asallar(limit):\n    # 2..limit arasindaki asal sayilari liste olarak dondurun\n    pass\n`,
    bugHuntCode: `def asallar(limit):\n    sonuc = []\n    for n in range(1, limit + 1):\n        asal = True\n        for b in range(2, n):\n            if n % b == 0:\n                asal = False\n                break\n        if asal:\n            sonuc.append(n)\n    return sonuc\n`,
    bugHuntPrompt: '`1` sayısı asal değildir ancak döngü başlangıcı yüzünden listeye ekleniyor.',
    solutionCode: `def asallar(limit):\n    sonuc = []\n    for n in range(2, limit + 1):\n        asal = True\n        for b in range(2, int(n ** 0.5) + 1):\n            if n % b == 0:\n                asal = False\n                break\n        if asal:\n            sonuc.append(n)\n    return sonuc\n`,
    hints: [
      'En küçük asal sayı `2`dir; dış döngüyü `range(2, limit + 1)` ile başlatın.',
      'Bölenleri `int(n ** 0.5) + 1` değerine kadar kontrol etmek yeterlidir.',
      'Herhangi bir bölen bulduğunuzda `asal = False` yapıp `break` ile çıkın.'
    ],
    tests: [
      { id: 't1', label: 'limit = 10', runnerCode: 'print(asallar(10))', expectedOutput: '[2, 3, 5, 7]' },
      { id: 't2', label: 'limit = 20', runnerCode: 'print(asallar(20))', expectedOutput: '[2, 3, 5, 7, 11, 13, 17, 19]' },
      { id: 't3', label: 'limit = 1', runnerCode: 'print(asallar(1))', expectedOutput: '[]' }
    ]
  },
  {
    id: 'py-10',
    code: 'PY-10',
    track: 'python',
    difficulty: 'zor',
    title: 'İkili Arama (Binary Search)',
    curriculum: 'MTAL 11. Sınıf · Arama Algoritmaları',
    description:
      'Sıralı `dizi` içinde `hedef` değerinin indeksini ikili arama ile bulan `ikili_arama(dizi, hedef)` fonksiyonunu yazın. Eleman yoksa `-1` döndürün.',
    starterCode: `def ikili_arama(dizi, hedef):\n    # sol, sag ve orta indeksleriyle arama yapin\n    pass\n`,
    bugHuntCode: `def ikili_arama(dizi, hedef):\n    sol = 0\n    sag = len(dizi) - 1\n    while sol < sag:\n        orta = (sol + sag) // 2\n        if dizi[orta] == hedef:\n            return orta\n        elif dizi[orta] < hedef:\n            sol = orta + 1\n        else:\n            sag = orta - 1\n    return -1\n`,
    bugHuntPrompt: '`while sol < sag` koşulu tek eleman kaldığında (veya tek elemanlı dizide) aramayı erken bitiriyor.',
    solutionCode: `def ikili_arama(dizi, hedef):\n    sol = 0\n    sag = len(dizi) - 1\n    while sol <= sag:\n        orta = (sol + sag) // 2\n        if dizi[orta] == hedef:\n            return orta\n        elif dizi[orta] < hedef:\n            sol = orta + 1\n        else:\n            sag = orta - 1\n    return -1\n`,
    hints: [
      'Aralık tek elemana indiğinde (`sol == sag`) o eleman da kontrol edilmelidir.',
      'Döngü koşulu `while sol <= sag:` olmalıdır.',
      'Hedef ortadan büyükse `sol = orta + 1`, küçükse `sag = orta - 1` yapın.'
    ],
    tests: [
      { id: 't1', label: 'Ortada eleman', runnerCode: 'print(ikili_arama([2, 5, 8, 12, 16, 23], 12))', expectedOutput: '3' },
      { id: 't2', label: 'Son eleman', runnerCode: 'print(ikili_arama([2, 5, 8, 12, 16, 23], 23))', expectedOutput: '5' },
      { id: 't3', label: 'Tek elemanlı dizi', runnerCode: 'print(ikili_arama([9], 9))', expectedOutput: '0' },
      { id: 't4', label: 'Olmayan eleman', runnerCode: 'print(ikili_arama([2, 5, 8, 12], 7))', expectedOutput: '-1' }
    ]
  },
  {
    id: 'py-11',
    code: 'PY-11',
    track: 'python',
    difficulty: 'zor',
    title: 'Parantez Dengeleyici (Stack)',
    curriculum: 'Lise Algoritma · Yığın (Stack) Veri Yapısı',
    description:
      '`parantez_dengeli_mi(ifade)` fonksiyonunu yazın. `()`, `[]`, `{}` parantezlerinin doğru açılıp kapatıldığını kontrol edip `True` veya `False` döndürün.',
    starterCode: `def parantez_dengeli_mi(ifade):\n    # Liste ile yigin (stack) mantigini kullanin\n    pass\n`,
    bugHuntCode: `def parantez_dengeli_mi(ifade):\n    yigin = []\n    eslesme = {')': '(', ']': '[', '}': '{'}\n    for ch in ifade:\n        if ch in "([{":\n            yigin.append(ch)\n        elif ch in eslesme:\n            if len(yigin) == 0 or yigin.pop() != eslesme[ch]:\n                return False\n    return True\n`,
    bugHuntPrompt: 'Döngü bittiğinde yığında hâlâ kapanmamış açılış parantezleri kalmış olabilir.',
    solutionCode: `def parantez_dengeli_mi(ifade):\n    yigin = []\n    eslesme = {')': '(', ']': '[', '}': '{'}\n    for ch in ifade:\n        if ch in "([{":\n            yigin.append(ch)\n        elif ch in eslesme:\n            if len(yigin) == 0 or yigin.pop() != eslesme[ch]:\n                return False\n    return len(yigin) == 0\n`,
    hints: [
      'Açılış parantezlerini listeye `.append()` ile ekleyin.',
      'Kapanış parantezi geldiğinde yığın boşsa veya `.pop()` edilen değer eşleşmiyorsa `False` dönün.',
      'Sonunda `return len(yigin) == 0` yazarak tüm açılanların kapandığını doğrulayın.'
    ],
    tests: [
      { id: 't1', label: 'Dengeli ifade', runnerCode: 'print(parantez_dengeli_mi("([{}])"))', expectedOutput: 'True' },
      { id: 't2', label: 'Yanlış kapanış', runnerCode: 'print(parantez_dengeli_mi("([)]"))', expectedOutput: 'False' },
      { id: 't3', label: 'Kapanmamış parantez', runnerCode: 'print(parantez_dengeli_mi("(([]"))', expectedOutput: 'False' }
    ]
  },
  {
    id: 'py-12',
    code: 'PY-12',
    track: 'python',
    difficulty: 'zor',
    title: 'İki Sayı Toplamı (Two Sum)',
    curriculum: 'Lise Algoritma · Sözlükle Hızlı Arama O(n)',
    description:
      '`iki_toplam(sayilar, hedef)` fonksiyonunu yazın. Toplamı `hedef` olan iki elemanın indekslerini `[i, j]` (`i < j`) biçiminde döndürün.',
    starterCode: `def iki_toplam(sayilar, hedef):\n    # Toplami hedef eden iki indeksi [i, j] dondurun\n    pass\n`,
    bugHuntCode: `def iki_toplam(sayilar, hedef):\n    gorulen = {}\n    for i, s in enumerate(sayilar):\n        fark = hedef - s\n        gorulen[s] = i\n        if fark in gorulen:\n            return [gorulen[fark], i]\n    return []\n`,
    bugHuntPrompt: 'Eleman sözlüğe kontrolden ÖNCE eklendiği için aynı eleman kendisiyle eşleşebiliyor (örneğin hedef=6 iken tek bir 3).',
    solutionCode: `def iki_toplam(sayilar, hedef):\n    gorulen = {}\n    for i, s in enumerate(sayilar):\n        fark = hedef - s\n        if fark in gorulen:\n            return [gorulen[fark], i]\n        gorulen[s] = i\n    return []\n`,
    hints: [
      'Her sayı `s` için aranan tamamlayıcı değer `fark = hedef - s` olur.',
      'Önce `if fark in gorulen:` kontrolünü yapın; sonra `gorulen[s] = i` kaydedin.',
      'Böylece aynı indeks iki kez kullanılmaz ve zaman karmaşıklığı O(n) olur.'
    ],
    tests: [
      { id: 't1', label: 'Temel dizi', runnerCode: 'print(iki_toplam([2, 7, 11, 15], 9))', expectedOutput: '[0, 1]' },
      { id: 't2', label: 'Tekrarlı yarım değer', runnerCode: 'print(iki_toplam([3, 2, 4], 6))', expectedOutput: '[1, 2]' },
      { id: 't3', label: 'İki aynı eleman', runnerCode: 'print(iki_toplam([3, 3], 6))', expectedOutput: '[0, 1]' }
    ]
  }
];
