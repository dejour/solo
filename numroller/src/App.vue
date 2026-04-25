<script setup lang="ts">
import { ref } from 'vue'
import NumberRoller from './components/NumberRoller.vue'

const number1 = ref(123456)
const number2 = ref(9876.54)
const number3 = ref(1000000)
const roller1 = ref<InstanceType<typeof NumberRoller> | null>(null)
const roller2 = ref<InstanceType<typeof NumberRoller> | null>(null)
const roller3 = ref<InstanceType<typeof NumberRoller> | null>(null)

const isFinished1 = ref(false)
const isFinished2 = ref(false)
const isFinished3 = ref(false)

const handleStart1 = () => {
  isFinished1.value = false
}

const handleFinish1 = () => {
  isFinished1.value = true
}

const handleStart2 = () => {
  isFinished2.value = false
}

const handleFinish2 = () => {
  isFinished2.value = true
}

const handleStart3 = () => {
  isFinished3.value = false
}

const handleFinish3 = () => {
  isFinished3.value = true
}

const randomNumber = () => {
  number1.value = Math.floor(Math.random() * 1000000)
}

const changeDecimal = () => {
  number2.value = +(Math.random() * 10000).toFixed(2)
}

const changeLarge = () => {
  number3.value = Math.floor(Math.random() * 1000000000)
}
</script>

<template>
  <div class="demo-container">
    <h1 class="title">数字滚动组件演示</h1>
    
    <div class="demo-section">
      <h2>基础使用 - 整数</h2>
      <div class="roller-wrapper">
        <NumberRoller 
          ref="roller1"
          :value="number1"
          :duration="3000"
          easing="easeOut"
          fontSize="64px"
          @start="handleStart1"
          @finish="handleFinish1"
        />
        <span class="status" :class="{ finished: isFinished1 }">
          {{ isFinished1 ? '✓ 完成' : '滚动中...' }}
        </span>
      </div>
      <div class="controls">
        <button @click="randomNumber">随机数字</button>
        <button @click="roller1?.restart()">重新开始</button>
        <button @click="roller1?.stop()">停止</button>
      </div>
    </div>
    
    <div class="demo-section">
      <h2>小数支持</h2>
      <div class="roller-wrapper">
        <NumberRoller 
          ref="roller2"
          :value="number2"
          :duration="3000"
          easing="easeInOut"
          fontSize="56px"
          color="#ffd700"
          @start="handleStart2"
          @finish="handleFinish2"
        />
        <span class="status" :class="{ finished: isFinished2 }">
          {{ isFinished2 ? '✓ 完成' : '滚动中...' }}
        </span>
      </div>
      <div class="controls">
        <button @click="changeDecimal">随机小数</button>
        <button @click="roller2?.restart()">重新开始</button>
      </div>
    </div>
    
    <div class="demo-section">
      <h2>大数字（千分位）</h2>
      <div class="roller-wrapper">
        <NumberRoller 
          ref="roller3"
          :value="number3"
          :duration="4000"
          easing="easeOut"
          fontSize="48px"
          color="#00ff88"
          bgColor="rgba(0,0,0,0.3)"
          @start="handleStart3"
          @finish="handleFinish3"
        />
        <span class="status" :class="{ finished: isFinished3 }">
          {{ isFinished3 ? '✓ 完成' : '滚动中...' }}
        </span>
      </div>
      <div class="controls">
        <button @click="changeLarge">随机大数</button>
        <button @click="roller3?.restart()">重新开始</button>
      </div>
    </div>
    
    <div class="info-section">
      <h3>组件属性说明</h3>
      <ul>
        <li><strong>value</strong>: 要显示的数字（支持 number 和 string）</li>
        <li><strong>duration</strong>: 动画持续时间（毫秒，默认 3000ms）</li>
        <li><strong>easing</strong>: 缓动函数（linear / easeOut / easeInOut）</li>
        <li><strong>delay</strong>: 延迟开始时间（毫秒）</li>
        <li><strong>autoStart</strong>: 是否自动开始（默认 true）</li>
        <li><strong>fontSize</strong>: 字体大小</li>
        <li><strong>fontWeight</strong>: 字体粗细</li>
        <li><strong>color</strong>: 文字颜色</li>
        <li><strong>bgColor</strong>: 背景颜色</li>
      </ul>
      <h3>事件</h3>
      <ul>
        <li><strong>@start</strong>: 动画开始时触发</li>
        <li><strong>@finish</strong>: 动画完成时触发</li>
      </ul>
      <h3>方法（通过 ref 调用）</h3>
      <ul>
        <li><strong>start()</strong>: 开始动画</li>
        <li><strong>stop()</strong>: 停止动画</li>
        <li><strong>reset()</strong>: 重置动画</li>
        <li><strong>restart()</strong>: 重新开始动画</li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.demo-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 40px 20px;
}

.title {
  text-align: center;
  color: #fff;
  font-size: 2.5rem;
  margin-bottom: 40px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.demo-section {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 30px;
  margin-bottom: 30px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.demo-section h2 {
  color: #333;
  font-size: 1.3rem;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 2px solid #eee;
}

.roller-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.status {
  font-size: 14px;
  color: #888;
  padding: 4px 12px;
  background: #f0f0f0;
  border-radius: 20px;
  transition: all 0.3s;
}

.status.finished {
  color: #27ae60;
  background: #d4edda;
}

.controls {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
}

.controls button {
  padding: 10px 24px;
  font-size: 14px;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.controls button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
}

.controls button:active {
  transform: translateY(0);
}

.info-section {
  background: rgba(255, 255, 255, 0.9);
  border-radius: 16px;
  padding: 30px;
  margin-top: 30px;
}

.info-section h3 {
  color: #333;
  font-size: 1.1rem;
  margin-bottom: 15px;
  margin-top: 25px;
}

.info-section h3:first-child {
  margin-top: 0;
}

.info-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.info-section li {
  color: #555;
  padding: 8px 0;
  border-bottom: 1px solid #eee;
  font-size: 14px;
}

.info-section li:last-child {
  border-bottom: none;
}

.info-section strong {
  color: #667eea;
}
</style>
