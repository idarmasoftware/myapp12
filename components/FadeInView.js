/**
 * ============================================================
 * FILE: FadeInView.js
 * TOPIK: Komponen Reusable untuk Animasi Fade In
 * ============================================================
 *
 * FadeInView adalah komponen WRAPPER (pembungkus) yang menambahkan
 * efek fade in secara otomatis ke konten apapun yang diletakkan di dalamnya.
 *
 * KONSEP YANG DIPELAJARI:
 * ┌───────────────────────────────────────────────────────────┐
 * │  Reusable Component  → komponen yang bisa dipakai ulang  │
 * │  useRef              → menyimpan nilai tanpa re-render    │
 * │  useEffect           → menjalankan kode saat mount        │
 * │  Animated.timing     → animasi berbasis waktu             │
 * │  useNativeDriver     → menggunakan thread native          │
 * └───────────────────────────────────────────────────────────┘
 *
 * CARA PAKAI:
 *   <FadeInView duration={800} delay={200}>
 *     <Text>Konten ini akan fade in!</Text>
 *   </FadeInView>
 */

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';

/**
 * Props (parameter) komponen FadeInView:
 * @param {React.ReactNode} children  - Konten yang dibungkus (apapun yang ada di dalam tag)
 * @param {number} [duration=800]     - Lama animasi fade in dalam milidetik (default: 800ms)
 * @param {number} [delay=0]          - Jeda sebelum animasi dimulai dalam ms (default: 0)
 * @param {object} [style]            - Style CSS tambahan untuk Animated.View wrapper
 *
 * Tanda [] pada JSDoc berarti parameter tersebut OPSIONAL (tidak wajib diisi).
 */
const FadeInView = ({ children, duration = 800, delay = 0, style }) => {
  /**
   * useRef(new Animated.Value(0))
   * ─────────────────────────────────────────────────────────────
   * Membuat "wadah nilai animasi" dengan nilai awal 0 (transparan).
   *
   * Kenapa useRef dan bukan useState?
   *   - useState → setiap perubahan nilai menyebabkan RE-RENDER komponen
   *   - useRef   → nilai bisa berubah tanpa menyebabkan re-render
   *
   * Animated.Value sudah punya mekanisme sendiri untuk memperbarui UI
   * tanpa memerlukan re-render React, sehingga useRef adalah pilihan tepat.
   *
   * .current → cara mengakses nilai yang disimpan di useRef
   */
  const fadeAnim = useRef(new Animated.Value(0)).current;

  /**
   * useEffect(() => { ... }, [dependencies])
   * ─────────────────────────────────────────────────────────────
   * Hook yang menjalankan kode "efek samping" setelah render.
   *
   * Array dependencies [fadeAnim, duration, delay]:
   *   - Efek akan berjalan ulang jika salah satu nilai ini berubah
   *   - [] (array kosong) → hanya berjalan SEKALI saat komponen muncul (mount)
   *
   * Di sini kita memasukkan fadeAnim, duration, delay karena digunakan
   * di dalam efek. Ini praktik React yang baik (exhaustive-deps rule).
   *
   * Efek berjalan SETELAH komponen selesai ditampilkan ke layar,
   * sehingga kita bisa langsung mulai animasi.
   */
  useEffect(() => {
    /**
     * Animated.timing(nilaiAnimasi, konfigurasi)
     * ─────────────────────────────────────────────────────────────
     * Menganimasi fadeAnim dari nilai saat ini (0) → toValue (1)
     * dalam rentang waktu 'duration' milidetik, setelah 'delay' ms.
     *
     * Konfigurasi:
     *   toValue        → nilai akhir yang ingin dicapai (1 = penuh terlihat)
     *   duration       → berapa lama animasi berjalan
     *   delay          → jeda sebelum animasi dimulai
     *   useNativeDriver: true
     *     → animasi dijalankan di native thread (UI thread), bukan JS thread
     *     → Lebih halus karena tidak terganggu oleh logika JavaScript
     *     → HANYA tersedia untuk: opacity, transform (translate, scale, rotate)
     *     → TIDAK tersedia untuk: width, height, backgroundColor, color, dsb.
     */
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: duration,
      delay: delay,
      useNativeDriver: true,
    }).start();
    // .start() tanpa callback karena tidak perlu aksi setelah animasi selesai
  }, [fadeAnim, duration, delay]);

  /**
   * Animated.View
   * ─────────────────────────────────────────────────────────────
   * Versi "animatable" dari View. WAJIB digunakan ketika kamu
   * mau menerapkan Animated.Value ke style sebuah elemen.
   *
   * Style array [styles.container, style, { opacity: fadeAnim }]:
   *   - styles.container → style default (flex: 1)
   *   - style            → style dari prop (bisa override default)
   *   - { opacity: fadeAnim } → opacity dikontrol oleh nilai animasi
   *
   * Urutan dalam array penting: style yang terakhir akan meng-override
   * style yang sebelumnya jika ada properti yang sama.
   *
   * {children} → merender semua konten yang diletakkan di dalam tag
   * <FadeInView>konten ini</FadeInView>
   */
  return (
    <Animated.View style={[styles.container, style, { opacity: fadeAnim }]}>
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1, // mengisi ruang yang tersedia secara vertikal
  },
});

export default FadeInView;
