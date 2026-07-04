let boxes = document.querySelectorAll(".box");
let rstbtn = document.querySelector("#reset-btn");
let newbtn = document.querySelector("#new-btn");
let msg = document.querySelector("#msg");
let msgcontainer = document.querySelector(".msg-container");

let turno = true; // true = X, false = O
let count = 0;
let gameOver = false;

const winConditions = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // rows
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // columns
  [0, 4, 8],
  [2, 4, 6], // diagonals
];

// Enable all boxes
const enableBoxes = () => {
  boxes.forEach((box) => {
    box.disabled = false;
    box.innerText = "";
  });
  msgcontainer.classList.add("hide");
};

// Disable all boxes
const disableBoxes = () => {
  boxes.forEach((box) => {
    box.disabled = true;
  });
};

// Reset game
const resetGame = () => {
  turno = true;
  count = 0;
  gameOver = false;
  enableBoxes();
};

// Show winner or draw
const showWinner = (winner) => {
  gameOver = true;

  if (winner === "No one") {
    msg.innerText = "It's a draw!";
  } else {
    msg.innerText = `${winner} wins!`;
  }

  msgcontainer.classList.remove("hide");
  disableBoxes();
};

// Check winner
const checkWinner = () => {
  for (let condition of winConditions) {
    let pos1 = boxes[condition[0]].innerText;
    let pos2 = boxes[condition[1]].innerText;
    let pos3 = boxes[condition[2]].innerText;

    if (pos1 && pos1 === pos2 && pos2 === pos3) {
      showWinner(pos1);
      return true;
    }
  }
  return false;
};

// Handle box click
boxes.forEach((box) => {
  box.addEventListener("click", () => {
    if (gameOver) return;

    if (turno) {
      box.innerText = "X";
      box.style.color = "#EF4444"; // red
      turno = false;
    } else {
      box.innerText = "O";
      box.style.color = "#3B82F6"; // blue
      turno = true;
    }

    box.disabled = true;
    count++;

    if (checkWinner()) return;

    if (count === 9) {
      showWinner("No one");
    }
  });
});

// Reset button
rstbtn.addEventListener("click", resetGame);

// New game button (reload)
newbtn.addEventListener("click", resetGame);
