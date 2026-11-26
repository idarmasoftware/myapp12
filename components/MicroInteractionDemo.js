/**
 * ============================================================
 * FILE: MicroInteractionDemo.js
 * TOPIK: UX Micro-interactions
 * ============================================================
 *
 * Micro-interaction adalah efek animasi kecil yang:
 *   ✅ Memberikan UMPAN BALIK (feedback) pada aksi pengguna
 *   ✅ Membuat UI terasa lebih RESPONSIF dan HIDUP
 *   ✅ Memandu perhatian pengguna ke perubahan state
 *   ✅ Meningkatkan UX (User Experience) secara keseluruhan
 *
 * Prinsip dasar micro-interaction yang baik:
 *   - Cepat (< 400ms) agar tidak terasa lambat
 *   - Proporsional (tidak berlebihan)
 *   - Bermakna (berkaitan dengan aksi yang dilakukan)
 *   - Konsisten (gaya yang sama di seluruh aplikasi)
 *
 * DEMO DI FILE INI:
 * ┌──────────────────────────────────────────────────────────────┐
 * │  A. LikeButton     → scale bounce + perubahan warna         │
 * │  B. AnimatedToggle → spring posisi knob + fade warna track  │
 * │  C. SubmitButton   → 3 state: idle → loading → success      │
 * │  D. CardList       → swipe delete + fade out + collapse      │
 * └──────────────────────────────────────────────────────────────┘
 */

import React, { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import CardList from './CardList';
import LikeButton from './LikeButton';

// ============================================================
// BAGIAN B: Animated Toggle Switch
// ============================================================

const AnimatedToggle = () => {
  /**
   * isOn → state boolean untuk mengetahui posisi toggle (nyala/mati)
   *
   * posAnim → mengontrol posisi horizontal knob (bulatan putih)
   *   0 = posisi kiri (OFF)
   *   1 = posisi kanan (ON)
   *   → diinterpolasikan menjadi: 2px (kiri) → 26px (kanan)
   *
   * bgAnim → mengontrol perubahan warna background track
   *   0 = abu-abu (OFF)
   *   1 = hijau (ON)
   */
  const [isOn, setIsOn] = useState(false);
  const posAnim = useRef(new Animated.Value(0)).current;
  const bgAnim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const next = !isOn;
    setIsOn(next);

    /**
     * Animated.parallel untuk dua animasi bersamaan:
     *   1. Spring → posisi knob bergerak kiri ↔ kanan
     *   2. Timing → warna background berubah abu → hijau (atau sebaliknya)
     *
     * Mengapa spring untuk posisi, timing untuk warna?
     *   - Spring membuat gerakan knob terasa "fisik" dan bouncy → natural
     *   - Timing untuk warna lebih cocok karena perubahan warna yang
     *     "memantul" akan terlihat aneh dan membingungkan
     */
    Animated.parallel([
      Animated.spring(posAnim, {
        toValue: next ? 1 : 0,
        useNativeDriver: false, // false karena kita akan interpolasi ke angka px
        bounciness: 12,         // sedikit memantul agar terasa "klik"
        speed: 20,
      }),
      Animated.timing(bgAnim, {
        toValue: next ? 1 : 0,
        duration: 250,          // warna berubah sedikit lebih cepat dari posisi
        useNativeDriver: false, // false karena backgroundColor tidak didukung native
      }),
    ]).start();
  };

  /**
   * Interpolasi posisi knob:
   *   posAnim = 0 → knob di 2px dari kiri (posisi OFF)
   *   posAnim = 1 → knob di 26px dari kiri (posisi ON)
   *
   * Mengapa 2 dan 26? Karena padding track = 2px,
   * dan lebar track 56px - lebar knob 26px - 2×padding 4px = 26px.
   */
  const knobX = posAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 26],
  });

  /**
   * Interpolasi warna track:
   *   bgAnim = 0 → '#BDBDBD' (abu-abu  = OFF)
   *   bgAnim = 1 → '#43A047' (hijau    = ON)
   */
  const trackBg = bgAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#BDBDBD', '#43A047'],
  });

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>B. Toggle Switch (spring + color)</Text>
      <View style={styles.toggleRow}>
        <Text style={styles.toggleLabel}>Notifikasi</Text>

        {/**
         * TouchableWithoutFeedback karena kita atur sendiri visual feedback-nya.
         * Track (Animated.View luar) mendapat backgroundColor dari interpolasi.
         * Knob (Animated.View dalam) bergerak horizontal dengan translateX.
         *
         * Perhatikan: TIDAK menggunakan native driver di sini karena
         * trackBg (backgroundColor) membutuhkan JS driver.
         */}
        <TouchableWithoutFeedback onPress={toggle}>
          <Animated.View style={[styles.track, { backgroundColor: trackBg }]}>
            {/* Knob bergerak kiri-kanan berdasarkan interpolasi knobX */}
            <Animated.View style={[styles.knob, { transform: [{ translateX: knobX }] }]} />
          </Animated.View>
        </TouchableWithoutFeedback>

        {/* Label ON/OFF dengan warna yang sesuai state */}
        <Text style={[styles.toggleState, { color: isOn ? '#43A047' : '#9E9E9E' }]}>
          {isOn ? 'ON' : 'OFF'}
        </Text>
      </View>
    </View>
  );
};

// ============================================================
// BAGIAN C: Submit Button dengan 3 State
// ============================================================

const SubmitButton = () => {
  /**
   * State Machine dengan 3 kondisi:
   *   'idle'    → tombol normal, siap diklik
   *   'loading' → tombol mengecil menjadi lingkaran, spinner berputar
   *   'success' → lingkaran hijau dengan tanda centang muncul
   *
   * Ini adalah pola "state machine" sederhana yang sangat umum di UI.
   * Setiap state memiliki tampilan dan perilaku yang berbeda.
   */
  const [status, setStatus] = useState('idle');

  /**
   * widthAnim → mengontrol LEBAR tombol (dari panjang → lingkaran)
   *   1 = lebar penuh (200px, dikonfigurasi via interpolasi)
   *   0 = lebar sama dengan tinggi (52px = lingkaran)
   *
   * checkAnim → mengontrol SKALA tanda centang (muncul dengan spring)
   *   0 = tidak terlihat (scale 0)
   *   1 = ukuran normal (scale 1)
   */
  const widthAnim = useRef(new Animated.Value(1)).current;
  const checkAnim = useRef(new Animated.Value(0)).current;

  const handleSubmit = () => {
    if (status !== 'idle') return; // Cegah double-submit
    setStatus('loading');

    /**
     * Fase 1: Tombol mengecil menjadi lingkaran (loading state)
     *
     * widthAnim: 1 → 0
     * Dikonfigurasi via interpolasi menjadi: 200px → 52px
     *
     * Kenapa kita animasikan angka 0-1 dan bukan langsung px?
     * Karena Animated lebih efisien bekerja dengan angka 0-1,
     * dan kita bisa menggunakan interpolasi untuk nilai akhirnya.
     */
    Animated.timing(widthAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false, // false karena mengontrol 'width' (layout property)
    }).start(() => {
      /**
       * Fase 2: Simulasi proses async (network request / upload)
       * setTimeout mensimulasikan delay seperti menunggu respons API.
       * Dalam aplikasi nyata, ini diganti dengan: fetch(), axios.get(), dsb.
       */
      setTimeout(() => {
        setStatus('success'); // Ubah ke tampilan sukses

        /**
         * Fase 3: Tanda centang muncul dengan spring bounce
         * checkAnim: 0 → 1 (tidak terlihat → ukuran penuh)
         * Spring memberikan efek "pop" yang menyenangkan saat sukses.
         */
        Animated.spring(checkAnim, {
          toValue: 1,
          useNativeDriver: true, // true karena hanya transform: scale
          bounciness: 14,        // lumayan bouncy untuk efek celebratory
        }).start();
      }, 1500); // simulasi delay 1.5 detik
    });
  };

  const handleReset = () => {
    setStatus('idle');
    // Reset nilai animasi ke kondisi awal tanpa animasi
    widthAnim.setValue(1);
    checkAnim.setValue(0);
  };

  /**
   * Interpolasi lebar tombol:
   *   widthAnim = 0 → width 52  (tinggi tombol, jadi lingkaran)
   *   widthAnim = 1 → width 200 (tombol panjang normal)
   *
   * Ini adalah teknik umum untuk animasi "morphing" dari bentuk
   * persegi panjang ke lingkaran dengan mengubah lebar saja.
   */
  const btnWidth = widthAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [52, 200],
  });

  /**
   * Conditional rendering berdasarkan 'status':
   * Saat success → render komponen sukses yang berbeda sama sekali
   * Saat lainnya → render tombol dengan 2 tampilan berbeda (idle/loading)
   */
  if (status === 'success') {
    return (
      <View style={styles.demoBlock}>
        <Text style={styles.demoLabel}>C. Submit Button States</Text>
        {/* Lingkaran hijau dengan tanda centang — muncul dengan spring */}
        <Animated.View style={[styles.successCircle, { transform: [{ scale: checkAnim }] }]}>
          <Text style={styles.checkIcon}>✓</Text>
        </Animated.View>
        <Text style={styles.successText}>Berhasil!</Text>
        <TouchableOpacity style={styles.smallBtn} onPress={handleReset}>
          <Text style={styles.smallBtnText}>↺ Reset</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>C. Submit Button States</Text>
      <TouchableOpacity onPress={handleSubmit} activeOpacity={0.85}>
        {/**
         * Tombol dengan lebar yang bisa berubah (dari panjang → lingkaran).
         * height: 52 dan borderRadius: 26 membuatnya jadi lingkaran sempurna
         * saat width juga = 52.
         *
         * overflow: 'hidden' memastikan konten di dalam tidak keluar
         * dari batas border radius saat lebar berubah.
         */}
        <Animated.View style={[styles.submitBtn, { width: btnWidth }]}>
          {status === 'idle' ? (
            <Text style={styles.submitText}>Kirim Data</Text>
          ) : (
            <Text style={styles.spinnerText}>⏳</Text>
          )}
        </Animated.View>
      </TouchableOpacity>
      <Text style={styles.hint}>
        {status === 'idle' ? 'Tekan tombol untuk submit' : 'Memproses...'}
      </Text>
    </View>
  );
};

// ============================================================
// KOMPONEN UTAMA
// ============================================================

/**
 * MicroInteractionDemo menggabungkan semua micro-interaction.
 * Setiap demo dibungkus dengan wrapper View + label untuk kejelasan.
 *
 * Perhatikan bagaimana setiap komponen kecil (LikeButton, AnimatedToggle,
 * SubmitButton) adalah komponen yang berdiri sendiri dan reusable.
 * Ini adalah prinsip "Single Responsibility" dalam pengembangan software.
 */
const MicroInteractionDemo = () => (
  <View>
    {/* A. Like Button — diimpor dari file terpisah */}
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>A. Like Button (scale + color)</Text>
      <LikeButton />
    </View>

    {/* B. Toggle Switch */}
    <AnimatedToggle />

    {/* C. Submit Button */}
    <SubmitButton />

    {/* D. Card List + Swipe to Delete + Fade Out */}
    <View style={[styles.demoBlock, { marginBottom: 8 }]}>
      <Text style={styles.demoLabel}>D. Card List — Swipe to Delete + Fade Out</Text>
      <Text style={styles.descText}>
        Geser kartu ke kiri untuk menghapus dengan animasi Fade Out + Collapse.
        Lihat SwipeableCard.js untuk detail implementasinya.
      </Text>
    </View>
    {/**
     * CardList dirender di luar demoBlock agar kartu bisa full-width.
     * Ini adalah trade-off antara konsistensi visual dan estetika.
     */}
    <CardList />
  </View>
);

export default MicroInteractionDemo;

const styles = StyleSheet.create({
  demoBlock: {
    backgroundColor: '#F8FAFE',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E3EAF6',
  },
  demoLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1565C0',
    alignSelf: 'flex-start',
    marginBottom: 14,
    fontFamily: 'monospace',
  },
  descText: {
    fontSize: 12,
    color: '#555',
    lineHeight: 18,
    textAlign: 'center',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  toggleLabel: {
    fontSize: 15,
    color: '#212121',
    fontWeight: '500',
  },
  track: {
    width: 56,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    padding: 2,
  },
  knob: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  toggleState: {
    fontSize: 13,
    fontWeight: '700',
    width: 30,
  },
  submitBtn: {
    height: 52,
    borderRadius: 26,       // radius = tinggi/2 → selalu berbentuk pill/lingkaran
    backgroundColor: '#1565C0',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    overflow: 'hidden',     // konten tidak keluar dari border radius
  },
  submitText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  spinnerText: {
    fontSize: 20,
  },
  successCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#43A047',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  checkIcon: {
    color: '#fff',
    fontSize: 36,
    fontWeight: '800',
  },
  successText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#43A047',
    marginBottom: 12,
  },
  smallBtn: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
  },
  smallBtnText: {
    color: '#388E3C',
    fontWeight: '700',
    fontSize: 13,
  },
  hint: {
    fontSize: 11,
    color: '#9E9E9E',
    fontStyle: 'italic',
  },
});
