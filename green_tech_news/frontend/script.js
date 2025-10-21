class IntroAnimation {
    constructor() {
        this.filmContainer = document.querySelector('.film-container');
        this.earth = document.querySelector('.earth');
        this.slashEffect = document.querySelector('.slash-effect');
        this.mainContent = document.getElementById('main-content');
        this.introAnimation = document.getElementById('intro-animation');
        this.skipButton = document.querySelector('.skip-button');
        
        this.environmentImages = [
            'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1504198453319-5ce911bafcde?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1565402170291-8491f14678db?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1621451537084-482c73073a0f?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60',
            'https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=60'
        ];  
        
        this.filmGenerationInterval = null;
        this.isGeneratingFilms = false;
        
        this.init();
    }
    
    init() {
        this.skipButton.addEventListener('click', () => {
            this.skipAnimation();
        });
        
        setTimeout(() => {
            this.startContinuousFilmGeneration();
        }, 2000);
        
        setTimeout(() => {
            this.stopFilmGeneration();
            setTimeout(() => {
                this.startSlashAnimation();
            }, 1000);
        }, 6000);
    }
    
    startContinuousFilmGeneration() {
        this.isGeneratingFilms = true;
        let filmIndex = 0;
        
        this.filmGenerationInterval = setInterval(() => {
            if (this.isGeneratingFilms) {
                this.createSingleFilm(filmIndex);
                filmIndex++;
            }
        }, 200);
    }
    
    stopFilmGeneration() {
        this.isGeneratingFilms = false;
        if (this.filmGenerationInterval) {
            clearInterval(this.filmGenerationInterval);
        }
    }
    
    createSingleFilm(index) {
        const film = document.createElement('div');
        film.className = 'film-strip';
        
        const isHorizontal = Math.random() > 0.5;
        film.classList.add(isHorizontal ? 'horizontal' : 'vertical');
        
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        const diagonalLength = Math.sqrt(viewportWidth ** 2 + viewportHeight ** 2);
        
        let filmWidth, filmHeight;
        if (isHorizontal) {
            filmWidth = diagonalLength * (1.2 + Math.random() * 0.3);
            filmHeight = Math.random() * 60 + 80;
        } else {
            filmWidth = Math.random() * 60 + 80;
            filmHeight = diagonalLength * (1.2 + Math.random() * 0.3);
        }
        
        film.style.width = `${filmWidth}px`;
        film.style.height = `${filmHeight}px`;
        
        const { startPos, direction, endPos } = this.getStartAndEndPosition(isHorizontal, filmWidth, filmHeight);
        film.style.left = startPos.x;
        film.style.top = startPos.y;
        
        film.dataset.direction = direction;
        film.dataset.startX = startPos.x;
        film.dataset.startY = startPos.y;
        film.dataset.endX = endPos.x;
        film.dataset.endY = endPos.y;
        
        const filmFrames = document.createElement('div');
        filmFrames.className = 'film-frames';
        
        const frameSize = 120;
        const frameCount = Math.ceil(isHorizontal ? filmWidth / frameSize : filmHeight / frameSize);
        
        for (let j = 0; j < frameCount; j++) {
            const frame = document.createElement('div');
            frame.className = 'film-frame';
            
            if (isHorizontal) {
                frame.style.width = `${frameSize}px`;
                frame.style.height = '100%';
            } else {
                frame.style.width = '100%';
                frame.style.height = `${frameSize}px`;
            }
            
            const imageIndex = j % this.environmentImages.length;
            frame.style.backgroundImage = `url("${this.environmentImages[imageIndex]}")`;
            frame.style.backgroundSize = 'cover';
            frame.style.backgroundPosition = 'center';
            frame.style.backgroundRepeat = 'no-repeat';
            
            filmFrames.appendChild(frame);
        }
        
        film.appendChild(filmFrames);
        this.filmContainer.appendChild(film);
        
        this.animateFilm(film, isHorizontal, filmWidth, filmHeight);
    }
    
    animateFilm(film, isHorizontal, filmWidth, filmHeight) {
        const endX = parseFloat(film.dataset.endX);
        const endY = parseFloat(film.dataset.endY);
        
        requestAnimationFrame(() => {
            film.style.opacity = '1';
            film.style.transition = `all ${4 + Math.random() * 2}s cubic-bezier(0.25, 0.1, 0.25, 1)`;
            film.style.left = `${endX}px`;
            film.style.top = `${endY}px`;
        });
    }
    
    getStartAndEndPosition(isHorizontal, filmWidth, filmHeight) {
        const viewportWidth = window.innerWidth;
        const viewportHeight = window.innerHeight;
        
        let startPos = { x: '0px', y: '0px' };
        let endPos = { x: '0px', y: '0px' };
        let direction = '';
        
        if (isHorizontal) {
            const fromLeft = Math.random() > 0.5;
            const yPosition = Math.random() * (viewportHeight - filmHeight);
            
            if (fromLeft) {
                startPos = { 
                    x: `-${filmWidth}px`, 
                    y: `${yPosition}px` 
                };
                endPos = { 
                    x: `0px`,
                    y: `${yPosition}px` 
                };
                direction = 'right';
            } else {
                startPos = { 
                    x: `${viewportWidth}px`, 
                    y: `${yPosition}px` 
                };
                endPos = { 
                    x: `${viewportWidth - filmWidth}px`,
                    y: `${yPosition}px` 
                };
                direction = 'left';
            }
        } else {
            const fromTop = Math.random() > 0.5;
            const xPosition = Math.random() * (viewportWidth - filmWidth);
            
            if (fromTop) {
                startPos = { 
                    x: `${xPosition}px`, 
                    y: `-${filmHeight}px` 
                };
                endPos = { 
                    x: `${xPosition}px`, 
                    y: `0px`
                };
                direction = 'down';
            } else {
                startPos = { 
                    x: `${xPosition}px`, 
                    y: `${viewportHeight}px` 
                };
                endPos = { 
                    x: `${xPosition}px`, 
                    y: `${viewportHeight - filmHeight}px`
                };
                direction = 'up';
            }
        }
        
        return { startPos, direction, endPos };
    }
    
    startSlashAnimation() {
        const films = document.querySelectorAll('.film-strip');
        
        const darkOverlay = document.createElement('div');
        darkOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0);
            z-index: 998;
            pointer-events: none;
            transition: background 0.3s ease-out;
        `;
        this.introAnimation.appendChild(darkOverlay);
        
        films.forEach((film) => {
            const computedStyle = window.getComputedStyle(film);
            film.style.transition = 'none';
            film.style.left = computedStyle.left;
            film.style.top = computedStyle.top;
        });
        
        this.introAnimation.style.animation = 'screenShake 0.3s ease-in-out';
        
        setTimeout(() => {
            darkOverlay.style.background = 'rgba(0, 0, 0, 0.95)';
            
            this.slashEffect.style.opacity = '1';
            this.slashEffect.style.transition = 'all 0.25s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            this.slashEffect.style.transform = 'translate(-50%, -50%) scale(3) rotate(-45deg)';
            this.slashEffect.style.filter = 'brightness(3) drop-shadow(0 0 80px rgba(255,255,255,1))';
            this.slashEffect.style.left = '50%';
            this.slashEffect.style.top = '50%';
        }, 150);
        
        setTimeout(() => {
            films.forEach((film, index) => {
                setTimeout(() => {
                    const rect = film.getBoundingClientRect();
                    const centerX = window.innerWidth / 2;
                    const centerY = window.innerHeight / 2;
                    
                    const isLeftTop = (rect.top + rect.height / 2 - centerY) < (rect.left + rect.width / 2 - centerX);
                    
                    film.style.transition = 'all 1.2s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
                    
                    if (isLeftTop) {
                        film.style.transform = `translate(-${window.innerWidth}px, -${window.innerHeight}px) rotate(${-180 + Math.random() * 90}deg) scale(0.3)`;
                    } else {
                        film.style.transform = `translate(${window.innerWidth}px, ${window.innerHeight}px) rotate(${180 + Math.random() * 90}deg) scale(0.3)`;
                    }
                    
                    film.style.opacity = '0';
                    film.style.filter = 'blur(12px) brightness(0.3)';
                }, index * 25);
            });
        }, 350);
        
        setTimeout(() => {
            const flashWhite = document.createElement('div');
            flashWhite.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: radial-gradient(circle at center, rgba(255,255,255,1) 0%, rgba(255,255,255,0.8) 50%, rgba(255,255,255,0) 100%);
                z-index: 10000;
                animation: flashFade 0.8s ease-out forwards;
            `;
            this.introAnimation.appendChild(flashWhite);
        }, 550);
        
        setTimeout(() => {
            darkOverlay.style.transition = 'background 0.8s ease-out';
            darkOverlay.style.background = 'rgba(0, 0, 0, 1)';
            this.slashEffect.style.opacity = '0';
            
            setTimeout(() => {
                this.introAnimation.style.transition = 'background 1s ease-out';
                this.introAnimation.style.background = '#000';
            }, 400);
            
            setTimeout(() => {
                window.location.href = 'cube_index.html';
            }, 1000);
        }, 1200);
    }
    
    skipAnimation() {
        this.stopFilmGeneration();
        window.location.href = 'cube_index.html';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new IntroAnimation();
});