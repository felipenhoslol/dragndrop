document.addEventListener('DOMContentLoaded', () => {

    // --- 1. Definição dos Dados (Arrays JS) ---
    const allTechs = [
        // (A lista de 25 tecnologias permanece a mesma)
        { name: 'JavaScript', category: 'lang' }, { name: 'Python', category: 'lang' },
        { name: 'Java', category: 'lang' }, { name: 'C#', category: 'lang' },
        { name: 'PHP', category: 'lang' }, { name: 'Ruby', category: 'lang' },
        { name: 'Go', category: 'lang' }, { name: 'React', category: 'fw' },
        { name: 'Angular', category: 'fw' }, { name: 'Vue.js', category: 'fw' },
        { name: 'Node.js', category: 'fw' }, { name: 'Django', category: 'fw' },
        { name: 'Spring Boot', category: 'fw' }, { name: '.NET', category: 'fw' },
        { name: 'MySQL', category: 'db-r' }, { name: 'PostgreSQL', category: 'db-r' },
        { name: 'SQL Server', category: 'db-r' }, { name: 'SQLite', category: 'db-r' },
        { name: 'MariaDB', category: 'db-r' }, { name: 'MongoDB', category: 'db-nr' },
        { name: 'Redis', category: 'db-nr' }, { name: 'Cassandra', category: 'db-nr' },
        { name: 'Firebase', category: 'db-nr' }, { name: 'DynamoDB', category: 'db-nr' }
    ];

    // --- 2. Referências do DOM ---
    const difficultyScreen = document.getElementById('difficulty-screen');
    const gameContainer = document.getElementById('game-container');
    const difficultySelect = document.getElementById('difficulty-select');
    const startButton = document.getElementById('start-button');
    const itemContainer = document.getElementById('item-container');
    const dropZones = document.querySelectorAll('.drop-zone');
    const scoreDisplay = document.getElementById('score-display');

    // Botões e Feedback (sem o muteButton)
    const homeButton = document.getElementById('home-button');
    const restartButton = document.getElementById('restart-button');
    const scoreFeedback = document.getElementById('score-feedback');


    // --- 3. Sons de Feedback ---
    const correctSound = new Audio('https://cdn.pixabay.com/audio/2022/03/10/audio_c6f21b641a.mp3');
    const errorSound = new Audio('https://cdn.pixabay.com/audio/2022/03/15/audio_51d428989e.mp3');
    correctSound.volume = 0.5;
    errorSound.volume = 0.3;
    

    // --- 4. Variáveis de Estado do Jogo ---
    let score = 100;
    let itemsToPlace = 0;
    let currentTechs = [];
    let draggedItem = null;

    // --- 5. Funções Principais do Jogo ---

    function startGame() {
        score = 100;
        updateScoreDisplay();
        
        const difficulty = difficultySelect.value;
        const difficultyMap = { facil: 10, medio: 15, dificil: 25 };
        itemsToPlace = difficultyMap[difficulty];

        currentTechs = shuffleArray(allTechs).slice(0, itemsToPlace);

        renderItems();
        clearDropZones();

        difficultyScreen.classList.add('hidden');
        gameContainer.classList.remove('hidden');
    }

    function renderItems() {
        itemContainer.innerHTML = '';
        for (const tech of currentTechs) {
            const item = document.createElement('div');
            item.className = 'item';
            item.draggable = true;
            item.innerText = tech.name;
            item.dataset.category = tech.category;
            item.addEventListener('dragstart', handleDragStart);
            item.addEventListener('dragend', handleDragEnd);
            itemContainer.appendChild(item);
        }
    }

    function clearDropZones() {
        dropZones.forEach(zone => {
            zone.querySelectorAll('.item').forEach(item => item.remove());
        });
    }

    function updateScoreDisplay() {
        scoreDisplay.innerText = `Pontuação: ${score}`;
    }

    // Função para voltar à tela inicial
    function goToHome() {
        gameContainer.classList.add('hidden');
        difficultyScreen.classList.remove('hidden');
    }

    // Função para mostrar o feedback de -5
    function showScoreFeedback(text) {
        scoreFeedback.innerText = text;
        scoreFeedback.classList.add('show');
        
        setTimeout(() => {
            scoreFeedback.classList.remove('show');
        }, 500);
    }

    // Garante que o SweetAlert2 (Swal) esteja disponível; carrega dinamicamente se necessário
    function ensureSwal(callback) {
        if (typeof window.Swal !== 'undefined') {
            callback();
            return;
        }
        const scriptId = 'sweetalert2-cdn';
        if (document.getElementById(scriptId)) {
            // Já está em processo de carregamento; espere até estar disponível
            const checkInterval = setInterval(() => {
                if (typeof window.Swal !== 'undefined') {
                    clearInterval(checkInterval);
                    callback();
                }
            }, 50);
            return;
        }
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://cdn.jsdelivr.net/npm/sweetalert2@11';
        script.onload = () => callback();
        script.onerror = () => callback(); // fallback será tratado na callback
        document.head.appendChild(script);
    }

    // Substitui a lógica anterior de fim de jogo para utilizar SweetAlert2 com fallback
    function checkGameEnd() {
        itemsToPlace--;
        if (itemsToPlace === 0) {
            ensureSwal(() => {
                if (typeof window.Swal !== 'undefined') {
                    Swal.fire({
                        title: 'Parabéns!',
                        text: `Você completou o desafio com ${score} pontos!`,
                        icon: 'success',
                        showCancelButton: true,
                        confirmButtonText: 'Jogar Novamente',
                        cancelButtonText: 'Voltar ao Menu'
                    }).then((result) => {
                        if (result.isConfirmed) {
                            startGame(); // reinicia o jogo com a mesma dificuldade
                        } else {
                            goToHome(); // volta para a tela de seleção
                        }
                    });
                } else {
                    // Fallback nativo se SweetAlert2 não carregar
                    const playAgain = confirm(`Parabéns! Você completou o desafio com ${score} pontos!\n\nDeseja jogar novamente?`);
                    if (playAgain) {
                        startGame();
                    } else {
                        goToHome();
                    }
                }
            });
        }
    }

    function showVisualFeedback(zone, isCorrect) {
        const feedbackClass = isCorrect ? 'correct' : 'incorrect';
        zone.classList.add(feedbackClass);
        setTimeout(() => {
            zone.classList.remove(feedbackClass);
        }, 1000);
    }

    // --- 6. Handlers de Eventos de Drag & Drop ---

    function handleDragStart(e) {
        draggedItem = this;
        e.dataTransfer.setData('text/plain', this.innerText);
        setTimeout(() => this.classList.add('dragging'), 0);
    }

    function handleDragEnd() {
        this.classList.remove('dragging');
        draggedItem = null;
    }

    function handleDragOver(e) {
        e.preventDefault();
        this.classList.add('hover');
    }

    function handleDragLeave() {
        this.classList.remove('hover');
    }

    function handleDrop(e) {
        e.preventDefault();
        this.classList.remove('hover');
        if (!draggedItem) return;

        const dropZone = this;
        const correctCategory = draggedItem.dataset.category;
        const zoneCategory = dropZone.dataset.category;

        if (correctCategory === zoneCategory) {
            // ACERTO
            dropZone.appendChild(draggedItem);
            draggedItem.draggable = false;
            correctSound.play();
            showVisualFeedback(dropZone, true);
            checkGameEnd();
        } else {
            // ERRO
            score -= 5;
            updateScoreDisplay();
            errorSound.play();
            showVisualFeedback(dropZone, false);
            showScoreFeedback("-5"); // Chama a animação de -5
        }
    }

    // --- 7. Utilitários ---
    function shuffleArray(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array;
    }

    // --- 8. Inicialização ---
    startButton.addEventListener('click', startGame);

    // Listeners dos botões
    homeButton.addEventListener('click', goToHome);
    restartButton.addEventListener('click', startGame); // Reutiliza a função de iniciar

    dropZones.forEach(zone => {
        zone.addEventListener('dragover', handleDragOver);
        zone.addEventListener('dragleave', handleDragLeave);
        zone.addEventListener('drop', handleDrop);
    });
});