document.addEventListener('DOMContentLoaded', () => {
    const bgmBtn = document.getElementById('bgm-toggle-btn');
    if (!bgmBtn) return;

    // Detect relative path based on page URL
    const isSubpage = window.location.pathname.includes('/ITE3715/');
    const audioSrc = isSubpage ? '../bgm.mp3' : './bgm.mp3';

    // Create audio element dynamically
    const audio = document.createElement('audio');
    audio.id = 'bgm-audio';
    audio.loop = true;
    audio.src = audioSrc;
    document.body.appendChild(audio);

    const icon = bgmBtn.querySelector('i');

    // Retrieve previous state
    const isPlaying = localStorage.getItem('bgm_playing') === 'true';
    const savedTime = parseFloat(localStorage.getItem('bgm_time')) || 0;

    audio.currentTime = savedTime;

    const updateUI = () => {
        if (audio.paused) {
            bgmBtn.classList.remove('playing');
            icon.className = 'bi bi-music-note-beamed';
            bgmBtn.title = 'Play Music';
        } else {
            bgmBtn.classList.add('playing');
            icon.className = 'bi bi-pause-fill';
            bgmBtn.title = 'Pause Music';
        }
    };

    // Auto-resume playing if state was active
    if (isPlaying) {
        audio.play().then(() => {
            updateUI();
        }).catch(err => {
            console.log('Autoplay blocked. BGM will resume on first click.');
            // Listen for first click to resume playback seamlessly
            const resumeOnInteraction = () => {
                audio.play().then(() => {
                    updateUI();
                    document.removeEventListener('click', resumeOnInteraction);
                });
            };
            document.addEventListener('click', resumeOnInteraction);
        });
    }

    // Toggle button handler
    bgmBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (audio.paused) {
            audio.play().then(() => {
                localStorage.setItem('bgm_playing', 'true');
                updateUI();
            });
        } else {
            audio.pause();
            localStorage.setItem('bgm_playing', 'false');
            updateUI();
        }
    });

    // Save playback position periodically
    const savePlaybackPosition = () => {
        if (audio && !audio.paused) {
            localStorage.setItem('bgm_time', audio.currentTime);
        }
    };

    setInterval(savePlaybackPosition, 1000);

    // Save on navigation/unload events
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
            savePlaybackPosition();
        }
    });

    window.addEventListener('pagehide', savePlaybackPosition);
    window.addEventListener('beforeunload', savePlaybackPosition);
});
