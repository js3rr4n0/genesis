#!/bin/sh
# Compila el APK sin Gradle. Necesita: JDK, aapt, dalvik-exchange (dx), zipalign, apksigner y un android.jar.
# En Debian/Ubuntu: apt install default-jdk-headless aapt dalvik-exchange zipalign apksigner libandroid-23-java
set -e
cd "$(dirname "$0")"
JAR=${ANDROID_JAR:-/usr/lib/android-sdk/platforms/android-23/android.jar}
KEY=${KEYSTORE:-genesis.keystore}; PASS=${KEYSTORE_PASS:-genesis}
[ -f ../dist/index.html ] || { echo "Primero corré: npm run build"; exit 1; }
rm -rf build && mkdir -p build/classes assets
cp ../dist/index.html assets/index.html
aapt package -f -M AndroidManifest.xml -S res -A assets -I "$JAR" -0 arsc --min-sdk-version 24 --target-sdk-version 34 -F build/base.apk
javac --release 8 -Xlint:-options -nowarn -cp "$JAR" -d build/classes $(find src -name '*.java')
dalvik-exchange --dex --output=build/classes.dex build/classes
(cd build && aapt add base.apk classes.dex >/dev/null)
zipalign -f -p 4 build/base.apk build/aligned.apk
[ -f "$KEY" ] || keytool -genkeypair -keystore "$KEY" -storepass "$PASS" -keypass "$PASS" -alias genesis -keyalg RSA -keysize 2048 -validity 20000 -dname "CN=Genesis"
apksigner sign --ks "$KEY" --ks-pass "pass:$PASS" --key-pass "pass:$PASS" --min-sdk-version 24 --v1-signing-enabled true --v2-signing-enabled true --out ../dist/Genesis.apk build/aligned.apk
rm -f ../dist/Genesis.apk.idsig
echo "Listo: dist/Genesis.apk"
