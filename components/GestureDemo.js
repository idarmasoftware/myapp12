/**
 * ============================================================
 * FILE: GestureDemo.js
 * TOPIK: Gesture Handling dengan PanResponder
 * ============================================================
 *
 * PanResponder adalah sistem bawaan React Native untuk mendeteksi
 * dan menangani gestur sentuhan (touch gesture) dari pengguna.
 *
 * KONSEP UTAMA:
 * ┌─────────────────────────────────────────────────────────────┐
 * │  PanResponder  → "sistem negosiasi" sentuhan di React Native│
 * │  Animated.ValueXY → wadah nilai animasi untuk KOORDINAT X,Y │
 * │  Animated.event   → menghubungkan gesture langsung ke nilai  │
 * │  setOffset/flattenOffset → teknik drag berkelanjutan        │
 * └─────────────────────────────────────────────────────────────┘
 *
 * ALUR KERJA PANRESPONDER:
 *  1. Jari menyentuh layar   → onStartShouldSetPanResponder (boleh ambil kontrol?)
 *  2. Jari mulai bergerak    → onMoveShouldSetPanResponder  (boleh ikut bergerak?)
 *  3. PanResponder aktif     → onPanResponderGrant          (mulai mengikuti jari)
 *  4. Jari bergerak          → onPanResponderMove           (update posisi)
 *  5. Jari diangkat          → onPanResponderRelease        (jari dilepas)
 *  6. Sentuhan dibatalkan    → onPanResponderTerminate      (sistem ambil alih)
 */

import React, { useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';

// ============================================================
// BAGIAN A: Draggable Box (PanResponder + Animated.ValueXY)
// ============================================================

const DraggableBox = () => {
  /**
   * Animated.ValueXY
   * ─────────────────────────────────────────────────────────────
   * Seperti Animated.Value tapi untuk DUA dimensi (x dan y).
   * Menyimpan posisi horizontal dan vertikal sekaligus.
   *
   * { x: 0, y: 0 } → posisi di tengah area drag (titik asal)
   *
   * Properti yang dimiliki:
   *   pan.x       → Animated.Value untuk koordinat X
   *   pan.y       → Animated.Value untuk koordinat Y
   *   pan.x._value → nilai JS aktual dari X (hanya untuk dibaca)
   *
   * Method penting:
   *   pan.setValue({ x, y })          → set nilai langsung
   *   pan.setOffset({ x, y })         → set offset dari posisi sekarang
   *   pan.flattenOffset()             → gabungkan offset ke nilai utama
   *   pan.getTranslateTransform()     → shorthand untuk transform array
   */
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const [isDragging, setIsDragging] = useState(false);

  /**
   * Mengapa PanResponder dibuat dengan useRef?
   * ─────────────────────────────────────────────────────────────
   * PanResponder HARUS stabil dan tidak dibuat ulang setiap render.
   * Jika dibuat tanpa useRef, event handler-nya akan salah karena
   * referensi closure-nya sudah expired (outdated).
   *
   * PanResponder.create({ ... }) menerima objek konfigurasi berisi
   * callback yang menentukan bagaimana gesture ditangani.
   */
  const panResponder = useRef(
    PanResponder.create({
      /**
       * onStartShouldSetPanResponder: () => boolean
       * ─────────────────────────────────────────────
       * Dipanggil saat jari PERTAMA KALI menyentuh elemen.
       * Return true  → PanResponder mengklaim kontrol sentuhan ini.
       * Return false → sentuhan diabaikan oleh PanResponder ini.
       *
       * Di sini kita return true agar drag bisa dimulai langsung
       * sejak jari menyentuh tanpa perlu bergerak dulu.
       */
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      /**
       * onPanResponderGrant
       * ─────────────────────────────────────────────
       * Dipanggil saat PanResponder BERHASIL mendapat kontrol.
       * (Setelah onStartShouldSetPanResponder return true)
       *
       * TEKNIK PENTING: setOffset + setValue
       * ─────────────────────────────────────────────
       * Masalah: Saat drag berikutnya dimulai, posisi pan.x dan pan.y
       * sudah bukan 0 lagi (dari drag sebelumnya). Jika kita langsung
       * track gesture, elemen akan "meloncat" ke posisi gesture.
       *
       * Solusi:
       *   setOffset({ x: posisiX_saat_ini, y: posisiY_saat_ini })
       *     → Simpan posisi terakhir sebagai "baseline" (offset)
       *   setValue({ x: 0, y: 0 })
       *     → Reset nilai ke 0 agar tracking gesture mulai dari nol
       *
       * Hasilnya: posisi baru = offset + gesture.dx/dy
       * Elemen tidak meloncat, drag terasa mulus!
       */
      onPanResponderGrant: () => {
        pan.setOffset({ x: pan.x._value, y: pan.y._value });
        pan.setValue({ x: 0, y: 0 });
        setIsDragging(true);
      },

      /**
       * onPanResponderMove
       * ─────────────────────────────────────────────
       * Dipanggil TERUS MENERUS saat jari bergerak.
       *
       * Animated.event([null, { dx: pan.x, dy: pan.y }], options)
       * ─────────────────────────────────────────────────────────
       * Cara otomatis menghubungkan event gesture ke Animated.Value.
       *
       * Parameter pertama (array):
       *   - null       → abaikan argumen pertama (nativeEvent)
       *   - { dx: pan.x, dy: pan.y }
       *                → ambil gestureState.dx → masukkan ke pan.x
       *                   ambil gestureState.dy → masukkan ke pan.y
       *
       * gestureState.dx = total perpindahan horizontal dari titik awal drag
       * gestureState.dy = total perpindahan vertikal dari titik awal drag
       *
       * useNativeDriver: false → WAJIB false untuk drag,
       * karena nilai x/y perlu diakses oleh JavaScript (pan.x._value).
       * Transform yang terikat ke drag tidak bisa full-native.
       */
      onPanResponderMove: Animated.event(
        [null, { dx: pan.x, dy: pan.y }],
        { useNativeDriver: false }
      ),

      /**
       * onPanResponderRelease
       * ─────────────────────────────────────────────
       * Dipanggil saat jari DIANGKAT dari layar.
       *
       * flattenOffset()
       * ─────────────────────────────────────────────
       * Menggabungkan nilai offset ke dalam nilai utama.
       * Setelah ini: pan.x._value = posisi X terakhir yang sebenarnya
       * Ini perlu dilakukan sebelum spring agar posisi awalnya benar.
       *
       * Lalu kita spring kembali ke { x: 0, y: 0 } sebagai
       * efek "snap back" ke posisi tengah area drag.
       */
      onPanResponderRelease: () => {
        pan.flattenOffset();
        setIsDragging(false);

        // Spring kembali ke posisi asal (tengah)
        // toValue bisa berupa { x, y } untuk Animated.ValueXY
        Animated.spring(pan, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false, // harus sama dengan Animated.event di atas
          bounciness: 10,
          speed: 5,
        }).start();
      },
    })
  ).current;

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>A. PanResponder — Drag & Snap Back</Text>
      <View style={styles.dragArea}>
        <Text style={styles.dragAreaLabel}>Area Drag</Text>

        {/**
         * pan.getTranslateTransform()
         * ─────────────────────────────────────────────────────
         * Method shorthand yang menghasilkan array transform:
         * [{ translateX: pan.x }, { translateY: pan.y }]
         *
         * Ini sama saja dengan menulis:
         * transform: [{ translateX: pan.x }, { translateY: pan.y }]
         *
         * ...panResponder.panHandlers
         * ─────────────────────────────────────────────────────
         * Spread operator untuk menyisipkan event handler dari PanResponder.
         * Ini secara otomatis menghubungkan onTouchStart, onTouchMove,
         * onTouchEnd, dan lainnya ke elemen Animated.View ini.
         * Tanpa ini, PanResponder tidak akan mendeteksi sentuhan pada elemen.
         */}
        <Animated.View
          style={[
            styles.draggable,
            {
              transform: pan.getTranslateTransform(),
              backgroundColor: isDragging ? '#E65100' : '#1565C0',
              shadowOpacity: isDragging ? 0.3 : 0.12,
            },
          ]}
          {...panResponder.panHandlers}
        >
          <Text style={styles.draggableText}>
            {isDragging ? '✊ Menyeret...' : '☝️ Seret Saya'}
          </Text>
        </Animated.View>
      </View>
      <Text style={styles.hint}>Lepas → kembali ke tengah (spring)</Text>
    </View>
  );
};

// ============================================================
// BAGIAN B: Long Press + Progress Bar Animasi
// ============================================================

const LongPressDemo = () => {
  /**
   * scale  → untuk efek "ditekan" pada tombol (mengecil saat ditekan)
   * progressAnim → mengontrol lebar progress bar (0 = 0%, 1 = 100%)
   * status → state teks UI: 'idle' | 'holding' | 'done'
   */
  const scale = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [status, setStatus] = useState('idle');

  /**
   * handlePressIn → dipanggil saat jari MULAI menekan tombol
   * ─────────────────────────────────────────────────────────
   * Kita gunakan TouchableWithoutFeedback yang memberikan akses ke
   * event onPressIn dan onPressOut secara terpisah.
   * (berbeda dengan TouchableOpacity yang langsung handle press)
   *
   * Saat ditekan:
   *  1. Mulai animasi progress bar dari 0 → 1 selama 1500ms
   *  2. Di akhir animasi, cek apakah animasi BENAR-BENAR selesai
   *     (finished = true) atau dibatalkan (finished = false karena
   *     .stopAnimation() dipanggil sebelum selesai)
   *  3. Animasi tombol mengecil (scale 1 → 0.92) sebagai feedback visual
   */
  const handlePressIn = () => {
    setStatus('holding');
    progressAnim.setValue(0); // Reset progress ke 0

    Animated.timing(progressAnim, {
      toValue: 1,       // progress bar penuh (100%)
      duration: 1500,   // harus tahan selama 1.5 detik
      useNativeDriver: false, // false karena mengontrol 'width' (layout)
    }).start(({ finished }) => {
      /**
       * Callback .start() menerima objek { finished: boolean }
       * finished = true  → animasi selesai dengan normal
       * finished = false → animasi dihentikan oleh .stop() atau .reset()
       *
       * Hanya set status 'done' jika pengguna benar-benar menahan
       * tombol sampai animasi selesai.
       */
      if (finished) setStatus('done');
    });

    // Efek tombol "tertekan" → mengecil sedikit
    Animated.spring(scale, {
      toValue: 0.92,
      useNativeDriver: true,
      speed: 50, // cepat agar responsif
    }).start();
  };

  /**
   * handlePressOut → dipanggil saat jari DIANGKAT dari tombol
   * ─────────────────────────────────────────────────────────
   * Jika status belum 'done' (pengguna belum tahan cukup lama),
   * batalkan animasi progress dan reset ke awal.
   *
   * .stopAnimation() → menghentikan animasi yang sedang berjalan
   * Ini akan menyebabkan callback .start() dipanggil dengan { finished: false }
   */
  const handlePressOut = () => {
    if (status !== 'done') {
      progressAnim.stopAnimation(); // batalkan animasi progress
      progressAnim.setValue(0);    // reset langsung ke 0
      setStatus('idle');
    }
    // Kembalikan skala tombol ke normal dengan spring bounce
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      bounciness: 8,
    }).start();
  };

  const reset = () => {
    setStatus('idle');
    progressAnim.setValue(0);
  };

  /**
   * Interpolasi progress bar:
   *   progressAnim (0 → 1) → width ('0%' → '100%')
   *
   * Menggunakan persen ('%') agar responsif terhadap ukuran layar.
   * Dengan ini, progress bar akan mengisi lebar parent-nya secara relatif.
   */
  const barWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  /**
   * Interpolasi warna progress bar:
   *   0.0 → biru (awal)
   *   0.5 → oranye (setengah)
   *   1.0 → hijau (selesai)
   *
   * Ini contoh penggunaan 3+ titik dalam interpolate.
   * Kamu bisa punya sebanyak titik yang dibutuhkan,
   * asalkan jumlah inputRange = jumlah outputRange.
   *
   * CATATAN: Interpolasi warna WAJIB useNativeDriver: false
   * karena React Native native thread tidak bisa handle string warna.
   */
  const barColor = progressAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['#1565C0', '#E65100', '#388E3C'],
  });

  const statusMsg = {
    idle: 'Tekan dan tahan tombol',
    holding: '⏳ Tahan...',
    done: '✅ Berhasil!',
  };

  return (
    <View style={styles.demoBlock}>
      <Text style={styles.demoLabel}>B. Long Press + Progress Animasi</Text>

      {/* Progress bar: width dan warna dikontrol interpolasi */}
      <View style={styles.progressTrack}>
        <Animated.View
          style={[styles.progressBar, { width: barWidth, backgroundColor: barColor }]}
        />
      </View>

      <Text style={styles.statusText}>{statusMsg[status]}</Text>

      {status === 'done' ? (
        <TouchableOpacity style={[styles.btn, styles.btnGreen]} onPress={reset}>
          <Text style={styles.btnText}>↺ Reset</Text>
        </TouchableOpacity>
      ) : (
        /**
         * TouchableWithoutFeedback
         * ─────────────────────────────────────────────────────
         * Komponen touch yang TIDAK memberikan visual feedback bawaan.
         * Cocok ketika kita ingin mengontrol sendiri animasi feedback-nya
         * (seperti di sini, kita atur scale dengan Animated.spring).
         *
         * onPressIn  → dipanggil saat jari mulai menyentuh
         * onPressOut → dipanggil saat jari diangkat atau geser keluar
         *
         * TouchableWithoutFeedback TIDAK bisa langsung menerima style,
         * maka kita bungkus kontennya dengan Animated.View.
         */
        <TouchableWithoutFeedback onPressIn={handlePressIn} onPressOut={handlePressOut}>
          <Animated.View style={[styles.holdBtn, { transform: [{ scale }] }]}>
            <Text style={styles.holdBtnText}>⏷ Tahan</Text>
          </Animated.View>
        </TouchableWithoutFeedback>
      )}
      <Text style={styles.hint}>Tahan 1.5 detik untuk konfirmasi</Text>
    </View>
  );
};

// ============================================================
// KOMPONEN UTAMA
// ============================================================

const GestureDemo = () => (
  <View>
    <DraggableBox />
    <LongPressDemo />
    {/* Catatan untuk mahasiswa tentang fitur swipe */}
    <View style={styles.infoBox}>
      <Text style={styles.infoTitle}>📌 Swipe to Delete</Text>
      <Text style={styles.infoText}>
        Demo PanResponder untuk swipe horizontal ada di{' '}
        <Text style={styles.bold}>Topik 3 → Card List</Text> di bawah.
        Lihat SwipeableCard.js untuk contoh penggunaan PanResponder
        dengan deteksi arah geser (kiri/kanan).
      </Text>
    </View>
  </View>
);

export default GestureDemo;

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
    fontFamily: 'monospace',
  },
  dragArea: {
    width: '100%',
    height: 160,
    backgroundColor: '#EEF2FF',
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C5CAE9',
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
    overflow: 'hidden',
  },
  dragAreaLabel: {
    position: 'absolute',
    top: 8,
    left: 10,
    fontSize: 11,
    color: '#9FA8DA',
    fontWeight: '600',
  },
  draggable: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 8,
  },
  draggableText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  progressTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#E0E0E0',
    borderRadius: 5,
    overflow: 'hidden', // agar progress bar tidak keluar dari track
    marginBottom: 10,
  },
  progressBar: {
    height: '100%',
    borderRadius: 5,
  },
  statusText: {
    fontSize: 14,
    color: '#424242',
    marginBottom: 14,
    fontWeight: '500',
  },
  holdBtn: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 36,
    paddingVertical: 14,
    borderRadius: 30,
    marginBottom: 10,
  },
  holdBtnText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 15,
  },
  btn: {
    backgroundColor: '#1565C0',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    marginBottom: 8,
  },
  btnGreen: {
    backgroundColor: '#388E3C',
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
  hint: {
    fontSize: 11,
    color: '#9E9E9E',
    fontStyle: 'italic',
  },
  infoBox: {
    backgroundColor: '#FFF8E1',
    borderRadius: 10,
    padding: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  infoTitle: {
    fontWeight: '700',
    fontSize: 13,
    color: '#E65100',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: '#5D4037',
    lineHeight: 18,
  },
  bold: {
    fontWeight: '700',
  },
});
