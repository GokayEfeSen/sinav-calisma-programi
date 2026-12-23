// Uygulamanın giriş noktası.
// 1) Kayıt deposunu kur (web sitesiyle ortak depolama.js "localStorage" kullanır).
// 2) Android'de ana ekran widget'ının arka plan görevini kaydet.
// 3) Ekranları expo-router'a bırak.
import 'expo-sqlite/localStorage/install';
import { Platform } from 'react-native';
import 'expo-router/entry';

if (Platform.OS === 'android') {
  const { registerWidgetTaskHandler } = require('react-native-android-widget');
  const { androidWidgetGorevi } = require('./src/widget/androidGorevi');
  registerWidgetTaskHandler(androidWidgetGorevi);
}
