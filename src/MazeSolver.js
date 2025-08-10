import React, {useEffect, useState} from "react";
import {generateMaze} from './MazeGenerator';
import axios from "axios";

const cellSize = 20; // px


export default function MazeSolver() {
    const [row, setRow] = useState(27);
    const [cols, setCols] = useState(61)
    const [maze, setMaze] = useState(generateMaze(row, cols))
    const [solutionPath, setSolutionPath] = useState(null);
    const [wholeSolutionPath, setWholeSolutionPath] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Helper to render each cell with proper styles
    const renderCell = (value, row, col) => {
        // Base styles
        let style = {
            width: cellSize,
            height: cellSize,
            border: "1px solid black",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold",
            fontSize: 18,
            userSelect: "none",
        };

        switch (value) {
            case 0: // Wall
                style.backgroundColor = "black";
                break;
            case 1: // Path
                style.backgroundColor = "#eee";
                break;
            case 2: // Start (red dot)
                style.backgroundColor = "blue";
                // style.position = "relative";
                break;
            case 3: // End (green dot)
                style.backgroundColor = "red";
                // style.position = "relative";
                break;
            default:
                style.backgroundColor = "#eee";
        }

        // If solutionPath exists, highlight those cells
        if (solutionPath) {
            // Check if current cell is in solution path (except start & end)
            if (
                solutionPath.some(
                    ([r, c]) => r === row && c === col && maze[row][col] !== 2 && maze[row][col] !== 3
                )
            ) {
                style.backgroundColor = "#90ee90"; // light green
            }
        }

        return (
            <div key={`${row}-${col}`} style={style}>
            </div>
        );
    };

    const newMaze = () => {
        setError(null);
        setSolutionPath(null);
        setWholeSolutionPath(null);
        setMaze(generateMaze(row, cols));
    }



    // Call backend to solve maze
    const solveMaze = async () => {
        if (wholeSolutionPath !== null && wholeSolutionPath.length > 0) {
            setLoading(true);
            setSolutionPath(null);
            setWholeSolutionPath([...wholeSolutionPath]);
            return;
        }
        setLoading(true);
        setError(null);
        setSolutionPath(null);
        setWholeSolutionPath(null);

        try {
            const response = await axios.post("http://localhost:8080/api/maze/solve", { maze });
            // Expected response format: { path: [[r,c], [r,c], ...] }
            if (response.data.path) {
                setWholeSolutionPath(response.data.path);
            } else {
                setError("No path found or invalid response from server.");
            }
        } catch (err) {
            setError("Error contacting backend: " + (err.message || err.toString()));
            setLoading(false);
        }
    };



    useEffect(() => {
        if (wholeSolutionPath == null || wholeSolutionPath.length === 0) return;

        let index = 0;
        const interval = setInterval(() => {
            if (index < wholeSolutionPath.length) {
                setSolutionPath(prev => prev == null ? [wholeSolutionPath[index]] : [...prev, wholeSolutionPath[index]]);
                index++;
            } else {
                clearInterval(interval);
                setLoading(false);
            }
        }, 30);

        return () => {
            clearInterval(interval);
        } // Cleanup
    }, [wholeSolutionPath]);

    return (
        <div style={{fontFamily: "Arial, sans-serif", padding: 20}}>
            <h1>Maze Solver</h1>
            <div
                style={{
                    display: "grid",
                    gridTemplateColumns: `repeat(${maze[0].length}, ${cellSize}px)`,
                    gap: 2,
                    marginBottom: 20,
                }}
            >
                {maze.map((row, r) =>
                    row.map((cell, c) => renderCell(cell, r, c))
                )}
            </div>


            {error && (
                <div style={{marginTop: 15, color: "red"}}>
                    <strong>Error:</strong> {error}
                </div>
            )}

            {solutionPath && (
                <div style={{marginTop: 15, color: "green"}}>
                    <strong>Solution Path Length:</strong> {solutionPath.length}
                </div>
            )}

            <div>
                <div>
                    <span>Rows: </span>
                    <input
                        type="number"
                        value={row}
                        onChange={e => setRow(Number(e.target.value))}
                        placeholder="Rows"
                    />

                    <span>Cols:</span>
                    <input
                        type="number"
                        value={cols}
                        onChange={e => setCols(Number(e.target.value))}
                        placeholder="Cols"
                    />
                </div>
                <div>
                    <button
                        onClick={solveMaze}
                        disabled={loading}
                        style={{
                            padding: "10px 20px",
                            fontSize: 16,
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                    >
                        {loading ? "Solving..." : "Solve Maze"}
                    </button>
                    <button
                        onClick={newMaze}
                        disabled={loading}
                        style={{
                            padding: "10px 20px",
                            fontSize: 16,
                            cursor: loading ? "not-allowed" : "pointer",
                        }}
                    >
                        {"New Maze"}
                    </button>
                </div>
            </div>
        </div>
    );
}
