// Temas e palavras (adicione/edite facilmente!)
const THEMES = {
    geral: [
        "CASA", "CARRO", "FELIZ", "AMIGO", "ESCOLA", "LIVRO", "VERMELHO", "PRETO", "JOGO", "SOL"
    ],
    musica: [
        "NOTA", "RITMO", "MELODIA", "CANTO", "BANDA", "SOM", "VOZ", "HARMONIA", "COMPASSO"
    ],
    instrumentos: [
        "VIOLAO", "PIANO", "BATERIA", "FLAUTA", "GUITARRA", "TROMPETE", "VIOLINO"
    ],
    jogos: [
        "XADREZ", "DAMA", "BARALHO", "BOLA", "DADO", "CARTA", "TABULEIRO"
    ],
    objetos: [
        "CADEIRA", "MESA", "LAPIS", "CANETA", "CELULAR", "BOLSA", "CHAVE"
    ],
    programacao: [
        "JAVASCRIPT", "PYTHON", "HTML", "CSS", "ALGORITMO", "FUNCAO", "OBJETO"
    ]
};

const GRID_SIZE = 12; // Tamanho da grade (12x12)
let currentTheme = 'geral';
let words = [];
let foundWords = [];
let grid = [];
let selection = [];
let isSelecting = false;

const wordsearch = document.getElementById('wordsearch');
const wordsList = document.getElementById('words');
const themeSelect = document.getElementById('theme');
const messageBox = document.getElementById('message');

// Função para gerar a grade
function generateGrid(words) {
    // Inicializa grade vazia
    grid = Array.from({length: GRID_SIZE}, () => Array(GRID_SIZE).fill(''));
    let placedWords = [];

    // Tenta posicionar cada palavra
    for (let word of words) {
        let placed = false, tries = 0;

        while (!placed && tries < 100) {
            tries++;
            // Direções possíveis (horizontal, vertical, diagonal)
            const directions = [
                [0,1], [1,0], [1,1], [-1,1]
            ];
            const dir = directions[Math.floor(Math.random()*directions.length)];
            const len = word.length;

            let row = Math.floor(Math.random() * GRID_SIZE);
            let col = Math.floor(Math.random() * GRID_SIZE);

            // Verifica se cabe
            let endRow = row + dir[0]*(len-1);
            let endCol = col + dir[1]*(len-1);

            if (
                endRow >=0 && endRow < GRID_SIZE &&
                endCol >=0 && endCol < GRID_SIZE
            ) {
                // Verifica se não conflita
                let conflict = false;
                for (let i=0; i<len; i++) {
                    let r = row + dir[0]*i, c = col + dir[1]*i;
                    if (grid[r][c] && grid[r][c] !== word[i]) { conflict=true; break; }
                }
                if (!conflict) {
                    // Posiciona palavra
                    for (let i=0; i<len; i++) {
                        let r = row + dir[0]*i, c = col + dir[1]*i;
                        grid[r][c] = word[i];
                    }
                    placedWords.push({word, row, col, dir});
                    placed=true;
                }
            }
        }
        if (!placed) console.warn("Não foi possível posicionar:", word);
    }

    // Preenche espaços vazios com letras aleatórias
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (let r=0; r<GRID_SIZE; r++) {
        for (let c=0; c<GRID_SIZE; c++) {
            if (!grid[r][c]) grid[r][c] = ALPHABET[Math.floor(Math.random()*ALPHABET.length)];
        }
    }

    return placedWords; // Para checar palavras depois
}

// Renderiza a grade na tela
function renderGrid() {
    wordsearch.innerHTML = '';
    wordsearch.style.gridTemplateColumns = `repeat(${GRID_SIZE}, minmax(28px,3vw))`;
    wordsearch.style.gridTemplateRows = `repeat(${GRID_SIZE}, minmax(28px,3vw))`;

    for (let r=0; r<GRID_SIZE; r++) {
        for (let c=0; c<GRID_SIZE; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.textContent = grid[r][c];
            cell.addEventListener('mousedown', startSelection);
            cell.addEventListener('mouseenter', extendSelection);
            cell.addEventListener('mouseup', endSelection);
            cell.addEventListener('touchstart', startSelectionTouch, {passive:false});
            cell.addEventListener('touchmove', extendSelectionTouch, {passive:false});
            cell.addEventListener('touchend', endSelectionTouch);
            wordsearch.appendChild(cell);
        }
    }
}

// Renderiza lista de palavras
function renderWords() {
    wordsList.innerHTML = '';
    for (let w of words) {
        const li = document.createElement('li');
        li.textContent = w;
        li.id = 'word-'+w.toLowerCase();
        if (foundWords.includes(w)) li.classList.add('found');
        wordsList.appendChild(li);
    }
}

// Seleção com mouse
function startSelection(e) {
    if (e.button !== undefined && e.button !==0) return; // só botão esquerdo
    clearSelection();
    isSelecting=true;

    const row = +this.dataset.row, col=+this.dataset.col;
    selection.push({row,col});
    highlightSelection();
}
function extendSelection(e) {
    if (!isSelecting) return;

    const row=+this.dataset.row,col=+this.dataset.col;

    if (!selection.some(pos=>pos.row===row&&pos.col===col)) selection.push({row,col});
    highlightSelection();
}
function endSelection(e) {
    isSelecting=false;
    checkSelection();
}

// Seleção por toque (mobile)
function getCellFromTouch(touch) {
    const el = document.elementFromPoint(touch.clientX,touch.clientY);
    if (el && el.classList.contains('cell')) return el;
}
function startSelectionTouch(e) {
    e.preventDefault();
    clearSelection();
    isSelecting=true;

    const touch=e.touches[0];
    const cell=getCellFromTouch(touch);
    if(cell){
        selection.push({row:+cell.dataset.row,col:+cell.dataset.col});
        highlightSelection();
    }
}
function extendSelectionTouch(e) {
    if (!isSelecting) return;

    const touch=e.touches[0];
    const cell=getCellFromTouch(touch);
    if(cell){
        const row=+cell.dataset.row,col=+cell.dataset.col;

        if (!selection.some(pos=>pos.row===row&&pos.col===col)) selection.push({row,col});
        highlightSelection();
    }
}
function endSelectionTouch(e) {
    isSelecting=false;
    checkSelection();
}

// Destaca seleção atual
function highlightSelection() {
    document.querySelectorAll('.cell').forEach(cell=>cell.classList.remove('selected'));
    for(let pos of selection){
        const idx=pos.row*GRID_SIZE+pos.col;
        wordsearch.children[idx].classList.add('selected');
    }
}

// Limpa seleção
function clearSelection() {
    selection=[];
    document.querySelectorAll('.cell').forEach(cell=>cell.classList.remove('selected'));
}

// Checa se a seleção forma uma palavra válida
function checkSelection() {
    if(selection.length<2) { clearSelection(); return; }

    // Ordena seleção em linha reta
    selection.sort((a,b)=>a.row-b.row||a.col-b.col);

    // Checa direção
    let dr=selection[1].row-selection[0].row,
        dc=selection[1].col-selection[0].col;

    if(!(Math.abs(dr)<=1 && Math.abs(dc)<=1)) { clearSelection(); return; }

    // Gera palavra selecionada
    let wordSel='';
    for(let pos of selection){
        wordSel+=grid[pos.row][pos.col];
    }

    // Checa normal e reverso
    let found=null;

    for(let w of words){
        if(wordSel===w || wordSel.split('').reverse().join('')===w){
            found=w; break;
        }
    }

    if(found && !foundWords.includes(found)){
        foundWords.push(found);

        // Marca células como encontradas
        for(let pos of selection){
            const idx=pos.row*GRID_SIZE+pos.col;
            wordsearch.children[idx].classList.remove('selected');
            wordsearch.children[idx].classList.add('found');
        }

        // Riscado na lista
        document.getElementById('word-'+found.toLowerCase()).classList.add('found');

        showMessage(`Parabéns! Você encontrou a palavra "${found}"`);

        // Se todas encontradas
        if(foundWords.length===words.length){
            setTimeout(()=>showMessage("Você encontrou todas as palavras! 🎉"),1200);
        }
        
    }
    
    setTimeout(clearSelection,500);
}

// Mensagem animada
function showMessage(msg){
    messageBox.textContent=msg;
    messageBox.classList.remove('hidden');
    setTimeout(()=>messageBox.classList.add('hidden'),1800);
}

// Troca de tema
themeSelect.addEventListener('change', ()=>{
   currentTheme=themeSelect.value;
   startGame();
});

// Inicia o jogo
function startGame(){
   words=[...THEMES[currentTheme]];
   foundWords=[];
   generateGrid(words);
   renderGrid();
   renderWords();
   messageBox.classList.add('hidden');
}
startGame();
function mostrarFoto() {
            const area = document.getElementById("fotoArea");

            if (area.style.display === "none" || area.style.display === "") {
                area.style.display = "block";   // Mostra a foto
            } else {
                area.style.display = "none";    // Oculta a foto
            }
        }