/**
 * ============================================================
 * FILE: App.js
 * TOPIK: Entry Point Utama — Navigasi Tab & Transisi Layar
 * ============================================================
 *
 * File ini adalah "pintu masuk" utama aplikasi. Tugasnya:
 *  1. Membungkus aplikasi dengan SafeAreaProvider agar UI aman dari
 *     notch / status bar / navigation bar di berbagai perangkat.
 *  2. Menyediakan navigasi antar 3 topik materi lewat Tab Bar kustom.
 *  3. Memberikan animasi transisi Fade Out → Fade In saat berpindah tab.
 *
 * KONSEP YANG DIPELAJARI DI FILE INI:
 * ┌─────────────────────────────────────────────────────────────┐
 * │  SafeAreaProvider & SafeAreaView → area aman layar modern   │
 * │  Data-driven UI (TABS array)     → render tab dari konfigurasi│
 * │  Animated.timing callback        → animasi berantai (out→in)│
 * │  Conditional rendering (&&)      → tampilkan konten tab aktif│
 * └─────────────────────────────────────────────────────────────┘
 */

import { StatusBar } from 'expo-status-bar';
import React, { useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

/**
 * ⚠️ CATATAN PENTING: SafeAreaView
 * ─────────────────────────────────────────────────────────────
 * Selalu gunakan SafeAreaProvider + SafeAreaView dari library
 * 'react-native-safe-area-context', BUKAN dari 'react-native'.
 *
 * Mengapa?
 *  - SafeAreaView bawaan 'react-native' sudah deprecated dan
 *    hanya bekerja optimal di iOS saja.
 *  - 'react-native-safe-area-context' mendukung iOS & Android
 *    secara konsisten (menghindari overlap dengan status bar / poni).
 */
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import AnimatedAPIDemo from './components/AnimatedAPIDemo';
import GestureDemo from './components/GestureDemo';
import MicroInteractionDemo from './components/MicroInteractionDemo';

// ============================================================
// KONFIGURASI TAB (Data-Driven UI)
// ============================================================

/**
 * Menyimpan daftar tab dalam array objek agar lebih rapi dan mudah
 * ditambah/diubah tanpa harus menduplikasi kode JSX tombol tab.
 *
 * Setiap tab memiliki:
 *  - key     → ID unik tab ('animated' | 'gesture' | 'micro')
 *  - icon    → emoji sebagai ikon visual
 *  - label   → teks label tab (\n untuk baris baru)
 *  - color   → warna aksen utama saat tab aktif
 *  - bgColor → warna latar lembut saat tab aktif
 */
const TABS = [
  {
    key: 'animated',
    icon: '🎞️',
    label: 'Animated\nAPI Dasar',
    color: '#1565C0',
    bgColor: '#E3F2FD',
  },
  {
    key: 'gesture',
    icon: '👆',
    label: 'Gesture\nHandling',
    color: '#6A1B9A',
    bgColor: '#F3E5F5',
  },
  {
    key: 'micro',
    icon: '✨',
    label: 'Micro-\nInteractions',
    color: '#E65100',
    bgColor: '#FBE9E7',
  },
];

// ============================================================
// KOMPONEN TAB BAR
// ============================================================

/**
 * TabBar: Menampilkan 3 tombol tab di bawah header.
 *
 * @param {string}   activeTab   - Key dari tab yang sedang aktif
 * @param {function} onTabPress  - Callback saat salah satu tab ditekan
 */
const TabBar = ({ activeTab, onTabPress }) => {
  /**
   * indicatorAnim menyimpan indeks tab aktif (0, 1, atau 2)
   * sebagai Animated.Value untuk keperluan animasi indikator.
   */
  const indicatorAnim = useRef(new Animated.Value(0)).current;

  const handlePress = (key, index) => {
    Animated.spring(indicatorAnim, {
      toValue: index,
      useNativeDriver: false,
      bounciness: 6,
      speed: 20,
    }).start();

    // Beri tahu komponen induk (App) bahwa tab berubah
    onTabPress(key);
  };

  return (
    <View style={tabStyles.container}>
      {TABS.map((tab, index) => {
        const isActive = activeTab === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            // Jika aktif, beri warna latar lembut sesuai tema tab
            style={[tabStyles.tab, isActive && { backgroundColor: tab.bgColor }]}
            onPress={() => handlePress(tab.key, index)}
            activeOpacity={0.7}
          >
            <Text style={tabStyles.tabIcon}>{tab.icon}</Text>
            <Text
              style={[
                tabStyles.tabLabel,
                isActive && { color: tab.color, fontWeight: '800' },
              ]}
              numberOfLines={2}
            >
              {tab.label}
            </Text>

            {/* Titik indikator kecil hanya muncul di tab yang aktif */}
            {isActive && (
              <View style={[tabStyles.activeDot, { backgroundColor: tab.color }]} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

// ============================================================
// KOMPONEN INFO HEADER SEKSI
// ============================================================

/**
 * SectionHeader: Kartu ringkasan materi di bagian atas tiap tab.
 * Membantu mahasiswa memahami apa saja yang sedang didemonstrasikan
 * pada tab yang sedang dibuka.
 */
const SectionHeader = ({ tab }) => (
  <View
    style={[
      sectionStyles.card,
      { borderLeftColor: tab.color, backgroundColor: tab.bgColor },
    ]}
  >
    <Text style={sectionStyles.icon}>{tab.icon}</Text>
    <View style={{ flex: 1 }}>
      <Text style={[sectionStyles.title, { color: tab.color }]}>
        Topik {TABS.findIndex((t) => t.key === tab.key) + 1}:{' '}
        {tab.label.replace('\n', ' ')}
      </Text>

      {/* Tampilkan deskripsi sesuai key tab yang aktif */}
      {tab.key === 'animated' && (
        <Text style={sectionStyles.desc}>
          Pelajari primitif animasi React Native:{' '}
          <Text style={sectionStyles.code}>Animated.timing</Text>,{' '}
          <Text style={sectionStyles.code}>spring</Text>,{' '}
          <Text style={sectionStyles.code}>loop</Text>,{' '}
          <Text style={sectionStyles.code}>sequence</Text>,{' '}
          <Text style={sectionStyles.code}>parallel</Text>, dan{' '}
          <Text style={sectionStyles.code}>interpolate</Text>.
        </Text>
      )}
      {tab.key === 'gesture' && (
        <Text style={sectionStyles.desc}>
          Gunakan <Text style={sectionStyles.code}>PanResponder</Text> untuk
          mendeteksi gesture drag 2D, swipe, dan long press dengan feedback animasi.
        </Text>
      )}
      {tab.key === 'micro' && (
        <Text style={sectionStyles.desc}>
          Efek kecil yang membuat UI terasa hidup: like button, toggle switch,
          submit state, dan swipe-to-delete.
        </Text>
      )}
    </View>
  </View>
);

// ============================================================
// KOMPONEN UTAMA (APP)
// ============================================================

export default function App() {
  /**
   * activeTab → menyimpan key tab yang sedang ditampilkan.
   * Default: 'animated' (Tab 1).
   */
  const [activeTab, setActiveTab] = useState('animated');

  /**
   * fadeAnim → mengontrol opacity konten utama saat berpindah tab.
   * Nilai awal: 1 (terlihat penuh).
   */
  const fadeAnim = useRef(new Animated.Value(1)).current;

  /**
   * handleTabPress(key)
   * ─────────────────────────────────────────────────────────
   * Menerapkan transisi halus saat berpindah tab (micro-interaction):
   *   1. Fade Out konten lama (opacity 1 → 0 dalam 150ms)
   *   2. Di dalam callback .start(), ubah state activeTab ke tab baru
   *   3. Langsung jalankan Fade In konten baru (opacity 0 → 1 dalam 250ms)
   *
   * Pola callback ini memastikan konten baru muncul setelah konten lama
   * selesai memudar, sehingga pergantian layar tidak terasa "kasar".
   */
  const handleTabPress = (key) => {
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 150,
      useNativeDriver: true, // true karena hanya mengubah opacity
    }).start(() => {
      setActiveTab(key);
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }).start();
    });
  };

  // Ambil data lengkap dari tab yang sedang aktif
  const activeTabData = TABS.find((t) => t.key === activeTab);

  return (
    // SafeAreaProvider WAJIB membungkus root aplikasi agar SafeAreaView bekerja
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        {/* StatusBar style="light" agar ikon jam/baterai berwarna putih di atas header biru */}
        <StatusBar style="light" />

        {/* ─── Header Aplikasi ─── */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>✨ AnimasiApp</Text>
          <Text style={styles.headerSub}>Pertemuan 12 — Animasi & Interaksi</Text>
        </View>

        {/* ─── Navigasi Tab Bar ─── */}
        <TabBar activeTab={activeTab} onTabPress={handleTabPress} />

        {/* ─── Area Konten Tab (memudar saat berganti tab) ─── */}
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scroll}
          >
            {/* Ringkasan materi topik aktif */}
            <SectionHeader tab={activeTabData} />

            {/* Conditional rendering: hanya render komponen milik tab aktif */}
            {activeTab === 'animated' && <AnimatedAPIDemo />}
            {activeTab === 'gesture' && <GestureDemo />}
            {activeTab === 'micro' && <MicroInteractionDemo />}

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>
                🎓 Pemrograman Mobile 1 — Pertemuan 12
              </Text>
            </View>
          </ScrollView>
        </Animated.View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// ============================================================
// STYLES
// ============================================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },
  header: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  headerSub: {
    fontSize: 12,
    color: '#90CAF9',
    marginTop: 2,
  },
  content: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 11,
    color: '#BDBDBD',
  },
});

const tabStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 0,
    gap: 3,
  },
  tabIcon: {
    fontSize: 20,
  },
  tabLabel: {
    fontSize: 10,
    textAlign: 'center',
    color: '#9E9E9E',
    fontWeight: '600',
    lineHeight: 13,
  },
  activeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 2,
  },
});

const sectionStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderLeftWidth: 4,
    gap: 10,
    alignItems: 'flex-start',
  },
  icon: {
    fontSize: 28,
    marginTop: 2,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },
  desc: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
  },
  code: {
    fontFamily: 'monospace',
    fontWeight: '700',
    color: '#1565C0',
  },
});
