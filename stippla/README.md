# Stippla Folio

Stippla Folio, **Stippla Studio** ailesinin PDF uygulamasıdır. [Open PDF Studio](https://github.com/OpenAEC-Foundation/open-pdf-studio) (OpenAEC Foundation, LGPL-3.0-or-later) projesinin bir çatalıdır (fork); upstream'in lisansı ve telif bildirimleri korunur.

## Bu klasör

- `brand.json` — marka değerleri: uygulama adı, aile adı, Tauri identifier, depo ve upstream bilgileri, Türkçe ek eşlemeleri.
- `rebrand.mjs` — `brand.json`'u okuyup upstream adını ve bağlantılarını değiştirir: dil dosyaları, Hakkında penceresi, pencere başlıkları ve `tauri.conf.json`. Idempotent'tir; ikinci çalıştırma 0 dosya değiştirir.

## Upstream'i güncellemek

Her `git fetch upstream && git merge upstream/main` sonrasında repo kökünden şunu çalıştırın:

```
node stippla/rebrand.mjs
```

Sonra değişiklikleri kontrol edip commit edin.
