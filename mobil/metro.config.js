// Metro, uygulamanın kodunu paketleyen araçtır.
// Web sitesiyle ORTAK kullanılan dosyalar (../src/js: planlayıcı, sınav listeleri, depolama)
// mobil/ klasörünün dışında durduğu için Metro'ya "bu klasörü de izle" diyoruz.
// Böylece sınav tarihi veya konu listesi tek yerde düzeltilir; site ve uygulama birlikte güncellenir.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '..', 'src', 'js')];

module.exports = config;
