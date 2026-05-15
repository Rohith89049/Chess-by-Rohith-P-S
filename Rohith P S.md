# ♟ CHESS.EXE — Play the Future

> A fully-featured, futuristic chess game built with **zero dependencies** — pure HTML, CSS, and JavaScript.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Play%20Now-00e5ff?style=for-the-badge)](https://YOUR_USERNAME.github.io/chess-exe)
[![License](https://img.shields.io/badge/License-MIT-ffc107?style=for-the-badge)](LICENSE)
[![HTML](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](index.html)
[![CSS](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](css/style.css)
[![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](js/chess.js)

---

## 🎮 Features

### Core Game
- ✅ **Complete chess engine** — all piece movements, castling, en passant, pawn promotion
- ✅ **Check, checkmate & stalemate** detection
- ✅ **vs Computer** — AI opponent powered by Minimax with Alpha-Beta pruning
- ✅ **2 Player** local mode — pass and play on the same screen
- ✅ **Move highlighting** — legal moves shown on click
- ✅ **Move history** in Standard Algebraic Notation (SAN)
- ✅ **Captured pieces** display

### Unique Features
- 🎯 **5 Bhagavad Gita difficulty levels** — Arjuna (Beginner) → Krishna (Master)
- 💥 **Kill animations** — every capture triggers a unique explosion with particles, shockwaves & piece-specific effects
- 🔒 **Undo system** — locked behind 10 secret codes (see below)
- 📖 **Full Rules page** — 6-tab complete chess rulebook
- 🎓 **Chess Academy** — 8 interactive lessons with quizzes & completion certificate
- 🌌 **Futuristic UI** — cyberpunk design with particle effects, glitch animations & custom cursor

---

## 🚀 Quick Start

### Option 1 — Open Directly
```bash
git clone https://github.com/YOUR_USERNAME/chess-exe.git
cd chess-exe
# Open index.html in your browser
open index.html        # macOS
start index.html       # Windows
xdg-open index.html    # Linux
```

### Option 2 — GitHub Pages (Live)
1. Fork this repository
2. Go to **Settings → Pages**
3. Set source to `main` branch, `/ (root)`
4. Visit `https://YOUR_USERNAME.github.io/chess-exe`

### Option 3 — Local Server
```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .

# Then open http://localhost:8080
```

---

## 📁 Project Structure

```
chess-exe/
├── index.html          # Main HTML — all pages (landing, game, rules, learn)
├── css/
│   └── style.css       # All styles — layout, animations, game board, UI
├── js/
│   └── chess.js        # Chess engine + AI + game logic + UI interactions
├── README.md           # This file
├── LICENSE             # MIT License
└── .gitignore          # Git ignore rules
```

---

## 🕹️ How to Play

1. **Click "▶ PLAY NOW"** on the landing page
2. **Choose a mode** — vs Computer or 2 Players
3. **Select your difficulty** (AI mode only):

| Level | Name | Sanskrit | Difficulty |
|-------|------|----------|------------|
| 🏹 1 | Arjuna | अर्जुन | Beginner |
| ⚖️ 2 | Dharma | धर्म | Easy |
| 🔥 3 | Karma | कर्म | Medium |
| 🌌 4 | Brahma | ब्रह्म | Hard |
| 🪈 5 | Krishna | कृष्ण | Master |

4. **Click a piece** to select it — valid moves highlight in cyan
5. **Click a highlighted square** to move

---

## 🔒 Undo System — Secret Codes

The Undo button is locked. Enter any of these codes to unlock it for your session:

| Code | Code |
|------|------|
| `KNIGHT2024` | `KASPAROV1` |
| `CHECKMATE1` | `DEEPBLUE99` |
| `RXDE7QXH8` | `ENDGAME42` |
| `ALPHAZERO` | `ROOKX8QX1` |
| `CHESSEXE10` | `QUEENSIDE0` |

---

## 💥 Kill Animations

Every capture triggers a unique animation based on the attacking piece:

| Piece | Label | Weapon | Color |
|-------|-------|--------|-------|
| ♙ Pawn | ⚔ SLAIN! | ⚔️ | Gold |
| ♘ Knight | 🐴 TRAMPLED! | 🐴 | Cyan |
| ♗ Bishop | ✝ SMITED! | ✨ | White |
| ♖ Rook | 🏰 CRUSHED! | 🏰 | Red |
| ♕ Queen | 👑 DESTROYED! | 💎 | Amber |
| ♔ King | ♚ FALLEN! | ⚡ | Emerald |

---

## 🎓 Chess Academy

8 interactive lessons with quizzes:

1. What Is Chess?
2. The Chessboard
3. How Pieces Move
4. Check & Checkmate
5. Special Moves (Castling, En Passant, Promotion)
6. Opening Strategy
7. Tactics & Patterns (Fork, Pin, Skewer, Discovered Attack)
8. Endgame Basics

Complete all 8 to earn the **🏆 Certified Chess Player** badge.

---

## 🧠 Technical Details

### Chess Engine
- Full legal move generation for all 6 piece types
- Castling (kingside & queenside) with all legal conditions
- En passant capture detection
- Pawn promotion with piece selection UI
- Check, checkmate and stalemate detection
- Move history with Standard Algebraic Notation (SAN)

### AI Algorithm
```
Minimax with Alpha-Beta Pruning + Positional Scoring Tables (PST)

Depth by level:
  Arjuna  (LVL 1) → depth 1  (random-ish)
  Dharma  (LVL 2) → depth 2
  Karma   (LVL 3) → depth 3
  Brahma  (LVL 4) → depth 4
  Krishna (LVL 5) → depth 5  (strongest)
```

### Tech Stack
```
Frontend:   HTML5, CSS3 (custom properties, keyframe animations, grid/flexbox)
Logic:      Vanilla JavaScript ES6+ (no frameworks, no libraries)
Fonts:      Google Fonts (Orbitron, Rajdhani, Share Tech Mono)
AI:         Minimax algorithm with Alpha-Beta pruning
Build:      None — zero build step required
```

---

## 📸 Screenshots

| Landing Page | Game Board | Chess Academy |
|:---:|:---:|:---:|
| *(Futuristic hero with glitch animation)* | *(High-contrast board with kill FX)* | *(8-lesson interactive academy)* |

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m 'Add some feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

### Ideas for contributions
- [ ] Chess clock / timer
- [ ] Online multiplayer (WebSockets)
- [ ] Opening book database
- [ ] Game save/load (localStorage)
- [ ] PGN import/export
- [ ] Sound effects
- [ ] Mobile touch improvements

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 👤 Author

Built with ❤️ and pure JavaScript.

**GitHub:** [@YOUR_USERNAME](https://github.com/YOUR_USERNAME)

---

<div align="center">
  <strong>⭐ Star this repo if you like it!</strong><br/>
  <em>"Let right deeds be thy motive, not the fruit which comes from them."</em><br/>
  <small>— Bhagavad Gita</small>
</div>
