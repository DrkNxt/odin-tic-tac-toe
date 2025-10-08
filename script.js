function GameManager(name1, name2) {

    let currentGameState;
    let activePlayer;

    // The game board object represents the current state of each cell
    const gameBoard = function GameBoard() {
        const rows = 3;
        const cols = 3;
        const board = [];

        const resetBoard = () => {
            board.splice(0);
            for (let i=0; i<rows; i++) {
                board[i] = [];
                for (let j=0; j<cols; j++) {
                    board[i].push(Cell());
                }
            }
        };

        const getRows = () => rows;

        const getCols = () => cols;

        const getBoard = () => board;

        // Mark the specified cell with the player info, return true if successful
        const fillCell = (row, col, player) => {
            // If cell ist already taken => stop move
            if (board[row][col].getOwner() != 0) {
                return false;
            };

            board[row][col].setOwner(player);
            return true;
        };

        // Return an array representing the current state of the game
        const displayBoard = () => {
            return board.map((row) => row.map((cell) => cell.getOwner()));
        }

        resetBoard();

        return { getBoard, fillCell, displayBoard, resetBoard, getRows, getCols };
    }();

    // Single cell object factory
    function Cell() {
        let owner = 0;

        const setOwner = (player) => owner = player.getSymbol();

        const getOwner = () => owner;

        return { setOwner, getOwner };
    }

    // Player object factory
    function Player(name, symbol) {

        let score = 0;

        const getName = () => name;

        const getSymbol = () => symbol;

        const increaseScore = () => score++;

        const getScore = () => score;

        return { getName, getSymbol, increaseScore, getScore }
    }

    const players = function Players() {

        const player1 = Player(name1, 1);
        const player2 = Player(name2, 2);

        return [player1, player2]
    }();

    const getActivePlayer = () => activePlayer;

    const makeTurn = (row, col) => {
        // Go to next active player if game is not over and fillCell was successful
        if (currentGameState == 0 && gameBoard.fillCell(row, col, players[activePlayer])) {
            activePlayer = (activePlayer + 1) % players.length;
            currentGameState = gameState();
            if (currentGameState != 0) {
                console.log(`Game over: ${currentGameState}`);
            }
            console.log(gameBoard.displayBoard());
        }
    }

    /**Check if the game is over
    ** -1 => draw
    ** 0 => game still going
    ** any other symbol => player with that symbol won
    */ 
    const gameState = () => {
        let currentBoard = gameBoard.displayBoard();
        let symbol;

        // check for horizontal 3 in a row
        for (let i=0; i<gameBoard.getRows(); i++) {
            symbol = currentBoard[i][0];
            for (let j=1; j<gameBoard.getCols(); j++) {
                if (symbol != currentBoard[i][j]) {
                    symbol = 0;
                    break;
                }
            }
            if (symbol != 0) {
                return symbol;
            }
        }

        // check for vertical 3 in a row
        for (let i=0; i<gameBoard.getRows(); i++) {
            symbol = currentBoard[0][i];
            for (let j=1; j<gameBoard.getCols(); j++) {
                if (symbol != currentBoard[j][i]) {
                    symbol = 0;
                    break;
                }
            }
            if (symbol != 0) {
                return symbol;
            }
        }

        // check for diagonal 3 in a row
        symbol = currentBoard[0][0];
        for (let i=1; i<gameBoard.getRows(); i++) {
            if (symbol != currentBoard[i][i]) {
                symbol = 0;
                break;
            }
        }
        if (symbol != 0) {
            return symbol;
        }

        symbol = currentBoard[0][gameBoard.getRows()-1];
        for (let i=1; i<gameBoard.getRows(); i++) {
            if (symbol != currentBoard[i][gameBoard.getCols()-i-1]) {
                symbol = 0;
                break;
            }
        }
        if (symbol != 0) {
            return symbol;
        }

        // check for draw
        for (let i=0; i<gameBoard.getRows(); i++) {
            for (let j=0; j<gameBoard.getCols(); j++) {
                if (currentBoard[i][j] == 0) {
                    return 0;
                }
            }
        }

        return -1;
    }

    const resetGame = () => {
        gameBoard.resetBoard();
        currentGameState = 0;
        activePlayer = Math.floor(Math.random() * players.length);
    }

    return { gameBoard, players, getActivePlayer, makeTurn, resetGame };
}

const domManager = function DOMManager() {
    const game = GameManager("Player 1", "Player 2");
    game.resetGame();

    const domGameBoard = document.querySelector("#game-board");
    const resetButton = document.querySelector("#reset-button");
    
    for (let i=0; i<game.gameBoard.getRows(); i++) {
        for (let j=0; j<game.gameBoard.getCols(); j++) {
            domGameBoard.appendChild(initializeCell(i,j));
        }
    }

    function initializeCell(row, col) {
        let cell = document.createElement("div");
        cell.classList.add("game-cell");
        cell.dataset.row = row;
        cell.dataset.col = col;

        cell.addEventListener("click", (e) => {
            game.makeTurn(e.target.dataset.row, e.target.dataset.col);
            updateCell(e.target)
        });
        return cell;
    }

    function updateCell(cell) {
        switch (game.gameBoard.getBoard()[cell.dataset.row][cell.dataset.col].getOwner()) {
            case 1: cell.textContent = "X"; break;
            case 2: cell.textContent = "O"; break;
            default: cell.textContent = ""; break;
        }
    }

    function updateAllCells() {
        for (let cell of document.querySelectorAll(".game-cell")) {
            updateCell(cell);
        }
        
    }

    resetButton.addEventListener("click", (e) => {
        game.resetGame();
        updateAllCells();
        console.log("reset");
    });
}();
