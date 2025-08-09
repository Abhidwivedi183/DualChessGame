   const socket = io();
// socket is for handling coming in frontend or sending to backend
socket.on("connect", () => {
    console.log("✅ Connected to server with ID:", socket.id);
    socket.emit("cheez"); // now it's safe to emit
});


const chessboard = document.querySelector(".chessboard");
const chess =  new Chess();
let dragrole = null;
let sourceSquare = null;
let playerRole = null;

const renderBoard = ()=>{
    const board = chess.board();
    chessboard.innerHTML = "";
  board.forEach((row,ridx)=>{
    row.forEach((square,validx)=>{
const squareElement = document.createElement("div");
squareElement.classList.add("square",
    (ridx+validx)%2==0 ? "light":"blue"
)
squareElement.dataset.row = ridx;
squareElement.dataset.col = validx;
if(square){
    const pieceElement = document.createElement("div");
    pieceElement.classList.add("piece",square.color == "w"?"white":"black");
pieceElement.innerText = getPieceUnicode(square);
pieceElement.draggable = playerRole == square.color;

//us par dragg ka feature lagao
pieceElement.addEventListener("dragstart",(e)=>{
    //agar wahi drag ho raha ho
    if(pieceElement.draggable){
        dragrole = pieceElement;//assign it to new variable
        sourceSquare = {row:ridx,col:validx}; //aur fir source bhi set krdo jahan se chala ho
        e.dataTransfer.setData("text/plain","");
    }
});
pieceElement.addEventListener("dragend",(e)=>{
    dragrole = null;
    sourceSquare = null;   // making it again same
})

squareElement.appendChild(pieceElement);
}

//means if drag start over square elet then stop
squareElement.addEventListener("dragover",(e)=>{
    e.preventDefault();
});
//means if drop over square element then do this
squareElement.addEventListener("drop",(e)=>{
e.preventDefault();
if(dragrole){
    const targetSource = {
        row: parseInt(squareElement.dataset.row),
        col: parseInt(squareElement.dataset.col)
    }
    dragMove(sourceSquare,targetSource);
}
})
chessboard.appendChild(squareElement);//at last adding every squares
    })

  })
  if(playerRole === "b"){
    chessboard.classList.add("flipped");
  }else{
    chessboard.classList.remove("flipped");
  }
}
const dragMove = (source, target) => {
    const move = {
        from: `${String.fromCharCode(97 + source.col)}${8 - source.row}`,
        to: `${String.fromCharCode(97 + target.col)}${8 - target.row}`,
        promotion: "q", // always promote to queen for simplicity
    };

    const result = chess.move(move);

    if (result) {
        // Apply move locally
        renderBoard();

        // Send move to server
        socket.emit("move", move);
    }
};
socket.on("playerRole",(role)=>{
    playerRole = role;
    renderBoard();
})

socket.on("spectatorRole",()=>{
    playerRole = null;
    renderBoard();
})
socket.on("boardState",(fen)=>{
    chess.load(fen);renderBoard();
})
socket.on("move",(move)=>{
    chess.move(move);
    renderBoard();
})

const getPieceUnicode = (piece) => {
    const symbols = {
        p: { w: "♙", b: "♟" },
        r: { w: "♖", b: "♜" },
        n: { w: "♘", b: "♞" },
        b: { w: "♗", b: "♝" },
        q: { w: "♕", b: "♛" },
        k: { w: "♔", b: "♚" },
    };
    return symbols[piece.type]?.[piece.color] || "";
};
renderBoard();
