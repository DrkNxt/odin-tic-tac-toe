function GameManager(name1, name2) {

    let currentGameState;
    let activePlayer;

    const getGameState = () => currentGameState;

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
            switch (currentGameState) {
                case 0: return true;
                case -1: return true;
                default: players[currentGameState-1].increaseScore();
            }
            return true;
        }
        return false;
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

    return { gameBoard, players, getActivePlayer, makeTurn, resetGame, getGameState };
}

const domManager = function DOMManager() {
    let game;

    const domGameBoard = document.querySelector("#game-board");

    const mainMenu = document.querySelector("#main-menu");

    const player1Input = document.querySelector("#player-1-name-input");
    const player1Scoreboard = document.querySelector("#player-1-scoreboard");
    const player1Score = document.querySelector("#player-1-score");
    const player1Name = document.querySelector("#player-1-name");
    const player2Input = document.querySelector("#player-2-name-input");
    const player2Scoreboard = document.querySelector("#player-2-scoreboard");
    const player2Score = document.querySelector("#player-2-score");
    const player2Name = document.querySelector("#player-2-name");

    const endScreen = document.querySelector("#end-screen");
    const endMessage = document.querySelector("#end-message");

    const startButton = document.querySelector("#start-button");
    const resetButtons = document.querySelectorAll(".reset-button");
    const mainMenuButtons = document.querySelectorAll(".main-menu-button");

    function initializeGame(name1, name2) {
        domGameBoard.innerHTML = '';
        if (name1 == "") {
            name1 = "Player 1";
        }
        if (name2 == "") {
            name2 = "Player 2";
        }
        game = GameManager(name1, name2);

        for (let i=0; i<game.gameBoard.getRows(); i++) {
            for (let j=0; j<game.gameBoard.getCols(); j++) {
                domGameBoard.appendChild(initializeCell(i,j));
            }
        }

        game.resetGame();
        updateAllCells();
        player1Score.textContent = game.players[0].getScore();
        player2Score.textContent = game.players[1].getScore();
        player1Name.textContent = `${game.players[0].getName()} (X)`;
        player2Name.textContent = `${game.players[1].getName()} (O)`;
    }

    function initializeCell(row, col) {
        let cell = document.createElement("div");
        cell.classList.add("game-cell");
        cell.dataset.row = row;
        cell.dataset.col = col;

        cell.addEventListener("click", (e) => {
            if (game.makeTurn(e.target.dataset.row, e.target.dataset.col)) {
                updateCell(e.target)
            }
        });
        return cell;
    }

    function updateCell(cell) {
        if (game.getActivePlayer() == 0) {
            player1Scoreboard.classList.add("active-player");
            player2Scoreboard.classList.remove("active-player");
        }else {
            player1Scoreboard.classList.remove("active-player");
            player2Scoreboard.classList.add("active-player");
        }

        switch (game.gameBoard.getBoard()[cell.dataset.row][cell.dataset.col].getOwner()) {
            case 1: cell.textContent = "X"; break;
            case 2: cell.textContent = "O"; break;
            default: cell.textContent = ""; break;
        }
        if (game.getGameState() != 0) {
            player1Score.textContent = game.players[0].getScore();
            player2Score.textContent = game.players[1].getScore();
            endScreen.showModal();
            switch (game.getGameState()) {
                case 1: endMessage.textContent = `${game.players[0].getName()} wins!`; break;
                case 2: endMessage.textContent = `${game.players[1].getName()} wins!`; break;
                case -1: endMessage.textContent = `Draw!`; break;
            }
        }
    }

    function updateAllCells() {
        for (let cell of document.querySelectorAll(".game-cell")) {
            updateCell(cell);
        }
    }

    startButton.addEventListener("click", (e) => {
        initializeGame(player1Input.value, player2Input.value);
        mainMenu.close();
    })

    for (let resetButton of resetButtons) {
        resetButton.addEventListener("click", (e) => {
            game.resetGame();
            updateAllCells();
            endScreen.close();
        });
    }

    for (let mainMenuButton of mainMenuButtons) {
        mainMenuButton.addEventListener("click", (e) => {
            endScreen.close();
            mainMenu.showModal();
        });
    }

    mainMenu.showModal();
}();
