# ALL SERULA

[Uygulama merkezi](https://all-serula.m93hasan.workers.dev/) Cloudflare üzerinde `all-serula` Worker’ı (giriş modülü `portal.js`, metin modülü `index.html`) ile yayınlanır.

| Yol | Mevcut durum |
| --- | --- |
| `/` | Uygulama kataloğu ve arama |
| `/nesting` | Nesting proje kartı, uygulama `serula.site` üzerinden açılır |
| `/nesting-pc` | GitHub sürüm bağlantısı, dosya erişimi doğrulama bekliyor |
| `/seslen` | Test ortamı ve Android TV test sürümü bağlantısı |
| `/browser` | Android TV tarayıcısı için test APK bağlantısı, gerçek cihaz doğrulaması bekliyor |

Portal, `M93hasan` hesabındaki açık GitHub depolarını `/api/serula-projects` üzerinden keşfeder. Worker başarılı sonuçları 55 saniye önbelleğe alır. Katalog açık sekmelerde dakikada bir ve sekmeye dönüldüğünde yenilenir. Uygulamaların derlenmesi, test edilmesi ve katalog yolu üzerinden yayınlanması ayrı entegrasyon çalışmalarıdır.

## Üretim doğrulaması

Cloudflare Pages dağıtım geçmişinde üretim dalını, commit kimliğini ve dağıtım sonucunu kontrol edin. Proje kartı, indirme bağlantısı ve uygulamanın gerçek çalışma akışını ayrı ayrı test edin.

Ortak hesaplar, proje erişim yetkileri, merkezi yönetici paneli ve mevcut veri tabanı bağlantıları yol haritasındadır. Test APK’ları, gerçek cihaz doğrulaması tamamlanana kadar test olarak etiketlenir. Gizli değerleri Cloudflare üzerinde yönetin.
