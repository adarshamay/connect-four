import React, { useState, useEffect } from "react";
import Square from "./Square";

function ConnectFour() {
    const ROWS = 6;
    const COLS = 7;

    // --- State לניהול מסך הפתיחה ---
    const [gameStarted, setGameStarted] = useState(false);
    const [board, setBoard] = useState(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
    const [isRedNext, setIsRedNext] = useState(true);
    const [winner, setWinner] = useState(null);
    const [winningLine, setWinningLine] = useState([]);
    const [lastMove, setLastMove] = useState(null);
    const [undoTimer, setUndoTimer] = useState(0);
    const [canClick, setCanClick] = useState(true);

    const [RedPoints, setRedPoints] = useState(0);
    const [YellowPoints, setYellowPoints] = useState(0);

    const [moveHistory, setMoveHistory] = useState([]);

    // --- לוגיקת המשחק המקורית שלך ---
    function checkWinner(grid) {
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                const player = grid[r][c];
                if (!player) continue;

                if (c + 3 < COLS &&
                    player === grid[r][c + 1] &&
                    player === grid[r][c + 2] &&
                    player === grid[r][c + 3]
                ) return { player, line: [[r, c], [r, c + 1], [r, c + 2], [r, c + 3]] };

                if (r + 3 < ROWS) {
                    if (
                        player === grid[r + 1][c] &&
                        player === grid[r + 2][c] &&
                        player === grid[r + 3][c]
                    ) return { player, line: [[r, c], [r + 1, c], [r + 2, c], [r + 3, c]] };

                    if (
                        c + 3 < COLS &&
                        player === grid[r + 1][c + 1] &&
                        player === grid[r + 2][c + 2] &&
                        player === grid[r + 3][c + 3]
                    ) return { player, line: [[r, c], [r + 1, c + 1], [r + 2, c + 2], [r + 3, c + 3]] };

                    if (
                        c - 3 >= 0 &&
                        player === grid[r + 1][c - 1] &&
                        player === grid[r + 2][c - 2] &&
                        player === grid[r + 3][c - 3]
                    ) return { player, line: [[r, c], [r + 1, c - 1], [r + 2, c - 2], [r + 3, c - 3]] };
                }
            }
        }
        return null;
    }

    function canWinNextMove(board, player) {
        for (let col = 0; col < COLS; col++) {
            let row = -1;
            for (let r = ROWS - 1; r >= 0; r--) {
                if (!board[r][col]) {
                    row = r;
                    break;
                }
            }
            if (row !== -1) {
                const tempBoard = board.map(r => [...r]);
                tempBoard[row][col] = player;
                const result = checkWinner(tempBoard);
                if (result && result.player === player) return true;
            }
        }
        return false;
    }

    function handleHint() {
        const player = isRedNext ? "Red" : "Yellow";
        if (canWinNextMove(board, player)) {
            alert("🎯 יש לך אפשרות לנצח בתור הבא!");
        } else {
            alert("❌ אין אפשרות לנצח בתור הבא.");
        }
    }

    function handleClick(col) {
        if (winner || !canClick) return;

        const newBoard = board.map(row => [...row]);
        for (let row = ROWS - 1; row >= 0; row--) {
            if (!newBoard[row][col]) {
                newBoard[row][col] = isRedNext ? "Red" : "Yellow";
                setBoard(newBoard);
                setLastMove({ row, col });
                setUndoTimer(5);
                setCanClick(false);
                setMoveHistory(prev => [...prev, { row, col, player: isRedNext ? "Red" : "Yellow" }]);

                const result = checkWinner(newBoard);
                if (result) {
                    setWinner(result.player);
                    setWinningLine(result.line);
                    calculatePoints(newBoard);
                } else if (newBoard.flat().every(cell => cell !== null)) {
                    setWinner("Draw");
                    calculatePoints(newBoard);
                }
                return;
            }
        }
    }

    function handleUndo() {
        if (!lastMove) return;
        const newBoard = board.map(row => [...row]);
        newBoard[lastMove.row][lastMove.col] = null;
        setBoard(newBoard);
        setLastMove(null);
        setUndoTimer(0);
        setCanClick(true);
    }

    function calculatePoints(finalBoard) {
        let redCount = 0;
        let yellowCount = 0;
        finalBoard.forEach(row => {
            row.forEach(cell => {
                if (cell === "Red") redCount++;
                if (cell === "Yellow") yellowCount++;
            });
        });
        setRedPoints(prev => prev + redCount);
        setYellowPoints(prev => prev + yellowCount);
    }

    useEffect(() => {
        if (undoTimer === 0 && lastMove) {
            endTurn();
        }
        if (undoTimer > 0) {
            const interval = setInterval(() => setUndoTimer(prev => prev - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [undoTimer, lastMove]);

    function endTurn() {
        setIsRedNext(prev => !prev);
        setLastMove(null);
        setUndoTimer(0);
        setCanClick(true);
    }

    function resetGame() {
        setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
        setIsRedNext(true);
        setWinner(null);
        setWinningLine([]);
        setLastMove(null);
        setUndoTimer(0);
        setCanClick(true);
    }

    function handleReplay() {
        if (moveHistory.length === 0) return;
        setBoard(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
        setWinner(null);
        setWinningLine([]);
        setCanClick(false);

        let i = 0;
        const interval = setInterval(() => {
            const move = moveHistory[i];
            setBoard(prev => {
                const newBoard = prev.map(row => [...row]);
                newBoard[move.row][move.col] = move.player;
                return newBoard;
            });
            i++;
            if (i >= moveHistory.length) {
                clearInterval(interval);
                setCanClick(true);
            }
        }, 1000);
    }

    // --- תצוגת מסך פתיחה ---
    if (!gameStarted) {
        return (
            <div className="start-screen-container" style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                height: '100vh', backgroundColor: '#f8f9fa', fontFamily: 'Arial, sans-serif', direction: 'rtl'
            }}>
                <div style={{
                    backgroundColor: '#ffffff', padding: '40px', borderRadius: '20px',
                    boxShadow: '0 8px 30px rgba(0, 0, 0, 0.1)', textAlign: 'center', maxWidth: '450px',
                    width: '100%'
                }}>
                    <h1 style={{
                        color: '#2980b9', marginBottom: '20px', fontSize: '3rem', fontWeight: 'bold'
                    }}>4 בְּשׁוּרָה</h1>
                    <div style={{
                        textAlign: 'right', marginBottom: '30px', color: '#34495e', fontSize: '1.5rem'
                    }}>
                        <h3>הוראות המשחק:</h3>
                        <p>• המטרה: ליצור רצף של 4 עיגולים בצבע שלך.</p>
                        <p>• ניתן לראות במשחק :סימון גרפי של רצף הניצחון </p>
                        <p> • כפתור אתחול למשחק </p>
                        <p> • אפשרות לשחקן לבצע UNDO למהלך האחרון שביצע </p>
                        <p> • הצגת סטטיסטיקה לכל שחקן </p>
                        <p> • אפשרות להרצת "הילוך חוזר" אחרי שהמשחק מסתיים </p>
                        <p> • כפתור "רמז" </p>
                    </div>
                    <button
                        onClick={() => setGameStarted(true)}
                        style={{
                            backgroundColor: '#e74c3c', color: 'white', border: 'none',
                            padding: '20px 50px', fontSize: '1.8rem', borderRadius: '30px',
                            cursor: 'pointer', fontWeight: 'bold', boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)'
                        }}
                    >
                        התחל משחק!
                    </button>
                </div>
            </div>
        );
    }

    // --- תצוגת המשחק ---
    return (
        <div className="game-container">
            <h1>ארבע בשורה</h1>
            <h3 className={`status-text ${
                winner
                    ? winner === "Red"
                        ? "red winner-effect"
                        : winner === "Yellow"
                            ? "yellow winner-effect"
                            : ""
                    : isRedNext
                        ? "red"
                        : "yellow"
            }`}>
                {winner === "Draw"
                    ? `תיקו!`
                    : winner
                        ? `המנצח הוא: ${winner === "Red" ? "אדום" : "צהוב"}`
                        : `תור השחקן: ${isRedNext ? "אדום" : "צהוב"}`
                }
            </h3>

            <div className="board">
                {board.map((row, rowIndex) => (
                    <div key={rowIndex} className="board-row">
                        {row.map((cell, colIndex) => {
                            const isWinningSquare = winningLine.some(([r, c]) => r === rowIndex && c === colIndex);
                            return (
                                <Square
                                    key={colIndex}
                                    value={cell}
                                    onClick={() => handleClick(colIndex)}
                                    isWinningSquare={isWinningSquare}
                                />
                            );
                        })}
                    </div>
                ))}
            </div>

            {lastMove && undoTimer > 0 && !winner && (
                <div className="undo-container">
                    <button onClick={handleUndo}>UNDO</button>
                    <span> {undoTimer} שניות זמינות לביטול המהלך</span>
                </div>
            )}

            <div className="stats">
                <h3>סטטיסטיקה מצטברת:</h3>
                <p>אדום: {RedPoints} נקודות</p>
                <p>צהוב: {YellowPoints} נקודות</p>
            </div>

            <div className="buttons-container" style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
                <button
                    className="hint-btn"
                    onClick={handleHint}
                    style={{ backgroundColor: "#3498db", color: "white", padding: "10px", border: "none", borderRadius: "5px", cursor: "pointer" }}
                >
                    רמז
                </button>
                <button
                    className="reset-btn"
                    onClick={resetGame}
                    style={{ backgroundColor: "#2ecc71", color: "white", padding: "10px", border: "none", borderRadius: "5px", cursor: "pointer" }}
                >
                    אתחול משחק
                </button>
                {winner && winner !== "Draw" && (
                    <button
                        className="replay-btn"
                        onClick={handleReplay}
                        style={{ backgroundColor: "#e67e22", color: "white", padding: "10px", border: "none", borderRadius: "5px", cursor: "pointer" }}
                    >
                        הילוך חוזר
                    </button>
                )}
                <button
                    onClick={() => setGameStarted(false)}
                    style={{ background: 'transparent', border: 'none', color: '#95a5a6', textDecoration: 'underline', cursor: 'pointer', marginTop: '10px' }}
                >
                    חזרה למסך הראשי
                </button>
            </div>
        </div>
    );
}

export default ConnectFour;
