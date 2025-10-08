function GameManager(name1, name2) {

    let currentGameState = 0;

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

    let activePlayer = 0;

    const getActivePlayer = () => activePlayer;

    const makeTurn = (row, col) => {
        // Go to next active player if game is not over and fillCell was successful
        if (currentGameState == 0 && gameBoard.fillCell(row, col, players[activePlayer])) {
            activePlayer = (activePlayer + 1) % players.length;
            currentGameState = gameState();
            if (currentGameState != 0) {
                console.log(`Game over: ${currentGameState}`);
            }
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

        symbol = currentBoard[0][gameBoard.getRows()];
        for (let i=1; i<gameBoard.getRows(); i++) {
            if (symbol != currentBoard[i][gameBoard.getCols()-i]) {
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

    return { gameBoard, players, getActivePlayer, makeTurn };
}

const game = GameManager("Player 1", "Player 2");