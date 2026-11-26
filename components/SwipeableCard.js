/**
 * ============================================================
 * FILE: SwipeableCard.js
 * TOPIK: Gesture Handling — Swipe to Delete dengan Fade Out
 * ============================================================
 *
 * Komponen ini adalah kartu individual yang dapat digeser ke kiri
 * untuk dihapus dari daftar, dengan 3 animasi yang berjalan bersamaan:
 *   1. Geser keluar layar (translateX)
 *   2. Menghilang (opacity: Fade Out)
 *   3. Menyusut tinggi (height → 0: Collapse)
 *
 * KONSEP YANG DIPELAJARI:
 * ┌────────────────────────────────────────────────────────────────┐
 * │  PanResponder          → deteksi dan handle gesture swipe     │
 * │  onMoveShouldSet...    → filter gesture horisontal vs vertikal│
 * │  Animated.parallel     → 3 animasi berjalan bersamaan         │
 * │  Animated.timing delay → animasi collapse dimulai belakangan  │
 * │  interpolate           → warna background berubah saat swipe  │
 * │  extrapolate: 'clamp'  → batasi nilai interpolasi             │
 * └────────────────────────────────────────────────────────────────┘
 */

import React, { useRef } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';

/**
 * KONSTANTA:
 *
 * SWIPE_THRESHOLD: -120
 * → Jarak minimum geser ke kiri (negatif = ke kiri) untuk trigger hapus.
 * → Jika pengguna melepas jari sebelum mencapai -120px, kartu kembali.
 *
 * CARD_HEIGHT: 90
 * → Tinggi kartu dalam px (termasuk margin bawah 10px).
 * → Saat dihapus, tinggi akan dikurangi dari 90 → 0 (efek collapse).
 */
const SWIPE_THRESHOLD = -120;
const CARD_HEIGHT = 90;

/**
 * Props:
 * @param {object}   item       - Data kartu: { id, title, subtitle, emoji }
 * @param {function} onDelete   - Callback dipanggil dengan item.id setelah animasi hapus selesai
 */
const SwipeableCard = ({ item, onDelete }) => {
  /**
   * Tiga Animated.Value untuk tiga efek animasi berbeda:
   *
   * translateX → posisi horizontal kartu
   *   Nilai 0    = posisi normal (di tempat)
   *   Nilai -500 = kartu sudah keluar layar ke kiri
   *
   * opacity → tingkat transparansi kartu
   *   Nilai 1 = sepenuhnya terlihat
   *   Nilai 0 = sepenuhnya transparan (Fade Out)
   *
   * cardHeight → tinggi wrapper kartu
   *   Nilai 90 = tinggi normal
   *   Nilai 0  = kartu "dilipat" dan menghilang dari layout (Collapse)
   *
   * ⚠️ Semua menggunakan useNativeDriver: false karena:
   *   - translateX digunakan untuk interpolasi warna (backgroundColor)
   *     yang membutuhkan JS driver
   *   - cardHeight adalah properti layout yang tidak didukung native driver
   *   - opacity di sini harus satu driver dengan yang lain dalam parallel
   */
  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const cardHeight = useRef(new Animated.Value(CARD_HEIGHT)).current;

  /**
   * Interpolasi: tampilkan label "Hapus" saat kartu di-swipe
   * ─────────────────────────────────────────────────────────────
   * Ketika translateX = -120 (threshold), opacity label = 1 (terlihat)
   * Ketika translateX =    0 (posisi awal), opacity label = 0 (tersembunyi)
   *
   * extrapolate: 'clamp'
   * → Tanpa clamp: jika translateX > 0 atau < -120, nilai bisa melewati
   *   batas 0 dan 1 (misalnya: -0.5 atau 1.5)
   * → Dengan 'clamp': nilai dibatasi antara outputRange[0] dan outputRange[-1]
   *   Nilai tidak akan pernah di bawah 0 atau di atas 1.
   */
  const deleteOpacity = translateX.interpolate({
    inputRange: [SWIPE_THRESHOLD, 0],  // -120 sampai 0
    outputRange: [1, 0],               // terlihat sampai tersembunyi
    extrapolate: 'clamp',              // jangan melewati batas
  });

  /**
   * Interpolasi: warna background berubah saat di-swipe
   * ─────────────────────────────────────────────────────────────
   * Saat kartu digeser ke kiri, background berubah warna:
   *   -120px → merah muda (peringatan akan dihapus)
   *   -60px  → oranye muda (sedang digeser)
   *   0px    → putih (posisi normal)
   *
   * Ini memberikan feedback visual bahwa kartu sedang dalam mode "hapus".
   */
  const cardBackground = translateX.interpolate({
    inputRange: [SWIPE_THRESHOLD, SWIPE_THRESHOLD / 2, 0],
    outputRange: ['#FFEBEE', '#FFF3E0', '#FFFFFF'],
    extrapolate: 'clamp',
  });

  /**
   * PanResponder untuk mendeteksi gesture swipe horizontal
   * ─────────────────────────────────────────────────────────────
   */
  const panResponder = useRef(
    PanResponder.create({
      /**
       * onStartShouldSetPanResponder: () => false
       * ─────────────────────────────────────────────────────────
       * Return FALSE karena kita TIDAK mau langsung ambil kontrol saat
       * jari pertama kali menyentuh (itu akan mengganggu ScrollView parent).
       *
       * Kita hanya mau ambil kontrol jika pengguna BENAR-BENAR menggeser.
       */
      onStartShouldSetPanResponder: () => false,

      /**
       * onMoveShouldSetPanResponder
       * ─────────────────────────────────────────────────────────
       * Dipanggil saat jari mulai bergerak. Return true/false untuk
       * memutuskan apakah PanResponder ini akan mengambil alih gesture.
       *
       * Logika filter gesture:
       *   Math.abs(dx) > Math.abs(dy)  → gerakan lebih horizontal daripada vertikal
       *   Math.abs(dx) > 10            → sudah bergerak minimal 10px (bukan getaran)
       *
       * Tanpa filter ini, scroll vertikal pada ScrollView parent akan
       * terganggu karena PanResponder kartu ikut mendeteksi sentuhan.
       */
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return (
          Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
          Math.abs(gestureState.dx) > 10
        );
      },

      /**
       * onPanResponderMove
       * ─────────────────────────────────────────────────────────
       * Dipanggil terus saat jari bergerak.
       *
       * gestureState.dx = total perpindahan horizontal dari titik awal
       * Negatif = ke kiri, Positif = ke kanan
       *
       * Kita hanya izinkan geser ke KIRI (dx < 0).
       * .setValue() mengubah nilai Animated langsung tanpa animasi.
       */
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dx < 0) {
          translateX.setValue(gestureState.dx);
        }
      },

      /**
       * onPanResponderRelease
       * ─────────────────────────────────────────────────────────
       * Dipanggil saat jari diangkat dari layar.
       *
       * Dua kemungkinan:
       *   A) Swipe sudah cukup jauh (< threshold) → hapus kartu
       *   B) Swipe kurang jauh                    → kembalikan kartu
       */
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx < SWIPE_THRESHOLD) {
          /**
           * KASUS A: Swipe cukup → jalankan animasi hapus
           *
           * Animated.parallel([anim1, anim2, anim3])
           * ─────────────────────────────────────────────────────
           * Menjalankan 3 animasi secara BERSAMAAN:
           *   1. Geser kartu keluar ke kiri (translateX → -500)
           *   2. Fade out (opacity → 0)
           *   3. Collapse tinggi (cardHeight → 0) ← dengan delay
           *
           * Kenapa collapse punya delay 200ms?
           * Agar efek terasa natural:
           *   Kartu menghilang dulu (fade+slide selama 300ms)
           *   BARU KEMUDIAN ruangnya tertutup (collapse mulai 200ms)
           *   Ini mencegah "lompatan" tiba-tiba pada list
           */
          Animated.parallel([
            // 1. Kartu meluncur keluar ke kiri
            Animated.timing(translateX, {
              toValue: -500,
              duration: 300,
              useNativeDriver: false,
            }),
            // 2. Kartu memudar (Fade Out)
            Animated.timing(opacity, {
              toValue: 0,
              duration: 300,
              useNativeDriver: false,
            }),
            // 3. Ruang kartu menyusut (Collapse) — dimulai 200ms setelah yang lain
            Animated.timing(cardHeight, {
              toValue: 0,
              duration: 350,
              delay: 200,         // tunggu 200ms sebelum mulai collapse
              useNativeDriver: false,
            }),
          ]).start(() => {
            /**
             * Callback .start() dipanggil setelah SEMUA animasi dalam
             * parallel selesai (animasi terlama = cardHeight = 350+200=550ms).
             *
             * Baru setelah ini kita hapus item dari state parent (CardList).
             * Ini penting agar item benar-benar hilang dari DOM/layout
             * hanya setelah animasi sepenuhnya selesai.
             */
            onDelete(item.id);
          });

        } else {
          /**
           * KASUS B: Swipe kurang → kembalikan kartu ke posisi awal
           *
           * Animated.spring memberikan efek "snap back" yang natural,
           * seperti kartu ditarik karet dan dilepas.
           * Gunakan spring (bukan timing) untuk feel yang lebih hidup.
           */
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: false,
            bounciness: 8,
          }).start();
        }
      },
    })
  ).current;

  return (
    /**
     * Struktur JSX:
     *
     * Animated.View (wrapper) → mengontrol height + opacity
     *   └── View (delete background) → background merah + teks "Hapus"
     *       └── Animated.View (card) → kartu utama yang bisa di-swipe
     *             └── konten kartu...
     *
     * Layer disusun: background merah ada DI BAWAH kartu.
     * Saat kartu digeser ke kiri, background merah terekspos.
     * Ini lebih efisien daripada membuat dua komponen terpisah.
     */

    // Wrapper luar: mengontrol tinggi dan opacity untuk efek Collapse + Fade Out
    <Animated.View style={[styles.wrapper, { height: cardHeight, opacity }]}>

      {/* Background merah yang terlihat saat kartu digeser — posisi: absolute */}
      <View style={styles.deleteBackground}>
        {/* Opacity label "Hapus" berubah sesuai seberapa jauh kartu digeser */}
        <Animated.Text style={[styles.deleteText, { opacity: deleteOpacity }]}>
          🗑️ Hapus
        </Animated.Text>
      </View>

      {/* Kartu utama yang bisa digeser — ditempel event handler PanResponder */}
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{ translateX }],  // posisi bergeser saat di-swipe
            backgroundColor: cardBackground, // warna berubah saat di-swipe
          },
        ]}
        {...panResponder.panHandlers} // ← hubungkan PanResponder ke elemen ini
      >
        <Text style={styles.emoji}>{item.emoji}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            {item.subtitle}
          </Text>
        </View>
        <Text style={styles.swipeHint}>← geser</Text>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',   // sembunyikan konten yang keluar dari batas height
    marginHorizontal: 16,
    marginBottom: 10,
  },
  deleteBackground: {
    position: 'absolute', // posisi absolut di belakang kartu
    top: 0,
    bottom: 0,
    right: 0,
    left: 0,
    backgroundColor: '#FF5252',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'flex-end', // teks "Hapus" di sisi kanan
    paddingRight: 20,
  },
  deleteText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
    gap: 12,
  },
  emoji: {
    fontSize: 32,
  },
  textContainer: {
    flex: 1, // mengisi sisa ruang horizontal
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: '#757575',
  },
  swipeHint: {
    fontSize: 11,
    color: '#BDBDBD',
    fontStyle: 'italic',
  },
});

export default SwipeableCard;
