document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const participantsInput = document.getElementById('participantsInput');
    const btnLoad = document.getElementById('btnLoad');
    const setupPanel = document.getElementById('setupPanel');
    const drawPanel = document.getElementById('drawPanel');
    const drawDisplay = document.getElementById('drawDisplay');
    const btnDraw = document.getElementById('btnDraw');
    const countRemaining = document.getElementById('countRemaining');
    const winnersList = document.getElementById('winnersList');
    const btnReset = document.getElementById('btnReset');

    // Audio Context (Optional - Future improvement)
    // const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

    // State
    let participants = [];
    let winners = [];
    let isDrawing = false;
    let shuffleInterval = null;

    // Load Participants
    btnLoad.addEventListener('click', () => {
        const text = participantsInput.value.trim();
        if (!text) {
            alert('Por favor ingresa algunos nombres.');
            return;
        }

        participants = text.split('\n')
            .map(name => name.trim())
            .filter(name => name.length > 0);

        if (participants.length === 0) {
            alert('No se encontraron nombres validos.');
            return;
        }

        // Shuffle logic immediately? No, we shuffle when drawing visually.
        // But for fairness, we can shuffle the array internally first.
        shuffleArray(participants);

        // Switch View
        participantsInput.disabled = true;
        btnLoad.classList.add('hidden');
        drawPanel.classList.remove('hidden');
        setupPanel.classList.add('dimmed'); // Simple style change if we want to keep it visible
        // Actually, let's keep it visible but disabled for reference? 
        // Design says: 3 cols. So setupPanel stays there.

        updateStats();
    });

    // Draw Mechanics
    btnDraw.addEventListener('click', () => {
        if (isDrawing || participants.length === 0) return;
        
        startDrawSequence();
    });

    btnReset.addEventListener('click', () => {
        if(confirm('¿Seguro que quieres reiniciar? Se perderán los resultados.')) {
            location.reload();
        }
    });

    function startDrawSequence() {
        isDrawing = true;
        btnDraw.disabled = true;
        
        // Visual Shuffle Phase
        let shuffleTime = 0;
        const totalShuffleTime = 2000; // 2 seconds of shuffling
        const shuffleSpeed = 50; // Update every 50ms

        // Sound effect here if added

        shuffleInterval = setInterval(() => {
            const randomName = participants[Math.floor(Math.random() * participants.length)];
            drawDisplay.innerHTML = `<div class="draw-text-item shuffling">${randomName}</div>`;
            
            shuffleTime += shuffleSpeed;
            if (shuffleTime >= totalShuffleTime) {
                finalizeDraw();
            }
        }, shuffleSpeed);
    }

    function finalizeDraw() {
        clearInterval(shuffleInterval);
        
        // Pick actual winner
        // We pick index 0 because we can shuffle the array on every draw-start or just pick random index.
        // To be "Totalmente aleatorio", picking a random index is best.
        const winnerIndex = Math.floor(Math.random() * participants.length);
        const winnerName = participants[winnerIndex];

        // Remove from pool
        participants.splice(winnerIndex, 1);
        winners.push(winnerName);

        // Display Winner
        drawDisplay.innerHTML = `<div class="draw-text-item winner-reveal">${winnerName}</div>`;

        // Add to list
        addWinnerToList(winnerName, winners.length);

        // Update State
        isDrawing = false;
        updateStats();

        // Check if done
        if (participants.length === 0) {
            btnDraw.innerHTML = '<span class="text">FINALIZADO</span>';
            btnDraw.disabled = true;
            btnReset.classList.remove('hidden');
        } else {
            btnDraw.disabled = false;
        }
    }

    function addWinnerToList(name, rank) {
        const li = document.createElement('li');
        li.className = 'winner-item';
        li.innerHTML = `
            <span class="rank">#${rank}</span>
            <span class="name">${name}</span>
        `;
        // Prepend or Append? "la primera que salga se pone de numero 1". 
        // Usually numbered lists go 1 at top.
        winnersList.appendChild(li); // 1, then 2, then 3...
        
        // Scroll to bottom to see latest? Or scroll to top?
        // If we append, we might want to scroll to ensure visibility.
        winnersList.scrollTop = winnersList.scrollHeight;
    }

    function updateStats() {
        countRemaining.textContent = participants.length;
    }

    // Utility: Fisher-Yates Shuffle (for internal randomness)
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }
});
