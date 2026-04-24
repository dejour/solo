class TypeWriter {
    constructor(element, texts, options = {}) {
        this.element = element;
        this.texts = texts;
        this.typingSpeed = options.typingSpeed || 100;
        this.deletingSpeed = options.deletingSpeed || 30;
        this.pauseTime = options.pauseTime || 1000;
        this.currentTextIndex = 0;
        this.currentCharIndex = 0;
        this.isDeleting = false;
        this.isPaused = false;
        this.loopCount = 0;
        this.maxLoops = options.maxLoops || Infinity;
        this.isRunning = false;
        this.lastTime = 0;
        this.accumulator = 0;
        this.wrapper = element.parentElement;
        
        this.init();
    }
    
    init() {
        this.setupFixedWidth();
        this.checkVisibility();
        this.setupVisibilityObserver();
    }
    
    setupFixedWidth() {
        const maxText = this.texts.reduce((a, b) => a.length > b.length ? a : b, '');
        
        const tempSpan = document.createElement('span');
        tempSpan.style.visibility = 'hidden';
        tempSpan.style.position = 'absolute';
        tempSpan.style.whiteSpace = 'nowrap';
        tempSpan.style.font = getComputedStyle(this.element).font;
        tempSpan.textContent = maxText;
        
        document.body.appendChild(tempSpan);
        const textWidth = tempSpan.offsetWidth;
        document.body.removeChild(tempSpan);
        
        const cursorWidth = 5;
        const totalWidth = textWidth + cursorWidth;
        
        if (this.wrapper) {
            this.wrapper.style.minWidth = `${totalWidth}px`;
        }
    }
    
    setupVisibilityObserver() {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        if (!this.isRunning) {
                            this.start();
                        }
                    } else {
                        this.stop();
                    }
                });
            }, { threshold: 0.1 });
            
            observer.observe(this.element);
        } else {
            this.start();
        }
    }
    
    checkVisibility() {
        const rect = this.element.getBoundingClientRect();
        const windowHeight = window.innerHeight || document.documentElement.clientHeight;
        
        if (rect.top < windowHeight && rect.bottom > 0) {
            this.start();
        }
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.lastTime = performance.now();
        this.accumulator = 0;
        requestAnimationFrame(this.type.bind(this));
    }
    
    stop() {
        this.isRunning = false;
    }
    
    type(currentTime) {
        if (!this.isRunning) return;
        
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        this.accumulator += deltaTime;
        
        const currentSpeed = this.isDeleting ? this.deletingSpeed : this.typingSpeed;
        
        if (this.accumulator >= currentSpeed) {
            this.accumulator = 0;
            
            if (this.isPaused) {
                this.isPaused = false;
                this.isDeleting = true;
            } else if (this.isDeleting) {
                if (this.currentCharIndex > 0) {
                    this.currentCharIndex--;
                    this.updateText();
                } else {
                    this.isDeleting = false;
                    this.currentTextIndex = (this.currentTextIndex + 1) % this.texts.length;
                    
                    if (this.currentTextIndex === 0) {
                        this.loopCount++;
                        if (this.loopCount >= this.maxLoops) {
                            this.stop();
                            return;
                        }
                    }
                }
            } else {
                if (this.currentCharIndex < this.texts[this.currentTextIndex].length) {
                    this.currentCharIndex++;
                    this.updateText();
                } else {
                    this.isPaused = true;
                    this.accumulator = -this.pauseTime + currentSpeed;
                }
            }
        }
        
        requestAnimationFrame(this.type.bind(this));
    }
    
    updateText() {
        const currentFullText = this.texts[this.currentTextIndex];
        const displayText = currentFullText.substring(0, this.currentCharIndex);
        this.element.textContent = displayText;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const typingElement = document.getElementById('typingText');
    
    const texts = [
        '创新技术',
        '用户体验',
        '数字解决方案',
        '品牌建设',
        '数据分析'
    ];
    
    const options = {
        typingSpeed: 120,
        deletingSpeed: 40,
        pauseTime: 1000,
        maxLoops: 10
    };
    
    new TypeWriter(typingElement, texts, options);
});
