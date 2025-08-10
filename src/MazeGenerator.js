export function generateMaze(rows = 40, cols = 60) {
    // Initialize maze filled with walls
    const maze = Array.from({ length: rows }, () => Array(cols).fill(0));

    const directions = [
        [-2, 0], // up
        [2, 0],  // down
        [0, -2], // left
        [0, 2],  // right
    ];

    // Start position (odd coordinates)
    const startRow = 1;
    const startCol = 1;

    // Stack for iterative DFS
    const stack = [];
    stack.push([startRow, startCol]);
    maze[startRow][startCol] = 1;

    while (stack.length > 0) {
        const [r, c] = stack[stack.length - 1]; // Peek top of stack

        // Shuffle directions to randomize paths
        const shuffledDirections = directions
            .map(d => [...d])
            .sort(() => Math.random() - 0.5);

        let carved = false;

        for (const [dr, dc] of shuffledDirections) {
            const nr = r + dr;
            const nc = c + dc;

            if (inBounds(nr, nc, rows, cols) && maze[nr][nc] === 0) {
                // Carve path between current and next cell
                maze[r + dr / 2][c + dc / 2] = 1;
                maze[nr][nc] = 1;
                stack.push([nr, nc]);
                carved = true;
                break;
            }
        }

        if (!carved) {
            // No available moves, backtrack
            stack.pop();
        }
    }

    // Place start (2) and end (3) cells far apart like before

    // Collect all path cells (odd coords)
    const pathCells = [];
    for (let r = 1; r < rows; r += 2) {
        for (let c = 1; c < cols; c += 2) {
            if (maze[r][c] === 1) pathCells.push([r, c]);
        }
    }

    // Manhattan distance helper


    // Find two farthest points
    let maxDist = 0;

    pathCells.sort(() => Math.random() - 0.5);
    let startPos = pathCells[0];
    // let endPos = pathCells[0];
    let endPos = pathCells[pathCells.length - 1];

    // for (const a of pathCells) {
    //     for (const b of pathCells) {
    //         const d = dist(a, b);
    //         if (d > maxDist) {
    //             maxDist = d;
    //             startPos = a;
    //             endPos = b;
    //         }
    //     }
    // }

    maze[startPos[0]][startPos[1]] = 2;
    maze[endPos[0]][endPos[1]] = 3;

    return maze;
}

function dist(a, b) {
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]);
}

function inBounds(r, c, rows, cols) {
    return r >= 0 && r < rows && c >= 0 && c < cols;
}


// Example:

// Example usage:
// const maze = generateMaze();
// console.log(maze);
