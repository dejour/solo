import { ref, computed } from 'vue'

export const PIECE_TYPES = {
  GENERAL: 'general',
  ADVISOR: 'advisor',
  ELEPHANT: 'elephant',
  HORSE: 'horse',
  CHARIOT: 'chariot',
  CANNON: 'cannon',
  SOLDIER: 'soldier'
}

export const PIECE_NAMES = {
  red: {
    [PIECE_TYPES.GENERAL]: '帅',
    [PIECE_TYPES.ADVISOR]: '仕',
    [PIECE_TYPES.ELEPHANT]: '相',
    [PIECE_TYPES.HORSE]: '馬',
    [PIECE_TYPES.CHARIOT]: '車',
    [PIECE_TYPES.CANNON]: '炮',
    [PIECE_TYPES.SOLDIER]: '兵'
  },
  black: {
    [PIECE_TYPES.GENERAL]: '将',
    [PIECE_TYPES.ADVISOR]: '士',
    [PIECE_TYPES.ELEPHANT]: '象',
    [PIECE_TYPES.HORSE]: '马',
    [PIECE_TYPES.CHARIOT]: '车',
    [PIECE_TYPES.CANNON]: '砲',
    [PIECE_TYPES.SOLDIER]: '卒'
  }
}

const BOARD_ROWS = 10
const BOARD_COLS = 9

function createPiece(type, color, row, col) {
  return {
    id: `${color}-${type}-${row}-${col}`,
    type,
    color,
    row,
    col
  }
}

function createInitialBoard() {
  const board = Array(BOARD_ROWS).fill(null).map(() => Array(BOARD_COLS).fill(null))
  
  board[0][0] = createPiece(PIECE_TYPES.CHARIOT, 'red', 0, 0)
  board[0][1] = createPiece(PIECE_TYPES.HORSE, 'red', 0, 1)
  board[0][2] = createPiece(PIECE_TYPES.ELEPHANT, 'red', 0, 2)
  board[0][3] = createPiece(PIECE_TYPES.ADVISOR, 'red', 0, 3)
  board[0][4] = createPiece(PIECE_TYPES.GENERAL, 'red', 0, 4)
  board[0][5] = createPiece(PIECE_TYPES.ADVISOR, 'red', 0, 5)
  board[0][6] = createPiece(PIECE_TYPES.ELEPHANT, 'red', 0, 6)
  board[0][7] = createPiece(PIECE_TYPES.HORSE, 'red', 0, 7)
  board[0][8] = createPiece(PIECE_TYPES.CHARIOT, 'red', 0, 8)
  
  board[2][1] = createPiece(PIECE_TYPES.CANNON, 'red', 2, 1)
  board[2][7] = createPiece(PIECE_TYPES.CANNON, 'red', 2, 7)
  
  board[3][0] = createPiece(PIECE_TYPES.SOLDIER, 'red', 3, 0)
  board[3][2] = createPiece(PIECE_TYPES.SOLDIER, 'red', 3, 2)
  board[3][4] = createPiece(PIECE_TYPES.SOLDIER, 'red', 3, 4)
  board[3][6] = createPiece(PIECE_TYPES.SOLDIER, 'red', 3, 6)
  board[3][8] = createPiece(PIECE_TYPES.SOLDIER, 'red', 3, 8)
  
  board[9][0] = createPiece(PIECE_TYPES.CHARIOT, 'black', 9, 0)
  board[9][1] = createPiece(PIECE_TYPES.HORSE, 'black', 9, 1)
  board[9][2] = createPiece(PIECE_TYPES.ELEPHANT, 'black', 9, 2)
  board[9][3] = createPiece(PIECE_TYPES.ADVISOR, 'black', 9, 3)
  board[9][4] = createPiece(PIECE_TYPES.GENERAL, 'black', 9, 4)
  board[9][5] = createPiece(PIECE_TYPES.ADVISOR, 'black', 9, 5)
  board[9][6] = createPiece(PIECE_TYPES.ELEPHANT, 'black', 9, 6)
  board[9][7] = createPiece(PIECE_TYPES.HORSE, 'black', 9, 7)
  board[9][8] = createPiece(PIECE_TYPES.CHARIOT, 'black', 9, 8)
  
  board[7][1] = createPiece(PIECE_TYPES.CANNON, 'black', 7, 1)
  board[7][7] = createPiece(PIECE_TYPES.CANNON, 'black', 7, 7)
  
  board[6][0] = createPiece(PIECE_TYPES.SOLDIER, 'black', 6, 0)
  board[6][2] = createPiece(PIECE_TYPES.SOLDIER, 'black', 6, 2)
  board[6][4] = createPiece(PIECE_TYPES.SOLDIER, 'black', 6, 4)
  board[6][6] = createPiece(PIECE_TYPES.SOLDIER, 'black', 6, 6)
  board[6][8] = createPiece(PIECE_TYPES.SOLDIER, 'black', 6, 8)
  
  return board
}

function copyBoard(board) {
  return board.map(row => row.map(cell => cell ? { ...cell } : null))
}

function isValidPosition(row, col) {
  return row >= 0 && row < BOARD_ROWS && col >= 0 && col < BOARD_COLS
}

function isInPalace(row, col, color) {
  if (color === 'red') {
    return row >= 0 && row <= 2 && col >= 3 && col <= 5
  } else {
    return row >= 7 && row <= 9 && col >= 3 && col <= 5
  }
}

function hasCrossedRiver(row, color) {
  if (color === 'red') {
    return row > 4
  } else {
    return row < 5
  }
}

function getValidMoves(board, piece) {
  const moves = []
  const { type, color, row, col } = piece
  
  switch (type) {
    case PIECE_TYPES.GENERAL:
      moves.push(...getGeneralMoves(board, color, row, col))
      break
    case PIECE_TYPES.ADVISOR:
      moves.push(...getAdvisorMoves(board, color, row, col))
      break
    case PIECE_TYPES.ELEPHANT:
      moves.push(...getElephantMoves(board, color, row, col))
      break
    case PIECE_TYPES.HORSE:
      moves.push(...getHorseMoves(board, color, row, col))
      break
    case PIECE_TYPES.CHARIOT:
      moves.push(...getChariotMoves(board, color, row, col))
      break
    case PIECE_TYPES.CANNON:
      moves.push(...getCannonMoves(board, color, row, col))
      break
    case PIECE_TYPES.SOLDIER:
      moves.push(...getSoldierMoves(board, color, row, col))
      break
  }
  
  return moves.filter(move => {
    const newBoard = copyBoard(board)
    newBoard[move.row][move.col] = { ...piece, row: move.row, col: move.col }
    newBoard[row][col] = null
    return !isInCheck(newBoard, color)
  })
}

function getGeneralMoves(board, color, row, col) {
  const moves = []
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
  
  for (const [dr, dc] of directions) {
    const newRow = row + dr
    const newCol = col + dc
    
    if (isInPalace(newRow, newCol, color)) {
      const target = board[newRow][newCol]
      if (!target || target.color !== color) {
        moves.push({ row: newRow, col: newCol })
      }
    }
  }
  
  const opponentColor = color === 'red' ? 'black' : 'red'
  for (let r = 0; r < BOARD_ROWS; r++) {
    const piece = board[r][col]
    if (piece && piece.type === PIECE_TYPES.GENERAL && piece.color === opponentColor) {
      let hasBlock = false
      const minRow = Math.min(row, r)
      const maxRow = Math.max(row, r)
      
      for (let i = minRow + 1; i < maxRow; i++) {
        if (board[i][col]) {
          hasBlock = true
          break
        }
      }
      
      if (!hasBlock) {
        moves.push({ row: r, col: col })
      }
      break
    }
  }
  
  return moves
}

function getAdvisorMoves(board, color, row, col) {
  const moves = []
  const directions = [[-1, -1], [-1, 1], [1, -1], [1, 1]]
  
  for (const [dr, dc] of directions) {
    const newRow = row + dr
    const newCol = col + dc
    
    if (isInPalace(newRow, newCol, color)) {
      const target = board[newRow][newCol]
      if (!target || target.color !== color) {
        moves.push({ row: newRow, col: newCol })
      }
    }
  }
  
  return moves
}

function getElephantMoves(board, color, row, col) {
  const moves = []
  const directions = [[-2, -2, -1, -1], [-2, 2, -1, 1], [2, -2, 1, -1], [2, 2, 1, 1]]
  
  for (const [dr, dc, blockDr, blockDc] of directions) {
    const newRow = row + dr
    const newCol = col + dc
    const blockRow = row + blockDr
    const blockCol = col + blockDc
    
    if (isValidPosition(newRow, newCol) && isValidPosition(blockRow, blockCol)) {
      if (hasCrossedRiver(newRow, color)) continue
      
      if (!board[blockRow][blockCol]) {
        const target = board[newRow][newCol]
        if (!target || target.color !== color) {
          moves.push({ row: newRow, col: newCol })
        }
      }
    }
  }
  
  return moves
}

function getHorseMoves(board, color, row, col) {
  const moves = []
  const directions = [
    [-2, -1, -1, 0], [-2, 1, -1, 0],
    [2, -1, 1, 0], [2, 1, 1, 0],
    [-1, -2, 0, -1], [1, -2, 0, -1],
    [-1, 2, 0, 1], [1, 2, 0, 1]
  ]
  
  for (const [dr, dc, blockDr, blockDc] of directions) {
    const newRow = row + dr
    const newCol = col + dc
    const blockRow = row + blockDr
    const blockCol = col + blockDc
    
    if (isValidPosition(newRow, newCol) && isValidPosition(blockRow, blockCol)) {
      if (!board[blockRow][blockCol]) {
        const target = board[newRow][newCol]
        if (!target || target.color !== color) {
          moves.push({ row: newRow, col: newCol })
        }
      }
    }
  }
  
  return moves
}

function getChariotMoves(board, color, row, col) {
  const moves = []
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
  
  for (const [dr, dc] of directions) {
    let newRow = row + dr
    let newCol = col + dc
    
    while (isValidPosition(newRow, newCol)) {
      const target = board[newRow][newCol]
      if (!target) {
        moves.push({ row: newRow, col: newCol })
      } else {
        if (target.color !== color) {
          moves.push({ row: newRow, col: newCol })
        }
        break
      }
      newRow += dr
      newCol += dc
    }
  }
  
  return moves
}

function getCannonMoves(board, color, row, col) {
  const moves = []
  const directions = [[-1, 0], [1, 0], [0, -1], [0, 1]]
  
  for (const [dr, dc] of directions) {
    let newRow = row + dr
    let newCol = col + dc
    let jumped = false
    
    while (isValidPosition(newRow, newCol)) {
      const target = board[newRow][newCol]
      if (!target) {
        if (!jumped) {
          moves.push({ row: newRow, col: newCol })
        }
      } else {
        if (!jumped) {
          jumped = true
        } else {
          if (target.color !== color) {
            moves.push({ row: newRow, col: newCol })
          }
          break
        }
      }
      newRow += dr
      newCol += dc
    }
  }
  
  return moves
}

function getSoldierMoves(board, color, row, col) {
  const moves = []
  const forward = color === 'red' ? 1 : -1
  
  const newRow = row + forward
  const newCol = col
  if (isValidPosition(newRow, newCol)) {
    const target = board[newRow][newCol]
    if (!target || target.color !== color) {
      moves.push({ row: newRow, col: newCol })
    }
  }
  
  if (hasCrossedRiver(row, color)) {
    const leftCol = col - 1
    if (isValidPosition(row, leftCol)) {
      const target = board[row][leftCol]
      if (!target || target.color !== color) {
        moves.push({ row: row, col: leftCol })
      }
    }
    
    const rightCol = col + 1
    if (isValidPosition(row, rightCol)) {
      const target = board[row][rightCol]
      if (!target || target.color !== color) {
        moves.push({ row: row, col: rightCol })
      }
    }
  }
  
  return moves
}

function findGeneral(board, color) {
  for (let row = 0; row < BOARD_ROWS; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      const piece = board[row][col]
      if (piece && piece.type === PIECE_TYPES.GENERAL && piece.color === color) {
        return piece
      }
    }
  }
  return null
}

function isInCheck(board, color) {
  const general = findGeneral(board, color)
  if (!general) return true
  
  const opponentColor = color === 'red' ? 'black' : 'red'
  
  for (let row = 0; row < BOARD_ROWS; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      const piece = board[row][col]
      if (piece && piece.color === opponentColor) {
        const moves = getAttackingMoves(board, piece)
        if (moves.some(move => move.row === general.row && move.col === general.col)) {
          return true
        }
      }
    }
  }
  
  return false
}

function getAttackingMoves(board, piece) {
  const { type, color, row, col } = piece
  
  switch (type) {
    case PIECE_TYPES.GENERAL:
      return getGeneralMoves(board, color, row, col)
    case PIECE_TYPES.ADVISOR:
      return getAdvisorMoves(board, color, row, col)
    case PIECE_TYPES.ELEPHANT:
      return getElephantMoves(board, color, row, col)
    case PIECE_TYPES.HORSE:
      return getHorseMoves(board, color, row, col)
    case PIECE_TYPES.CHARIOT:
      return getChariotMoves(board, color, row, col)
    case PIECE_TYPES.CANNON:
      return getCannonMoves(board, color, row, col)
    case PIECE_TYPES.SOLDIER:
      return getSoldierMoves(board, color, row, col)
    default:
      return []
  }
}

function hasValidMoves(board, color) {
  for (let row = 0; row < BOARD_ROWS; row++) {
    for (let col = 0; col < BOARD_COLS; col++) {
      const piece = board[row][col]
      if (piece && piece.color === color) {
        const moves = getValidMoves(board, piece)
        if (moves.length > 0) {
          return true
        }
      }
    }
  }
  return false
}

function isGameOver(board, currentPlayer) {
  return !hasValidMoves(board, currentPlayer)
}

export function useChineseChess() {
  const board = ref(createInitialBoard())
  const currentPlayer = ref('red')
  const selectedPiece = ref(null)
  const validMoves = ref([])
  const inCheck = ref(false)
  const gameOver = ref(false)
  const winner = ref(null)
  const moveHistory = ref([])

  const status = computed(() => {
    if (gameOver.value) {
      return { type: 'gameOver', message: `游戏结束，${winner.value === 'red' ? '红方' : '黑方'}获胜！` }
    }
    if (inCheck.value) {
      return { type: 'check', message: `${currentPlayer.value === 'red' ? '红方' : '黑方'}被将军！` }
    }
    return { type: 'normal', message: `轮到${currentPlayer.value === 'red' ? '红方' : '黑方'}走棋` }
  })

  function selectPiece(row, col) {
    if (gameOver.value) return
    
    const piece = board.value[row][col]
    
    if (selectedPiece.value && validMoves.value.some(m => m.row === row && m.col === col)) {
      movePiece(selectedPiece.value.row, selectedPiece.value.col, row, col)
      return
    }
    
    if (piece && piece.color === currentPlayer.value) {
      selectedPiece.value = { ...piece }
      validMoves.value = getValidMoves(board.value, piece)
    } else {
      selectedPiece.value = null
      validMoves.value = []
    }
  }

  function movePiece(fromRow, fromCol, toRow, toCol) {
    const piece = board.value[fromRow][fromCol]
    const capturedPiece = board.value[toRow][toCol]
    
    moveHistory.value.push({
      from: { row: fromRow, col: fromCol },
      to: { row: toRow, col: toCol },
      piece: { ...piece },
      capturedPiece: capturedPiece ? { ...capturedPiece } : null
    })
    
    board.value[toRow][toCol] = { ...piece, row: toRow, col: toCol, id: `${piece.color}-${piece.type}-${toRow}-${toCol}` }
    board.value[fromRow][fromCol] = null
    
    selectedPiece.value = null
    validMoves.value = []
    
    currentPlayer.value = currentPlayer.value === 'red' ? 'black' : 'red'
    
    checkGameStatus()
  }

  function checkGameStatus() {
    inCheck.value = isInCheck(board.value, currentPlayer.value)
    
    if (isGameOver(board.value, currentPlayer.value)) {
      gameOver.value = true
      winner.value = currentPlayer.value === 'red' ? 'black' : 'red'
    }
  }

  function resetGame() {
    board.value = createInitialBoard()
    currentPlayer.value = 'red'
    selectedPiece.value = null
    validMoves.value = []
    inCheck.value = false
    gameOver.value = false
    winner.value = null
    moveHistory.value = []
  }

  function undoMove() {
    if (moveHistory.value.length === 0) return
    
    const lastMove = moveHistory.value.pop()
    const { from, to, piece, capturedPiece } = lastMove
    
    board.value[from.row][from.col] = { ...piece, row: from.row, col: from.col }
    board.value[to.row][to.col] = capturedPiece ? { ...capturedPiece } : null
    
    currentPlayer.value = currentPlayer.value === 'red' ? 'black' : 'red'
    selectedPiece.value = null
    validMoves.value = []
    gameOver.value = false
    winner.value = null
    
    checkGameStatus()
  }

  return {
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
    movePiece,
    resetGame,
    undoMove,
    BOARD_ROWS,
    BOARD_COLS
  }
}