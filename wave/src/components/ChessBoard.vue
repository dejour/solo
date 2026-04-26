<template>
  <div class="chess-container">
    <div class="game-status" :class="status.type">
      <span class="status-text">{{ status.message }}</span>
    </div>
    
    <div class="board-wrapper">
      <div class="board">
        <svg class="board-lines" :width="boardWidth" :height="boardHeight">
          <rect 
            :x="cellSize/2" 
            :y="cellSize/2" 
            :width="boardWidth - cellSize" 
            :height="boardHeight - cellSize" 
            fill="none" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          
          <g v-for="row in 8" :key="'h-' + row">
            <line 
              :x1="cellSize/2" 
              :y1="cellSize/2 + (row + 1) * cellSize" 
              :x2="boardWidth - cellSize/2" 
              :y2="cellSize/2 + (row + 1) * cellSize" 
              :stroke="lineColor" 
              :stroke-width="lineWidth"
            />
          </g>
          
          <g v-for="col in 7" :key="'v-' + col">
            <line 
              :x1="cellSize/2 + (col + 1) * cellSize" 
              :y1="cellSize/2" 
              :x2="cellSize/2 + (col + 1) * cellSize" 
              :y2="cellSize/2 + 4 * cellSize" 
              :stroke="lineColor" 
              :stroke-width="lineWidth"
            />
            <line 
              :x1="cellSize/2 + (col + 1) * cellSize" 
              :y1="cellSize/2 + 5 * cellSize" 
              :x2="cellSize/2 + (col + 1) * cellSize" 
              :y2="boardHeight - cellSize/2" 
              :stroke="lineColor" 
              :stroke-width="lineWidth"
            />
          </g>
          
          <line 
            :x1="cellSize/2" 
            :y1="cellSize/2" 
            :x2="cellSize/2" 
            :y2="boardHeight - cellSize/2" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          <line 
            :x1="boardWidth - cellSize/2" 
            :y1="cellSize/2" 
            :x2="boardWidth - cellSize/2" 
            :y2="boardHeight - cellSize/2" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          
          <line 
            :x1="cellSize/2 + 3 * cellSize" 
            :y1="cellSize/2" 
            :x2="cellSize/2 + 5 * cellSize" 
            :y2="cellSize/2 + 2 * cellSize" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          <line 
            :x1="cellSize/2 + 5 * cellSize" 
            :y1="cellSize/2" 
            :x2="cellSize/2 + 3 * cellSize" 
            :y2="cellSize/2 + 2 * cellSize" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          
          <line 
            :x1="cellSize/2 + 3 * cellSize" 
            :y1="cellSize/2 + 7 * cellSize" 
            :x2="cellSize/2 + 5 * cellSize" 
            :y2="cellSize/2 + 9 * cellSize" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          <line 
            :x1="cellSize/2 + 5 * cellSize" 
            :y1="cellSize/2 + 7 * cellSize" 
            :x2="cellSize/2 + 3 * cellSize" 
            :y2="cellSize/2 + 9 * cellSize" 
            :stroke="lineColor" 
            :stroke-width="lineWidth"
          />
          
          <g class="river-text">
            <text 
              :x="cellSize/2 + 1.5 * cellSize" 
              :y="cellSize/2 + 4.7 * cellSize" 
              :font-size="cellSize * 0.7" 
              :fill="textColor"
              font-family="KaiTi, STKaiti, SimKai, serif"
            >楚</text>
            <text 
              :x="cellSize/2 + 2.8 * cellSize" 
              :y="cellSize/2 + 4.7 * cellSize" 
              :font-size="cellSize * 0.7" 
              :fill="textColor"
              font-family="KaiTi, STKaiti, SimKai, serif"
            >河</text>
            <text 
              :x="cellSize/2 + 4.5 * cellSize" 
              :y="cellSize/2 + 4.7 * cellSize" 
              :font-size="cellSize * 0.7" 
              :fill="textColor"
              font-family="KaiTi, STKaiti, SimKai, serif"
            >漢</text>
            <text 
              :x="cellSize/2 + 5.8 * cellSize" 
              :y="cellSize/2 + 4.7 * cellSize" 
              :font-size="cellSize * 0.7" 
              :fill="textColor"
              font-family="KaiTi, STKaiti, SimKai, serif"
            >界</text>
          </g>
        </svg>
        
        <div 
          class="position" 
          v-for="(row, rowIndex) in Array(BOARD_ROWS).fill(0)" 
          :key="rowIndex"
          :style="{ 
            top: rowIndex * cellSize + 'px',
            left: 0
          }"
        >
          <div 
            class="cell" 
            v-for="(col, colIndex) in Array(BOARD_COLS).fill(0)" 
            :key="colIndex"
            :class="{
              'selected': selectedPiece && selectedPiece.row === rowIndex && selectedPiece.col === colIndex,
              'valid-move': isValidMove(rowIndex, colIndex),
              'has-opponent': hasOpponentAt(rowIndex, colIndex)
            }"
            :style="{
              width: cellSize + 'px',
              height: cellSize + 'px'
            }"
            @click="selectPiece(rowIndex, colIndex)"
          >
            <div 
              v-if="board[rowIndex][colIndex]" 
              class="piece"
              :class="board[rowIndex][colIndex].color"
              :style="{
                width: pieceSize + 'px',
                height: pieceSize + 'px',
                fontSize: pieceSize * 0.5 + 'px'
              }"
            >
              <span class="piece-text">{{ getPieceName(board[rowIndex][colIndex]) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <div class="controls">
      <button class="control-btn" @click="resetGame">
        重新开始
      </button>
      <button class="control-btn" @click="undoMove" :disabled="moveHistory.length === 0">
        悔棋
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useChineseChess, PIECE_NAMES } from '../composables/useChineseChess.js'

const props = defineProps({
  cellSize: {
    type: Number,
    default: 50
  }
})

const {
  board,
  currentPlayer,
  selectedPiece,
  validMoves,
  inCheck,
  gameOver,
  winner,
  moveHistory,
  status,
  selectPiece,
  resetGame,
  undoMove,
  BOARD_ROWS,
  BOARD_COLS
} = useChineseChess()

const pieceSize = computed(() => props.cellSize * 0.85)
const boardWidth = computed(() => props.cellSize * BOARD_COLS)
const boardHeight = computed(() => props.cellSize * BOARD_ROWS)
const lineColor = '#5c3c1e'
const lineWidth = 1.5
const textColor = '#5c3c1e'

function getPieceName(piece) {
  return PIECE_NAMES[piece.color][piece.type]
}

function isValidMove(row, col) {
  return validMoves.value.some(m => m.row === row && m.col === col)
}

function hasOpponentAt(row, col) {
  if (!isValidMove(row, col)) return false
  const piece = board.value[row][col]
  return piece !== null
}
</script>

<style scoped>
.chess-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.game-status {
  padding: 12px 24px;
  border-radius: 8px;
  font-size: 18px;
  font-weight: bold;
  text-align: center;
  min-width: 200px;
}

.game-status.normal {
  background: linear-gradient(135deg, #f8f4e8 0%, #e8dcc8 100%);
  color: #5c3c1e;
  border: 2px solid #b8860b;
}

.game-status.check {
  background: linear-gradient(135deg, #ffcccc 0%, #ff9999 100%);
  color: #cc0000;
  border: 2px solid #cc0000;
  animation: pulse 1s infinite;
}

.game-status.gameOver {
  background: linear-gradient(135deg, #ffd700 0%, #ffb347 100%);
  color: #8b4513;
  border: 2px solid #ff8c00;
  font-size: 20px;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

.board-wrapper {
  background: linear-gradient(135deg, #deb887 0%, #d2691e 100%);
  padding: 15px;
  border-radius: 8px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
}

.board {
  position: relative;
  background: #f5deb3;
  border-radius: 4px;
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.1);
}

.board-lines {
  display: block;
}

.position {
  position: absolute;
  display: flex;
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;
}

.cell:hover {
  background: rgba(255, 215, 0, 0.2);
}

.cell.selected {
  background: rgba(255, 215, 0, 0.5);
}

.cell.valid-move::before {
  content: '';
  position: absolute;
  width: 20%;
  height: 20%;
  background: rgba(0, 128, 0, 0.6);
  border-radius: 50%;
  z-index: 1;
}

.cell.has-opponent::before {
  width: 80%;
  height: 80%;
  background: transparent;
  border: 3px solid rgba(255, 0, 0, 0.6);
}

.cell.has-opponent::after {
  content: '';
  position: absolute;
  width: 20%;
  height: 20%;
  background: rgba(255, 0, 0, 0.6);
  border-radius: 50%;
  z-index: 2;
}

.piece {
  position: relative;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  z-index: 10;
  user-select: none;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.3);
}

.piece:hover {
  transform: scale(1.05);
  box-shadow: 0 5px 12px rgba(0, 0, 0, 0.4);
}

.piece.red {
  background: linear-gradient(135deg, #fff8dc 0%, #ffe4b5 100%);
  border: 2px solid #cc0000;
}

.piece.black {
  background: linear-gradient(135deg, #fff8dc 0%, #ffe4b5 100%);
  border: 2px solid #1a1a1a;
}

.piece-text {
  font-family: KaiTi, STKaiti, SimKai, serif;
  font-weight: bold;
}

.piece.red .piece-text {
  color: #cc0000;
}

.piece.black .piece-text {
  color: #1a1a1a;
}

.controls {
  display: flex;
  gap: 15px;
}

.control-btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  color: #fff;
  background: linear-gradient(135deg, #8b4513 0%, #a0522d 100%);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.control-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0, 0, 0, 0.3);
}

.control-btn:active:not(:disabled) {
  transform: translateY(0);
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>