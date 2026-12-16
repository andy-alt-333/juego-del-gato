import { useState, useEffect } from 'react'

const TURNS = {
  X: '×',
  O: 'o'
}

const Square = ({ children, isSelected, isWinner, updateBoard, index, isBoardCell = false, disabled = false }) => {
  const playerClass = children === TURNS.X ? 'is-x' : children === TURNS.O ? 'is-o' : ''
  const className = `square ${playerClass} ${isSelected ? 'is-selected' : ''} ${isWinner ? 'is-winner' : ''}`

  const handleClick = () => {
    if (updateBoard) updateBoard(index)
  }

  if (isBoardCell) {
    const statusLabel = children ? `ocupada por ${children}` : 'vacía'
    return (
      <button
        type='button'
        onClick={handleClick}
        className={className}
        disabled={disabled}
        aria-label={`Casilla ${index + 1}, ${statusLabel}`}
      >
        {children}
      </button>
    )
  }

  return (
    <div className={className} aria-hidden='true'>
      {children}
    </div>
  )
}

const WINNER_COMBOS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6]
]

function App() {
  const [board, setBoard] = useState(Array(9).fill(null))
  const [turn, setTurn] = useState(TURNS.X)
  const [winner, setWinner] = useState(null)
  const [winningLine, setWinningLine] = useState([])
  const [vsAI, setVsAI] = useState(true)

  const [scores, setScores] = useState(() => {
    const saved = window.localStorage.getItem('ttt-scores')
    return saved ? JSON.parse(saved) : { X: 0, O: 0, draws: 0 }
  })

  const checkWinner = (boardToCheck) => {
    for (const combo of WINNER_COMBOS) {
      const [a, b, c] = combo
      if (
        boardToCheck[a] &&
        boardToCheck[a] === boardToCheck[b] &&
        boardToCheck[a] === boardToCheck[c]
      ) {
        return { winner: boardToCheck[a], line: combo }
      }
    }
    return null
  }

  const checkEndGame = (newBoard) => {
    return newBoard.every((square) => square !== null)
  }

  const getBestMove = (currentBoard) => {
    for (const [a, b, c] of WINNER_COMBOS) {
      const line = [currentBoard[a], currentBoard[b], currentBoard[c]]
      if (line.filter(v => v === TURNS.O).length === 2 && line.includes(null)) {
        return [a, b, c][line.indexOf(null)]
      }
    }

    for (const [a, b, c] of WINNER_COMBOS) {
      const line = [currentBoard[a], currentBoard[b], currentBoard[c]]
      if (line.filter(v => v === TURNS.X).length === 2 && line.includes(null)) {
        return [a, b, c][line.indexOf(null)]
      }
    }

    if (currentBoard[4] === null) return 4

    const available = currentBoard
      .map((val, idx) => (val === null ? idx : null))
      .filter(val => val !== null)

    return available[Math.floor(Math.random() * available.length)]
  }

  const resetGame = () => {
    setBoard(Array(9).fill(null))
    setTurn(TURNS.X)
    setWinner(null)
    setWinningLine([])
  }

  const changeMode = (aiMode) => {
    setVsAI(aiMode)
    resetGame()
  }

  const resetScores = () => {
    const emptyScores = { X: 0, O: 0, draws: 0 }
    setScores(emptyScores)
    window.localStorage.setItem('ttt-scores', JSON.stringify(emptyScores))
    resetGame()
  }

  const processMove = (index, currentBoard, currentTurn) => {
    if (currentBoard[index] || winner) return

    const newBoard = [...currentBoard]
    newBoard[index] = currentTurn
    setBoard(newBoard)

    const newTurn = currentTurn === TURNS.X ? TURNS.O : TURNS.X
    setTurn(newTurn)

    const result = checkWinner(newBoard)
    if (result) {
      setWinner(result.winner)
      setWinningLine(result.line)

      const updatedScores = {
        ...scores,
        [result.winner === TURNS.X ? 'X' : 'O']: scores[result.winner === TURNS.X ? 'X' : 'O'] + 1
      }
      setScores(updatedScores)
      window.localStorage.setItem('ttt-scores', JSON.stringify(updatedScores))
    } else if (checkEndGame(newBoard)) {
      setWinner(false)
      const updatedScores = { ...scores, draws: scores.draws + 1 }
      setScores(updatedScores)
      window.localStorage.setItem('ttt-scores', JSON.stringify(updatedScores))
    }
  }

  const updateBoard = (index) => {
    if (vsAI && turn === TURNS.O) return
    processMove(index, board, turn)
  }

  useEffect(() => {
    if (vsAI && turn === TURNS.O && winner === null) {
      const timer = setTimeout(() => {
        const aiMove = getBestMove(board)
        if (aiMove !== undefined) {
          processMove(aiMove, board, TURNS.O)
        }
      }, 450)

      return () => clearTimeout(timer)
    }
  }, [turn, vsAI, winner, board])

  return (
    <main className='board'>
      <h1>El juego del gato</h1>

      <div className='mode-selector' role='group' aria-label='Modo de juego'>
        <button
          type='button'
          className={vsAI ? 'active-mode' : ''}
          onClick={() => changeMode(true)}
        >
          1 Jugador (vs IA)
        </button>
        <button
          type='button'
          className={!vsAI ? 'active-mode' : ''}
          onClick={() => changeMode(false)}
        >
          2 Jugadores
        </button>
      </div>

      <section className='scoreboard' aria-label='Marcador de partidas'>
        <div className='score-box'>Tú (×) <span>{scores.X}</span></div>
        <div className='score-box'>Empates <span>{scores.draws}</span></div>
        <div className='score-box'>{vsAI ? 'IA (o)' : 'Jugador 2 (o)'} <span>{scores.O}</span></div>
      </section>

      <section className='game' aria-label='Tablero de juego'>
        {
          board.map((cell, index) => {
            const isCellDisabled = Boolean(cell) || winner !== null || (vsAI && turn === TURNS.O)
            return (
              <Square
                key={index}
                index={index}
                updateBoard={updateBoard}
                isWinner={winningLine.includes(index)}
                isBoardCell={true}
                disabled={isCellDisabled}
              >
                {cell}
              </Square>
            )
          })
        }
      </section>

      <section className='turn' aria-live='polite'>
        <Square isSelected={turn === TURNS.X}>
          {TURNS.X}
        </Square>
        <Square isSelected={turn === TURNS.O}>
          {TURNS.O}
        </Square>
      </section>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
        <button type='button' onClick={resetGame}>Reiniciar tablero</button>
        <button type='button' onClick={resetScores}>Borrar marcador</button>
      </div>

      {
        winner !== null && (
          <section className='winner' role='dialog' aria-modal='true'>
            <div className='text'>
              <h2>
                {winner === false
                  ? 'Empate'
                  : vsAI && winner === TURNS.O
                    ? 'Ganó la IA:'
                    : 'Ganó:'}
              </h2>

              <header className='win'>
                {winner && <Square isWinner>{winner}</Square>}
              </header>

              <footer>
                <button type='button' onClick={resetGame}>Siguiente ronda</button>
              </footer>
            </div>
          </section>
        )
      }
    </main>
  )
}

export default App