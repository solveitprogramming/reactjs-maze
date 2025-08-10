import React, { useState } from "react";
import axios from "axios";

const initialMaze = [
    [0, 1, 0, 0, 0],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 1, 0],
    [2, 1, 1, 1, 3],
    [0, 0, 0, 0, 0],
];

export default function MazeSolver() {
    const [maze, setMaze] = useState(initialMaze);
    const [path, setPath] = useState([]);

    const solveMaze = async () => {
        try {
            const response = await axios.post("http://localhost:5000/solve", {
                maze,
            });
            setPath(response.data.path);
        } catch (error) {
            console.error("Error solving maze:", error);
        }
    };

    const renderCell = (cell, rowIdx, colIdx) => {
        let className = "w-8 h-8 border flex items-center justify-center";
        if (cell === 0) className += " bg-black";
        if (cell === 1) className += " bg-white";
        if (cell === 2) className += " bg-red-500";
        if (cell === 3) className += " bg-green-500";

        // Highlight path
        if (path.some(([r, c]) => r === rowIdx && c === colIdx)) {
            className += " border-yellow-500 border-2";
        }

        return <div key={colIdx} className={className}></div>;
    };

    return (
        <div className="p-4">
            <h1 className="text-xl mb-4">Maze Solver</h1>
            <div className="grid grid-cols-5 gap-1">
                {maze.map((row, rowIdx) =>
                    row.map((cell, colIdx) => renderCell(cell, rowIdx, colIdx))
                )}
            </div>
            <button
                onClick={solveMaze}
                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
            >
                Solve Maze
            </button>
        </div>
    );
}
