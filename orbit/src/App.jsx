import { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';
import { 
  createSolvedCube, 
  rotateLayer, 
  generateScrambleMoves, 
  invertMove,
  isSolved 
} from './utils/cubeLogic';

const CUBIE_SIZE = 60;
const GAP = 4;
const OFFSET = (CUBIE_SIZE + GAP);

function App() {
  const [cube, setCube] = useState(createSolvedCube);
  const [rotation, setRotation] = useState({ x: -30, y: -45 });
  const [scrambleMoves, setScrambleMoves] = useState([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [status, setStatus] = useState('准备就绪 - 魔方已复原');
  const [currentMoveIndex, setCurrentMoveIndex] = useState(-1);
  const [isSolving, setIsSolving] = useState(false);
  const [currentRotatingLayer, setCurrentRotatingLayer] = useState(null);
  const [layerRotationAngle, setLayerRotationAngle] = useState(0);
  
  const isDragging = useRef(false);
  const lastMousePos = useRef({ x: 0, y: 0 });
  const animationTimeoutRef = useRef(null);

  const isCubieInLayer = (cubie, layer) => {
    if (!layer) return false;
    const { face, index } = layer;
    
    switch (face) {
      case 'U': return cubie.position.y === index;
      case 'D': return cubie.position.y === -index;
      case 'F': return cubie.position.z === index;
      case 'B': return cubie.position.z === -index;
      case 'R': return cubie.position.x === index;
      case 'L': return cubie.position.x === -index;
      default: return false;
    }
  };

  const getLayerRotationTransform = (layer, angle, direction) => {
    if (!layer || angle === 0) return '';
    
    const actualAngle = direction === 1 ? angle : -angle;
    
    switch (layer.face) {
      case 'U': return `rotateY(${actualAngle}deg)`;
      case 'D': return `rotateY(${-actualAngle}deg)`;
      case 'F': return `rotateZ(${-actualAngle}deg)`;
      case 'B': return `rotateZ(${actualAngle}deg)`;
      case 'R': return `rotateX(${actualAngle}deg)`;
      case 'L': return `rotateX(${-actualAngle}deg)`;
      default: return '';
    }
  };

  const getCubieTransform = (cubie) => {
    const x = cubie.position.x * OFFSET;
    const y = -cubie.position.y * OFFSET;
    const z = cubie.position.z * OFFSET;
    
    let transform = `translate3d(${x}px, ${y}px, ${z}px)`;
    
    if (currentRotatingLayer && isCubieInLayer(cubie, currentRotatingLayer.layer)) {
      const layerTransform = getLayerRotationTransform(
        currentRotatingLayer.layer, 
        layerRotationAngle,
        currentRotatingLayer.direction
      );
      transform += ` ${layerTransform}`;
    }
    
    return transform;
  };

  const getFaceColor = (cubie, face) => {
    return cubie.colors[face] || '#1a1a1a';
  };

  const handleMouseDown = (e) => {
    if (isAnimating) return;
    isDragging.current = true;
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = useCallback((e) => {
    if (!isDragging.current) return;
    
    const deltaX = e.clientX - lastMousePos.current.x;
    const deltaY = e.clientY - lastMousePos.current.y;
    
    setRotation(prev => ({
      x: prev.x + deltaY * 0.5,
      y: prev.y + deltaX * 0.5
    }));
    
    lastMousePos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  const handleTouchStart = (e) => {
    if (isAnimating) return;
    const touch = e.touches[0];
    isDragging.current = true;
    lastMousePos.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchMove = useCallback((e) => {
    if (!isDragging.current) return;
    e.preventDefault();
    const touch = e.touches[0];
    
    const deltaX = touch.clientX - lastMousePos.current.x;
    const deltaY = touch.clientY - lastMousePos.current.y;
    
    setRotation(prev => ({
      x: prev.x + deltaY * 0.5,
      y: prev.y + deltaX * 0.5
    }));
    
    lastMousePos.current = { x: touch.clientX, y: touch.clientY };
  }, []);

  const handleTouchEnd = useCallback(() => {
    isDragging.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', handleTouchEnd);
    
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  const animateLayerRotation = useCallback((move, duration = 300) => {
    return new Promise((resolve) => {
      setCurrentRotatingLayer(move);
      setLayerRotationAngle(0);
      
      const startTime = performance.now();
      
      const animate = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
        const angle = easeOutCubic * 90;
        
        setLayerRotationAngle(angle);
        
        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          setCube(prev => rotateLayer(prev, move.layer, move.direction));
          
          setTimeout(() => {
            setCurrentRotatingLayer(null);
            setLayerRotationAngle(0);
            resolve();
          }, 50);
        }
      };
      
      requestAnimationFrame(animate);
    });
  }, []);

  const executeMove = useCallback((move, delay = 300) => {
    return animateLayerRotation(move, delay);
  }, [animateLayerRotation]);

  const handleScramble = async () => {
    if (isAnimating || isSolving) return;
    
    setIsAnimating(true);
    setStatus('正在打乱魔方...');
    
    if (animationTimeoutRef.current) {
      clearTimeout(animationTimeoutRef.current);
    }
    
    let currentCube = cube;
    let moves = generateScrambleMoves(25);
    
    while (true) {
      let testCube = [...currentCube];
      moves.forEach(move => {
        testCube = rotateLayer(testCube, move.layer, move.direction);
      });
      
      if (!isSolved(testCube)) {
        break;
      }
      moves = generateScrambleMoves(25);
    }
    
    setScrambleMoves(moves);
    
    for (let i = 0; i < moves.length; i++) {
      setCurrentMoveIndex(i);
      await executeMove(moves[i], 300);
    }
    
    setCurrentMoveIndex(-1);
    setIsAnimating(false);
    setIsSolving(false);
    setStatus(`已完成 ${moves.length} 步打乱 - 点击“复原”按打乱步骤逆序还原`);
  };

  const handleSolve = async () => {
    if (isAnimating || scrambleMoves.length === 0) return;
    
    setIsAnimating(true);
    setIsSolving(true);
    setStatus('正在按打乱步骤逆序复原...');
    
    const invertedMoves = [...scrambleMoves].reverse().map(invertMove);
    
    for (let i = 0; i < invertedMoves.length; i++) {
      setCurrentMoveIndex(scrambleMoves.length - 1 - i);
      await executeMove(invertedMoves[i], 300);
    }
    
    setCurrentMoveIndex(-1);
    setIsAnimating(false);
    setIsSolving(false);
    setStatus('魔方已复原！按打乱步骤逆序还原完成');
    setScrambleMoves([]);
  };

  const handleReset = () => {
    if (isAnimating) {
      if (animationTimeoutRef.current) {
        clearTimeout(animationTimeoutRef.current);
      }
    }
    setCube(createSolvedCube());
    setScrambleMoves([]);
    setIsAnimating(false);
    setIsSolving(false);
    setCurrentMoveIndex(-1);
    setCurrentRotatingLayer(null);
    setLayerRotationAngle(0);
    setStatus('准备就绪 - 魔方已复原');
  };

  const getCurrentMoveDisplay = () => {
    if (currentMoveIndex < 0 || scrambleMoves.length === 0) return null;
    
    if (isSolving) {
      const move = scrambleMoves[currentMoveIndex];
      const invertedMove = invertMove(move);
      return `正在执行: ${invertedMove.moveName} (逆序还原)`;
    }
    
    return `正在执行: ${scrambleMoves[currentMoveIndex].moveName}`;
  };

  const getMoveSequence = () => {
    if (scrambleMoves.length === 0) return null;
    
    return scrambleMoves.map((move, index) => (
      <span 
        key={index}
        style={{
          margin: '0 4px',
          padding: '2px 6px',
          borderRadius: '4px',
          backgroundColor: index === currentMoveIndex 
            ? (isSolving ? '#4ecdc4' : '#ff6b6b')
            : (isSolving && index > currentMoveIndex)
              ? 'rgba(78, 205, 196, 0.3)'
              : 'rgba(255, 255, 255, 0.1)',
          color: index === currentMoveIndex ? 'white' : 'rgba(255, 255, 255, 0.8)',
          transition: 'all 0.2s ease'
        }}
      >
        {move.moveName}
      </span>
    ));
  };

  return (
    <div className="app-container">
      <h1 className="title">3D 魔方</h1>
      
      <div className="controls">
        <button 
          className="button scramble-btn"
          onClick={handleScramble}
          disabled={isAnimating}
        >
          打乱魔方
        </button>
        <button 
          className="button solve-btn"
          onClick={handleSolve}
          disabled={isAnimating || scrambleMoves.length === 0}
        >
          复原
        </button>
        <button 
          className="button reset-btn"
          onClick={handleReset}
        >
          重置
        </button>
      </div>
      
      <div className="status">
        {getCurrentMoveDisplay() || status}
      </div>
      
      {scrambleMoves.length > 0 && (
        <div className="move-indicator">
          {isSolving ? '还原步骤 (逆序): ' : '打乱步骤: '}
          {getMoveSequence()}
        </div>
      )}
      
      <div 
        className="cube-wrapper"
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
      >
        <div 
          className="scene"
          style={{
            transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
            transformStyle: 'preserve-3d',
            transition: isDragging.current ? 'none' : 'transform 0.1s ease'
          }}
        >
          {cube.map((cubie, index) => (
            <div
              key={`${cubie.position.x}-${cubie.position.y}-${cubie.position.z}-${index}`}
              className="cubie"
              style={{
                transform: getCubieTransform(cubie),
                left: '50%',
                top: '50%',
                marginLeft: -CUBIE_SIZE / 2,
                marginTop: -CUBIE_SIZE / 2,
                transition: currentRotatingLayer && isCubieInLayer(cubie, currentRotatingLayer.layer) 
                  ? 'none' 
                  : 'transform 0.3s ease'
              }}
            >
              <div 
                className="cubie-face front"
                style={{ backgroundColor: getFaceColor(cubie, 'F') }}
              />
              <div 
                className="cubie-face back"
                style={{ backgroundColor: getFaceColor(cubie, 'B') }}
              />
              <div 
                className="cubie-face right"
                style={{ backgroundColor: getFaceColor(cubie, 'R') }}
              />
              <div 
                className="cubie-face left"
                style={{ backgroundColor: getFaceColor(cubie, 'L') }}
              />
              <div 
                className="cubie-face top"
                style={{ backgroundColor: getFaceColor(cubie, 'U') }}
              />
              <div 
                className="cubie-face bottom"
                style={{ backgroundColor: getFaceColor(cubie, 'D') }}
              />
            </div>
          ))}
        </div>
      </div>
      
      <div style={{ 
        marginTop: '2rem', 
        color: 'rgba(255, 255, 255, 0.6)', 
        fontSize: '0.85rem',
        textAlign: 'center'
      }}>
        拖拽魔方可旋转视角 | 打乱后点击"复原"按打乱步骤逆序还原
      </div>
    </div>
  );
}

export default App;
