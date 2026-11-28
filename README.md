# ALL SERULA

[Uygulama merkezi](https://serula.pages.dev/) Cloudflare Pages üzerinden yayınlanır. `M93hasan/all-serula` deposunun `main` dalına gönderilen değişiklikler üretim dağıtımını tetikler.

| Yol | Mevcut durum |
| --- | --- |
| `/` | Uygulama kataloğu ve arama |
| `/nesting` | Nesting proje kartı, uygulama `serula.site` üzerinden açılır |
| `/nesting-pc` | GitHub sürüm bağlantısı, dosya erişimi doğrulama bekliyor |
| `/seslen` | Test ortamı ve Android TV test sürümü bağlantısı |
| `/browser` | Android TV tarayıcısı için test APK bağlantısı, gerçek cihaz doğrulaması bekliyor |

Portal, `M93hasan` hesabındaki herkese açık ve arşivlenmemiş kaynak depoları GitHub API üzerinden tarayıcıda keşfeder. Yeni kartlar otomatik görünür. Uygulamaların derlenmesi, test edilmesi ve katalog yolu üzerinden yayınlanması ayrı entegrasyon çalışmalarıdır.

## Üretim doğrulaması

Cloudflare Pages dağıtım geçmişinde üretim dalını, commit kimliğini ve dağıtım sonucunu kontrol edin. Proje kartı, indirme bağlantısı ve uygulamanın gerçek çalışma akışını ayrı ayrı test edin.

Ortak hesaplar, proje erişim yetkileri, merkezi yönetici paneli ve mevcut veri tabanı bağlantıları yol haritasındadır. Test APK’ları, gerçek cihaz doğrulaması tamamlanana kadar test olarak etiketlenir. Gizli değerleri Cloudflare üzerinde yönetin.
