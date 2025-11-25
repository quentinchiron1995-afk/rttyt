// Pages
const pages = {
    sound: document.getElementById('page-sound'),
    home: document.getElementById('page-home'),
    rules: document.getElementById('page-rules'),
    menu: document.getElementById('page-menu'),
    game: document.getElementById('page-game')
};

// Éléments
const btnActivateSound = document.getElementById('btn-activate-sound');
const btnToggleSound = document.getElementById('btn-toggle-sound');
const btnPlay = document.getElementById('btn-play');
const btnRules = document.getElementById('btn-rules');
const btnEndGame = document.getElementById('btn-end-game');
const diffs = document.querySelectorAll('.diff');
const btnBacks = document.querySelectorAll('.btn-back');
const chronoEl = document.getElementById('chrono');

// Audio
const music = document.getElementById('music');
const soundEnd = document.getElementById('sound-end');
let musicMuted = false;
let musicVolume = 1; // volume actuel

// Chrono
let timerInterval = null;
let timeLeft = 0;

// Fonctions
function showPage(page){
    Object.values(pages).forEach(p=>p.classList.remove('active'));
    page.classList.add('active');
    updateVolume(page);
}

function updateVolume(page){
    if(!music) return;
    if(musicMuted) music.volume = 0;
    else music.volume = (page===pages.home ? 1 : 0.01); // volume très bas sur les autres pages
}

function toggleMute(){
    musicMuted = !musicMuted;
    btnToggleSound.textContent = musicMuted?'🔇':'🔊';
    const activePage = document.querySelector('.page.active');
    if(activePage) updateVolume(activePage);
}

function startTimer(sec){
    clearInterval(timerInterval);
    timeLeft = sec;
    updateChrono();
    btnEndGame.style.display='none';
    timerInterval = setInterval(()=>{
        timeLeft--;
        updateChrono();
        if(timeLeft<=0){
            clearInterval(timerInterval);
            chronoEl.textContent='00:00';
            playEndSound(); // jouer le son de fin
            btnEndGame.style.display='block';
        }
    },1000);
}

function updateChrono(){
    const m = Math.floor(timeLeft/60);
    const s = timeLeft % 60;
    chronoEl.textContent = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
}

// Fonction pour jouer le son de fin
function playEndSound(){
    if(!soundEnd) return;
    soundEnd.currentTime = 0;
    const playPromise = soundEnd.play();
    if(playPromise !== undefined){
        playPromise.catch(() => {
            console.log("Lecture son coups bloquée par navigateur, réessaie après clic");
        });
    }
}

// Événements
btnActivateSound.addEventListener('click', ()=>{
    const playPromise = music.play();
    if(playPromise !== undefined){
        playPromise.catch(()=>console.log("Lecture musique bloquée par navigateur"));
    }
    showPage(pages.home);
});

btnToggleSound.addEventListener('click', toggleMute);
btnPlay.addEventListener('click', ()=>showPage(pages.menu));
btnRules.addEventListener('click', ()=>showPage(pages.rules));

btnBacks.forEach(b=>{
    b.addEventListener('click', ()=>{
        clearInterval(timerInterval);
        btnEndGame.style.display='none';
        showPage(pages.home);
    });
});

diffs.forEach(d=>{
    d.addEventListener('click', ()=>{
        startTimer(parseInt(d.dataset.sec));
        showPage(pages.game);
    });
});

btnEndGame.addEventListener('click', ()=>{
    showPage(pages.menu);
    btnEndGame.style.display='none';
});

// Pause musique quand on quitte l’onglet
window.addEventListener('blur', ()=>{ music.volume=0; });
window.addEventListener('focus', ()=>{
    const activePage = document.querySelector('.page.active');
    if(activePage) updateVolume(activePage);
});
