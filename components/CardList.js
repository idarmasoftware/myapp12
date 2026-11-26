/**
 * ============================================================
 * FILE: CardList.js
 * TOPIK: Komponen Daftar dengan State Management
 * ============================================================
 *
 * CardList adalah komponen "pengelola" (container) yang:
 *   1. Menyimpan data daftar kartu di state
 *   2. Me-render daftar SwipeableCard
 *   3. Menangani event hapus dari tiap kartu
 *   4. Menampilkan Empty State saat daftar kosong
 *   5. Menyediakan tombol Reset
 *
 * KONSEP YANG DIPELAJARI:
 * ┌────────────────────────────────────────────────────────────┐
 * │  State lifting       → data dikelola di komponen induk    │
 * │  Callback prop       → anak memberi tahu induk via fungsi │
 * │  Array.filter()      → hapus item dari array state        │
 * │  Conditional render  → tampilkan UI berbeda sesuai kondisi│
 * │  .map() dengan key   → render daftar komponen React       │
 * └────────────────────────────────────────────────────────────┘
 *
 * POLA ARSITEKTUR:
 *
 *   CardList (Parent)
 *   ├── menyimpan data: cards[]
 *   ├── mendefinisikan: handleDelete(id)
 *   └── merender: SwipeableCard × N
 *                   └── memanggil: onDelete(id) saat swipe selesai
 *
 * Ini disebut "lifting state up" — data diletakkan di komponen tertinggi
 * yang membutuhkan akses ke data tersebut.
 */

import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import SwipeableCard from './SwipeableCard';

/**
 * Data awal untuk daftar kartu.
 *
 * Diletakkan DI LUAR komponen agar tidak dibuat ulang setiap render.
 * Ini adalah optimasi kecil yang baik untuk data yang tidak akan berubah.
 *
 * Setiap item adalah objek dengan:
 *   id       → pengenal unik (string), digunakan sebagai key dan untuk hapus
 *   emoji    → ikon visual kartu
 *   title    → judul utama
 *   subtitle → deskripsi tambahan
 */
const INITIAL_DATA = [
  { id: '1', emoji: '🎵', title: 'Blinding Lights', subtitle: 'The Weeknd • After Hours' },
  { id: '2', emoji: '🎸', title: 'Bohemian Rhapsody', subtitle: 'Queen • A Night at the Opera' },
  { id: '3', emoji: '🎹', title: 'Clocks', subtitle: 'Coldplay • A Rush of Blood to the Head' },
  { id: '4', emoji: '🎤', title: 'Shape of You', subtitle: 'Ed Sheeran • ÷ (Divide)' },
  { id: '5', emoji: '🥁', title: 'In the Air Tonight', subtitle: 'Phil Collins • Face Value' },
  { id: '6', emoji: '🎺', title: 'So What', subtitle: 'Miles Davis • Kind of Blue' },
  { id: '7', emoji: '🪗', title: 'La Vie en Rose', subtitle: 'Édith Piaf • Recital 1961' },
];

const CardList = () => {
  /**
   * useState(INITIAL_DATA)
   * ─────────────────────────────────────────────────────────────
   * State 'cards' menyimpan array kartu yang saat ini ditampilkan.
   * Nilai awalnya adalah INITIAL_DATA (semua 7 kartu).
   *
   * Saat pengguna menghapus kartu:
   *   1. SwipeableCard menjalankan animasinya
   *   2. Setelah animasi selesai, SwipeableCard memanggil onDelete(id)
   *   3. handleDelete(id) dipanggil di sini
   *   4. setCards() memperbarui state dengan array yang sudah difilter
   *   5. React me-render ulang daftar tanpa kartu yang dihapus
   */
  const [cards, setCards] = useState(INITIAL_DATA);

  /**
   * handleDelete(id)
   * ─────────────────────────────────────────────────────────────
   * Fungsi ini dipanggil oleh SwipeableCard setelah animasi hapus selesai.
   * Parameter id adalah pengenal kartu yang ingin dihapus.
   *
   * Array.filter() membuat array BARU yang hanya berisi item dengan
   * kondisi yang TRUE. Kita filter: hanya simpan kartu yang id-nya
   * BUKAN id yang dihapus (card.id !== id).
   *
   * Contoh: cards = [{id:'1'}, {id:'2'}, {id:'3'}]
   *         handleDelete('2')
   *         hasil: [{id:'1'}, {id:'3'}]  ← id '2' sudah difilter keluar
   *
   * setCards((prev) => ...)
   *   → Menggunakan callback form untuk memastikan kita menggunakan
   *     nilai 'prev' (nilai state terbaru), bukan nilai yang mungkin
   *     sudah stale (outdated) dari closure.
   */
  const handleDelete = (id) => {
    setCards((prev) => prev.filter((card) => card.id !== id));
  };

  /**
   * handleReset()
   * ─────────────────────────────────────────────────────────────
   * Mengembalikan cards ke INITIAL_DATA (semua 7 kartu kembali).
   * Ini membuktikan bahwa INITIAL_DATA adalah "source of truth" awal.
   */
  const handleReset = () => {
    setCards(INITIAL_DATA);
  };

  return (
    <View style={styles.container}>

      {/* Header dengan info jumlah kartu tersisa dan tombol reset */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>🎶 Playlist Saya</Text>
          <Text style={styles.subtitle}>
            {/**
             * Template literal untuk interpolasi data ke string teks.
             * cards.length → jumlah item saat ini di array cards.
             * INITIAL_DATA.length → jumlah item awal (7).
             *
             * Ini secara otomatis diperbarui setiap kartu dihapus
             * karena komponen re-render saat state berubah.
             */}
            {cards.length} lagu tersisa • Geser kiri untuk hapus
          </Text>
        </View>

        {/**
         * Conditional rendering: tampilkan tombol Reset HANYA jika
         * ada kartu yang sudah dihapus (cards.length < total awal).
         *
         * Pola: {kondisi && <Komponen />}
         *   - Jika kondisi TRUE  → Komponen dirender
         *   - Jika kondisi FALSE → tidak ada yang dirender
         *
         * Short-circuit evaluation: JavaScript mengevaluasi && dari kiri,
         * jika kiri FALSE maka kanan tidak dievaluasi (tidak dirender).
         */}
        {cards.length < INITIAL_DATA.length && (
          <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
            <Text style={styles.resetText}>↺ Reset</Text>
          </TouchableOpacity>
        )}
      </View>

      {/**
       * Conditional rendering berdasarkan panjang array:
       *   cards.length === 0 → tampilkan Empty State
       *   cards.length > 0   → tampilkan daftar kartu
       *
       * Pola ternary: {kondisi ? <ComponentJikaTrue /> : <ComponentJikaFalse />}
       */}
      {cards.length === 0 ? (

        // ── Empty State ──────────────────────────────────────
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyEmoji}>🎵</Text>
          <Text style={styles.emptyTitle}>Playlist Kosong!</Text>
          <Text style={styles.emptySubtitle}>
            Semua lagu telah dihapus. Tekan Reset untuk memulai ulang.
          </Text>
          <TouchableOpacity style={styles.resetButtonLarge} onPress={handleReset}>
            <Text style={styles.resetTextLarge}>↺ Reset Playlist</Text>
          </TouchableOpacity>
        </View>

      ) : (

        // ── Daftar Kartu ─────────────────────────────────────
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          scrollEventThrottle={16} // throttle scroll event agar tidak terlalu sering
        >
          {/**
           * Array.map() untuk merender daftar komponen
           * ─────────────────────────────────────────────────────
           * .map() mengiterasi setiap item di array 'cards' dan
           * mengembalikan komponen SwipeableCard untuk setiap item.
           *
           * key={card.id}
           * → Prop 'key' WAJIB ada saat me-render daftar di React.
           * → Key harus UNIK di antara sibling (saudara satu level).
           * → Jangan pakai index array sebagai key jika daftarnya bisa berubah
           *   (hapus/tambah item), karena index berubah saat item dihapus.
           * → Gunakan ID unik dari data (seperti card.id di sini).
           *
           * onDelete={handleDelete}
           * → Meneruskan fungsi handleDelete ke SwipeableCard.
           * → SwipeableCard akan memanggil onDelete(item.id) saat hapus.
           * → Ini adalah pola "callback prop" untuk komunikasi child → parent.
           */}
          {cards.map((card) => (
            <SwipeableCard
              key={card.id}
              item={card}
              onDelete={handleDelete}
            />
          ))}
          <Text style={styles.tip}>💡 Geser kartu ke kiri untuk menghapus</Text>
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#212121',
  },
  subtitle: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  listContent: {
    paddingTop: 4,
    paddingBottom: 20,
  },
  resetButton: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  resetText: {
    color: '#1976D2',
    fontWeight: '700',
    fontSize: 13,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyEmoji: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212121',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  resetButtonLarge: {
    backgroundColor: '#1976D2',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 28,
  },
  resetTextLarge: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  tip: {
    textAlign: 'center',
    color: '#BDBDBD',
    fontSize: 12,
    marginTop: 8,
    fontStyle: 'italic',
  },
});

export default CardList;
