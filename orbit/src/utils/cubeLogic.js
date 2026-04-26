export const COLORS = {
  WHITE: '#FFFFFF',
  YELLOW: '#FFFF00',
  GREEN: '#00FF00',
  BLUE: '#0000FF',
  RED: '#FF0000',
  ORANGE: '#FFA500'
};

export const FACE_NAMES = ['U', 'D', 'F', 'B', 'L', 'R'];

export const createSolvedCube = () => {
  const cube = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        const cubie = {
          position: { x, y, z },
          orientation: { x: 0, y: 0, z: 0 },
          colors: {}
        };
        
        if (x === 1) cubie.colors.R = COLORS.RED;
        if (x === -1) cubie.colors.L = COLORS.ORANGE;
        if (y === 1) cubie.colors.U = COLORS.WHITE;
        if (y === -1) cubie.colors.D = COLORS.YELLOW;
        if (z === 1) cubie.colors.F = COLORS.GREEN;
        if (z === -1) cubie.colors.B = COLORS.BLUE;
        
        cube.push(cubie);
      }
    }
  }
  return cube;
};

const rotateFace = (face, direction) => {
  const faceMap = {
    U: ['U', 'R', 'F', 'L', 'B', 'D'],
    D: ['D', 'R', 'B', 'L', 'F', 'U'],
    F: ['F', 'U', 'R', 'D', 'L', 'B'],
    B: ['B', 'U', 'L', 'D', 'R', 'F'],
    L: ['L', 'U', 'B', 'D', 'F', 'R'],
    R: ['R', 'U', 'F', 'D', 'B', 'L']
  };
  
  const cycle = faceMap[face];
  const rotations = direction === 1 ? 1 : 3;
  
  return (colors) => {
    const newColors = {};
    for (let i = 0; i < cycle.length; i++) {
      const newIndex = (i + rotations) % cycle.length;
      if (colors[cycle[i]]) {
        newColors[cycle[newIndex]] = colors[cycle[i]];
      }
    }
    return newColors;
  };
};

export const rotateLayer = (cube, layer, direction) => {
  const newCube = JSON.parse(JSON.stringify(cube));
  const rotateFn = rotateFace(layer.face, direction);
  
  newCube.forEach(cubie => {
    const { position } = cubie;
    let isInLayer = false;
    
    switch (layer.face) {
      case 'U':
        isInLayer = position.y === layer.index;
        if (isInLayer) {
          const temp = position.x;
          if (direction === 1) {
            cubie.position.x = position.z;
            cubie.position.z = -temp;
          } else {
            cubie.position.x = -position.z;
            cubie.position.z = temp;
          }
        }
        break;
      case 'D':
        isInLayer = position.y === -layer.index;
        if (isInLayer) {
          const temp = position.x;
          if (direction === 1) {
            cubie.position.x = -position.z;
            cubie.position.z = temp;
          } else {
            cubie.position.x = position.z;
            cubie.position.z = -temp;
          }
        }
        break;
      case 'F':
        isInLayer = position.z === layer.index;
        if (isInLayer) {
          const temp = position.x;
          if (direction === 1) {
            cubie.position.x = -position.y;
            cubie.position.y = temp;
          } else {
            cubie.position.x = position.y;
            cubie.position.y = -temp;
          }
        }
        break;
      case 'B':
        isInLayer = position.z === -layer.index;
        if (isInLayer) {
          const temp = position.x;
          if (direction === 1) {
            cubie.position.x = position.y;
            cubie.position.y = -temp;
          } else {
            cubie.position.x = -position.y;
            cubie.position.y = temp;
          }
        }
        break;
      case 'R':
        isInLayer = position.x === layer.index;
        if (isInLayer) {
          const temp = position.y;
          if (direction === 1) {
            cubie.position.y = -position.z;
            cubie.position.z = temp;
          } else {
            cubie.position.y = position.z;
            cubie.position.z = -temp;
          }
        }
        break;
      case 'L':
        isInLayer = position.x === -layer.index;
        if (isInLayer) {
          const temp = position.y;
          if (direction === 1) {
            cubie.position.y = position.z;
            cubie.position.z = -temp;
          } else {
            cubie.position.y = -position.z;
            cubie.position.z = temp;
          }
        }
        break;
    }
    
    if (isInLayer) {
      cubie.colors = rotateFn(cubie.colors);
    }
  });
  
  return newCube;
};

export const generateScrambleMoves = (count = 20) => {
  const moves = [];
  const faces = ['U', 'D', 'F', 'B', 'L', 'R'];
  let lastFace = null;
  let secondLastFace = null;
  
  for (let i = 0; i < count; i++) {
    let face;
    do {
      face = faces[Math.floor(Math.random() * faces.length)];
    } while (face === lastFace || (face === secondLastFace && isOppositeFace(face, lastFace)));
    
    const direction = Math.random() > 0.5 ? 1 : -1;
    
    moves.push({
      layer: { face, index: 1 },
      direction,
      moveName: face + (direction === -1 ? "'" : '')
    });
    
    secondLastFace = lastFace;
    lastFace = face;
  }
  
  return moves;
};

const isOppositeFace = (face1, face2) => {
  const opposites = {
    'U': 'D', 'D': 'U',
    'F': 'B', 'B': 'F',
    'L': 'R', 'R': 'L'
  };
  return opposites[face1] === face2;
};

export const invertMove = (move) => {
  return {
    ...move,
    direction: -move.direction,
    moveName: move.moveName.includes("'") ? move.moveName.replace("'", '') : move.moveName + "'"
  };
};

export const isSolved = (cube) => {
  const faces = {
    U: [], D: [], F: [], B: [], L: [], R: []
  };
  
  cube.forEach(cubie => {
    Object.keys(cubie.colors).forEach(face => {
      faces[face].push(cubie.colors[face]);
    });
  });
  
  for (const face in faces) {
    if (faces[face].length > 0) {
      const firstColor = faces[face][0];
      if (!faces[face].every(color => color === firstColor)) {
        return false;
      }
    }
  }
  
  return true;
};
