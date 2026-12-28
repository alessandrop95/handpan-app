#!/bin/bash
# Compila e firma l'APK. Uso: KEY=handpan.jks PASS=file-password ANDROID_JAR=android-33/android.jar ./compila.sh 1 1.0
# Strumenti (Ubuntu): apt install aapt apksigner zipalign dalvik-exchange default-jdk; android.jar è quello della piattaforma 33 (serve solo per compilare)
set -euo pipefail
cd "$(dirname "$0")"; CODE=$1; NAME=$2; J=${ANDROID_JAR:?manca android.jar della piattaforma 33}; B=build; rm -rf $B; mkdir -p $B/gen $B/cls
aapt package -f -m -J $B/gen -M AndroidManifest.xml -S res -A assets -I "$J" -F $B/base.apk -0 arsc -0 woff2 --min-sdk-version 24 --target-sdk-version 36 --version-code "$CODE" --version-name "$NAME"
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$J" -d $B/cls $(find java $B/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=$B/classes.dex $B/cls
(cd $B && aapt add base.apk classes.dex >/dev/null)
zipalign -f -p 4 $B/base.apk $B/al.apk
apksigner sign --ks "$KEY" --ks-pass file:"$PASS" --min-sdk-version 24 --out handpan.apk $B/al.apk
rm -f handpan.apk.idsig; rm -rf $B
# Permessi ammessi. Mai quello per installare altre app: Google Play Protect lo considera tipico dei programmi dannosi
P=$(aapt dump permissions handpan.apk 2>/dev/null | grep -oE "android\.permission\.[A-Z_]+" | sort -u | tr '\n' ' ')
[ "$P" = "android.permission.INTERNET android.permission.MODIFY_AUDIO_SETTINGS android.permission.RECORD_AUDIO " ] || { echo "Permessi inattesi: $P"; rm -f handpan.apk; exit 1; }
ls -la handpan.apk
