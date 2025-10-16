import { useState } from "react";

function Square({pos, winSquares, value, onSquareClick}) {
  let _className = "square";
  if (winSquares.includes(pos)) {
    _className += " winning-square";
  }
  return <button className={_className} onClick={onSquareClick}>{value}</button>;
}

function Board({xIsNext, squares, onPlay, winSquares}) {
  function handleClick(i) {
    if (squares[i] || calculateWinner(squares)[0]) {
      return;
    }
    const nextSquares = squares.slice()
    if (xIsNext) {
      nextSquares[i] = "X";
    } else {
      nextSquares[i] = "O";
    }
    const loc = []
    if ([0, 1, 2].includes(i)) {
      loc.push(0);
      loc.push(i);
    } else if ([3, 4, 5].includes(i)) {
      loc.push(1);
      loc.push(i % 3);
    } else {
      loc.push(2);
      loc.push(i % 3);
    }
    onPlay([...nextSquares, loc]);
  }

  const [winner, winLine] = calculateWinner(squares);
  let status;
  if (winner) {
    status = "Winner: " + winner;
  } else if (!squares.includes(null)) {
    status = "That's a draw!";
  } else {
    status = "Next player: " + (xIsNext ? "X" : "O");
  }

  const boardRows = [0, 1, 2]
  const rowSquares = [0, 1, 2]
  return <>
  <div className="status">{status}</div>
  {boardRows.map((rowNum, idx) => {
    return <div className="board-row" key={rowNum}>
    {rowSquares.map((squareNum, idx) => {
      return <Square key={3 * rowNum + squareNum} pos={3 * rowNum + squareNum} winSquares={winSquares} value={squares[3 * rowNum + squareNum]} onSquareClick={() => handleClick(3 * rowNum + squareNum)}/>
    })}
    </div>})}
  </>;
}

function calculateWinner(squares) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return [squares[a], lines[i]];
    }
  }
  return [null, [null, null, null]];
}

export default function Game() {
  const [history, setHistory] = useState([Array(9).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const [isAscending, setIsAscending] = useState(true);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];
  const [winSquares, setWinSquares] = useState([null, null, null])

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
    const [winner, winLine] = calculateWinner(nextSquares);
    if (winner) {
      setWinSquares(winLine);
    } else {
      setWinSquares([null, null, null]);
    }
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
    const squaresAtMove = history[nextMove];
    const [winner, winLine] = calculateWinner(squaresAtMove);

    if (winner) {
      setWinSquares(winLine);
    } else {
      setWinSquares([null, null, null]);
    }
  }

  const moves = history.map((squares, move) => {
    if (squares[squares.length-1]) {
      if ((squares.length) > 0) {
        return (
          <li key={move}>
            You are at move # {move}! ({squares[squares.length-1][0]}, {squares[squares.length-1][1]})
          </li>
        )
      } else {
        return (
          <li key={move}>
            You are at move # {move}!
          </li>
        )
      }
    }
    let description;
    if (move > 0) {
      description = 'Go to move # ' + move + " (" + squares[squares.length-1][0] + ", " + squares[squares.length-1][1] + ")";
    } else {
      description = 'Go to game start';
    }
    return (
      <li key={move}>
        <button onClick={() => jumpTo(move)}>{description}</button>
      </li>
    );
  });

  const sortedMoves = isAscending? moves.reverse() : moves;

  return (
    <div className="game">
      <div className="game-board">
        <Board xIsNext={xIsNext} squares={currentSquares} onPlay={handlePlay} winSquares={winSquares} />
      </div>
      <div className="game-info">
        <button onClick={() => {setIsAscending(!isAscending)}}>
          Toggle Ascending/Descending
        </button>
        <ol>{sortedMoves}</ol>
      </div>
    </div>
  );
}
