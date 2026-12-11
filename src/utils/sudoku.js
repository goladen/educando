// ─────────────────────────────────────────────────────────────────────────────
//  Motor de sudoku compartido: lo usan el juego (Sudokus.jsx), los Retos
//  (Retos.jsx) y las fichas de «Misterios y pasatiempos» (fichas/motorPasatiempos.jsx).
//  Tablero = array de filas (0 = vacía). Por defecto 9×9 con cajas de 3×3;
//  br/bc = filas/columnas de cada caja (4×4 → 2×2, 6×6 → 2×3).
// ─────────────────────────────────────────────────────────────────────────────

export const isValidSudokuPlacement = (board, r, c, num, br = 3, bc = 3) => {
    const n = board.length;
    for (let i = 0; i < n; i++) {
        if (board[r][i] === num && i !== c) return false;
        if (board[i][c] === num && i !== r) return false;
    }
    const sr = Math.floor(r / br) * br, sc = Math.floor(c / bc) * bc;
    for (let i = 0; i < br; i++)
        for (let j = 0; j < bc; j++)
            if (board[sr + i][sc + j] === num && (sr + i !== r || sc + j !== c)) return false;
    return true;
};

// Rellena el tablero (al azar) con una solución válida. true si lo consigue.
export const solveSudoku = (board, br = 3, bc = 3) => {
    const n = board.length;
    for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
            if (board[r][c] === 0) {
                const nums = Array.from({ length: n }, (_, i) => i + 1).sort(() => Math.random() - 0.5);
                for (const v of nums) {
                    if (isValidSudokuPlacement(board, r, c, v, br, bc)) {
                        board[r][c] = v;
                        if (solveSudoku(board, br, bc)) return true;
                        board[r][c] = 0;
                    }
                }
                return false;
            }
        }
    }
    return true;
};

// Juego 9×9: quita 35 / 45 / 55 casillas según la dificultad
export const generateSudoku = (difficulty) => {
    const board = Array(9).fill(0).map(() => Array(9).fill(0));
    solveSudoku(board);
    const initial = board.map(row => [...row]);
    let remove = difficulty === 'FÁCIL' ? 35 : difficulty === 'MEDIO' ? 45 : 55;
    while (remove > 0) {
        const r = Math.floor(Math.random() * 9), c = Math.floor(Math.random() * 9);
        if (initial[r][c] !== 0) { initial[r][c] = 0; remove--; }
    }
    return { initial, full: board };
};

// Cuántas soluciones tiene (deja de contar al llegar a `limite`)
export const contarSoluciones = (board, br = 3, bc = 3, limite = 2) => {
    const n = board.length;
    const b = board.map(row => [...row]);
    let cuenta = 0;
    const rec = () => {
        if (cuenta >= limite) return;
        for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
            if (b[r][c] !== 0) continue;
            for (let v = 1; v <= n; v++) {
                if (isValidSudokuPlacement(b, r, c, v, br, bc)) { b[r][c] = v; rec(); b[r][c] = 0; }
            }
            return;
        }
        cuenta++;
    };
    rec();
    return cuenta;
};

// Sudoku para imprimir: de n×n (4, 6 o 9) con SOLUCIÓN ÚNICA. Va quitando
// casillas mientras siga habiendo una sola solución, hasta dejar `dejar` pistas
// (o las mínimas que se puedan).
export const generarSudokuUnico = ({ n = 9, dejar = 30 } = {}) => {
    const br = n === 9 ? 3 : 2, bc = n === 4 ? 2 : 3;
    const full = Array(n).fill(0).map(() => Array(n).fill(0));
    solveSudoku(full, br, bc);
    const initial = full.map(row => [...row]);
    const orden = Array.from({ length: n * n }, (_, i) => i).sort(() => Math.random() - 0.5);
    let quedan = n * n;
    for (const i of orden) {
        if (quedan <= dejar) break;
        const r = Math.floor(i / n), c = i % n, v = initial[r][c];
        initial[r][c] = 0;
        if (contarSoluciones(initial, br, bc) === 1) quedan--; else initial[r][c] = v;
    }
    return { initial, full, br, bc };
};
