//setto il timer
let startTime = null;
let timerInterval = null;

const timerDisplay = document.getElementById('timerValue');

function startTimer() {
  if (timerInterval) return; // evita più timer contemporanei
  startTime = Date.now();
  timerInterval = setInterval(() => {
    const elapsed = (Date.now() - startTime) / 1000; // tempo in secondi
    timerDisplay.textContent = elapsed.toFixed(1);   // 1 decimale
  }, 100);
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
}

//creo dinamicamente le dimensioni della matrice
function createMatrix() {
  const matrix = document.querySelector('.main-square');
  const container = document.querySelector('.matrix-container');
  matrix.querySelectorAll('.floating-square').forEach(el => el.remove()); //dato che devo usare le dimensioni dinamiche del quadrato della matrice anche per gli elementi fluttuanti, quando ridimensiono elimino tutto
  //getElementByClassName restituisce una collection di elementi con quella classe, per usare "appendChild" c'è bisogno di un solo elemento del DOM
  //querySelector restisce il primo elemento con quella classe, è sicuro quindi ne restituisca uno

  matrix.innerHTML = ''; //pulisco il contenuto di main-square ogni volta che ridimensiono la finestra
  const cols = 20; //definisco un valore iniziale approssimativo delle colonne e delle righe 
  const rows = 8;

  const squareSizeW = container.clientWidth / cols; //calcolo la misura dei quadrati partendo dalla larghezza e altezza di matrix-container
  const squareSizeH = container.clientHeight / rows;
  const squareSize = Math.min(squareSizeW, squareSizeH);

  const gridWidth = squareSize * cols; //calcolo le dimensioni della matrice
  const gridHeight = squareSize * rows;

  matrix.style.width = `${gridWidth}px`; //definisco le dimensioni reali della matrice
  matrix.style.height = `${gridHeight}px`;
  matrix.style.gridTemplateColumns = `repeat(${cols}, ${squareSize}px)`; //definisco le dimensioni reali delle colonne e righe
  matrix.style.gridAutoRows = `${squareSize}px`;

  const total = cols * rows;

  for (let i = 0; i < total; i++) {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.index = i; //associa un indice ad ogni cella, mi serve per identificarle per la colorazione
    matrix.appendChild(cell);
  }

  //gestisco la colorazione
  matrix.addEventListener('click', (e) => {
    if (!e.target.classList.contains('cell')) return; //se non clicco su una cella, esce

    //contemporaneamente faccio partire il timer
    if (!timerInterval) startTimer();

    const index = parseInt(e.target.dataset.index); //prendo l'indice della cella che ho cliccato
    const r = Math.floor(index / cols); // indice della riga 
    const c = index % cols;             // indice della colonna

    // Ciclo nell’intorno 3x3 (r-1 → r+1 e c-1 → c+1)
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nr = r + dr; //ottengo le posizioni di riga e colonna delle celle vicine 
        const nc = c + dc;
        // controllo che siano dentro i limiti della matrice
        if (nr >= 0 && nr < rows && nc >= 0 && nc < cols) {
          const neighborIndex = nr * cols + nc; //ricostruisco l'indice dalle posizioni
          const neighbor = matrix.children[neighborIndex]; //identifico la cella nella matrice

          //le celle si colorano con un ritardo
          const distance = Math.abs(dr) + Math.abs(dc);
          const delay = distance * 100; // 100 ms

          setTimeout(() => {
            neighbor.classList.add('active');

            // Controlla se tutte le celle sono colorate, deve stare dentro setTimeout perchè se timeout non parte le celle non vengono colorate e allColored è sempre false
            const allColored = matrix.querySelectorAll('.cell.active').length === total;
            if (allColored) stopTimer();
          }, delay);
        }
      }
    }


  });

  //passo squareSize alla funzione che crea gli elementi fluttuanti
  const numFloating = 50;
  for (let i = 0; i < numFloating; i++) {
    createFloatingSquare(matrix, squareSize);
  }


}

createMatrix();

//Ricrea la matrice quando si ridimensiona la finestra
window.addEventListener('resize', createMatrix);

//funzione per la creazione degli elementi floating
function createFloatingSquare(matrix, squareSize) {
  const sq = document.createElement('div'); //devo crearlo qui perchè poi quando ridimensiono lo cancella, non posso metterlo nell'html
  sq.classList.add('floating-square');

  // la dimensione è proporzionale alle celle
  const size = squareSize * 1; //posso farlo più piccolo o più grande
  sq.style.width = `${size}px`;
  sq.style.height = `${size}px`;

  // posizione casuale dentro al container
  sq.style.left = Math.random() * (matrix.clientWidth - size) + 'px'; //sottraggo a una posizione random la larghezza del quadrato così non esce fuori
  sq.style.top = Math.random() * (matrix.clientHeight - size) + 'px';

  matrix.appendChild(sq);

  // movimento casuale animato
  animateFloatingSquare(sq, matrix, size);
}

//li faccio fluttuare
function animateFloatingSquare(sq, matrix, size) {
  const speed = 0.4 + Math.random() * 0.6; // velocità variabile, tra 0 e 0,6 e poi ci aggiungo 0,4 così varia tra 0,4 e 1, e non sono troppo diverse tra di loro
  let dx = (Math.random() - 0.5) * 2 * speed; //rendo il valore compreso tra -1 e 1 così si muove su e giù o a dx e sx
  let dy = (Math.random() - 0.5) * 2 * speed; //let e non const perchè quando arrivo ai bordi lo riassegno

  function move() {
    const x = parseFloat(sq.style.left);
    const y = parseFloat(sq.style.top);
    let newX = x + dx;
    let newY = y + dy;

    // rimbalzo ai bordi
    if (newX < 0) { //estremo sx (è absolute rispetto a relative della matrice)
      newX = 0;
      dx = -dx;
    }

    if (newY < 0) {
      newY = 0;
      dy = -dy;
    }

    if (newX + size > matrix.clientWidth) {
      newX = matrix.clientWidth - size;
      dx = -dx;
    }

    if (newY + size > matrix.clientHeight) {
      newY = matrix.clientHeight - size;
      dy = -dy;
    }

    sq.style.left = `${newX}px`;
    sq.style.top = `${newY}px`;

    requestAnimationFrame(move);
  }

  move();
}