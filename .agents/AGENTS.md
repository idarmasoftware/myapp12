# AGENTS.md — MyApp12

## Deskripsi Proyek
Aplikasi Expo (React Native) untuk Pertemuan 12 — **Animasi & Interaksi**.

**Materi pokok:** Animated API Dasar | Gesture Handling | UX Micro-interactions

## Teknologi & Library

| Library | Versi | Kegunaan |
|---|---|---|
| `expo` | ~58.0.26 | Framework utama |
| `react-native` | 0.88.1 | UI toolkit |
| `react-native-safe-area-context` | SDK 58 compatible | SafeAreaView yang tidak deprecated |
| `react-native-gesture-handler` | ~3.3.0 | Library gesture (siap digunakan) |
| `react-native-reanimated` | 4.7.1 | Library animasi lanjutan (siap digunakan) |

> Semua animasi menggunakan **Animated API bawaan React Native** + **PanResponder** agar kompatibel Expo Go tanpa dev build.

## Struktur Folder

```
MyApp12/
├── App.js                            # Entry point — Tab navigator 3 topik
├── components/
│   ├── AnimatedAPIDemo.js            # Topik 1: timing, spring, loop, sequence, interpolate
│   ├── GestureDemo.js                # Topik 2: PanResponder (drag 2D, long press)
│   ├── MicroInteractionDemo.js       # Topik 3: Like, Toggle, Submit, Swipe Delete
│   ├── LikeButton.js                 # Micro-interaction: scale bounce + warna
│   ├── SwipeableCard.js              # Swipe to Delete dengan Fade Out + Collapse
│   └── CardList.js                   # Daftar kartu + Reset + Empty state
├── assets/
├── .agents/
│   ├── AGENTS.md                     # Dokumentasi ini
│   └── PROGRESS.md                   # Catatan progres
└── package.json
```

## Arsitektur Aplikasi (3 Tab)

```
App.js  (tab bar + fade transition antar tab)
├── Tab 1 — AnimatedAPIDemo.js
│   ├── A. FadeSlideDemo    → Animated.timing + parallel (opacity + translateY)
│   ├── B. SpringBounceDemo → Animated.spring (bounciness)
│   ├── C. SpinnerDemo      → Animated.loop + interpolate (0deg → 360deg)
│   └── D. SequenceDemo     → Animated.sequence (3 kotak berurutan)
│
├── Tab 2 — GestureDemo.js
│   ├── A. DraggableBox     → PanResponder + Animated.ValueXY (drag 2D + snap back)
│   └── B. LongPressDemo    → PanResponder + progress bar animasi
│
└── Tab 3 — MicroInteractionDemo.js
    ├── A. LikeButton       → scale bounce (native) + color (JS) — 2 node terpisah
    ├── B. AnimatedToggle   → spring posisi + timing warna background
    ├── C. SubmitButton     → width collapse → lingkaran → centang (spring)
    └── D. CardList         → SwipeableCard × N (swipe + fade out + collapse)
```

## Aturan Driver

| Property | Native Driver | Alasan |
|---|---|---|
| `opacity`, `transform` | ✅ `true` | Didukung penuh native |
| `backgroundColor`, `width`, `height`, `color` | ❌ `false` | Harus lewat JS bridge |
| Node berbeda boleh pakai driver berbeda | ✅ | Asal tidak **node yang sama** |

## Cara Menjalankan
```bash
npx expo start
```
Scan QR code dengan Expo Go. Tidak memerlukan dev build.
