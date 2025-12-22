import React from 'react';

function Square({ value, onClick, isWinningSquare }) {
    // בניית ה-className עבור העיגול (הדיסקית)
    let circleClass = "circle";
    if (value === "Red") circleClass += " red";
    if (value === "Yellow") circleClass += " yellow";

    // הוספת אפקט הבהוב/זוהר אם זהו תא מנצח
    if (isWinningSquare) circleClass += " winner-pulse";

    return (
        <div
            className={`square ${isWinningSquare ? "highlight-square" : ""}`}
            onClick={onClick}
        >
            <div className={circleClass}></div>
        </div>
    );
    function Square({ value, onClick, isWinningSquare }) {
        return (
            <div
                className={`square 
                ${value === "Red" ? "red" : ""} 
                ${value === "Yellow" ? "yellow" : ""}
                ${isWinningSquare ? "win" : ""}
                ${value ? "drop" : ""}
            `}
                onClick={onClick}
            />
        );
    }


}

export default Square;