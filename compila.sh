#!/bin/bash
# Compila e firma l'APK. Uso: KEY=handpan.jks PASS=file-password ./compila.sh 1 1.0
# Strumenti (Ubuntu): apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23 default-jdk
set -euo pipefail
cd "$(dirname "$0")"; CODE=$1; NAME=$2; J=/usr/lib/android-sdk/platforms/android-23/android.jar; B=build; rm -rf $B; mkdir -p $B/gen $B/cls $B/stub
aapt package -f -m -J $B/gen -M AndroidManifest.xml -S res -A assets -I $J -F $B/base.apk -0 arsc -0 woff2 --min-sdk-version 24 --target-sdk-version 34 --version-code "$CODE" --version-name "$NAME"
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath $J -d $B/stub $(find stub -name '*.java')
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath $J:$B/stub -d $B/cls $(find java $B/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/cls
(cd $B && aapt add base.apk classes.dex >/dev/null)
zipalign -f -p 4 $B/base.apk $B/al.apk
apksigner sign --ks "$KEY" --ks-pass file:"$PASS" --min-sdk-version 24 --out handpan.apk $B/al.apk
rm -f handpan.apk.idsig; rm -rf $B; ls -la handpan.apk
