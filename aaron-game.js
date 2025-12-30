class AaronGame {
  constructor() {
    this.gameArea = document.getElementById('game-area');
    this.player = document.getElementById('player');
    this.scoreElement = document.getElementById('score');
    this.levelElement = document.getElementById('level');
    this.livesElement = document.getElementById('lives');
    this.startBtn = document.getElementById('start-btn');
    this.restartBtn = document.getElementById('restart-btn');
    this.gameOverDiv = document.getElementById('game-over');
    this.finalScoreElement = document.getElementById('final-score');
    
    this.playerPosition = 50; // percentage
    this.score = 0;
    this.level = 1;
    this.lives = 3;
    this.gameRunning = false;
    this.gameSpeed = 2000; // milliseconds between items
    this.fallSpeed = 3; // seconds for items to fall
    
    // Aaron's name letters to collect in order
    this.targetName = ['A', 'A', 'R', 'O', 'N'];
    this.collectedLetters = [];
    this.currentLetterIndex = 0;
    
    this.init();
  }
  
  init() {
    this.startBtn.addEventListener('click', () => this.startGame());
    this.restartBtn.addEventListener('click', () => this.restartGame());
    
    // Keyboard controls
    document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    
    // Touch controls for mobile
    this.gameArea.addEventListener('touchstart', (e) => this.handleTouch(e));
  }
  
  handleKeyPress(e) {
    if (!this.gameRunning) return;
    
    switch(e.key) {
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.movePlayer(-10);
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.movePlayer(10);
        break;
    }
  }
  
  handleTouch(e) {
    if (!this.gameRunning) return;
    
    const touch = e.touches[0];
    const gameAreaRect = this.gameArea.getBoundingClientRect();
    const touchX = touch.clientX - gameAreaRect.left;
    const gameAreaWidth = gameAreaRect.width;
    const touchPercentage = (touchX / gameAreaWidth) * 100;
    
    this.playerPosition = Math.max(5, Math.min(95, touchPercentage));
    this.updatePlayerPosition();
  }
  
  movePlayer(direction) {
    this.playerPosition += direction;
    this.playerPosition = Math.max(5, Math.min(95, this.playerPosition));
    this.updatePlayerPosition();
  }
  
  updatePlayerPosition() {
    this.player.style.left = this.playerPosition + '%';
  }
  
  startGame() {
    this.gameRunning = true;
    this.startBtn.style.display = 'none';
    this.gameOverDiv.style.display = 'none';
    this.restartBtn.style.display = 'none';
    
    this.gameLoop = setInterval(() => this.spawnItem(), this.gameSpeed);
    this.updateDisplay();
  }
  
  spawnItem() {
    if (!this.gameRunning) return;
    
    const item = document.createElement('div');
    item.className = 'falling-item';
    
    // 70% chance for correct letter, 30% chance for obstacle
    const isCorrectLetter = Math.random() < 0.7;
    
    if (isCorrectLetter && this.currentLetterIndex < this.targetName.length) {
      // Spawn the next letter Aaron needs
      item.textContent = this.targetName[this.currentLetterIndex];
      item.classList.add('letter');
      item.dataset.type = 'letter';
      item.dataset.letter = this.targetName[this.currentLetterIndex];
    } else {
      // Spawn obstacle or wrong letter
      const obstacles = ['❌', '💥', '⚡', '🔥'];
      const wrongLetters = ['B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'P', 'Q', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'];
      
      if (Math.random() < 0.5) {
        item.textContent = obstacles[Math.floor(Math.random() * obstacles.length)];
        item.classList.add('obstacle');
        item.dataset.type = 'obstacle';
      } else {
        item.textContent = wrongLetters[Math.floor(Math.random() * wrongLetters.length)];
        item.classList.add('letter');
        item.dataset.type = 'wrong-letter';
      }
    }
    
    // Random horizontal position
    item.style.left = Math.random() * 90 + 5 + '%';
    item.style.animationDuration = this.fallSpeed + 's';
    
    this.gameArea.appendChild(item);
    
    // Check for collisions during fall
    this.checkCollisions(item);
    
    // Remove item after animation
    setTimeout(() => {
      if (item.parentNode) {
        item.remove();
      }
    }, this.fallSpeed * 1000);
  }
  
  checkCollisions(item) {
    const checkInterval = setInterval(() => {
      if (!item.parentNode || !this.gameRunning) {
        clearInterval(checkInterval);
        return;
      }
      
      const itemRect = item.getBoundingClientRect();
      const playerRect = this.player.getBoundingClientRect();
      
      // Check if item overlaps with player
      if (itemRect.bottom >= playerRect.top &&
          itemRect.top <= playerRect.bottom &&
          itemRect.right >= playerRect.left &&
          itemRect.left <= playerRect.right) {
        
        this.handleCollision(item);
        item.remove();
        clearInterval(checkInterval);
      }
    }, 50);
  }
  
  handleCollision(item) {
    const type = item.dataset.type;
    
    if (type === 'letter' && item.dataset.letter === this.targetName[this.currentLetterIndex]) {
      // Correct letter collected!
      this.collectLetter(item.dataset.letter);
      this.score += 100 * this.level;
      
      // Special bonus for Aaron's name
      if (this.currentLetterIndex >= this.targetName.length) {
        this.score += 500; // Bonus for completing name
        this.completeLevel();
      }
    } else if (type === 'obstacle' || type === 'wrong-letter') {
      // Hit obstacle or wrong letter
      this.loseLife();
    }
    
    this.updateDisplay();
  }
  
  collectLetter(letter) {
    // Update the letter slot
    const slot = document.getElementById(`slot-${this.currentLetterIndex}`);
    slot.textContent = letter;
    slot.classList.add('filled');
    
    this.collectedLetters.push(letter);
    this.currentLetterIndex++;
    
    // Play success sound effect (visual feedback)
    this.showScorePopup('+' + (100 * this.level));
  }
  
  completeLevel() {
    this.level++;
    this.currentLetterIndex = 0;
    this.collectedLetters = [];
    
    // Reset letter slots
    for (let i = 0; i < 5; i++) {
      const slot = document.getElementById(`slot-${i}`);
      slot.textContent = '_';
      slot.classList.remove('filled');
    }
    
    // Increase difficulty
    this.gameSpeed = Math.max(1000, this.gameSpeed - 200);
    this.fallSpeed = Math.max(2, this.fallSpeed - 0.2);
    
    this.showLevelComplete();
  }
  
  loseLife() {
    this.lives--;
    
    if (this.lives <= 0) {
      this.gameOver();
    } else {
      this.showDamageEffect();
    }
  }
  
  showScorePopup(text) {
    const popup = document.createElement('div');
    popup.textContent = text;
    popup.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #27ae60;
      font-size: 2rem;
      font-weight: bold;
      text-shadow: 0 0 10px rgba(39, 174, 96, 0.8);
      pointer-events: none;
      z-index: 100;
      animation: scorePopup 1s ease-out forwards;
    `;
    
    // Add CSS animation
    if (!document.getElementById('score-popup-style')) {
      const style = document.createElement('style');
      style.id = 'score-popup-style';
      style.textContent = `
        @keyframes scorePopup {
          0% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%, -100%) scale(1.5); }
        }
      `;
      document.head.appendChild(style);
    }
    
    this.gameArea.appendChild(popup);
    setTimeout(() => popup.remove(), 1000);
  }
  
  showLevelComplete() {
    const popup = document.createElement('div');
    popup.textContent = `🎉 AARON COMPLETE! LEVEL ${this.level} 🎉`;
    popup.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #f39c12;
      font-size: 1.5rem;
      font-weight: bold;
      text-shadow: 0 0 15px rgba(243, 156, 18, 0.8);
      pointer-events: none;
      z-index: 100;
      background: rgba(255, 255, 255, 0.9);
      padding: 20px;
      border-radius: 15px;
      border: 3px solid #f39c12;
    `;
    
    this.gameArea.appendChild(popup);
    setTimeout(() => popup.remove(), 2000);
  }
  
  showDamageEffect() {
    this.gameArea.style.background = 'linear-gradient(180deg, #ff6b6b 0%, #ff8e8e 100%)';
    setTimeout(() => {
      this.gameArea.style.background = 'linear-gradient(180deg, #87CEEB 0%, #98FB98 100%)';
    }, 200);
  }
  
  gameOver() {
    this.gameRunning = false;
    clearInterval(this.gameLoop);
    
    // Clear all falling items
    const fallingItems = this.gameArea.querySelectorAll('.falling-item');
    fallingItems.forEach(item => item.remove());
    
    this.finalScoreElement.textContent = this.score;
    this.gameOverDiv.style.display = 'block';
    this.restartBtn.style.display = 'inline-block';
  }
  
  restartGame() {
    // Reset all game state
    this.score = 0;
    this.level = 1;
    this.lives = 3;
    this.playerPosition = 50;
    this.currentLetterIndex = 0;
    this.collectedLetters = [];
    this.gameSpeed = 2000;
    this.fallSpeed = 3;
    
    // Reset UI
    this.updatePlayerPosition();
    this.updateDisplay();
    
    // Reset letter slots
    for (let i = 0; i < 5; i++) {
      const slot = document.getElementById(`slot-${i}`);
      slot.textContent = '_';
      slot.classList.remove('filled');
    }
    
    // Clear falling items
    const fallingItems = this.gameArea.querySelectorAll('.falling-item');
    fallingItems.forEach(item => item.remove());
    
    // Hide game over screen
    this.gameOverDiv.style.display = 'none';
    this.restartBtn.style.display = 'none';
    this.startBtn.style.display = 'inline-block';
  }
  
  updateDisplay() {
    this.scoreElement.textContent = this.score;
    this.levelElement.textContent = this.level;
    
    // Update lives display
    const hearts = '❤️'.repeat(this.lives) + '🖤'.repeat(3 - this.lives);
    this.livesElement.textContent = hearts;
  }
}

// Initialize game when page loads
document.addEventListener('DOMContentLoaded', () => {
  new AaronGame();
});