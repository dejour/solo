<template>
  <div class="container">
    <h1 class="title">元素周期表</h1>
    <div class="chart-container" ref="chartRef"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const chartRef = ref(null)
let chart = null

const elementTypes = {
  '碱金属': '#FF6B6B',
  '碱土金属': '#FFD93D',
  '过渡金属': '#6BCB77',
  '其他金属': '#4D96FF',
  '类金属': '#9B59B6',
  '非金属': '#E74C3C',
  '卤素': '#3498DB',
  '稀有气体': '#1ABC9C',
  '镧系元素': '#F39C12',
  '锕系元素': '#95A5A6'
}

const elements = [
  { num: 1, symbol: 'H', name: '氢', type: '非金属', row: 1, col: 1, atomicWeight: 1.008, config: '1s¹' },
  { num: 2, symbol: 'He', name: '氦', type: '稀有气体', row: 1, col: 18, atomicWeight: 4.003, config: '1s²' },
  { num: 3, symbol: 'Li', name: '锂', type: '碱金属', row: 2, col: 1, atomicWeight: 6.941, config: '[He] 2s¹' },
  { num: 4, symbol: 'Be', name: '铍', type: '碱土金属', row: 2, col: 2, atomicWeight: 9.012, config: '[He] 2s²' },
  { num: 5, symbol: 'B', name: '硼', type: '类金属', row: 2, col: 13, atomicWeight: 10.81, config: '[He] 2s² 2p¹' },
  { num: 6, symbol: 'C', name: '碳', type: '非金属', row: 2, col: 14, atomicWeight: 12.01, config: '[He] 2s² 2p²' },
  { num: 7, symbol: 'N', name: '氮', type: '非金属', row: 2, col: 15, atomicWeight: 14.01, config: '[He] 2s² 2p³' },
  { num: 8, symbol: 'O', name: '氧', type: '非金属', row: 2, col: 16, atomicWeight: 16.00, config: '[He] 2s² 2p⁴' },
  { num: 9, symbol: 'F', name: '氟', type: '卤素', row: 2, col: 17, atomicWeight: 19.00, config: '[He] 2s² 2p⁵' },
  { num: 10, symbol: 'Ne', name: '氖', type: '稀有气体', row: 2, col: 18, atomicWeight: 20.18, config: '[He] 2s² 2p⁶' },
  { num: 11, symbol: 'Na', name: '钠', type: '碱金属', row: 3, col: 1, atomicWeight: 22.99, config: '[Ne] 3s¹' },
  { num: 12, symbol: 'Mg', name: '镁', type: '碱土金属', row: 3, col: 2, atomicWeight: 24.31, config: '[Ne] 3s²' },
  { num: 13, symbol: 'Al', name: '铝', type: '其他金属', row: 3, col: 13, atomicWeight: 26.98, config: '[Ne] 3s² 3p¹' },
  { num: 14, symbol: 'Si', name: '硅', type: '类金属', row: 3, col: 14, atomicWeight: 28.09, config: '[Ne] 3s² 3p²' },
  { num: 15, symbol: 'P', name: '磷', type: '非金属', row: 3, col: 15, atomicWeight: 30.97, config: '[Ne] 3s² 3p³' },
  { num: 16, symbol: 'S', name: '硫', type: '非金属', row: 3, col: 16, atomicWeight: 32.07, config: '[Ne] 3s² 3p⁴' },
  { num: 17, symbol: 'Cl', name: '氯', type: '卤素', row: 3, col: 17, atomicWeight: 35.45, config: '[Ne] 3s² 3p⁵' },
  { num: 18, symbol: 'Ar', name: '氩', type: '稀有气体', row: 3, col: 18, atomicWeight: 39.95, config: '[Ne] 3s² 3p⁶' },
  { num: 19, symbol: 'K', name: '钾', type: '碱金属', row: 4, col: 1, atomicWeight: 39.10, config: '[Ar] 4s¹' },
  { num: 20, symbol: 'Ca', name: '钙', type: '碱土金属', row: 4, col: 2, atomicWeight: 40.08, config: '[Ar] 4s²' },
  { num: 21, symbol: 'Sc', name: '钪', type: '过渡金属', row: 4, col: 3, atomicWeight: 44.96, config: '[Ar] 3d¹ 4s²' },
  { num: 22, symbol: 'Ti', name: '钛', type: '过渡金属', row: 4, col: 4, atomicWeight: 47.87, config: '[Ar] 3d² 4s²' },
  { num: 23, symbol: 'V', name: '钒', type: '过渡金属', row: 4, col: 5, atomicWeight: 50.94, config: '[Ar] 3d³ 4s²' },
  { num: 24, symbol: 'Cr', name: '铬', type: '过渡金属', row: 4, col: 6, atomicWeight: 52.00, config: '[Ar] 3d⁵ 4s¹' },
  { num: 25, symbol: 'Mn', name: '锰', type: '过渡金属', row: 4, col: 7, atomicWeight: 54.94, config: '[Ar] 3d⁵ 4s²' },
  { num: 26, symbol: 'Fe', name: '铁', type: '过渡金属', row: 4, col: 8, atomicWeight: 55.85, config: '[Ar] 3d⁶ 4s²' },
  { num: 27, symbol: 'Co', name: '钴', type: '过渡金属', row: 4, col: 9, atomicWeight: 58.93, config: '[Ar] 3d⁷ 4s²' },
  { num: 28, symbol: 'Ni', name: '镍', type: '过渡金属', row: 4, col: 10, atomicWeight: 58.69, config: '[Ar] 3d⁸ 4s²' },
  { num: 29, symbol: 'Cu', name: '铜', type: '过渡金属', row: 4, col: 11, atomicWeight: 63.55, config: '[Ar] 3d¹⁰ 4s¹' },
  { num: 30, symbol: 'Zn', name: '锌', type: '过渡金属', row: 4, col: 12, atomicWeight: 65.38, config: '[Ar] 3d¹⁰ 4s²' },
  { num: 31, symbol: 'Ga', name: '镓', type: '其他金属', row: 4, col: 13, atomicWeight: 69.72, config: '[Ar] 3d¹⁰ 4s² 4p¹' },
  { num: 32, symbol: 'Ge', name: '锗', type: '类金属', row: 4, col: 14, atomicWeight: 72.63, config: '[Ar] 3d¹⁰ 4s² 4p²' },
  { num: 33, symbol: 'As', name: '砷', type: '类金属', row: 4, col: 15, atomicWeight: 74.92, config: '[Ar] 3d¹⁰ 4s² 4p³' },
  { num: 34, symbol: 'Se', name: '硒', type: '非金属', row: 4, col: 16, atomicWeight: 78.97, config: '[Ar] 3d¹⁰ 4s² 4p⁴' },
  { num: 35, symbol: 'Br', name: '溴', type: '卤素', row: 4, col: 17, atomicWeight: 79.90, config: '[Ar] 3d¹⁰ 4s² 4p⁵' },
  { num: 36, symbol: 'Kr', name: '氪', type: '稀有气体', row: 4, col: 18, atomicWeight: 83.80, config: '[Ar] 3d¹⁰ 4s² 4p⁶' },
  { num: 37, symbol: 'Rb', name: '铷', type: '碱金属', row: 5, col: 1, atomicWeight: 85.47, config: '[Kr] 5s¹' },
  { num: 38, symbol: 'Sr', name: '锶', type: '碱土金属', row: 5, col: 2, atomicWeight: 87.62, config: '[Kr] 5s²' },
  { num: 39, symbol: 'Y', name: '钇', type: '过渡金属', row: 5, col: 3, atomicWeight: 88.91, config: '[Kr] 4d¹ 5s²' },
  { num: 40, symbol: 'Zr', name: '锆', type: '过渡金属', row: 5, col: 4, atomicWeight: 91.22, config: '[Kr] 4d² 5s²' },
  { num: 41, symbol: 'Nb', name: '铌', type: '过渡金属', row: 5, col: 5, atomicWeight: 92.91, config: '[Kr] 4d⁴ 5s¹' },
  { num: 42, symbol: 'Mo', name: '钼', type: '过渡金属', row: 5, col: 6, atomicWeight: 95.95, config: '[Kr] 4d⁵ 5s¹' },
  { num: 43, symbol: 'Tc', name: '锝', type: '过渡金属', row: 5, col: 7, atomicWeight: 98.00, config: '[Kr] 4d⁵ 5s²' },
  { num: 44, symbol: 'Ru', name: '钌', type: '过渡金属', row: 5, col: 8, atomicWeight: 101.1, config: '[Kr] 4d⁷ 5s¹' },
  { num: 45, symbol: 'Rh', name: '铑', type: '过渡金属', row: 5, col: 9, atomicWeight: 102.9, config: '[Kr] 4d⁸ 5s¹' },
  { num: 46, symbol: 'Pd', name: '钯', type: '过渡金属', row: 5, col: 10, atomicWeight: 106.4, config: '[Kr] 4d¹⁰' },
  { num: 47, symbol: 'Ag', name: '银', type: '过渡金属', row: 5, col: 11, atomicWeight: 107.9, config: '[Kr] 4d¹⁰ 5s¹' },
  { num: 48, symbol: 'Cd', name: '镉', type: '过渡金属', row: 5, col: 12, atomicWeight: 112.4, config: '[Kr] 4d¹⁰ 5s²' },
  { num: 49, symbol: 'In', name: '铟', type: '其他金属', row: 5, col: 13, atomicWeight: 114.8, config: '[Kr] 4d¹⁰ 5s² 5p¹' },
  { num: 50, symbol: 'Sn', name: '锡', type: '其他金属', row: 5, col: 14, atomicWeight: 118.7, config: '[Kr] 4d¹⁰ 5s² 5p²' },
  { num: 51, symbol: 'Sb', name: '锑', type: '类金属', row: 5, col: 15, atomicWeight: 121.8, config: '[Kr] 4d¹⁰ 5s² 5p³' },
  { num: 52, symbol: 'Te', name: '碲', type: '类金属', row: 5, col: 16, atomicWeight: 127.6, config: '[Kr] 4d¹⁰ 5s² 5p⁴' },
  { num: 53, symbol: 'I', name: '碘', type: '卤素', row: 5, col: 17, atomicWeight: 126.9, config: '[Kr] 4d¹⁰ 5s² 5p⁵' },
  { num: 54, symbol: 'Xe', name: '氙', type: '稀有气体', row: 5, col: 18, atomicWeight: 131.3, config: '[Kr] 4d¹⁰ 5s² 5p⁶' },
  { num: 55, symbol: 'Cs', name: '铯', type: '碱金属', row: 6, col: 1, atomicWeight: 132.9, config: '[Xe] 6s¹' },
  { num: 56, symbol: 'Ba', name: '钡', type: '碱土金属', row: 6, col: 2, atomicWeight: 137.3, config: '[Xe] 6s²' },
  { num: 57, symbol: 'La', name: '镧', type: '镧系元素', row: 9, col: 3, atomicWeight: 138.9, config: '[Xe] 5d¹ 6s²' },
  { num: 58, symbol: 'Ce', name: '铈', type: '镧系元素', row: 9, col: 4, atomicWeight: 140.1, config: '[Xe] 4f¹ 5d¹ 6s²' },
  { num: 59, symbol: 'Pr', name: '镨', type: '镧系元素', row: 9, col: 5, atomicWeight: 140.9, config: '[Xe] 4f³ 6s²' },
  { num: 60, symbol: 'Nd', name: '钕', type: '镧系元素', row: 9, col: 6, atomicWeight: 144.2, config: '[Xe] 4f⁴ 6s²' },
  { num: 61, symbol: 'Pm', name: '钷', type: '镧系元素', row: 9, col: 7, atomicWeight: 145.0, config: '[Xe] 4f⁵ 6s²' },
  { num: 62, symbol: 'Sm', name: '钐', type: '镧系元素', row: 9, col: 8, atomicWeight: 150.4, config: '[Xe] 4f⁶ 6s²' },
  { num: 63, symbol: 'Eu', name: '铕', type: '镧系元素', row: 9, col: 9, atomicWeight: 152.0, config: '[Xe] 4f⁷ 6s²' },
  { num: 64, symbol: 'Gd', name: '钆', type: '镧系元素', row: 9, col: 10, atomicWeight: 157.3, config: '[Xe] 4f⁷ 5d¹ 6s²' },
  { num: 65, symbol: 'Tb', name: '铽', type: '镧系元素', row: 9, col: 11, atomicWeight: 158.9, config: '[Xe] 4f⁹ 6s²' },
  { num: 66, symbol: 'Dy', name: '镝', type: '镧系元素', row: 9, col: 12, atomicWeight: 162.5, config: '[Xe] 4f¹⁰ 6s²' },
  { num: 67, symbol: 'Ho', name: '钬', type: '镧系元素', row: 9, col: 13, atomicWeight: 164.9, config: '[Xe] 4f¹¹ 6s²' },
  { num: 68, symbol: 'Er', name: '铒', type: '镧系元素', row: 9, col: 14, atomicWeight: 167.3, config: '[Xe] 4f¹² 6s²' },
  { num: 69, symbol: 'Tm', name: '铥', type: '镧系元素', row: 9, col: 15, atomicWeight: 168.9, config: '[Xe] 4f¹³ 6s²' },
  { num: 70, symbol: 'Yb', name: '镱', type: '镧系元素', row: 9, col: 16, atomicWeight: 173.0, config: '[Xe] 4f¹⁴ 6s²' },
  { num: 71, symbol: 'Lu', name: '镥', type: '镧系元素', row: 9, col: 17, atomicWeight: 175.0, config: '[Xe] 4f¹⁴ 5d¹ 6s²' },
  { num: 72, symbol: 'Hf', name: '铪', type: '过渡金属', row: 6, col: 4, atomicWeight: 178.5, config: '[Xe] 4f¹⁴ 5d² 6s²' },
  { num: 73, symbol: 'Ta', name: '钽', type: '过渡金属', row: 6, col: 5, atomicWeight: 180.9, config: '[Xe] 4f¹⁴ 5d³ 6s²' },
  { num: 74, symbol: 'W', name: '钨', type: '过渡金属', row: 6, col: 6, atomicWeight: 183.8, config: '[Xe] 4f¹⁴ 5d⁴ 6s²' },
  { num: 75, symbol: 'Re', name: '铼', type: '过渡金属', row: 6, col: 7, atomicWeight: 186.2, config: '[Xe] 4f¹⁴ 5d⁵ 6s²' },
  { num: 76, symbol: 'Os', name: '锇', type: '过渡金属', row: 6, col: 8, atomicWeight: 190.2, config: '[Xe] 4f¹⁴ 5d⁶ 6s²' },
  { num: 77, symbol: 'Ir', name: '铱', type: '过渡金属', row: 6, col: 9, atomicWeight: 192.2, config: '[Xe] 4f¹⁴ 5d⁷ 6s²' },
  { num: 78, symbol: 'Pt', name: '铂', type: '过渡金属', row: 6, col: 10, atomicWeight: 195.1, config: '[Xe] 4f¹⁴ 5d⁹ 6s¹' },
  { num: 79, symbol: 'Au', name: '金', type: '过渡金属', row: 6, col: 11, atomicWeight: 197.0, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹' },
  { num: 80, symbol: 'Hg', name: '汞', type: '过渡金属', row: 6, col: 12, atomicWeight: 200.6, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s²' },
  { num: 81, symbol: 'Tl', name: '铊', type: '其他金属', row: 6, col: 13, atomicWeight: 204.4, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹' },
  { num: 82, symbol: 'Pb', name: '铅', type: '其他金属', row: 6, col: 14, atomicWeight: 207.2, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²' },
  { num: 83, symbol: 'Bi', name: '铋', type: '其他金属', row: 6, col: 15, atomicWeight: 209.0, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³' },
  { num: 84, symbol: 'Po', name: '钋', type: '类金属', row: 6, col: 16, atomicWeight: 209.0, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴' },
  { num: 85, symbol: 'At', name: '砹', type: '卤素', row: 6, col: 17, atomicWeight: 210.0, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵' },
  { num: 86, symbol: 'Rn', name: '氡', type: '稀有气体', row: 6, col: 18, atomicWeight: 222.0, config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶' },
  { num: 87, symbol: 'Fr', name: '钫', type: '碱金属', row: 7, col: 1, atomicWeight: 223.0, config: '[Rn] 7s¹' },
  { num: 88, symbol: 'Ra', name: '镭', type: '碱土金属', row: 7, col: 2, atomicWeight: 226.0, config: '[Rn] 7s²' },
  { num: 89, symbol: 'Ac', name: '锕', type: '锕系元素', row: 10, col: 3, atomicWeight: 227.0, config: '[Rn] 6d¹ 7s²' },
  { num: 90, symbol: 'Th', name: '钍', type: '锕系元素', row: 10, col: 4, atomicWeight: 232.0, config: '[Rn] 6d² 7s²' },
  { num: 91, symbol: 'Pa', name: '镤', type: '锕系元素', row: 10, col: 5, atomicWeight: 231.0, config: '[Rn] 5f² 6d¹ 7s²' },
  { num: 92, symbol: 'U', name: '铀', type: '锕系元素', row: 10, col: 6, atomicWeight: 238.0, config: '[Rn] 5f³ 6d¹ 7s²' },
  { num: 93, symbol: 'Np', name: '镎', type: '锕系元素', row: 10, col: 7, atomicWeight: 237.0, config: '[Rn] 5f⁴ 6d¹ 7s²' },
  { num: 94, symbol: 'Pu', name: '钚', type: '锕系元素', row: 10, col: 8, atomicWeight: 244.0, config: '[Rn] 5f⁶ 7s²' },
  { num: 95, symbol: 'Am', name: '镅', type: '锕系元素', row: 10, col: 9, atomicWeight: 243.0, config: '[Rn] 5f⁷ 7s²' },
  { num: 96, symbol: 'Cm', name: '锔', type: '锕系元素', row: 10, col: 10, atomicWeight: 247.0, config: '[Rn] 5f⁷ 6d¹ 7s²' },
  { num: 97, symbol: 'Bk', name: '锫', type: '锕系元素', row: 10, col: 11, atomicWeight: 247.0, config: '[Rn] 5f⁹ 7s²' },
  { num: 98, symbol: 'Cf', name: '锎', type: '锕系元素', row: 10, col: 12, atomicWeight: 251.0, config: '[Rn] 5f¹⁰ 7s²' },
  { num: 99, symbol: 'Es', name: '锿', type: '锕系元素', row: 10, col: 13, atomicWeight: 252.0, config: '[Rn] 5f¹¹ 7s²' },
  { num: 100, symbol: 'Fm', name: '镄', type: '锕系元素', row: 10, col: 14, atomicWeight: 257.0, config: '[Rn] 5f¹² 7s²' },
  { num: 101, symbol: 'Md', name: '钔', type: '锕系元素', row: 10, col: 15, atomicWeight: 258.0, config: '[Rn] 5f¹³ 7s²' },
  { num: 102, symbol: 'No', name: '锘', type: '锕系元素', row: 10, col: 16, atomicWeight: 259.0, config: '[Rn] 5f¹⁴ 7s²' },
  { num: 103, symbol: 'Lr', name: '铹', type: '锕系元素', row: 10, col: 17, atomicWeight: 262.0, config: '[Rn] 5f¹⁴ 7s² 7p¹' },
  { num: 104, symbol: 'Rf', name: '𬬻', type: '过渡金属', row: 7, col: 4, atomicWeight: 267.0, config: '[Rn] 5f¹⁴ 6d² 7s²' },
  { num: 105, symbol: 'Db', name: '𬭊', type: '过渡金属', row: 7, col: 5, atomicWeight: 268.0, config: '[Rn] 5f¹⁴ 6d³ 7s²' },
  { num: 106, symbol: 'Sg', name: '𬭳', type: '过渡金属', row: 7, col: 6, atomicWeight: 271.0, config: '[Rn] 5f¹⁴ 6d⁴ 7s²' },
  { num: 107, symbol: 'Bh', name: '𬭛', type: '过渡金属', row: 7, col: 7, atomicWeight: 270.0, config: '[Rn] 5f¹⁴ 6d⁵ 7s²' },
  { num: 108, symbol: 'Hs', name: '𬭶', type: '过渡金属', row: 7, col: 8, atomicWeight: 277.0, config: '[Rn] 5f¹⁴ 6d⁶ 7s²' },
  { num: 109, symbol: 'Mt', name: '鿏', type: '过渡金属', row: 7, col: 9, atomicWeight: 278.0, config: '[Rn] 5f¹⁴ 6d⁷ 7s²' },
  { num: 110, symbol: 'Ds', name: '𫟼', type: '过渡金属', row: 7, col: 10, atomicWeight: 281.0, config: '[Rn] 5f¹⁴ 6d⁹ 7s¹' },
  { num: 111, symbol: 'Rg', name: '𬬭', type: '过渡金属', row: 7, col: 11, atomicWeight: 282.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s¹' },
  { num: 112, symbol: 'Cn', name: '鿔', type: '过渡金属', row: 7, col: 12, atomicWeight: 285.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s²' },
  { num: 113, symbol: 'Nh', name: '鿭', type: '其他金属', row: 7, col: 13, atomicWeight: 286.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹' },
  { num: 114, symbol: 'Fl', name: '𫓧', type: '其他金属', row: 7, col: 14, atomicWeight: 289.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²' },
  { num: 115, symbol: 'Mc', name: '镆', type: '其他金属', row: 7, col: 15, atomicWeight: 289.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³' },
  { num: 116, symbol: 'Lv', name: '𫟷', type: '其他金属', row: 7, col: 16, atomicWeight: 293.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴' },
  { num: 117, symbol: 'Ts', name: '鿬', type: '卤素', row: 7, col: 17, atomicWeight: 294.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵' },
  { num: 118, symbol: 'Og', name: '鿫', type: '稀有气体', row: 7, col: 18, atomicWeight: 294.0, config: '[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶' }
]

const getChartOptions = () => {
  const cellWidth = 60
  const cellHeight = 70
  const cellGap = 3
  
  const data = elements.map(element => ({
    name: element.symbol,
    value: [element.col, element.row, element.num, element.symbol, element.name, element.type, element.atomicWeight, element.config],
    itemStyle: {
      color: elementTypes[element.type] || '#95A5A6'
    }
  }))

  return {
    title: {
      text: '',
      left: 'center'
    },
    tooltip: {
      trigger: 'item',
      formatter: function(params) {
        const data = params.data.value
        return `
          <div style="font-family: 'Microsoft YaHei', sans-serif; padding: 8px;">
            <div style="font-size: 18px; font-weight: bold; margin-bottom: 8px; border-bottom: 1px solid #ddd; padding-bottom: 5px;">
              ${data[4]} (${data[3]})
            </div>
            <div style="font-size: 14px; line-height: 1.6;">
              <div><strong>原子序数:</strong> ${data[2]}</div>
              <div><strong>元素符号:</strong> ${data[3]}</div>
              <div><strong>元素名称:</strong> ${data[4]}</div>
              <div><strong>元素类型:</strong> ${data[5]}</div>
              <div><strong>相对原子质量:</strong> ${data[6]}</div>
              <div><strong>电子排布:</strong> ${data[7]}</div>
            </div>
          </div>
        `
      },
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#ccc',
      borderWidth: 1,
      textStyle: {
        color: '#333'
      }
    },
    grid: {
      left: 50,
      right: 50,
      top: 50,
      bottom: 50
    },
    xAxis: {
      type: 'value',
      min: 0.5,
      max: 18.5,
      splitLine: {
        show: false
      },
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      min: 0.5,
      max: 10.5,
      splitLine: {
        show: false
      },
      axisLine: {
        show: false
      },
      axisTick: {
        show: false
      },
      axisLabel: {
        show: false
      },
      inverse: true
    },
    series: [
      {
        type: 'scatter',
        symbol: 'rect',
        symbolSize: [cellWidth, cellHeight],
        data: data,
        label: {
          show: true,
          formatter: function(params) {
            const data = params.data.value
            return `{num|${data[2]}}\n{symbol|${data[3]}}\n{name|${data[4]}}`
          },
          rich: {
            num: {
              fontSize: 11,
              color: '#333',
              lineHeight: 14
            },
            symbol: {
              fontSize: 20,
              fontWeight: 'bold',
              color: '#000',
              lineHeight: 24
            },
            name: {
              fontSize: 10,
              color: '#555',
              lineHeight: 12
            }
          },
          position: 'inside'
        },
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 1,
          shadowBlur: 2,
          shadowColor: 'rgba(0, 0, 0, 0.15)'
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.3)',
            borderWidth: 2
          },
          scale: true,
          scaleSize: 5
        }
      }
    ]
  }
}

const initChart = () => {
  chart = echarts.init(chartRef.value)
  chart.setOption(getChartOptions())
}

const handleResize = () => {
  if (chart) {
    chart.resize()
  }
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chart) {
    chart.dispose()
  }
})
</script>

<style scoped>
.container {
  width: 100%;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
  box-sizing: border-box;
}

.title {
  color: white;
  font-size: 2.5rem;
  margin-bottom: 20px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.chart-container {
  width: 100%;
  max-width: 1400px;
  height: 80vh;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  overflow: hidden;
}
</style>
