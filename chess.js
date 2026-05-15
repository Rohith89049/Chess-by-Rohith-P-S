/* ============================================================
   CHESS.EXE — Main JavaScript
   Chess engine, AI (Minimax + Alpha-Beta), game UI,
   kill animations, learn academy, rules navigation.
   GitHub: https://github.com/YOUR_USERNAME/chess-exe
============================================================ */

'use strict';

/* ─── PAGE NAV ─── */
const ALL_PAGES=['landingPage','gamePage','rulesPage','learnPage'];
function showPage(id){
  ALL_PAGES.forEach(p=>{const el=document.getElementById(p);if(el)el.classList.remove('active');});
  const target=document.getElementById(id);
  if(target){target.classList.add('active');window.scrollTo(0,0);}
}
function goLanding(){showPage('landingPage');}
function goGame(){showPage('gamePage');}

/* ─── CURSOR ─── */
const curEl=document.getElementById('cursor'),trailEl=document.getElementById('cursor-trail');
let mx=0,my=0;
document.addEventListener('mousemove',e=>{
  mx=e.clientX;my=e.clientY;
  curEl.style.left=mx+'px';curEl.style.top=my+'px';
});
let tx=0,ty=0;
setInterval(()=>{tx+=(mx-tx)*.14;ty+=(my-ty)*.14;trailEl.style.left=tx+'px';trailEl.style.top=ty+'px';},16);

/* ─── LANDING ─── */
const heroBg=document.getElementById('heroBg');
for(let r=0;r<8;r++)for(let c=0;c<8;c++){const s=document.createElement('div');s.className='hbsq '+((r+c)%2===0?'light':'dark');heroBg.appendChild(s);}

const sbPc={0:['♜','♞','♝','♛','♚','♝','♞','♜'],1:['♟','♟','♟','♟','♟','♟','♟','♟'],6:['♙','♙','♙','♙','♙','♙','♙','♙'],7:['♖','♘','♗','♕','♔','♗','♘','♖']};
const sbEl=document.getElementById('showcaseBoard');
for(let r=0;r<8;r++)for(let c=0;c<8;c++){
  const s=document.createElement('div');s.className='sb-sq '+((r+c)%2===0?'l':'d');
  const sym=sbPc[r]&&sbPc[r][c]?sbPc[r][c]:'';
  if(sym){const sp=document.createElement('span');sp.style.cssText=r<2?'color:#111;text-shadow:0 0 4px rgba(255,193,7,.5);':'color:#fff;text-shadow:0 0 3px #000,-1px -1px 0 #333,1px 1px 0 #333;';sp.textContent=sym;s.appendChild(sp);}
  sbEl.appendChild(s);
}
let sbIdx=0;const sbHl=[[4,4],[5,3],[3,5],[2,4],[4,6],[6,4]];
setInterval(()=>{document.querySelectorAll('.sb-sq').forEach(s=>s.classList.remove('hlg'));const[hr,hc]=sbHl[sbIdx++%sbHl.length];const sq=sbEl.children[hr*8+hc];if(sq)sq.classList.add('hlg');},1600);

function animCount(el,target,sfx,dur){const t0=performance.now();(function run(now){const p=Math.min((now-t0)/dur,1),e=1-Math.pow(1-p,3);el.textContent=Math.round(e*target)+(sfx||'');if(p<1)requestAnimationFrame(run);})(t0);}

let statsOk=false;
const revObs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(!e.isIntersecting)return;e.target.classList.add('visible');if(e.target.id==='statBar'&&!statsOk){statsOk=true;animCount(document.getElementById('s1'),32,'',1200);animCount(document.getElementById('s2'),20,'+',1400);animCount(document.getElementById('s3'),3,'',1000);animCount(document.getElementById('s4'),2,'',800);}});},{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>revObs.observe(el));

function spawnP(){const p=document.createElement('div');p.className='particle';const sz=Math.random()*3+1,drift=(Math.random()-.5)*200+'px',col=Math.random()>.5?'rgba(0,229,255,':'rgba(255,193,7,';p.style.cssText=`width:${sz}px;height:${sz}px;background:${col}${.3+Math.random()*.4});left:${Math.random()*100}vw;animation-duration:${6+Math.random()*8}s;--drift:${drift};`;document.body.appendChild(p);setTimeout(()=>p.remove(),(14+Math.random()*8)*1000);}
for(let i=0;i<16;i++)setTimeout(spawnP,i*300);setInterval(spawnP,2000);

// Init default difficulty card
setTimeout(()=>pickDiff(1),50);

/* ─── RULES PAGE TABS ─── */
function switchRulesTab(name,btn){
  document.querySelectorAll('#rulesPage .rules-content').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('#rulesPage .rules-tab-bar button').forEach(b=>b.classList.remove('active'));
  const panel=document.getElementById('rc-'+name);
  if(panel)panel.classList.add('active');
  if(btn)btn.classList.add('active');
}

/* ─── LEARN PAGE ─── */
let currentLesson=0;
const lessonDone=new Array(8).fill(false);

function goLesson(idx){
  // Hide all panels
  document.querySelectorAll('.lesson-panel').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.lesson-nav-item').forEach(n=>n.classList.remove('active'));
  const panel=document.getElementById('lesson-'+idx);
  if(panel)panel.classList.add('active');
  const navItems=document.querySelectorAll('#lessonNav .lesson-nav-item');
  if(navItems[idx])navItems[idx].classList.add('active');
  currentLesson=idx;
  window.scrollTo(0,0);
  // Build board for lesson 1
  if(idx===1)setTimeout(buildLesson1Board,50);
}

function buildLesson1Board(){
  const b=document.getElementById('boardLesson1');
  if(!b||b.children.length>0)return;
  const highlights=[[3,3],[3,4],[4,3],[4,4]]; // center squares d4,e4,d5,e5
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const s=document.createElement('div');
    s.className='lv-sq '+((r+c)%2===0?'l':'d');
    if(highlights.some(([hr,hc])=>hr===r&&hc===c))s.classList.add('hl');
    b.appendChild(s);
  }
}

function answerQuiz(lessonIdx,optIdx,correct){
  const container=document.getElementById('q'+lessonIdx);
  const result=document.getElementById('qr'+lessonIdx);
  if(!container||!result)return;
  // Disable all buttons
  container.querySelectorAll('.quiz-opt').forEach((btn,i)=>{
    btn.disabled=true;
    if(i===optIdx)btn.classList.add(correct?'correct':'wrong');
  });
  if(correct){
    result.textContent='✓ Correct! Well done.';
    result.className='quiz-result ok';
  } else {
    result.textContent='✗ Not quite — review the lesson and try again.';
    result.className='quiz-result no';
  }
}

function completeAndNext(lessonIdx){
  lessonDone[lessonIdx]=true;
  updateProgress();
  const next=lessonIdx+1;
  if(next<8){goLesson(next);}
  else{
    // Show completion screen
    document.querySelectorAll('.lesson-panel').forEach(p=>p.classList.remove('active'));
    document.querySelectorAll('#lessonNav .lesson-nav-item').forEach(n=>n.classList.remove('active'));
    const comp=document.getElementById('lesson-complete');
    if(comp)comp.classList.add('active');
  }
}

function updateProgress(){
  const done=lessonDone.filter(Boolean).length;
  const pct=Math.round((done/8)*100);
  const bar=document.getElementById('progressBar');
  const lbl=document.getElementById('progressLabel');
  if(bar)bar.style.width=pct+'%';
  if(lbl)lbl.textContent=done+' / 8';
  // Update nav item checkmarks
  lessonDone.forEach((isDone,i)=>{
    const chk=document.getElementById('lc'+i);
    if(chk)chk.textContent=isDone?'✓':'';
    const navItem=document.querySelectorAll('#lessonNav .lesson-nav-item')[i];
    if(navItem&&isDone)navItem.classList.add('done');
  });
}

/* ═══════════════════════════════════════════
   UNLOCK SYSTEM — 10 SECRET CODES
═══════════════════════════════════════════ */
const VALID_CODES=new Set([
  'KNIGHT2024','CHECKMATE1','RXDE7QXH8','ALPHAZERO',
  'KASPAROV1','DEEPBLUE99','ENDGAME42','ROOKX8QX1',
  'CHESSEXE10','QUEENSIDE0'
]);
let undoUnlocked=false;

function handleUndo(){
  if(!undoUnlocked){showUnlockModal();return;}
  doUndo();
}

function showUnlockModal(){
  removeUnlockModal();
  const ov=document.createElement('div');ov.className='unlock-ov';ov.id='unlockOv';
  ov.innerHTML=`
    <div class="unlock-box">
      <h3>🔒 UNDO LOCKED</h3>
      <p>Enter one of the 10 secret codes to unlock the Undo feature for this session.</p>
      <input type="text" id="unlockInput" placeholder="ENTER CODE" maxlength="12" autocomplete="off" spellcheck="false"/>
      <div class="unlock-err" id="unlockErr"></div>
      <div class="unlock-ok" id="unlockOk"></div>
      <button class="unlock-btn" onclick="tryUnlock()">UNLOCK</button>
      <div class="unlock-close" onclick="removeUnlockModal()">✕ CANCEL</div>
    </div>`;
  document.body.appendChild(ov);
  setTimeout(()=>{const inp=document.getElementById('unlockInput');if(inp){inp.focus();inp.addEventListener('keydown',e=>{if(e.key==='Enter')tryUnlock();});}},100);
}

function tryUnlock(){
  const inp=document.getElementById('unlockInput');
  if(!inp)return;
  const code=inp.value.trim().toUpperCase();
  const errEl=document.getElementById('unlockErr');
  const okEl=document.getElementById('unlockOk');
  if(VALID_CODES.has(code)){
    okEl.textContent='✓ CODE ACCEPTED — UNDO UNLOCKED!';
    errEl.textContent='';
    undoUnlocked=true;
    const undoBtn=document.getElementById('undoBtn');
    if(undoBtn){undoBtn.textContent='↩ UNDO';undoBtn.classList.remove('locked');undoBtn.classList.add('unlocked');undoBtn.title='Undo last move';}
    setTimeout(()=>removeUnlockModal(),1200);
  } else {
    errEl.textContent='✗ INVALID CODE — TRY AGAIN';
    okEl.textContent='';
    inp.value='';inp.focus();
    inp.style.borderColor='var(--red)';
    setTimeout(()=>{if(inp)inp.style.borderColor='rgba(255,193,7,.3)';},600);
  }
}
function removeUnlockModal(){const o=document.getElementById('unlockOv');if(o)o.remove();}

/* ═══════════════════════════════════════════
   RULES MODAL
═══════════════════════════════════════════ */
function showRules(){
  if(document.getElementById('rulesOv'))return;
  const ov=document.createElement('div');ov.className='rules-ov';ov.id='rulesOv';
  ov.innerHTML=`
  <div class="rules-box">
    <div class="rules-header">
      <h2>📖 CHESS RULES &amp; REGULATIONS</h2>
      <button class="rules-close-btn" onclick="closeRules()">✕</button>
    </div>
    <div class="rules-tabs">
      <button class="rtab active" onclick="switchTab('basics',this)">BASICS</button>
      <button class="rtab" onclick="switchTab('pieces',this)">PIECES</button>
      <button class="rtab" onclick="switchTab('special',this)">SPECIAL MOVES</button>
      <button class="rtab" onclick="switchTab('winning',this)">WIN CONDITIONS</button>
      <button class="rtab" onclick="switchTab('notation',this)">NOTATION</button>
      <button class="rtab" onclick="switchTab('tips',this)">STRATEGY TIPS</button>
    </div>
    <div class="rules-body">

      <!-- BASICS -->
      <div class="rpanel active" id="rpanel-basics">
        <div class="rsec">
          <h3>THE OBJECTIVE</h3>
          <p>Chess is a two-player strategy game played on an 8×8 board. Your goal is to <strong>checkmate</strong> the opponent's King — put it under attack with no legal escape.</p>
          <p>Each player controls <strong>16 pieces</strong>: 1 King, 1 Queen, 2 Rooks, 2 Bishops, 2 Knights, and 8 Pawns.</p>
        </div>
        <div class="rsec">
          <h3>THE BOARD</h3>
          <p>The board has <strong>64 squares</strong> in an 8×8 grid, alternating light and dark. Files (columns) are labelled <strong>a–h</strong> left to right. Ranks (rows) are numbered <strong>1–8</strong> bottom to top from White's side.</p>
          <p>White always occupies ranks 1 &amp; 2. Black always occupies ranks 7 &amp; 8. <strong>White always moves first.</strong></p>
          <div class="rtip"><strong>TIP:</strong> Place the board so a light square is in the bottom-right corner from your side.</div>
        </div>
        <div class="rsec">
          <h3>TURN STRUCTURE</h3>
          <ul>
            <li>Players alternate turns — <strong>White always goes first</strong></li>
            <li>On each turn you must move <strong>exactly one piece</strong></li>
            <li>You cannot skip a turn or pass</li>
            <li>A move is complete when you release the piece on its new square</li>
            <li>You <strong>may not move into check</strong> — your own king can never be left in danger</li>
          </ul>
        </div>
        <div class="rsec">
          <h3>CAPTURING</h3>
          <p>Move your piece onto a square occupied by an enemy piece to <strong>capture</strong> it — the enemy piece is removed from the board permanently. You cannot capture your own pieces.</p>
          <div class="rwarn"><strong>IMPORTANT:</strong> You must never leave your own King in check after any move. If you are in check, you must resolve it immediately.</div>
        </div>
      </div>

      <!-- PIECES -->
      <div class="rpanel" id="rpanel-pieces">
        <div class="rsec">
          <h3>PIECE MOVEMENTS &amp; VALUES</h3>
          <table class="piece-tbl">
            <thead><tr><th>White</th><th>Black</th><th>Piece</th><th>Movement</th><th>Value</th></tr></thead>
            <tbody>
              <tr>
                <td class="psym pw">♔</td><td class="psym pb">♚</td>
                <td><div class="pnm">KING</div></td>
                <td>One square in any direction. Cannot move into check. Most important piece — losing it ends the game.</td>
                <td class="pval">∞</td>
              </tr>
              <tr>
                <td class="psym pw">♕</td><td class="psym pb">♛</td>
                <td><div class="pnm">QUEEN</div></td>
                <td>Any number of squares in any direction — horizontal, vertical, or diagonal. Most powerful piece on the board.</td>
                <td class="pval">9</td>
              </tr>
              <tr>
                <td class="psym pw">♖</td><td class="psym pb">♜</td>
                <td><div class="pnm">ROOK</div></td>
                <td>Any number of squares horizontally or vertically. Essential for endgames. Used in castling with the King.</td>
                <td class="pval">5</td>
              </tr>
              <tr>
                <td class="psym pw">♗</td><td class="psym pb">♝</td>
                <td><div class="pnm">BISHOP</div></td>
                <td>Any number of squares diagonally. Each bishop stays on its starting color for the entire game.</td>
                <td class="pval">3</td>
              </tr>
              <tr>
                <td class="psym pw">♘</td><td class="psym pb">♞</td>
                <td><div class="pnm">KNIGHT</div></td>
                <td>Moves in an "L" shape: 2 squares in one direction, then 1 square perpendicular. The only piece that can jump over others.</td>
                <td class="pval">3</td>
              </tr>
              <tr>
                <td class="psym pw">♙</td><td class="psym pb">♟</td>
                <td><div class="pnm">PAWN</div></td>
                <td>Moves <strong>forward</strong> one square (or two from starting rank). Captures <strong>diagonally forward</strong>. Cannot move backwards. Promotes upon reaching the last rank.</td>
                <td class="pval">1</td>
              </tr>
            </tbody>
          </table>
          <div class="rtip"><strong>REMEMBER:</strong> The piece value is approximate. A well-placed Knight can outshine a poor Bishop. Context is everything.</div>
        </div>
      </div>

      <!-- SPECIAL MOVES -->
      <div class="rpanel" id="rpanel-special">
        <div class="rsec">
          <h3>SPECIAL MOVES</h3>
          <div class="special-grid">
            <div class="spec-card">
              <h4>🏰 CASTLING</h4>
              <p>A special King+Rook move. The King moves <strong>two squares</strong> toward a Rook, and the Rook jumps to the other side of the King.</p>
              <p><strong>Kingside (O-O):</strong> King moves to g-file, Rook to f-file.</p>
              <p><strong>Queenside (O-O-O):</strong> King moves to c-file, Rook to d-file.</p>
            </div>
            <div class="spec-card">
              <h4>🏰 CASTLING CONDITIONS</h4>
              <p>Castling is only legal when <strong>all</strong> of these are true:</p>
              <ul style="margin-top:6px;">
                <li>Neither King nor Rook has moved previously</li>
                <li>No pieces stand between King and Rook</li>
                <li>King is not currently in check</li>
                <li>King does not pass through or land on an attacked square</li>
              </ul>
            </div>
            <div class="spec-card">
              <h4>🥷 EN PASSANT</h4>
              <p>A special Pawn capture. If a Pawn advances <strong>two squares</strong> from its starting position and lands beside an enemy Pawn, the enemy Pawn may capture it <strong>as if it had moved only one square</strong>.</p>
              <p><strong>Must be done immediately</strong> on the very next move — the right expires if not taken.</p>
            </div>
            <div class="spec-card">
              <h4>👑 PAWN PROMOTION</h4>
              <p>When a Pawn reaches the <strong>opposite back rank</strong> (rank 8 for White, rank 1 for Black), it <strong>must</strong> be promoted to any other piece of the same color.</p>
              <p>You may choose: <strong>Queen, Rook, Bishop, or Knight.</strong> Almost always promote to a Queen for maximum power.</p>
            </div>
          </div>
          <div class="rwarn" style="margin-top:16px;"><strong>ALL SPECIAL MOVES</strong> are fully implemented in this game. They will highlight automatically when available.</div>
        </div>
      </div>

      <!-- WINNING -->
      <div class="rpanel" id="rpanel-winning">
        <div class="rsec">
          <h3>CHECK, CHECKMATE &amp; STALEMATE</h3>
          <div class="end-grid">
            <div class="end-card">
              <div class="eico">⚠️</div>
              <h4>CHECK</h4>
              <p>Your King is under direct attack by an enemy piece. You <strong>must</strong> resolve it this turn — move the King, block the attack, or capture the attacker.</p>
            </div>
            <div class="end-card">
              <div class="eico">♚</div>
              <h4>CHECKMATE</h4>
              <p>Your King is in check with <strong>no legal escape</strong>. The game ends immediately. The attacking player wins. This is the ultimate goal.</p>
            </div>
            <div class="end-card">
              <div class="eico">🤝</div>
              <h4>STALEMATE</h4>
              <p>It is your turn but you have <strong>no legal moves</strong>, and your King is not in check. The game ends as a <strong>Draw</strong> — no winner.</p>
            </div>
          </div>
        </div>
        <div class="rsec">
          <h3>OTHER DRAW CONDITIONS</h3>
          <ul>
            <li><strong>Threefold Repetition:</strong> The same board position occurs three times — either player can claim a draw</li>
            <li><strong>50-Move Rule:</strong> If 50 consecutive moves pass with no pawn move or capture, a draw can be claimed</li>
            <li><strong>Insufficient Material:</strong> Neither player has enough pieces to deliver checkmate (e.g. King vs King)</li>
            <li><strong>Mutual Agreement:</strong> Both players agree to a draw at any point</li>
          </ul>
          <div class="rtip"><strong>IN THIS GAME:</strong> Checkmate and Stalemate are detected automatically and the game ends with a result screen.</div>
        </div>
      </div>

      <!-- NOTATION -->
      <div class="rpanel" id="rpanel-notation">
        <div class="rsec">
          <h3>ALGEBRAIC NOTATION (SAN)</h3>
          <p>Standard Algebraic Notation records every move. The Move Log in this game uses SAN automatically.</p>
          <div class="notation-grid">
            <div class="ncode">e4</div><div class="ndesc">Pawn moves to the square e4 (no piece letter = Pawn)</div>
            <div class="ncode">Nf3</div><div class="ndesc">Knight moves to f3 (N = Knight)</div>
            <div class="ncode">Bxe5</div><div class="ndesc">Bishop captures on e5 (x = capture)</div>
            <div class="ncode">O-O</div><div class="ndesc">Kingside castling</div>
            <div class="ncode">O-O-O</div><div class="ndesc">Queenside castling</div>
            <div class="ncode">e8=Q</div><div class="ndesc">Pawn promotes to Queen on e8</div>
            <div class="ncode">Rd1+</div><div class="ndesc">Rook moves to d1, giving check (+)</div>
            <div class="ncode">Qh7#</div><div class="ndesc">Queen moves to h7, checkmate (#)</div>
          </div>
        </div>
        <div class="rsec">
          <h3>PIECE LETTER CODES</h3>
          <div class="notation-grid">
            <div class="ncode">K</div><div class="ndesc">King (♔ / ♚)</div>
            <div class="ncode">Q</div><div class="ndesc">Queen (♕ / ♛)</div>
            <div class="ncode">R</div><div class="ndesc">Rook (♖ / ♜)</div>
            <div class="ncode">B</div><div class="ndesc">Bishop (♗ / ♝)</div>
            <div class="ncode">N</div><div class="ndesc">Knight (♘ / ♞) — "N" because K is taken by King</div>
            <div class="ncode">(none)</div><div class="ndesc">Pawn (♙ / ♟) — no letter prefix</div>
          </div>
          <div class="rtip"><strong>TIP:</strong> When two pieces of the same type can move to the same square, the file or rank of the moving piece is added to disambiguate — e.g. <strong>Rad1</strong> (Rook on the a-file moves to d1).</div>
        </div>
      </div>

      <!-- TIPS -->
      <div class="rpanel" id="rpanel-tips">
        <div class="rsec">
          <h3>OPENING PRINCIPLES</h3>
          <ul>
            <li><strong>Control the center</strong> — occupy or attack e4, d4, e5, d5 with pawns and pieces</li>
            <li><strong>Develop your pieces early</strong> — get Knights and Bishops off the back rank quickly</li>
            <li><strong>Castle early</strong> — tuck your King away safely before launching attacks</li>
            <li><strong>Don't move the same piece twice</strong> in the opening unless absolutely necessary</li>
            <li><strong>Connect your Rooks</strong> — clear the back rank so Rooks can support each other</li>
          </ul>
        </div>
        <div class="rsec">
          <h3>TACTICAL PATTERNS</h3>
          <ul>
            <li><strong>Fork:</strong> One piece attacks two enemy pieces simultaneously — Knights are especially deadly forks</li>
            <li><strong>Pin:</strong> A piece is pinned when moving it would expose a more valuable piece behind it</li>
            <li><strong>Skewer:</strong> Like a pin but reversed — attack a high-value piece, forcing it to move and expose a piece behind it</li>
            <li><strong>Discovered Attack:</strong> Moving one piece reveals an attack by another piece behind it</li>
            <li><strong>Zwischenzug:</strong> An unexpected "in-between" move that changes the course of an exchange</li>
          </ul>
        </div>
        <div class="rsec">
          <h3>ENDGAME ESSENTIALS</h3>
          <ul>
            <li><strong>Activate your King</strong> — in the endgame, the King becomes a powerful fighting piece</li>
            <li><strong>Push passed pawns</strong> — a pawn with no enemy pawns blocking its path is a future Queen</li>
            <li><strong>Rook behind passed pawns</strong> — place Rooks behind your own or the enemy's passed pawns</li>
            <li><strong>Opposition</strong> — when Kings face each other with one square between them, the player who doesn't have to move has the advantage</li>
          </ul>
          <div class="rtip"><strong>GITA WISDOM:</strong> "Let right deeds be thy motive, not the fruit which comes from them." — Focus on making the best move, not on winning. The result will follow.</div>
        </div>
        <div class="rsec">
          <h3>COMMON MISTAKES TO AVOID</h3>
          <ul>
            <li>Leaving pieces <strong>undefended</strong> (hanging pieces)</li>
            <li>Moving your <strong>Queen out too early</strong> — it gets chased and loses tempo</li>
            <li>Ignoring your opponent's <strong>threats</strong> — always ask "what is my opponent threatening?"</li>
            <li>Advancing pawns without reason — <strong>pawn moves cannot be undone</strong></li>
            <li>Forgetting about <strong>back-rank checkmate</strong> — keep a flight square for your King</li>
          </ul>
        </div>
      </div>

    </div><!-- end rules-body -->
  </div><!-- end rules-box -->
  `;
  ov.addEventListener('click',e=>{if(e.target===ov)closeRules();});
  document.body.appendChild(ov);
}

function showRules(){showPage('rulesPage');}
function closeRules(){}
function switchTab(name,btn){}

/* ═══════════════════════════════════════════
   CHESS ENGINE
═══════════════════════════════════════════ */
const SYM={wK:'♔',wQ:'♕',wR:'♖',wB:'♗',wN:'♘',wP:'♙',bK:'♚',bQ:'♛',bR:'♜',bB:'♝',bN:'♞',bP:'♟'};
const VAL={P:100,N:320,B:330,R:500,Q:900,K:20000};
const FL=['a','b','c','d','e','f','g','h'];

const INIT=[
  ['bR','bN','bB','bQ','bK','bB','bN','bR'],
  ['bP','bP','bP','bP','bP','bP','bP','bP'],
  [0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0],
  ['wP','wP','wP','wP','wP','wP','wP','wP'],
  ['wR','wN','wB','wQ','wK','wB','wN','wR']
];

const PST={
  P:[[0,0,0,0,0,0,0,0],[50,50,50,50,50,50,50,50],[10,10,20,30,30,20,10,10],[5,5,10,25,25,10,5,5],[0,0,0,20,20,0,0,0],[5,-5,-10,0,0,-10,-5,5],[5,10,10,-20,-20,10,10,5],[0,0,0,0,0,0,0,0]],
  N:[[-50,-40,-30,-30,-30,-30,-40,-50],[-40,-20,0,0,0,0,-20,-40],[-30,0,10,15,15,10,0,-30],[-30,5,15,20,20,15,5,-30],[-30,0,15,20,20,15,0,-30],[-30,5,10,15,15,10,5,-30],[-40,-20,0,5,5,0,-20,-40],[-50,-40,-30,-30,-30,-30,-40,-50]],
  B:[[-20,-10,-10,-10,-10,-10,-10,-20],[-10,0,0,0,0,0,0,-10],[-10,0,5,10,10,5,0,-10],[-10,5,5,10,10,5,5,-10],[-10,0,10,10,10,10,0,-10],[-10,10,10,10,10,10,10,-10],[-10,5,0,0,0,0,5,-10],[-20,-10,-10,-10,-10,-10,-10,-20]],
  R:[[0,0,0,0,0,0,0,0],[5,10,10,10,10,10,10,5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[-5,0,0,0,0,0,0,-5],[0,0,0,5,5,0,0,0]],
  Q:[[-20,-10,-10,-5,-5,-10,-10,-20],[-10,0,0,0,0,0,0,-10],[-10,0,5,5,5,5,0,-10],[-5,0,5,5,5,5,0,-5],[0,0,5,5,5,5,0,-5],[-10,5,5,5,5,5,0,-10],[-10,0,5,0,0,0,0,-10],[-20,-10,-10,-5,-5,-10,-10,-20]],
  K:[[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-30,-40,-40,-50,-50,-40,-40,-30],[-20,-30,-30,-40,-40,-30,-30,-20],[-10,-20,-20,-20,-20,-20,-20,-10],[20,20,0,0,0,0,20,20],[20,30,10,0,0,10,30,20]]
};

let G={},gMode='ai',aiLvl=1,promoState=null,SQ=56,stateHistory=[];

const GITA_LEVELS=[
  {id:1,name:'Arjuna',sanskrit:'अर्जुन',depth:1,emoji:'🏹',color:'#4ade80',desc:'Beginner — The seeker taking the first step on the battlefield.'},
  {id:2,name:'Dharma',sanskrit:'धर्म',depth:2,emoji:'⚖️',color:'#60a5fa',desc:'Easy — Act with awareness. The AI follows its duty steadily.'},
  {id:3,name:'Karma',sanskrit:'कर्म',depth:3,emoji:'🔥',color:'#fbbf24',desc:'Medium — Every move has consequences. The AI plays with intent.'},
  {id:4,name:'Brahma',sanskrit:'ब्रह्म',depth:4,emoji:'🌌',color:'#f97316',desc:'Hard — The AI sees beyond the immediate. Think very carefully.'},
  {id:5,name:'Krishna',sanskrit:'कृष्ण',depth:5,emoji:'🪈',color:'#e879f9',desc:'Master — The supreme strategist. Defeat is your greatest teacher.'}
];

function pickDiff(lvl){
  aiLvl=lvl;
  for(let i=1;i<=5;i++){
    const card=document.getElementById('dlvl-'+i);
    if(card){card.className='gita-card'+(i===lvl?' sel-'+i:'');}
  }
  const info=document.getElementById('diffInfoBar');
  if(info){const gl=GITA_LEVELS[lvl-1];info.innerHTML=`<span style="color:${gl.color}">${gl.emoji} ${gl.name} (${gl.sanskrit})</span> — ${gl.desc}`;}
}

function initG(){
  return{
    board:INIT.map(r=>r.map(s=>s?{p:s[1],c:s[0],m:false}:null)),
    turn:'w',sel:null,moves:[],last:null,
    hist:[],capW:[],capB:[],
    epSq:null,cwK:true,cwQ:true,cbK:true,cbQ:true,
    check:false,over:false,winner:null,reason:null
  };
}

function cloneG(g){return JSON.parse(JSON.stringify(g));}
function gsq(g,r,c){return(r>=0&&r<8&&c>=0&&c<8)?g.board[r][c]:null;}

function rawMoves(g,r,c){
  const p=gsq(g,r,c);if(!p)return[];
  const col=p.c,t=p.p,mv=[];
  const push=(nr,nc,f)=>{if(nr>=0&&nr<8&&nc>=0&&nc<8){const x=gsq(g,nr,nc);if(!x||x.c!==col)mv.push([nr,nc,f||null]);}};
  if(t==='P'){
    const d=col==='w'?-1:1,sr=col==='w'?6:1;
    if(!gsq(g,r+d,c)){push(r+d,c,null);if(r===sr&&!gsq(g,r+2*d,c))push(r+2*d,c,null);}
    for(const dc of[-1,1]){const nr=r+d,nc=c+dc;if(nr>=0&&nr<8&&nc>=0&&nc<8){const x=gsq(g,nr,nc);if(x&&x.c!==col)mv.push([nr,nc,null]);else if(!x&&g.epSq&&g.epSq[0]===nr&&g.epSq[1]===nc)mv.push([nr,nc,'ep']);}}
  }else if(t==='N'){
    for(const[dr,dc]of[[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]])push(r+dr,c+dc,null);
  }else if(t==='K'){
    for(const[dr,dc]of[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]])push(r+dr,c+dc,null);
    const row=col==='w'?7:0,cwK=col==='w'?g.cwK:g.cbK,cwQ=col==='w'?g.cwQ:g.cbQ;
    if(r===row&&c===4&&!p.m){
      if(cwK&&!gsq(g,row,5)&&!gsq(g,row,6)){const rp=gsq(g,row,7);if(rp&&rp.p==='R'&&!rp.m)mv.push([row,6,'ck']);}
      if(cwQ&&!gsq(g,row,3)&&!gsq(g,row,2)&&!gsq(g,row,1)){const rp=gsq(g,row,0);if(rp&&rp.p==='R'&&!rp.m)mv.push([row,2,'cq']);}
    }
  }else{
    const dirs=t==='R'?[[0,1],[0,-1],[1,0],[-1,0]]:t==='B'?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]];
    for(const[dr,dc]of dirs){let nr=r+dr,nc=c+dc;while(nr>=0&&nr<8&&nc>=0&&nc<8){const x=gsq(g,nr,nc);if(x){if(x.c!==col)mv.push([nr,nc,null]);break;}mv.push([nr,nc,null]);nr+=dr;nc+=dc;}}
  }
  return mv;
}

function applyRaw(g,fr,fc,tr,tc,flag,promo){
  const b=g.board,p=b[fr][fc];
  let cap=b[tr][tc];
  if(flag==='ep'){const er=p.c==='w'?tr+1:tr-1;cap=b[er][tc];b[er][tc]=null;}
  b[tr][tc]={...p,m:true};b[fr][fc]=null;
  if(flag==='ck'){b[tr][tc-1]={...b[tr][7],m:true};b[tr][7]=null;}
  if(flag==='cq'){b[tr][tc+1]={...b[tr][0],m:true};b[tr][0]=null;}
  g.epSq=(p.p==='P'&&Math.abs(fr-tr)===2)?[fr+(tr-fr)/2,fc]:null;
  if(p.p==='P'&&(tr===0||tr===7))b[tr][tc].p=promo||'Q';
  if(p.p==='K'){if(p.c==='w'){g.cwK=false;g.cwQ=false;}else{g.cbK=false;g.cbQ=false;}}
  if(p.p==='R'){if(p.c==='w'){if(fc===7)g.cwK=false;if(fc===0)g.cwQ=false;}else{if(fc===7)g.cbK=false;if(fc===0)g.cbQ=false;}}
  return cap;
}

function isInCheck(g,col){
  let kr=-1,kc=-1;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=g.board[r][c];if(p&&p.c===col&&p.p==='K'){kr=r;kc=c;}}
  if(kr<0)return true;
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=g.board[r][c];if(p&&p.c!==col){if(rawMoves(g,r,c).some(m=>m[0]===kr&&m[1]===kc))return true;}}
  return false;
}

function passesThroughCheck(g,fr,fc,midC,col){
  const g2=cloneG(g);g2.board[fr][midC]={...g2.board[fr][fc],m:true};g2.board[fr][fc]=null;return isInCheck(g2,col);
}

function legalMoves(g,r,c){
  const p=gsq(g,r,c);if(!p)return[];
  return rawMoves(g,r,c).filter(([tr,tc,f])=>{
    if(f==='ck'&&(isInCheck(g,p.c)||passesThroughCheck(g,r,c,5,p.c)))return false;
    if(f==='cq'&&(isInCheck(g,p.c)||passesThroughCheck(g,r,c,3,p.c)))return false;
    const g2=cloneG(g);applyRaw(g2,r,c,tr,tc,f,'Q');
    return!isInCheck(g2,p.c);
  });
}

function allLegal(g,col){
  const all=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=g.board[r][c];if(p&&p.c===col)legalMoves(g,r,c).forEach(m=>all.push([r,c,...m]));}
  return all;
}

function commitMove(g,fr,fc,tr,tc,flag,promo){
  stateHistory.push(cloneG(g)); // save state for undo
  const p=g.board[fr][fc];
  const cap=applyRaw(g,fr,fc,tr,tc,flag,promo);
  if(cap){if(p.c==='w')g.capW.push(cap.p);else g.capB.push(cap.p);}
  const capMark=cap||(flag==='ep');
  const san=flag==='ck'?'O-O':flag==='cq'?'O-O-O':(p.p!=='P'?p.p:'')+(capMark?'x':'')+FL[tc]+(8-tr)+(p.p==='P'&&(tr===0||tr===7)?'='+(promo||'Q'):'');
  g.hist.push({san,col:p.c});
  g.last={fr,fc,tr,tc};g.sel=null;g.moves=[];
  g.turn=g.turn==='w'?'b':'w';
  g.check=isInCheck(g,g.turn);
  const lm=allLegal(g,g.turn);
  if(!lm.length){g.over=true;g.winner=g.check?p.c:null;g.reason=g.check?'checkmate':'stalemate';}
}

function doUndo(){
  if(stateHistory.length===0)return;
  // For AI mode, undo two moves (player + AI); for 2p, undo one
  const steps=gMode==='ai'?Math.min(2,stateHistory.length):1;
  for(let i=0;i<steps;i++){if(stateHistory.length>0)G=stateHistory.pop();}
  G.over=false;G.winner=null;G.reason=null;
  G.check=isInCheck(G,G.turn);
  document.getElementById('playAgainBtn').style.display='none';
  removeResultOv();renderGame();
}

/* ─── AI ─── */
function evalBoard(g){let s=0;for(let r=0;r<8;r++)for(let c=0;c<8;c++){const p=g.board[r][c];if(!p)continue;const v=VAL[p.p]||0,pr=p.c==='w'?r:7-r,pos=PST[p.p]?PST[p.p][pr][c]:0;s+=(p.c==='w'?1:-1)*(v+pos);}return s;}

function minimax(g,depth,alpha,beta,maxing){
  if(depth===0||g.over)return evalBoard(g);
  const col=maxing?'w':'b',moves=allLegal(g,col);
  if(!moves.length)return maxing?-99999:99999;
  let best=maxing?-Infinity:Infinity;
  for(const[fr,fc,tr,tc,flag]of moves){
    const g2=cloneG(g);commitMove(g2,fr,fc,tr,tc,flag,'Q');
    const sc=minimax(g2,depth-1,alpha,beta,!maxing);
    if(maxing){if(sc>best)best=sc;alpha=Math.max(alpha,sc);}
    else{if(sc<best)best=sc;beta=Math.min(beta,sc);}
    if(beta<=alpha)break;
  }
  return best;
}

function bestAIMove(g,depth){
  const moves=allLegal(g,'b');if(!moves.length)return null;
  moves.sort(()=>Math.random()-.5);
  let best=null,bestSc=Infinity;
  for(const[fr,fc,tr,tc,flag]of moves){
    const g2=cloneG(g);commitMove(g2,fr,fc,tr,tc,flag,'Q');
    const sc=minimax(g2,depth-1,-Infinity,Infinity,true);
    if(sc<bestSc){bestSc=sc;best=[fr,fc,tr,tc,flag];}
  }
  return best;
}

/* ─── GAME UI ─── */
function pickGMode(m){
  gMode=m;
  document.getElementById('gcard-ai').classList.toggle('sel',m==='ai');
  document.getElementById('gcard-2p').classList.toggle('sel',m==='2p');
  document.getElementById('gdiffRow').style.display=m==='ai'?'block':'none';
}

function startChess(){
  // aiLvl already set by pickDiff; default to 1 if not picked
  document.getElementById('gameModeUI').style.display='none';
  document.getElementById('gameBoardUI').style.display='block';
  document.getElementById('newGameBtn').style.display='inline-block';
  beginNewGame();
}

function beginNewGame(){
  G=initG();promoState=null;stateHistory=[];
  const avail=Math.min(window.innerWidth-60,window.innerHeight-200,480);
  SQ=Math.max(38,Math.floor(avail/8));
  buildBoard();renderGame();
}

function resetToModeSelect(){
  removePromoOv();removeResultOv();
  document.getElementById('gameModeUI').style.display='block';
  document.getElementById('gameBoardUI').style.display='none';
  document.getElementById('newGameBtn').style.display='none';
  document.getElementById('gameStatusBar').textContent='';
  document.getElementById('playAgainBtn').style.display='none';
  G={};stateHistory=[];
}

function buildBoard(){
  const rc=document.getElementById('rankCol');rc.innerHTML='';
  for(let r=0;r<8;r++){const s=document.createElement('span');s.textContent=8-r;s.style.height=SQ+'px';s.style.lineHeight=SQ+'px';rc.appendChild(s);}
  const fc=document.getElementById('fileRow');fc.innerHTML='';
  for(let c=0;c<8;c++){const s=document.createElement('span');s.textContent=FL[c];s.style.width=SQ+'px';fc.appendChild(s);}
  const grid=document.getElementById('chessGrid');grid.innerHTML='';
  for(let r=0;r<8;r++){
    const row=document.createElement('div');row.className='chess-row';
    for(let c=0;c<8;c++){
      const sq=document.createElement('div');
      sq.className='csq '+((r+c)%2===0?'cl':'cd');
      sq.style.width=sq.style.height=SQ+'px';
      sq.addEventListener('click',()=>handleClick(r,c));
      row.appendChild(sq);
    }
    grid.appendChild(row);
  }
}

function renderGame(){
  const g=G;
  const grid=document.getElementById('chessGrid');
  if(!grid||!grid.children.length)return;
  for(let r=0;r<8;r++){
    const row=grid.children[r];
    for(let c=0;c<8;c++){
      const sqEl=row.children[c];
      sqEl.className='csq '+((r+c)%2===0?'cl':'cd');
      const isSel=g.sel&&g.sel[0]===r&&g.sel[1]===c;
      const isLast=g.last&&((g.last.fr===r&&g.last.fc===c)||(g.last.tr===r&&g.last.tc===c));
      const mv=g.moves&&g.moves.find(m=>m[0]===r&&m[1]===c);
      const p=g.board[r][c];
      const isChkKing=g.check&&!g.over&&p&&p.p==='K'&&p.c===g.turn;
      if(isSel)sqEl.classList.add('csel');
      else if(isLast)sqEl.classList.add('clast');
      if(isChkKing)sqEl.classList.add('cchk');
      sqEl.innerHTML='';
      if(mv){
        if(p&&p.c!==g.turn){const ring=document.createElement('div');ring.className='cap-ring';sqEl.appendChild(ring);}
        else{const dot=document.createElement('div');dot.className='move-dot';sqEl.appendChild(dot);}
      }
      if(p){
        const sym=document.createElement('span');
        sym.className='piece-sym '+(p.c==='w'?'piece-w':'piece-b');
        sym.style.fontSize=Math.round(SQ*.7)+'px';
        sym.textContent=SYM[p.c+p.p];
        sqEl.appendChild(sym);
      }
    }
  }
  document.getElementById('capRowTop').textContent=g.capW.map(p=>SYM['b'+p]).join('');
  document.getElementById('capRowBot').textContent=g.capB.map(p=>SYM['w'+p]).join('');
  document.getElementById('pcapsB').textContent=g.capW.map(p=>SYM['b'+p]).join('');
  document.getElementById('pcapsW').textContent=g.capB.map(p=>SYM['w'+p]).join('');
  document.getElementById('pboxB').classList.toggle('active-player',g.turn==='b'&&!g.over);
  document.getElementById('pboxW').classList.toggle('active-player',g.turn==='w'&&!g.over);
  const gl2=GITA_LEVELS[aiLvl-1]||GITA_LEVELS[0];
  document.getElementById('pnameB').textContent=gMode==='ai'?`${gl2.emoji} ${gl2.name} (BLACK)`:'PLAYER 2';
  document.getElementById('pnameW').textContent=gMode==='ai'?'YOU (WHITE)':'PLAYER 1';

  const sb=document.getElementById('gameStatusBar');
  sb.className='game-status-bar';
  if(g.over){
    sb.classList.add('gameover');
    sb.textContent=g.winner?(g.winner==='w'?'▲ WHITE WINS — CHECKMATE':'▼ BLACK WINS — CHECKMATE'):'DRAW — STALEMATE';
    document.getElementById('playAgainBtn').style.display='block';
    showResultOv(g);
  }else{
    if(g.check)sb.classList.add('chk');
    const gl=GITA_LEVELS[aiLvl-1]||GITA_LEVELS[0];
    const aiLabel=gMode==='ai'?`${gl.emoji} ${gl.name} AI`:'BLACK';
    const who=g.turn==='w'?(gMode==='ai'?'YOUR TURN — WHITE':'WHITE TO MOVE'):(gMode==='ai'?`${aiLabel} THINKING...`:'BLACK TO MOVE');
    sb.textContent=who+(g.check?' — CHECK!':'');
  }

  const log=document.getElementById('moveLog');log.innerHTML='';
  for(let i=0;i<g.hist.length;i+=2){
    const rowEl=document.createElement('div');rowEl.className='hist-row-g';
    const n=document.createElement('span');n.className='hnum';n.textContent=(Math.floor(i/2)+1)+'.';
    const w=document.createElement('span');w.textContent=g.hist[i]?.san||'';
    const b=document.createElement('span');b.textContent=g.hist[i+1]?.san||'';
    rowEl.append(n,w,b);log.appendChild(rowEl);
  }
  log.scrollTop=log.scrollHeight;
}

/* ═══════════════════════════════════════════
   KILL ANIMATION — ALL CAPTURES
═══════════════════════════════════════════ */
function triggerKillAnimation(tr, tc, attackerPiece, victimPiece){
  // Get the square's real screen position
  const grid = document.getElementById('chessGrid');
  if(!grid) return;
  const rowEl = grid.children[tr];
  if(!rowEl) return;
  const sqEl = rowEl.children[tc];
  if(!sqEl) return;

  const rect = sqEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top  + rect.height / 2;
  const sz = rect.width;
  const fs = Math.round(sz * 0.72);

  const isWhite = attackerPiece.c === 'w';

  // Per-piece configs
  const cfgs = {
    P:{ label:'⚔ SLAIN!',    slash:'⚔️',  boom:'💥', crown:'👑',
        wC:['#FFD700','#FF6600','#FF3300','#FFF700'],
        bC:['#E879F9','#A855F7','#FF3399','#C084FC'] },
    N:{ label:'🐴 TRAMPLED!', slash:'🐴',  boom:'💫', crown:'🌟',
        wC:['#00E5FF','#00BFFF','#0099CC','#7FFFFF'],
        bC:['#7C3AED','#6D28D9','#5B21B6','#A78BFA'] },
    B:{ label:'✝ SMITED!',    slash:'✨',  boom:'⚡', crown:'🔮',
        wC:['#FFFFFF','#AADDFF','#88BBEE','#DDFFFF'],
        bC:['#C084FC','#9333EA','#7E22CE','#DDD6FE'] },
    R:{ label:'🏰 CRUSHED!',  slash:'🏰',  boom:'💣', crown:'🔱',
        wC:['#FCA5A5','#EF4444','#DC2626','#FEE2E2'],
        bC:['#FB923C','#EA580C','#C2410C','#FED7AA'] },
    Q:{ label:'👑 DESTROYED!',slash:'💎',  boom:'🌟', crown:'♛',
        wC:['#FDE68A','#F59E0B','#D97706','#FEF3C7'],
        bC:['#F9A8D4','#EC4899','#DB2777','#FCE7F3'] },
    K:{ label:'♔ FALLEN!',   slash:'⚡',  boom:'🔥', crown:'🏆',
        wC:['#6EE7B7','#10B981','#059669','#D1FAE5'],
        bC:['#FCA5A5','#EF4444','#991B1B','#FEE2E2'] }
  };
  const cfg   = cfgs[attackerPiece.p] || cfgs.P;
  const pCols = isWhite ? cfg.wC : cfg.bC;
  const mainC = pCols[0];

  const victimSym = SYM[victimPiece.c + victimPiece.p] || '?';
  const victimColor = victimPiece.c === 'w' ? '#ffffff' : '#111111';
  const victimShadow = victimPiece.c === 'w'
    ? '0 0 4px #000, -1px -1px 0 #444, 1px 1px 0 #444'
    : `0 0 8px ${mainC}, 0 0 18px ${mainC}`;

  // ── Screen flash (full viewport) ──
  const scr = document.createElement('div');
  scr.className = 'ka-screen';
  scr.style.background = isWhite
    ? 'rgba(255,220,0,0.12)'
    : 'rgba(180,0,255,0.12)';
  document.body.appendChild(scr);
  setTimeout(()=>scr.remove(), 550);

  // ── Fixed overlay centered on the square ──
  const ov = document.createElement('div');
  ov.className = 'ka-overlay';
  ov.style.cssText = `left:${cx}px;top:${cy}px;width:${sz*3}px;height:${sz*3}px;
    margin-left:${-sz*1.5}px;margin-top:${-sz*1.5}px;`;

  // 1. Flash burst
  const flash = document.createElement('div');
  flash.className = 'ka-flash';
  flash.style.background = isWhite
    ? `radial-gradient(circle, rgba(255,220,0,0.95) 0%, rgba(255,140,0,0.6) 35%, transparent 70%)`
    : `radial-gradient(circle, rgba(220,0,255,0.95) 0%, rgba(120,0,200,0.5) 35%, transparent 70%)`;
  ov.appendChild(flash);

  // 2. Three expanding shockwave rings
  [0, 100, 220].forEach((delay, i) => {
    const wave = document.createElement('div');
    wave.className = 'ka-wave';
    const wSz = sz * (0.8 + i * 0.3);
    wave.style.cssText = `
      width:${wSz}px; height:${wSz}px;
      margin-left:-${wSz/2}px; margin-top:-${wSz/2}px;
      border: ${3 - i}px solid ${pCols[i] || mainC};
      animation-delay:${delay}ms;
      animation-duration:${0.65 + i * 0.1}s;
      box-shadow: 0 0 12px ${pCols[i]||mainC};
    `;
    ov.appendChild(wave);
  });

  // 3. Victim spins away
  const victim = document.createElement('span');
  victim.className = 'ka-victim';
  victim.textContent = victimSym;
  victim.style.cssText = `font-size:${fs}px; color:${victimColor};
    text-shadow:${victimShadow}; animation-duration:0.65s;`;
  ov.appendChild(victim);

  // 4. Weapon slash
  const slash = document.createElement('span');
  slash.className = 'ka-slash';
  slash.textContent = cfg.slash;
  slash.style.cssText = `font-size:${Math.round(fs*1.3)}px; animation-duration:0.75s;`;
  ov.appendChild(slash);

  // 5. Boom splat (delayed)
  const splat = document.createElement('span');
  splat.className = 'ka-splat';
  splat.textContent = cfg.boom;
  splat.style.cssText = `font-size:${Math.round(fs*1.45)}px; animation-duration:0.7s;`;
  ov.appendChild(splat);

  // 6. Kill text floats up
  const txt = document.createElement('span');
  txt.className = 'ka-text';
  txt.textContent = cfg.label;
  txt.style.cssText = `
    font-size:${Math.round(fs*0.38)}px;
    color:${mainC};
    text-shadow: 0 0 10px ${mainC}, 0 0 25px ${mainC}, 0 0 40px ${mainC};
    animation-duration:1.2s;
  `;
  ov.appendChild(txt);

  // 7. Crown floats above text
  const crown = document.createElement('span');
  crown.className = 'ka-crown';
  crown.textContent = cfg.crown;
  crown.style.cssText = `font-size:${Math.round(fs*0.9)}px; animation-duration:1.2s;`;
  ov.appendChild(crown);

  // 8. Particle burst — 20 particles flying outward
  for(let i = 0; i < 20; i++){
    const par = document.createElement('div');
    par.className = 'ka-particle';
    const pSz    = 3 + Math.random() * 7;
    const angle  = (i / 20) * 360 + (Math.random() - 0.5) * 18;
    const dist   = sz * (0.7 + Math.random() * 1.1);
    const rad    = angle * Math.PI / 180;
    const dx     = Math.round(Math.cos(rad) * dist);
    const dy     = Math.round(Math.sin(rad) * dist);
    const col    = pCols[i % pCols.length];
    par.style.cssText = `
      width:${pSz}px; height:${pSz}px;
      background:${col};
      left:50%; top:50%;
      margin-left:-${pSz/2}px; margin-top:-${pSz/2}px;
      border-radius:${i%3===0?'0':'50%'};
      --dx:${dx}px; --dy:${dy}px;
      animation-duration:${0.5 + Math.random()*0.4}s;
      animation-delay:${0.02 + i*0.015}s;
      box-shadow:0 0 6px ${col};
    `;
    ov.appendChild(par);
  }

  document.body.appendChild(ov);
  setTimeout(()=>{ if(ov.parentNode) ov.parentNode.removeChild(ov); }, 1400);
}

function handleClick(r,c){
  const g=G;
  if(g.over||promoState)return;
  if(gMode==='ai'&&g.turn==='b')return;
  const p=g.board[r][c];
  if(g.sel){
    const mv=g.moves&&g.moves.find(m=>m[0]===r&&m[1]===c);
    if(mv){
      const[tr,tc,flag]=mv;
      const selR=g.sel[0], selC=g.sel[1];
      const sp=g.board[selR][selC];

      // Detect victim BEFORE committing
      let victimPiece = g.board[tr][tc];
      if(!victimPiece && flag==='ep'){
        const epRow = sp.c==='w' ? tr+1 : tr-1;
        victimPiece = g.board[epRow][tc];
      }
      const isCapture = victimPiece && victimPiece.c !== sp.c;

      if(sp.p==='P'&&(tr===0||tr===7)){
        promoState={fr:selR,fc:selC,tr,tc,flag,col:sp.c};
        g.sel=null;g.moves=[];renderGame();showPromoOv();return;
      }
      commitMove(g,selR,selC,tr,tc,flag,'Q');
      renderGame();
      // Fire animation AFTER render so overlay uses correct post-render position
      if(isCapture) setTimeout(()=>triggerKillAnimation(tr,tc,sp,victimPiece),30);
      if(gMode==='ai'&&g.turn==='b'&&!g.over) setTimeout(()=>triggerAI(), isCapture?80:0);
      return;
    }
  }
  if(p&&p.c===g.turn){G.sel=[r,c];G.moves=legalMoves(g,r,c);renderGame();}
  else{G.sel=null;G.moves=[];renderGame();}
}

function triggerAI(){
  const gl=GITA_LEVELS[aiLvl-1]||GITA_LEVELS[0];
  const thinkEl=document.getElementById('thinkingTxt');
  if(thinkEl){thinkEl.innerHTML=`${gl.emoji} ${gl.name.toUpperCase()} CALCULATING...`;thinkEl.style.display='block';}
  setTimeout(()=>{
    const depth=gl.depth;
    const mv=bestAIMove(G,depth);
    if(thinkEl)thinkEl.style.display='none';
    if(mv){
      const[fr,fc,tr,tc,flag]=mv;
      const atk=G.board[fr][fc];
      let vic=G.board[tr][tc];
      if(!vic && flag==='ep'){
        const epRow=atk.c==='w'?tr+1:tr-1;
        vic=G.board[epRow][tc];
      }
      const isCapture = vic && vic.c!==atk.c;
      // Snapshot attacker+victim before commit
      const atkSnap = atk ? {...atk} : null;
      const vicSnap = vic ? {...vic} : null;
      commitMove(G,...mv,'Q');
      renderGame();
      if(isCapture) setTimeout(()=>triggerKillAnimation(tr,tc,atkSnap,vicSnap),50);
    } else {
      renderGame();
    }
  },150);
}

/* Promo overlay */
function showPromoOv(){
  removePromoOv();
  const col=promoState.col;
  const ov=document.createElement('div');ov.className='promo-ov';ov.id='promoOv';
  const box=document.createElement('div');box.className='promo-box';
  const h=document.createElement('h3');h.textContent='PROMOTE PAWN';box.appendChild(h);
  const btns=document.createElement('div');btns.className='promo-btns';
  for(const pp of['Q','R','B','N']){
    const b=document.createElement('button');
    b.className='promo-btn '+(col==='w'?'pw':'pb');
    b.textContent=SYM[col+pp];
    b.onclick=()=>finishPromo(pp);
    btns.appendChild(b);
  }
  box.appendChild(btns);ov.appendChild(box);document.body.appendChild(ov);
}
function removePromoOv(){const o=document.getElementById('promoOv');if(o)o.remove();}
function finishPromo(pp){
  const{fr,fc,tr,tc,flag}=promoState;promoState=null;removePromoOv();
  commitMove(G,fr,fc,tr,tc,flag,pp);renderGame();
  if(gMode==='ai'&&G.turn==='b'&&!G.over)triggerAI();
}

/* Result overlay */
function showResultOv(g){
  if(document.getElementById('resultOv'))return;
  const ov=document.createElement('div');ov.className='result-ov';ov.id='resultOv';
  const box=document.createElement('div');box.className='result-box';
  const h=document.createElement('h2');
  h.textContent=g.winner?(g.winner==='w'?'WHITE WINS 🎉':'BLACK WINS 🎉'):'DRAW';
  h.style.color=g.winner?'var(--cyan)':'var(--muted)';
  const p=document.createElement('p');
  p.textContent=g.winner?'Checkmate — well played.':'Stalemate — no legal moves remain.';
  const btn=document.createElement('button');btn.className='rbtn';btn.textContent='↺ PLAY AGAIN';
  btn.onclick=()=>{removeResultOv();resetToModeSelect();};
  box.append(h,p,btn);ov.appendChild(box);document.body.appendChild(ov);
}
function removeResultOv(){const o=document.getElementById('resultOv');if(o)o.remove();}