// 元素分类及其颜色映射
export const elementTypes = {
  alkaliMetal: {
    name: '碱金属',
    color: '#FF6B6B',
    bgColor: '#FFE6E6'
  },
  alkalineEarthMetal: {
    name: '碱土金属',
    color: '#FFA07A',
    bgColor: '#FFF0E6'
  },
  transitionMetal: {
    name: '过渡金属',
    color: '#FFD93D',
    bgColor: '#FFFBE6'
  },
  postTransitionMetal: {
    name: '主族金属',
    color: '#6BCB77',
    bgColor: '#E6FFE9'
  },
  metalloid: {
    name: '类金属',
    color: '#4D96FF',
    bgColor: '#E6F2FF'
  },
  nonmetal: {
    name: '非金属',
    color: '#9B59B6',
    bgColor: '#F5E6FF'
  },
  halogen: {
    name: '卤素',
    color: '#E74C3C',
    bgColor: '#FFE6E6'
  },
  nobleGas: {
    name: '稀有气体',
    color: '#3498DB',
    bgColor: '#E6F2FF'
  },
  lanthanide: {
    name: '镧系元素',
    color: '#1ABC9C',
    bgColor: '#E6FFFA'
  },
  actinide: {
    name: '锕系元素',
    color: '#F39C12',
    bgColor: '#FFF8E6'
  },
  unknown: {
    name: '未知属性',
    color: '#95A5A6',
    bgColor: '#F4F6F6'
  }
}

// 元素数据
export const elements = [
  // 第一周期
  { atomicNumber: 1, symbol: 'H', name: '氢', type: 'nonmetal', period: 1, group: 1, mass: '1.008', electronConfig: '1s¹', description: '宇宙中最丰富的元素' },
  { atomicNumber: 2, symbol: 'He', name: '氦', type: 'nobleGas', period: 1, group: 18, mass: '4.003', electronConfig: '1s²', description: '第二轻的元素，稀有气体' },
  
  // 第二周期
  { atomicNumber: 3, symbol: 'Li', name: '锂', type: 'alkaliMetal', period: 2, group: 1, mass: '6.941', electronConfig: '[He] 2s¹', description: '最轻的金属元素' },
  { atomicNumber: 4, symbol: 'Be', name: '铍', type: 'alkalineEarthMetal', period: 2, group: 2, mass: '9.012', electronConfig: '[He] 2s²', description: '轻而坚硬的金属' },
  { atomicNumber: 5, symbol: 'B', name: '硼', type: 'metalloid', period: 2, group: 13, mass: '10.81', electronConfig: '[He] 2s² 2p¹', description: '半金属元素，用于硼硅酸盐玻璃' },
  { atomicNumber: 6, symbol: 'C', name: '碳', type: 'nonmetal', period: 2, group: 14, mass: '12.01', electronConfig: '[He] 2s² 2p²', description: '有机化合物的基础元素' },
  { atomicNumber: 7, symbol: 'N', name: '氮', type: 'nonmetal', period: 2, group: 15, mass: '14.01', electronConfig: '[He] 2s² 2p³', description: '空气中最丰富的元素' },
  { atomicNumber: 8, symbol: 'O', name: '氧', type: 'nonmetal', period: 2, group: 16, mass: '16.00', electronConfig: '[He] 2s² 2p⁴', description: '支持燃烧和呼吸的气体' },
  { atomicNumber: 9, symbol: 'F', name: '氟', type: 'halogen', period: 2, group: 17, mass: '19.00', electronConfig: '[He] 2s² 2p⁵', description: '最活泼的非金属元素' },
  { atomicNumber: 10, symbol: 'Ne', name: '氖', type: 'nobleGas', period: 2, group: 18, mass: '20.18', electronConfig: '[He] 2s² 2p⁶', description: '用于霓虹灯的惰性气体' },
  
  // 第三周期
  { atomicNumber: 11, symbol: 'Na', name: '钠', type: 'alkaliMetal', period: 3, group: 1, mass: '22.99', electronConfig: '[Ne] 3s¹', description: '活泼金属，食盐的主要成分' },
  { atomicNumber: 12, symbol: 'Mg', name: '镁', type: 'alkalineEarthMetal', period: 3, group: 2, mass: '24.31', electronConfig: '[Ne] 3s²', description: '轻金属，用于合金' },
  { atomicNumber: 13, symbol: 'Al', name: '铝', type: 'postTransitionMetal', period: 3, group: 13, mass: '26.98', electronConfig: '[Ne] 3s² 3p¹', description: '地壳中最丰富的金属' },
  { atomicNumber: 14, symbol: 'Si', name: '硅', type: 'metalloid', period: 3, group: 14, mass: '28.09', electronConfig: '[Ne] 3s² 3p²', description: '半导体工业的基础' },
  { atomicNumber: 15, symbol: 'P', name: '磷', type: 'nonmetal', period: 3, group: 15, mass: '30.97', electronConfig: '[Ne] 3s² 3p³', description: '存在于DNA和骨骼中' },
  { atomicNumber: 16, symbol: 'S', name: '硫', type: 'nonmetal', period: 3, group: 16, mass: '32.07', electronConfig: '[Ne] 3s² 3p⁴', description: '黄色非金属元素' },
  { atomicNumber: 17, symbol: 'Cl', name: '氯', type: 'halogen', period: 3, group: 17, mass: '35.45', electronConfig: '[Ne] 3s² 3p⁵', description: '有毒气体，用于消毒' },
  { atomicNumber: 18, symbol: 'Ar', name: '氩', type: 'nobleGas', period: 3, group: 18, mass: '39.95', electronConfig: '[Ne] 3s² 3p⁶', description: '空气中第三丰富的气体' },
  
  // 第四周期
  { atomicNumber: 19, symbol: 'K', name: '钾', type: 'alkaliMetal', period: 4, group: 1, mass: '39.10', electronConfig: '[Ar] 4s¹', description: '植物必需的营养元素' },
  { atomicNumber: 20, symbol: 'Ca', name: '钙', type: 'alkalineEarthMetal', period: 4, group: 2, mass: '40.08', electronConfig: '[Ar] 4s²', description: '骨骼和牙齿的主要成分' },
  { atomicNumber: 21, symbol: 'Sc', name: '钪', type: 'transitionMetal', period: 4, group: 3, mass: '44.96', electronConfig: '[Ar] 3d¹ 4s²', description: '轻过渡金属，用于合金' },
  { atomicNumber: 22, symbol: 'Ti', name: '钛', type: 'transitionMetal', period: 4, group: 4, mass: '47.87', electronConfig: '[Ar] 3d² 4s²', description: '高强度低重量金属' },
  { atomicNumber: 23, symbol: 'V', name: '钒', type: 'transitionMetal', period: 4, group: 5, mass: '50.94', electronConfig: '[Ar] 3d³ 4s²', description: '用于钢的硬化' },
  { atomicNumber: 24, symbol: 'Cr', name: '铬', type: 'transitionMetal', period: 4, group: 6, mass: '52.00', electronConfig: '[Ar] 3d⁵ 4s¹', description: '用于不锈钢和镀铬' },
  { atomicNumber: 25, symbol: 'Mn', name: '锰', type: 'transitionMetal', period: 4, group: 7, mass: '54.94', electronConfig: '[Ar] 3d⁵ 4s²', description: '用于钢的脱氧和脱硫' },
  { atomicNumber: 26, symbol: 'Fe', name: '铁', type: 'transitionMetal', period: 4, group: 8, mass: '55.85', electronConfig: '[Ar] 3d⁶ 4s²', description: '最常用的金属，钢的主要成分' },
  { atomicNumber: 27, symbol: 'Co', name: '钴', type: 'transitionMetal', period: 4, group: 9, mass: '58.93', electronConfig: '[Ar] 3d⁷ 4s²', description: '用于磁铁和合金' },
  { atomicNumber: 28, symbol: 'Ni', name: '镍', type: 'transitionMetal', period: 4, group: 10, mass: '58.69', electronConfig: '[Ar] 3d⁸ 4s²', description: '用于不锈钢和电池' },
  { atomicNumber: 29, symbol: 'Cu', name: '铜', type: 'transitionMetal', period: 4, group: 11, mass: '63.55', electronConfig: '[Ar] 3d¹⁰ 4s¹', description: '良好的导电和导热金属' },
  { atomicNumber: 30, symbol: 'Zn', name: '锌', type: 'transitionMetal', period: 4, group: 12, mass: '65.38', electronConfig: '[Ar] 3d¹⁰ 4s²', description: '用于镀锌和合金' },
  { atomicNumber: 31, symbol: 'Ga', name: '镓', type: 'postTransitionMetal', period: 4, group: 13, mass: '69.72', electronConfig: '[Ar] 3d¹⁰ 4s² 4p¹', description: '低熔点金属，用于半导体' },
  { atomicNumber: 32, symbol: 'Ge', name: '锗', type: 'metalloid', period: 4, group: 14, mass: '72.63', electronConfig: '[Ar] 3d¹⁰ 4s² 4p²', description: '重要的半导体材料' },
  { atomicNumber: 33, symbol: 'As', name: '砷', type: 'metalloid', period: 4, group: 15, mass: '74.92', electronConfig: '[Ar] 3d¹⁰ 4s² 4p³', description: '有毒的半金属元素' },
  { atomicNumber: 34, symbol: 'Se', name: '硒', type: 'nonmetal', period: 4, group: 16, mass: '78.97', electronConfig: '[Ar] 3d¹⁰ 4s² 4p⁴', description: '用于光伏电池和玻璃' },
  { atomicNumber: 35, symbol: 'Br', name: '溴', type: 'halogen', period: 4, group: 17, mass: '79.90', electronConfig: '[Ar] 3d¹⁰ 4s² 4p⁵', description: '室温下为液态的非金属' },
  { atomicNumber: 36, symbol: 'Kr', name: '氪', type: 'nobleGas', period: 4, group: 18, mass: '83.80', electronConfig: '[Ar] 3d¹⁰ 4s² 4p⁶', description: '用于闪光灯的惰性气体' },
  
  // 第五周期
  { atomicNumber: 37, symbol: 'Rb', name: '铷', type: 'alkaliMetal', period: 5, group: 1, mass: '85.47', electronConfig: '[Kr] 5s¹', description: '活泼碱金属，用于真空电子管' },
  { atomicNumber: 38, symbol: 'Sr', name: '锶', type: 'alkalineEarthMetal', period: 5, group: 2, mass: '87.62', electronConfig: '[Kr] 5s²', description: '用于烟花和荧光材料' },
  { atomicNumber: 39, symbol: 'Y', name: '钇', type: 'transitionMetal', period: 5, group: 3, mass: '88.91', electronConfig: '[Kr] 4d¹ 5s²', description: '用于LED和激光材料' },
  { atomicNumber: 40, symbol: 'Zr', name: '锆', type: 'transitionMetal', period: 5, group: 4, mass: '91.22', electronConfig: '[Kr] 4d² 5s²', description: '用于核反应堆和合金' },
  { atomicNumber: 41, symbol: 'Nb', name: '铌', type: 'transitionMetal', period: 5, group: 5, mass: '92.91', electronConfig: '[Kr] 4d⁴ 5s¹', description: '用于高温合金和超导' },
  { atomicNumber: 42, symbol: 'Mo', name: '钼', type: 'transitionMetal', period: 5, group: 6, mass: '95.95', electronConfig: '[Kr] 4d⁵ 5s¹', description: '用于高强度钢' },
  { atomicNumber: 43, symbol: 'Tc', name: '锝', type: 'transitionMetal', period: 5, group: 7, mass: '[98]', electronConfig: '[Kr] 4d⁵ 5s²', description: '第一个人工合成的元素' },
  { atomicNumber: 44, symbol: 'Ru', name: '钌', type: 'transitionMetal', period: 5, group: 8, mass: '101.1', electronConfig: '[Kr] 4d⁷ 5s¹', description: '用于催化剂和合金' },
  { atomicNumber: 45, symbol: 'Rh', name: '铑', type: 'transitionMetal', period: 5, group: 9, mass: '102.9', electronConfig: '[Kr] 4d⁸ 5s¹', description: '用于催化转换器和首饰' },
  { atomicNumber: 46, symbol: 'Pd', name: '钯', type: 'transitionMetal', period: 5, group: 10, mass: '106.4', electronConfig: '[Kr] 4d¹⁰', description: '用于催化转换器和首饰' },
  { atomicNumber: 47, symbol: 'Ag', name: '银', type: 'transitionMetal', period: 5, group: 11, mass: '107.9', electronConfig: '[Kr] 4d¹⁰ 5s¹', description: '贵金属，良好的导电体' },
  { atomicNumber: 48, symbol: 'Cd', name: '镉', type: 'transitionMetal', period: 5, group: 12, mass: '112.4', electronConfig: '[Kr] 4d¹⁰ 5s²', description: '用于电池和电镀' },
  { atomicNumber: 49, symbol: 'In', name: '铟', type: 'postTransitionMetal', period: 5, group: 13, mass: '114.8', electronConfig: '[Kr] 4d¹⁰ 5s² 5p¹', description: '用于液晶显示器' },
  { atomicNumber: 50, symbol: 'Sn', name: '锡', type: 'postTransitionMetal', period: 5, group: 14, mass: '118.7', electronConfig: '[Kr] 4d¹⁰ 5s² 5p²', description: '用于焊料和涂层' },
  { atomicNumber: 51, symbol: 'Sb', name: '锑', type: 'metalloid', period: 5, group: 15, mass: '121.8', electronConfig: '[Kr] 4d¹⁰ 5s² 5p³', description: '用于阻燃剂和合金' },
  { atomicNumber: 52, symbol: 'Te', name: '碲', type: 'metalloid', period: 5, group: 16, mass: '127.6', electronConfig: '[Kr] 4d¹⁰ 5s² 5p⁴', description: '用于合金和半导体' },
  { atomicNumber: 53, symbol: 'I', name: '碘', type: 'halogen', period: 5, group: 17, mass: '126.9', electronConfig: '[Kr] 4d¹⁰ 5s² 5p⁵', description: '人体必需的微量元素' },
  { atomicNumber: 54, symbol: 'Xe', name: '氙', type: 'nobleGas', period: 5, group: 18, mass: '131.3', electronConfig: '[Kr] 4d¹⁰ 5s² 5p⁶', description: '用于闪光灯和麻醉剂' },
  
  // 第六周期
  { atomicNumber: 55, symbol: 'Cs', name: '铯', type: 'alkaliMetal', period: 6, group: 1, mass: '132.9', electronConfig: '[Xe] 6s¹', description: '最活泼的碱金属，用于原子钟' },
  { atomicNumber: 56, symbol: 'Ba', name: '钡', type: 'alkalineEarthMetal', period: 6, group: 2, mass: '137.3', electronConfig: '[Xe] 6s²', description: '用于医疗造影和烟火' },
  
  // 镧系元素
  { atomicNumber: 57, symbol: 'La', name: '镧', type: 'lanthanide', period: 6, group: 3, mass: '138.9', electronConfig: '[Xe] 5d¹ 6s²', description: '用于相机镜头和电池' },
  { atomicNumber: 58, symbol: 'Ce', name: '铈', type: 'lanthanide', period: 6, group: 3, mass: '140.1', electronConfig: '[Xe] 4f¹ 5d¹ 6s²', description: '用于打火机和催化剂' },
  { atomicNumber: 59, symbol: 'Pr', name: '镨', type: 'lanthanide', period: 6, group: 3, mass: '140.9', electronConfig: '[Xe] 4f³ 6s²', description: '用于磁铁和玻璃' },
  { atomicNumber: 60, symbol: 'Nd', name: '钕', type: 'lanthanide', period: 6, group: 3, mass: '144.2', electronConfig: '[Xe] 4f⁴ 6s²', description: '用于强磁铁' },
  { atomicNumber: 61, symbol: 'Pm', name: '钷', type: 'lanthanide', period: 6, group: 3, mass: '[145]', electronConfig: '[Xe] 4f⁵ 6s²', description: '放射性元素，用于发光材料' },
  { atomicNumber: 62, symbol: 'Sm', name: '钐', type: 'lanthanide', period: 6, group: 3, mass: '150.4', electronConfig: '[Xe] 4f⁶ 6s²', description: '用于磁铁和核反应堆' },
  { atomicNumber: 63, symbol: 'Eu', name: '铕', type: 'lanthanide', period: 6, group: 3, mass: '152.0', electronConfig: '[Xe] 4f⁷ 6s²', description: '用于荧光材料' },
  { atomicNumber: 64, symbol: 'Gd', name: '钆', type: 'lanthanide', period: 6, group: 3, mass: '157.3', electronConfig: '[Xe] 4f⁷ 5d¹ 6s²', description: '用于MRI造影剂' },
  { atomicNumber: 65, symbol: 'Tb', name: '铽', type: 'lanthanide', period: 6, group: 3, mass: '158.9', electronConfig: '[Xe] 4f⁹ 6s²', description: '用于荧光材料' },
  { atomicNumber: 66, symbol: 'Dy', name: '镝', type: 'lanthanide', period: 6, group: 3, mass: '162.5', electronConfig: '[Xe] 4f¹⁰ 6s²', description: '用于磁铁和激光' },
  { atomicNumber: 67, symbol: 'Ho', name: '钬', type: 'lanthanide', period: 6, group: 3, mass: '164.9', electronConfig: '[Xe] 4f¹¹ 6s²', description: '用于激光和核反应堆' },
  { atomicNumber: 68, symbol: 'Er', name: '铒', type: 'lanthanide', period: 6, group: 3, mass: '167.3', electronConfig: '[Xe] 4f¹² 6s²', description: '用于激光和光纤' },
  { atomicNumber: 69, symbol: 'Tm', name: '铥', type: 'lanthanide', period: 6, group: 3, mass: '168.9', electronConfig: '[Xe] 4f¹³ 6s²', description: '用于激光和金属卤素灯' },
  { atomicNumber: 70, symbol: 'Yb', name: '镱', type: 'lanthanide', period: 6, group: 3, mass: '173.0', electronConfig: '[Xe] 4f¹⁴ 6s²', description: '用于激光和不锈钢' },
  { atomicNumber: 71, symbol: 'Lu', name: '镥', type: 'lanthanide', period: 6, group: 3, mass: '175.0', electronConfig: '[Xe] 4f¹⁴ 5d¹ 6s²', description: '用于PET扫描探测器' },
  
  // 第六周期其他元素
  { atomicNumber: 72, symbol: 'Hf', name: '铪', type: 'transitionMetal', period: 6, group: 4, mass: '178.5', electronConfig: '[Xe] 4f¹⁴ 5d² 6s²', description: '用于核反应堆控制棒' },
  { atomicNumber: 73, symbol: 'Ta', name: '钽', type: 'transitionMetal', period: 6, group: 5, mass: '180.9', electronConfig: '[Xe] 4f¹⁴ 5d³ 6s²', description: '用于电子元件和医疗设备' },
  { atomicNumber: 74, symbol: 'W', name: '钨', type: 'transitionMetal', period: 6, group: 6, mass: '183.8', electronConfig: '[Xe] 4f¹⁴ 5d⁴ 6s²', description: '熔点最高的金属，用于灯丝' },
  { atomicNumber: 75, symbol: 'Re', name: '铼', type: 'transitionMetal', period: 6, group: 7, mass: '186.2', electronConfig: '[Xe] 4f¹⁴ 5d⁵ 6s²', description: '用于高温合金' },
  { atomicNumber: 76, symbol: 'Os', name: '锇', type: 'transitionMetal', period: 6, group: 8, mass: '190.2', electronConfig: '[Xe] 4f¹⁴ 5d⁶ 6s²', description: '密度最大的元素' },
  { atomicNumber: 77, symbol: 'Ir', name: '铱', type: 'transitionMetal', period: 6, group: 9, mass: '192.2', electronConfig: '[Xe] 4f¹⁴ 5d⁷ 6s²', description: '用于火花塞和标准千克原器' },
  { atomicNumber: 78, symbol: 'Pt', name: '铂', type: 'transitionMetal', period: 6, group: 10, mass: '195.1', electronConfig: '[Xe] 4f¹⁴ 5d⁹ 6s¹', description: '贵金属，用于催化剂和首饰' },
  { atomicNumber: 79, symbol: 'Au', name: '金', type: 'transitionMetal', period: 6, group: 11, mass: '197.0', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', description: '贵金属，货币和首饰' },
  { atomicNumber: 80, symbol: 'Hg', name: '汞', type: 'transitionMetal', period: 6, group: 12, mass: '200.6', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s²', description: '室温下液态的金属，有毒' },
  { atomicNumber: 81, symbol: 'Tl', name: '铊', type: 'postTransitionMetal', period: 6, group: 13, mass: '204.4', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹', description: '有毒金属，用于电子元件' },
  { atomicNumber: 82, symbol: 'Pb', name: '铅', type: 'postTransitionMetal', period: 6, group: 14, mass: '207.2', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', description: '重金属，有毒，用于电池' },
  { atomicNumber: 83, symbol: 'Bi', name: '铋', type: 'postTransitionMetal', period: 6, group: 15, mass: '209.0', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³', description: '低毒性重金属，用于药物' },
  { atomicNumber: 84, symbol: 'Po', name: '钋', type: 'metalloid', period: 6, group: 16, mass: '[209]', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴', description: '放射性元素，居里夫人发现' },
  { atomicNumber: 85, symbol: 'At', name: '砹', type: 'halogen', period: 6, group: 17, mass: '[210]', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵', description: '放射性卤素，非常稀有' },
  { atomicNumber: 86, symbol: 'Rn', name: '氡', type: 'nobleGas', period: 6, group: 18, mass: '[222]', electronConfig: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶', description: '放射性惰性气体，健康危害' },
  
  // 第七周期
  { atomicNumber: 87, symbol: 'Fr', name: '钫', type: 'alkaliMetal', period: 7, group: 1, mass: '[223]', electronConfig: '[Rn] 7s¹', description: '极其稀有的放射性碱金属' },
  { atomicNumber: 88, symbol: 'Ra', name: '镭', type: 'alkalineEarthMetal', period: 7, group: 2, mass: '[226]', electronConfig: '[Rn] 7s²', description: '放射性元素，居里夫人发现' },
  
  // 锕系元素
  { atomicNumber: 89, symbol: 'Ac', name: '锕', type: 'actinide', period: 7, group: 3, mass: '[227]', electronConfig: '[Rn] 6d¹ 7s²', description: '放射性元素，用于中子源' },
  { atomicNumber: 90, symbol: 'Th', name: '钍', type: 'actinide', period: 7, group: 3, mass: '232.0', electronConfig: '[Rn] 6d² 7s²', description: '潜在的核燃料' },
  { atomicNumber: 91, symbol: 'Pa', name: '镤', type: 'actinide', period: 7, group: 3, mass: '231.0', electronConfig: '[Rn] 5f² 6d¹ 7s²', description: '放射性元素，铀衰变产物' },
  { atomicNumber: 92, symbol: 'U', name: '铀', type: 'actinide', period: 7, group: 3, mass: '238.0', electronConfig: '[Rn] 5f³ 6d¹ 7s²', description: '核燃料，核武器材料' },
  { atomicNumber: 93, symbol: 'Np', name: '镎', type: 'actinide', period: 7, group: 3, mass: '[237]', electronConfig: '[Rn] 5f⁴ 6d¹ 7s²', description: '第一个超铀元素' },
  { atomicNumber: 94, symbol: 'Pu', name: '钚', type: 'actinide', period: 7, group: 3, mass: '[244]', electronConfig: '[Rn] 5f⁶ 7s²', description: '核燃料，核武器材料' },
  { atomicNumber: 95, symbol: 'Am', name: '镅', type: 'actinide', period: 7, group: 3, mass: '[243]', electronConfig: '[Rn] 5f⁷ 7s²', description: '用于烟雾探测器' },
  { atomicNumber: 96, symbol: 'Cm', name: '锔', type: 'actinide', period: 7, group: 3, mass: '[247]', electronConfig: '[Rn] 5f⁷ 6d¹ 7s²', description: '用于放射性同位素热电发生器' },
  { atomicNumber: 97, symbol: 'Bk', name: '锫', type: 'actinide', period: 7, group: 3, mass: '[247]', electronConfig: '[Rn] 5f⁹ 7s²', description: '人工合成的放射性元素' },
  { atomicNumber: 98, symbol: 'Cf', name: '锎', type: 'actinide', period: 7, group: 3, mass: '[251]', electronConfig: '[Rn] 5f¹⁰ 7s²', description: '最强的中子源之一' },
  { atomicNumber: 99, symbol: 'Es', name: '锿', type: 'actinide', period: 7, group: 3, mass: '[252]', electronConfig: '[Rn] 5f¹¹ 7s²', description: '人工合成的放射性元素' },
  { atomicNumber: 100, symbol: 'Fm', name: '镄', type: 'actinide', period: 7, group: 3, mass: '[257]', electronConfig: '[Rn] 5f¹² 7s²', description: '人工合成的放射性元素' },
  { atomicNumber: 101, symbol: 'Md', name: '钔', type: 'actinide', period: 7, group: 3, mass: '[258]', electronConfig: '[Rn] 5f¹³ 7s²', description: '人工合成的放射性元素' },
  { atomicNumber: 102, symbol: 'No', name: '锘', type: 'actinide', period: 7, group: 3, mass: '[259]', electronConfig: '[Rn] 5f¹⁴ 7s²', description: '人工合成的放射性元素' },
  { atomicNumber: 103, symbol: 'Lr', name: '铹', type: 'actinide', period: 7, group: 3, mass: '[266]', electronConfig: '[Rn] 5f¹⁴ 7s² 7p¹', description: '人工合成的放射性元素' },
  
  // 第七周期其他元素（超重元素）
  { atomicNumber: 104, symbol: 'Rf', name: '𬬻', type: 'transitionMetal', period: 7, group: 4, mass: '[267]', electronConfig: '[Rn] 5f¹⁴ 6d² 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 105, symbol: 'Db', name: '𬭊', type: 'transitionMetal', period: 7, group: 5, mass: '[268]', electronConfig: '[Rn] 5f¹⁴ 6d³ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 106, symbol: 'Sg', name: '𬭳', type: 'transitionMetal', period: 7, group: 6, mass: '[269]', electronConfig: '[Rn] 5f¹⁴ 6d⁴ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 107, symbol: 'Bh', name: '𬭛', type: 'transitionMetal', period: 7, group: 7, mass: '[270]', electronConfig: '[Rn] 5f¹⁴ 6d⁵ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 108, symbol: 'Hs', name: '𬭶', type: 'transitionMetal', period: 7, group: 8, mass: '[277]', electronConfig: '[Rn] 5f¹⁴ 6d⁶ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 109, symbol: 'Mt', name: '鿏', type: 'transitionMetal', period: 7, group: 9, mass: '[278]', electronConfig: '[Rn] 5f¹⁴ 6d⁷ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 110, symbol: 'Ds', name: '𫟼', type: 'transitionMetal', period: 7, group: 10, mass: '[281]', electronConfig: '[Rn] 5f¹⁴ 6d⁸ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 111, symbol: 'Rg', name: '𬬭', type: 'transitionMetal', period: 7, group: 11, mass: '[282]', electronConfig: '[Rn] 5f¹⁴ 6d⁹ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 112, symbol: 'Cn', name: '鿔', type: 'transitionMetal', period: 7, group: 12, mass: '[285]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s²', description: '人工合成的超重元素' },
  { atomicNumber: 113, symbol: 'Nh', name: '鿭', type: 'postTransitionMetal', period: 7, group: 13, mass: '[286]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹', description: '人工合成的超重元素' },
  { atomicNumber: 114, symbol: 'Fl', name: '𫓧', type: 'postTransitionMetal', period: 7, group: 14, mass: '[289]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²', description: '人工合成的超重元素' },
  { atomicNumber: 115, symbol: 'Mc', name: '镆', type: 'postTransitionMetal', period: 7, group: 15, mass: '[290]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³', description: '人工合成的超重元素' },
  { atomicNumber: 116, symbol: 'Lv', name: '𫟷', type: 'postTransitionMetal', period: 7, group: 16, mass: '[293]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴', description: '人工合成的超重元素' },
  { atomicNumber: 117, symbol: 'Ts', name: '鿬', type: 'halogen', period: 7, group: 17, mass: '[294]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵', description: '人工合成的超重元素' },
  { atomicNumber: 118, symbol: 'Og', name: '鿫', type: 'nobleGas', period: 7, group: 18, mass: '[294]', electronConfig: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶', description: '人工合成的超重元素' }
]

// 计算元素在周期表中的位置（x, y坐标）
export function getElementPosition(element) {
  let x = element.group - 1;
  let y = element.period - 1;
  
  // 镧系和锕系元素特殊处理
  if (element.type === 'lanthanide') {
    x = element.atomicNumber - 54; // 57-71 对应 x=3 到 x=17
    y = 8;
  } else if (element.type === 'actinide') {
    x = element.atomicNumber - 86; // 89-103 对应 x=3 到 x=17
    y = 9;
  }
  
  return { x, y };
}
