import React, { useState, useRef, useEffect, useCallback } from 'react';
import './App.css';

// 路径数据 - 创建一条美观的弯曲路径
const PATH_DATA = "M 100 300 C 100 100, 300 100, 300 300 S 500 500, 500 300 S 700 100, 700 300";

// 动画配置
const ANIMATION_CONFIG = {
  duration: 5000, // 动画持续时间（毫秒）
  trailLength: 20, // 拖尾长度
  dotRadius: 8, // 小圆点半径
  strokeWidth: 3, // 路径宽度
};

function App() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentPosition, setCurrentPosition] = useState({ x: 0, y: 0 });
  const [currentAngle, setCurrentAngle] = useState(0);
  const [trail, setTrail] = useState([]);
  
  const pathRef = useRef(null);
  const animationRef = useRef(null);
  const startTimeRef = useRef(null);
  const lastProgressRef = useRef(0);

  // 获取路径长度和计算位置的辅助函数
  const getPathInfo = useCallback(() => {
    if (!pathRef.current) return null;
    
    const pathLength = pathRef.current.getTotalLength();
    return {
      length: pathLength,
      getPointAt: (progress) => {
        const offset = progress * pathLength;
        const point = pathRef.current.getPointAtLength(offset);
        return { x: point.x, y: point.y };
      },
      getTangentAt: (progress) => {
        const offset = progress * pathLength;
        // 获取前后点来计算切线角度
        const point = pathRef.current.getPointAtLength(offset);
        const nextPoint = pathRef.current.getPointAtLength(Math.min(offset + 1, pathLength));
        
        const dx = nextPoint.x - point.x;
        const dy = nextPoint.y - point.y;
        
        // 计算角度（弧度转度）
        return Math.atan2(dy, dx) * (180 / Math.PI);
      }
    };
  }, []);

  // 初始化位置
  useEffect(() => {
    const pathInfo = getPathInfo();
    if (pathInfo) {
      const initialPos = pathInfo.getPointAt(0);
      setCurrentPosition(initialPos);
      setCurrentAngle(pathInfo.getTangentAt(0));
    }
  }, [getPathInfo]);

  // 动画循环
  const animate = useCallback((timestamp) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp;
    }

    const elapsed = timestamp - startTimeRef.current;
    const progress = Math.min(elapsed / ANIMATION_CONFIG.duration, 1);

    const pathInfo = getPathInfo();
    if (!pathInfo) {
      animationRef.current = requestAnimationFrame(animate);
      return;
    }

    // 更新当前位置和角度
    const position = pathInfo.getPointAt(progress);
    const angle = pathInfo.getTangentAt(progress);

    setCurrentPosition(position);
    setCurrentAngle(angle);
    setCurrentProgress(progress);

    // 更新拖尾
    setTrail(prevTrail => {
      const newTrail = [...prevTrail, { position, progress }];
      // 只保留最近的N个点，或者根据进度距离来过滤
      if (newTrail.length > ANIMATION_CONFIG.trailLength) {
        return newTrail.slice(newTrail.length - ANIMATION_CONFIG.trailLength);
      }
      return newTrail;
    });

    lastProgressRef.current = progress;

    if (progress < 1) {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      setIsPlaying(false);
    }
  }, [getPathInfo]);

  // 开始动画
  const startAnimation = useCallback(() => {
    // 重置状态
    const pathInfo = getPathInfo();
    if (pathInfo) {
      const initialPos = pathInfo.getPointAt(0);
      setCurrentPosition(initialPos);
      setCurrentAngle(pathInfo.getTangentAt(0));
    }
    
    setCurrentProgress(0);
    setTrail([]);
    setIsPlaying(true);
    setHasStarted(true);
    startTimeRef.current = null;
    lastProgressRef.current = 0;
    
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }
    
    animationRef.current = requestAnimationFrame(animate);
  }, [animate, getPathInfo]);

  // 重播动画
  const replayAnimation = useCallback(() => {
    startAnimation();
  }, [startAnimation]);

  // 组件卸载时清理动画
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // 计算拖尾点的透明度和大小
  const getTrailStyle = (index, total) => {
    const progress = index / total;
    const opacity = progress * 0.8; // 从透明到不透明
    const scale = 0.3 + progress * 0.7; // 从小变大
    return { opacity, scale };
  };

  return (
    <div className="app-container">
      <h1 className="title">路径运动动画</h1>
      
      <div className="svg-container">
        <svg viewBox="0 0 800 600" className="animation-svg">
          {/* 定义渐变用于拖尾 */}
          <defs>
            <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#4CAF50" />
              <stop offset="50%" stopColor="#2196F3" />
              <stop offset="100%" stopColor="#9C27B0" />
            </linearGradient>
            <radialGradient id="dotGradient" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF6B6B" />
              <stop offset="100%" stopColor="#FF5252" />
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          
          {/* 路径 */}
          <path
            ref={pathRef}
            d={PATH_DATA}
            fill="none"
            stroke="url(#pathGradient)"
            strokeWidth={ANIMATION_CONFIG.strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="path"
          />
          
          {/* 路径起点和终点标记 */}
          <circle cx="100" cy="300" r="6" fill="#4CAF50" opacity="0.7" />
          <circle cx="700" cy="300" r="6" fill="#9C27B0" opacity="0.7" />
          
          {/* 拖尾效果 */}
          {trail.map((point, index) => {
            const { opacity, scale } = getTrailStyle(index, trail.length);
            const radius = ANIMATION_CONFIG.dotRadius * scale;
            return (
              <circle
                key={index}
                cx={point.position.x}
                cy={point.position.y}
                r={radius}
                fill="#FF6B6B"
                opacity={opacity}
                className="trail-dot"
              />
            );
          })}
          
          {/* 当前小圆点 */}
          <g transform={`translate(${currentPosition.x}, ${currentPosition.y}) rotate(${currentAngle})`}>
            {/* 方向箭头 */}
            <polygon
              points={`${ANIMATION_CONFIG.dotRadius + 5},0 ${ANIMATION_CONFIG.dotRadius - 2},-5 ${ANIMATION_CONFIG.dotRadius - 2},5`}
              fill="#fff"
              filter="url(#glow)"
              className="arrow"
            />
            
            {/* 主体圆点 */}
            <circle
              cx={0}
              cy={0}
              r={ANIMATION_CONFIG.dotRadius}
              fill="url(#dotGradient)"
              filter="url(#glow)"
              className="main-dot"
            />
            
            {/* 内部高光 */}
            <circle
              cx={-3}
              cy={-3}
              r={3}
              fill="#fff"
              opacity="0.6"
              className="dot-highlight"
            />
          </g>
        </svg>
      </div>
      
      {/* 控制按钮 */}
      <div className="controls">
        {!hasStarted ? (
          <button
            className="btn btn-start"
            onClick={startAnimation}
            disabled={isPlaying}
          >
            开始动画
          </button>
        ) : (
          <button
            className="btn btn-replay"
            onClick={replayAnimation}
            disabled={isPlaying}
          >
            重播动画
          </button>
        )}
      </div>
      
      {/* 进度显示 */}
      {hasStarted && (
        <div className="progress-container">
          <div className="progress-bar">
            <div
              className="progress-fill"
              style={{ width: `${currentProgress * 100}%` }}
            />
          </div>
          <p className="progress-text">
            进度: {Math.round(currentProgress * 100)}%
          </p>
        </div>
      )}
      
      {/* 说明文字 */}
      <div className="instructions">
        <p>点击"开始动画"按钮，观察小圆点沿路径运动</p>
        <p>运动方向会跟随路径切线自动旋转，并留下短暂拖尾</p>
      </div>
    </div>
  );
}

export default App;
