/**
 * ============================================================
 * FILE: LikeButton.js
 * TOPIK: UX Micro-interaction — Like Button
 * ============================================================
 *
 * Micro-interaction adalah animasi kecil yang memberikan UMPAN BALIK
 * visual kepada pengguna saat mereka berinteraksi dengan UI.
 * Efeknya halus tapi membuat aplikasi terasa lebih "hidup" dan responsif.
 *
 * KONSEP YANG DIPELAJARI:
 * ┌────────────────────────────────────────────────────────────────┐
 * │  Animated.sequence   → animasi berurutan (besar → normal)     │
 * │  Animated.spring     → efek memantul fisika                   │
 * │  interpolate         → konversi angka → warna                 │
 * │  Animated.Text       → teks yang bisa dianimasikan            │
 * │  Dua node terpisah   → solusi conflict native/JS driver        │
 * └────────────────────────────────────────────────────────────────┘
 *
 * ⚠️ ATURAN PENTING — Native Driver Conflict:
 * ─────────────────────────────────────────────────────────────────
 * Satu Animated.View TIDAK BOLEH punya properti yang dicampur
 * antara useNativeDriver: true dan useNativeDriver: false.
 *
 * SALAH (akan crash):
 *   <Animated.View style={{ transform: [{ scale: scaleAnim }],  ← native: true
 *                           backgroundColor: iconBackground }}>  ← native: false ❌
 *
 * BENAR (pisah jadi 2 node):
 *   <Animated.View style={{ backgroundColor: iconBackground }}>  ← JS driver
 *     <Animated.View style={{ transform: [{ scale: scaleAnim }] }}> ← Native driver ✅
 */

import React, { useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

const LikeButton = () => {
  /**
   * useState untuk data yang perlu ditampilkan ke UI:
   *   liked     → apakah tombol sudah di-like? (boolean)
   *   likeCount → jumlah like saat ini (number)
   *
   * Saat liked atau likeCount berubah, React akan me-render ulang
   * komponen untuk memperbarui tampilan teks.
   */
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(42);

  /**
   * scaleAnim → mengontrol ukuran ikon hati (transform: scale)
   * Nilai 1 = 100% (ukuran normal)
   * Akan dianimasikan: 1 → 1.4 → 1 (membesar lalu kembali)
   *
   * Menggunakan useNativeDriver: true karena 'transform' didukung native.
   */
  const scaleAnim = useRef(new Animated.Value(1)).current;

  /**
   * colorAnim → nilai numerik 0 atau 1 yang akan dikonversi ke warna
   * 0 = tidak di-like (abu-abu)
   * 1 = di-like (merah)
   *
   * Kita TIDAK bisa langsung animasikan string warna (#FF0000).
   * Solusinya: animasikan angka (0 → 1), lalu INTERPOLASIKAN ke warna.
   *
   * Menggunakan useNativeDriver: false karena hasil interpolasinya
   * adalah warna yang tidak didukung oleh native driver.
   */
  const colorAnim = useRef(new Animated.Value(0)).current;

  const handlePress = () => {
    const newLiked = !liked;
    setLiked(newLiked);
    // Tambah/kurangi jumlah like sesuai state baru
    setLikeCount((prev) => (newLiked ? prev + 1 : prev - 1));

    /**
     * Animated.sequence([animasi1, animasi2])
     * ─────────────────────────────────────────────────────────────
     * Menjalankan dua animasi spring secara BERURUTAN:
     *   1. Spring ke 1.4 (membesar 40%)
     *   2. Spring ke 1   (kembali ke ukuran normal)
     *
     * Efeknya: ikon "melompat" keluar lalu kembali → terasa responsif.
     *
     * Mengapa spring, bukan timing?
     * Spring lebih alami untuk efek "bounce" karena mensimulasikan
     * fisika nyata (pegas), bukan pergerakan linear yang kaku.
     */
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.4,          // perbesar 40% dari ukuran normal
        useNativeDriver: true,
        speed: 50,             // cepat → reaksi langsung terasa
        bounciness: 10,        // sedikit memantul
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,            // kembali ke ukuran 100%
        useNativeDriver: true,
        speed: 20,             // lebih lambat → terasa "mendarat" dengan lembut
        bounciness: 6,
      }),
    ]).start();

    /**
     * Animasi perubahan warna berjalan BERSAMAAN dengan animasi skala di atas.
     * (Tidak perlu parallel karena keduanya sudah dijalankan secara independen)
     *
     * Animated.timing untuk warna lebih baik daripada spring,
     * karena perubahan warna yang "memantul" akan terlihat aneh.
     */
    Animated.timing(colorAnim, {
      toValue: newLiked ? 1 : 0, // 1 jika like, 0 jika unlike
      duration: 300,
      useNativeDriver: false,     // WAJIB false untuk animasi warna
    }).start();
  };

  /**
   * .interpolate() — Konversi nilai numerik ke nilai warna
   * ─────────────────────────────────────────────────────────────
   * colorAnim bergerak antara 0 dan 1.
   * interpolate mengkonversinya ke warna yang sesuai:
   *
   *   colorAnim = 0 → '#E0E0E0' (abu-abu  = belum di-like)
   *   colorAnim = 1 → '#FF4D4D' (merah    = sudah di-like)
   *
   * Saat animasi berjalan, nilai di antara 0 dan 1 akan menghasilkan
   * warna campuran (blending) secara otomatis.
   *
   * Ini adalah cara yang BENAR untuk menganimasikan warna di React Native!
   */
  const iconBackground = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#E0E0E0', '#FF4D4D'],
  });

  // Warna teks label "Like" / "Liked!" ikut berubah
  const textColor = colorAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['#757575', '#FF4D4D'],
  });

  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>❤️ Like Button</Text>
      <Text style={styles.subtitle}>Tekan tombol untuk memberikan like!</Text>

      {/**
       * TouchableWithoutFeedback digunakan agar kita bisa mengontrol
       * sendiri visual feedback-nya melalui Animated (bukan default opacity).
       *
       * Komponen ini TIDAK menerima style langsung, sehingga kita
       * meletakkan View di dalamnya sebagai wadah konten.
       */}
      <TouchableWithoutFeedback onPress={handlePress}>
        <View style={styles.buttonContainer}>

          {/**
           * ══════════════════════════════════════════════════════
           * SOLUSI CONFLICT NATIVE/JS DRIVER:
           * Pisah jadi DUA Animated.View bertingkat
           * ══════════════════════════════════════════════════════
           *
           * OUTER Animated.View → hanya backgroundColor
           *   Driver: JS (useNativeDriver: false)
           *   Alasan: backgroundColor tidak bisa dijalankan di native thread
           */}
          <Animated.View
            style={[styles.iconWrapper, { backgroundColor: iconBackground }]}
          >
            {/**
             * INNER Animated.View → hanya transform: scale
             *   Driver: Native (useNativeDriver: true)
             *   Alasan: transform bisa dijalankan di native thread → lebih halus
             *
             * Dengan memisahkan ke dua node, masing-masing node hanya
             * punya SATU jenis driver → tidak ada konflik!
             */}
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              {/* Ikon berubah antara hati kosong dan hati penuh */}
              <Text style={styles.icon}>{liked ? '❤️' : '🤍'}</Text>
            </Animated.View>
          </Animated.View>

          {/**
           * Animated.Text → versi "animatable" dari Text biasa.
           * Digunakan ketika style teks perlu menggunakan Animated.Value,
           * seperti di sini untuk perubahan warna teks (textColor).
           */}
          <Animated.Text style={[styles.likeText, { color: textColor }]}>
            {liked ? 'Liked!' : 'Like'}
          </Animated.Text>
        </View>
      </TouchableWithoutFeedback>

      {/* Counter jumlah like — warna ikut berubah menggunakan colorAnim */}
      <Animated.Text style={[styles.countText, { color: textColor }]}>
        {likeCount} Likes
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#757575',
    marginBottom: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 50,
    paddingHorizontal: 24,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
    gap: 10,
  },
  iconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 22,
  },
  likeText: {
    fontSize: 18,
    fontWeight: '700',
  },
  countText: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: '500',
  },
});

export default LikeButton;
