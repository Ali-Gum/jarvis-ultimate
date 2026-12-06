J.A.R.V.I.S. Ultimate — Android kurulumu

İÇERİK
- index.html, style.css, app.js: uygulama arayüzü ve işlevleri
- manifest.webmanifest, icon.svg: ana ekrana yüklenebilir PWA tanımı ve simge
- sw.js: temel çevrimdışı kabuk

ÖZELLİKLER
- Türkçe yazılı komutlar ve desteklenen Chrome sürümlerinde sesli komut
- Cihazda Türkçe ses varsa metin okuma
- Saat ve tarih
- Yerel not defteri ve görev listesi (localStorage)
- Sayfa açıkken çalışan zamanlayıcı
- Open-Meteo ile şehir hava durumu
- Google, YouTube, Haritalar, Gmail, Takvim ve ChatGPT kısayolları

KURULUM
1. Bu ZIP'i çıkarın.
2. İçindeki TÜM dosyaları (index.html, style.css, app.js, manifest.webmanifest, icon.svg, sw.js) aynı klasör yapısını koruyarak HTTPS destekleyen statik barındırmaya yükleyin.
3. HTTPS adresini Android Chrome'da açın.
4. Chrome menüsü > Ana ekrana ekle / Uygulamayı yükle.
5. Chrome için mikrofon izni verin. Uygulama sayfasındaki J düğmesine dokunarak sesli komutu deneyin.

ÖNEMLİ SINIRLAR
- Bu sürüm bağımsız GPT sohbeti yapmaz ve API anahtarı kullanmaz. Bilinmeyen sorularda ChatGPT kısayolunu kullanın.
- Mikrofon için HTTPS ve Chrome/Android Web Speech API desteği gerekir. Ses tanıma her cihaz/sürümde garanti değildir.
- Android tarayıcıları arka planda sürekli dinleme veya diğer uygulamaları gizlice kontrol etme izni vermez.
- Zamanlayıcı sayfa açıkken çalışır; tarayıcı kapatılırsa bildirim garantisi yoktur.
- Notlar ve görevler bu tarayıcı profilinde saklanır; tarayıcı verileri temizlenirse silinebilir.
