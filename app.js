const express =require("express");
const app = express();
const {Chess} = require("chess.js")
const http = require("http");
const  dotenv = require("dotenv");

dotenv.config();
const path = require("path");
// const __dirname = path.resolve();
const PORT = process.env.PORT || 5000;

//socket io need http server that have express functionalities
const socket = require("socket.io");

const server = http.createServer(app);
const io = socket(server);

const chess = new Chess();
let players = {};
let currentplayer = "W";

// Set view engine to hbs
app.set("view engine", "hbs");

// Set views folder (optional if default is `./views`)
app.set("views", path.join(__dirname, "views"));

// Serve static files (CSS, JS, images)
app.use(express.static(path.join(__dirname, "public")));


app.get("/",(req,res)=>{
  
    res.render("index");
})
// io is for handling coming in Backend or sending to frontend
io.on("connection",function (unisocket){//frontend se jo cheez aa rhi hai usko handle karne ke liye
    console.log("connection established");
  if(!players.white){
    players.white = unisocket.id;
    unisocket.emit("playerRole","w");
  }else if(!players.black){
    players.black = unisocket.id;
    unisocket.emit("playerRole","b");
  }else{
    unisocket.emit("spectatorRole");
  }

unisocket.on("disconnect",function(){
    if(unisocket.id == players.white){
        delete players.white;
    }else if(unisocket.id == players.black){
        delete players.black;
    }
})

unisocket.on("move",(move)=>{
 try {
       if(chess.turn == 'w' && unisocket.id!=players.white) return;
    if(chess.turn == 'b' && unisocket.id!=players.black) return;
    const result = chess.move(move);
    if(result){
        currentplayer = chess.turn;
        io.emit("move",move);//the next move adapted
        io.emit("boardState",chess.fen())  //signifying chess current board state 
    }else{
        console.log("Invalid move",move);
        unisocket.emit("invalidmove",move);
    }
 } catch (error) {
     console.error("Move processing error:", error);
 }
})

})

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

