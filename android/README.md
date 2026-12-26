# Приложение для Google Play

Оболочка Trusted Web Activity: открывает https://sukrievmusa-hash.github.io/kuhni-viz/ в Chrome на весь экран. Правки сайта видны в приложении сразу, новая сборка нужна только при смене значка, названия или требований Google.

Пакет `kz.kuhni3d.app`. Ключа и пароля в репозитории нет.

```
export KUHNI_KEYSTORE=/путь/kuhni-upload.keystore KUHNI_KEYSTORE_PASS=…
gradle bundleRelease   # app/build/outputs/bundle/release/app-release.aab
```

Перед каждой новой загрузкой увеличить `versionCode` в `app/build.gradle`. `sdk.dir` задать в `local.properties`.

Чтобы не было адресной строки, в корне домена нужен `https://sukrievmusa-hash.github.io/.well-known/assetlinks.json` с отпечатками ключа загрузки и ключа подписи из Play Console.
