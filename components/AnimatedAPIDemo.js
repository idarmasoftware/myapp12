/**
 * ============================================================
 * FILE: AnimatedAPIDemo.js
 * TOPIK: Animated API Dasar di React Native
 * ============================================================
 *
 * Animated API adalah sistem animasi bawaan React Native yang
 * memungkinkan kita menggerakkan elemen UI secara halus (smooth).
 *
 * KONSEP UTAMA yang akan dipelajari di file ini:
 * ┌─────────────────────────────────────────────────────────┐
 * │  A. Animated.timing   → animasi berbasis WAKTU          │
 * │  B. Animated.spring   → animasi berbasis FISIKA         │
 * │  C. Animated.loop     → animasi BERULANG                │
 * │  D. Animated.sequence → animasi BERURUTAN               │
 * │  E. Animated.parallel → animasi BERSAMAAN               │
 * │  F. interpolate()     → KONVERSI nilai ke output lain   │
 * └─────────────────────────────────────────────────────────┘
 *
 * CARA KERJA ANIMATED API (secara garis besar):
 *  1. Buat "wadah nilai animasi" → new Animated.Value(nilaiAwal)
 *  2. Tambahkan nilai itu ke properti style elemen Animated.View
 *  3. Jalankan animasi untuk mengubah nilai tersebut
 *  4. React Native otomatis me-render ulang elemen secara efisien
 */

import React, { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// ============================================================
// BAGIAN A: Fade In + Slide In (Animated.timing + parallel)
// ============================================================

const FadeSlideDemo = () => {
  /**
   * useRef digunakan untuk menyimpan Animated.Value agar nilainya
   * TIDAK HILANG saat komponen di-render ulang (berbeda dengan useState
   * yang menyebabkan re-render setiap kali berubah).
   *
   * Animated.Value(0) → nilai awal = 0
   *   - Untuk opacity: 0 = transparan, 1 = penuh terlihat
   *   - Untuk translateY: 0 = posisi normal, 30 = geser 30px ke bawah
   *
   * .current → cara mengakses nilai dari useRef()
   */
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(30)).current;
  const [played, setPlayed] = useState(false);

  const play = () => {
    // Reset nilai ke awal sebelum menjalankan animasi ulang
    // .setValue() langsung mengubah nilai tanpa animasi
    opacity.setValue(0);
    translateY.setValue(30);
    setPlayed(false);

    /**
     * Animated.parallel([...])
     * ─────────────────────────
     * Menjalankan BEBERAPA animasi secara BERSAMAAN (paralel).
     * Semua animasi di dalam array dimulai di waktu yang sama.
     *
     * Gunakan parallel ketika kamu ingin beberapa efek terjadi
     * secara serentak, misalnya: fade in SEKALIGUS geser ke atas.
     *
     * Bandingkan dengan Animated.sequence (lihat bagian D) yang
     * menjalankan animasi SATU PER SATU secara berurutan.
     */
    Animated.parallel([
      /**
       * Animated.timing()
       * ─────────────────────────
       * Animasi yang berjalan LINEAR berdasarkan WAKTU (durasi).
       * Nilai berubah secara merata dari titik awal ke titik akhir.
       *
       * Parameter penting:
       *   toValue    → nilai akhir yang ingin dicapai
       *   duration   → berapa lama animasi berjalan (dalam milidetik)
       *   useNativeDriver → lihat penjelasan di bawah ⬇️
       */
      Animated.timing(opacity, {
        toValue: 1,       // opacity berubah dari 0 → 1 (muncul)
        duration: 700,    // animasi berlangsung 700ms (0.7 detik)
        useNativeDriver: true,
        /**
         * ⚠️ PENTING: useNativeDriver
         * ─────────────────────────────────────────────────────
         * TRUE  → animasi dijalankan oleh thread native (lebih halus,
         *         tidak terganggu oleh JavaScript yang sedang berjalan).
         *         HANYA bisa digunakan untuk properti: transform, opacity.
         *
         * FALSE → animasi dijalankan oleh JavaScript bridge
         *         (sedikit lebih lambat, tapi mendukung semua properti
         *         seperti: width, height, backgroundColor, color, dsb).
         *
         * Gunakan TRUE sebisa mungkin untuk performa lebih baik!
         */
      }),
      Animated.timing(translateY, {
        toValue: 0,       // posisi berubah dari 30px → 0px (naik ke atas)
        duration: 700,    // sama dengan opacity agar bergerak bersama
        useNativeDriver: true,
      }),
    ]).start(() => setPlayed(true)); // .start(callback) → callback dipanggil setelah animasi selesai
  };

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>A. timing + parallel</Text>

      {/**
       * Animated.View adalah versi "animatable" dari View biasa.
       * Kamu WAJIB menggunakan Animated.View (bukan View) ketika
       * ingin menerapkan Animated.Value ke style sebuah elemen.
       *
       * Ada juga: Animated.Text, Animated.Image, Animated.ScrollView
       * untuk elemen lain yang perlu dianimasikan.
       *
       * transform adalah array berisi objek transformasi.
       * Contoh: [{ translateY: nilai }, { scale: nilai }, { rotate: '45deg' }]
       */}
      <Animated.View
        style={[
          styles.box,
          {
            opacity,                        // opacity dikontrol oleh Animated.Value
            transform: [{ translateY }],    // posisi Y dikontrol oleh Animated.Value
          },
        ]}
      >
        <Text style={styles.boxText}>👋 Halo!</Text>
      </Animated.View>

      <TouchableOpacity style={styles.btn} onPress={play}>
        <Text style={styles.btnText}>{played ? '↺ Ulangi' : '▶ Jalankan'}</Text>
      </TouchableOpacity>
    </View>
  );
};

// ============================================================
// BAGIAN B: Spring Bounce (Animated.spring)
// ============================================================

const SpringBounceDemo = () => {
  /**
   * Nilai awal scale = 1 → ukuran normal (100%)
   * Saat ditekan, kita set ke 0.3 lalu spring ke 1
   * sehingga terlihat seperti melompat/memantul.
   */
  const scale = useRef(new Animated.Value(1)).current;

  const bounce = () => {
    // Langsung set ke ukuran kecil tanpa animasi (instan)
    scale.setValue(0.3);

    /**
     * Animated.spring()
     * ─────────────────────────────────────────────────────
     * Animasi berbasis FISIKA PEGAS (spring physics).
     * Nilai bergerak ke target dengan efek memantul (bounce),
     * mirip seperti benda yang ditarik lalu dilepas.
     *
     * Berbeda dengan timing yang bergerak linear,
     * spring bergerak secara alami seperti dunia nyata.
     *
     * Parameter penting:
     *   toValue     → nilai target yang ingin dicapai
     *   bounciness  → seberapa kuat pantulannya (0 = tidak memantul,
     *                 20+ = memantul banyak). Default: 8
     *   speed       → seberapa cepat pegas bergerak. Default: 12
     *
     * Parameter lain yang bisa dipakai (pilih salah satu set):
     *   stiffness   → kekakuan pegas (alternatif dari bounciness+speed)
     *   damping     → peredaman getaran
     *   mass        → massa benda
     */
    Animated.spring(scale, {
      toValue: 1,       // kembali ke ukuran normal
      useNativeDriver: true,
      bounciness: 18,   // pantulan kuat → terasa bouncy
      speed: 8,         // agak lambat → pantulan terlihat jelas
    }).start();
  };

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>B. Animated.spring (bounce)</Text>
      <TouchableOpacity onPress={bounce} activeOpacity={0.8}>
        <Animated.View style={[styles.ball, { transform: [{ scale }] }]}>
          <Text style={styles.ballEmoji}>⚽</Text>
        </Animated.View>
      </TouchableOpacity>
      <Text style={styles.hint}>Ketuk bola untuk efek spring bounce</Text>
    </View>
  );
};

// ============================================================
// BAGIAN C: Spinning Loader (Animated.loop + interpolate)
// ============================================================

const SpinnerDemo = () => {
  /**
   * Nilai rotateAnim bergerak dari 0 → 1.
   * Angka 0 dan 1 ini tidak langsung dipakai sebagai sudut rotasi,
   * tapi akan kita KONVERSI (interpolasi) menjadi '0deg' → '360deg'.
   *
   * Kenapa tidak langsung pakai angka derajat?
   * Karena Animated.Value hanya menyimpan angka (number),
   * sedangkan properti 'rotate' membutuhkan string seperti '90deg'.
   * Maka kita perlu interpolate untuk mengkonversinya.
   */
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const loopRef = useRef(null); // Menyimpan referensi animasi loop agar bisa dihentikan
  const [running, setRunning] = useState(false);

  const startSpin = () => {
    rotateAnim.setValue(0); // Reset ke awal sebelum mulai

    /**
     * Animated.loop(animasi)
     * ─────────────────────────────────────────────────────
     * Membuat animasi berjalan secara BERULANG tanpa henti.
     * Saat animasi selesai, otomatis dimulai lagi dari awal.
     *
     * Di sini kita loop sebuah Animated.timing yang menggerakkan
     * rotateAnim dari 0 → 1 dalam 1 detik.
     * Karena di-loop, efeknya: spinner terus berputar.
     *
     * Simpan hasil .loop() ke variabel agar bisa dihentikan
     * dengan memanggil loopRef.current.stop()
     */
    loopRef.current = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,       // dari 0 ke 1 (nanti diinterpolasi jadi 0deg → 360deg)
        duration: 1000,   // satu putaran = 1 detik
        useNativeDriver: true,
      })
    );
    loopRef.current.start(); // Mulai animasi loop
    setRunning(true);
  };

  const stopSpin = () => {
    /**
     * .stop() menghentikan animasi yang sedang berjalan.
     * Optional chaining (?.) digunakan untuk mencegah error
     * jika loopRef.current belum ada (null/undefined).
     */
    loopRef.current?.stop();
    setRunning(false);
  };

  /**
   * .interpolate({ inputRange, outputRange })
   * ─────────────────────────────────────────────────────────
   * Fungsi untuk MENGKONVERSI nilai Animated.Value ke nilai lain.
   *
   * Cara membaca:
   *   inputRange  → rentang nilai Animated.Value (angka)
   *   outputRange → nilai output yang sesuai dengan setiap input
   *
   * Contoh di sini:
   *   Input 0  → Output '0deg'   (posisi awal)
   *   Input 1  → Output '360deg' (satu putaran penuh)
   *
   * Saat nilai rotateAnim ada di ANTARA 0 dan 1, outputnya juga
   * dihitung secara proporsional. Misal: nilai 0.5 → '180deg'.
   *
   * Kegunaan lain interpolate:
   *   - Konversi angka ke warna   : [0, 1] → ['red', 'blue']
   *   - Konversi posisi ke opacity: [0, 100] → [1, 0] (fade saat scroll)
   *   - Dll.
   */
  const rotate = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>C. loop + interpolate (rotate)</Text>

      {/**
       * Perhatikan: rotate adalah HASIL interpolate, bukan Animated.Value langsung.
       * Kita gunakan rotate di dalam transform, bukan rotateAnim.
       * Ini karena transform.rotate membutuhkan string ('0deg'), bukan angka.
       */}
      <Animated.View style={[styles.spinner, { transform: [{ rotate }] }]}>
        <View style={styles.spinnerInner} />
      </Animated.View>

      <TouchableOpacity
        style={[styles.btn, running && styles.btnStop]}
        onPress={running ? stopSpin : startSpin}
      >
        <Text style={styles.btnText}>{running ? '⏹ Stop' : '▶ Start'}</Text>
      </TouchableOpacity>
    </View>
  );
};

// ============================================================
// BAGIAN D: Sequence (Animated.sequence)
// ============================================================

const SequenceDemo = () => {
  /**
   * Kita punya 3 Animated.Value terpisah, satu untuk tiap kotak.
   * Masing-masing mengontrol opacity kotak tersebut.
   * Nilai awal 0 → semua kotak tidak terlihat.
   */
  const step1 = useRef(new Animated.Value(0)).current;
  const step2 = useRef(new Animated.Value(0)).current;
  const step3 = useRef(new Animated.Value(0)).current;

  const play = () => {
    // Reset semua kotak ke kondisi awal (tidak terlihat)
    // Array destructuring untuk iterasi yang lebih ringkas
    [step1, step2, step3].forEach((v) => v.setValue(0));

    /**
     * Animated.sequence([animasi1, animasi2, animasi3, ...])
     * ─────────────────────────────────────────────────────────
     * Menjalankan animasi satu per satu secara BERURUTAN.
     * Animasi berikutnya BARU dimulai setelah animasi sebelumnya selesai.
     *
     * Alur di sini:
     *   step1 muncul (400ms) → step2 muncul (400ms) → step3 muncul (400ms)
     *   Total waktu: 1200ms (1.2 detik)
     *
     * Bandingkan dengan Animated.parallel di bagian A yang menjalankan
     * semuanya sekaligus (total waktu hanya 700ms).
     *
     * Kapan pakai sequence vs parallel?
     *   sequence → saat urutan penting (satu harus selesai dulu)
     *   parallel → saat semua efek harus terjadi bersamaan
     */
    Animated.sequence([
      Animated.timing(step1, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(step2, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(step3, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
    // .start() tanpa callback → tidak ada aksi setelah animasi selesai
  };

  // Data untuk tiap kotak (agar kode lebih ringkas dengan .map)
  const steps = [
    { anim: step1, label: '1️⃣', color: '#1565C0' },
    { anim: step2, label: '2️⃣', color: '#388E3C' },
    { anim: step3, label: '3️⃣', color: '#E65100' },
  ];

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>D. Animated.sequence</Text>
      <View style={styles.row}>
        {steps.map(({ anim, label, color }) => (
          /**
           * Setiap kotak punya Animated.Value-nya sendiri (step1/step2/step3).
           * Ketika sequence berjalan, kotak-kotak ini akan muncul satu per satu.
           *
           * key={label} diperlukan React saat me-render daftar elemen
           * agar bisa melacak mana elemen yang berubah secara efisien.
           */
          <Animated.View
            key={label}
            style={[
              styles.stepBox,
              {
                backgroundColor: color,
                opacity: anim, // opacity dikontrol oleh masing-masing step
              },
            ]}
          >
            <Text style={styles.stepLabel}>{label}</Text>
          </Animated.View>
        ))}
      </View>
      <TouchableOpacity style={styles.btn} onPress={play}>
        <Text style={styles.btnText}>▶ Jalankan Sequence</Text>
      </TouchableOpacity>
    </View>
  );
};

// ============================================================
// KOMPONEN UTAMA: Menggabungkan semua demo
// ============================================================

/**
 * AnimatedAPIDemo adalah komponen utama yang menggabungkan
 * semua sub-demo di atas menjadi satu tampilan scrollable.
 *
 * Pola ini (memecah komponen besar menjadi sub-komponen kecil)
 * adalah praktik yang baik agar kode lebih mudah dibaca dan dipelihara.
 */
const AnimatedAPIDemo = () => (
  <View>
    <FadeSlideDemo />
    <SpringBounceDemo />
    <SpinnerDemo />
    <SequenceDemo />
  </View>
);

export default AnimatedAPIDemo;

// ============================================================
// STYLES
// ============================================================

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
    fontFamily: 'monospace', // font monospace agar terlihat seperti kode
  },
  box: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  boxText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  ball: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  ballEmoji: {
    fontSize: 40,
  },
  hint: {
    fontSize: 11,
    color: '#9E9E9E',
    fontStyle: 'italic',
  },
  spinner: {
    width: 56,
    height: 56,
    marginBottom: 14,
  },
  spinnerInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 5,
    borderColor: '#E3F2FD',       // warna dasar cincin (biru muda)
    borderTopColor: '#1565C0',    // hanya bagian atas yang gelap → efek spinner
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  stepBox: {
    width: 56,
    height: 56,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLabel: {
    fontSize: 22,
  },
  btn: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
  },
  btnStop: {
    backgroundColor: '#C62828',
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
});
