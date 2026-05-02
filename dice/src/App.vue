<template>
  <div class="app-container" @click="handleClick">
    <!-- 顶部控制区 -->
    <header class="header">
      <div class="controls">
        <label class="control-label">Dice Count:</label>
        <select 
          v-model="diceCount" 
          class="dice-select" 
          @click.stop
          @change="onDiceCountChange"
        >
          <option v-for="num in 6" :key="num" :value="num">{{ num }}</option>
        </select>
      </div>
      <p class="hint">{{ isRolling ? '正在投掷...' : '点击任意位置投掷骰子' }}</p>
    </header>

    <!-- 结果显示区 -->
    <div class="result-section">
      <div class="total-display">
        <span class="total-label">总和</span>
        <span class="total-value">{{ total }}</span>
      </div>
      <div class="expression-display" v-if="diceValues.length > 0">
        <span class="expression">(</span>
        <span 
          v-for="(value, index) in diceValues" 
          :key="index"
          class="dice-value"
        >
          {{ value }}
          <span v-if="index < diceValues.length - 1" class="operator"> + </span>
        </span>
        <span class="expression">)</span>
      </div>
    </div>

    <!-- 骰子容器 -->
    <div class="dice-wrapper">
      <div class="dice-container-inner" :class="{ 'flex-wrap': diceCount > 3 }">
        <Dice3D
          v-for="(dice, index) in diceArray"
          :key="index"
          :value="diceValues[index] || 1"
          :is-rolling="isRolling"
          :rolling-value="rollingValues[index] || 1"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import Dice3D from './components/Dice3D.vue'

// 骰子数量
const diceCount = ref(1)
// 骰子最终值数组
const diceValues = ref([1])
// 滚动时的临时值数组（用于快速变化的视觉效果）
const rollingValues = ref([1])
// 是否正在滚动
const isRolling = ref(false)
// 滚动动画定时器
let rollInterval = null

// 计算总和
const total = computed(() => {
  return diceValues.value.reduce((sum, val) => sum + val, 0)
})

// 骰子数组（用于v-for）
const diceArray = computed(() => {
  return new Array(diceCount.value).fill(null)
})

// 生成1-6的随机数
const getRandomDiceValue = () => {
  return Math.floor(Math.random() * 6) + 1
}

// 初始化骰子值
const initDiceValues = () => {
  diceValues.value = new Array(diceCount.value).fill(null).map(() => getRandomDiceValue())
  rollingValues.value = [...diceValues.value]
}

// 投掷骰子
const rollDice = async () => {
  if (isRolling.value) return
  
  isRolling.value = true
  
  // 快速变化滚动值，产生视觉效果
  rollInterval = setInterval(() => {
    rollingValues.value = new Array(diceCount.value).fill(null).map(() => getRandomDiceValue())
  }, 80)
  
  // 动画持续时间
  await new Promise(resolve => setTimeout(resolve, 1500))
  
  // 停止滚动
  clearInterval(rollInterval)
  rollInterval = null
  
  // 设置最终值
  diceValues.value = new Array(diceCount.value).fill(null).map(() => getRandomDiceValue())
  rollingValues.value = [...diceValues.value]
  
  // 延迟一点后标记为停止，让过渡动画完成
  setTimeout(() => {
    isRolling.value = false
  }, 100)
}

// 点击处理
const handleClick = () => {
  if (!isRolling.value) {
    rollDice()
  }
}

// 骰子数量变化时
const onDiceCountChange = () => {
  initDiceValues()
}

// 监听骰子数量变化
watch(diceCount, () => {
  initDiceValues()
})

// 初始化
onMounted(() => {
  initDiceValues()
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  cursor: pointer;
  user-select: none;
}

/* 头部 */
.header {
  width: 100%;
  max-width: 800px;
  text-align: center;
  margin-bottom: 30px;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  margin-bottom: 15px;
}

.control-label {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.dice-select {
  padding: 10px 20px;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  background: #fff;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  outline: none;
  transition: all 0.3s ease;
}

.dice-select:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}

.hint {
  font-size: 16px;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

/* 结果显示区 */
.result-section {
  text-align: center;
  margin-bottom: 40px;
  background: rgba(255, 255, 255, 0.15);
  padding: 30px 50px;
  border-radius: 20px;
  backdrop-filter: blur(10px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.total-display {
  margin-bottom: 15px;
}

.total-label {
  font-size: 20px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  margin-right: 15px;
}

.total-value {
  font-size: 64px;
  font-weight: 800;
  color: #fff;
  text-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  line-height: 1;
}

.expression-display {
  font-size: 24px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
}

.expression {
  opacity: 0.7;
}

.dice-value {
  transition: color 0.1s ease;
}

.operator {
  margin: 0 5px;
  opacity: 0.8;
}

/* 骰子容器 */
.dice-wrapper {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 900px;
}

.dice-container-inner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 40px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 30px;
  backdrop-filter: blur(5px);
}

.dice-container-inner.flex-wrap {
  flex-wrap: wrap;
  max-width: 450px;
}

/* 响应式 */
@media (max-width: 600px) {
  .app-container {
    padding: 10px;
  }
  
  .result-section {
    padding: 20px 30px;
  }
  
  .total-value {
    font-size: 48px;
  }
  
  .expression-display {
    font-size: 18px;
  }
  
  .dice-container-inner {
    padding: 20px;
    flex-wrap: wrap;
  }
  
  .dice-container-inner.flex-wrap {
    max-width: 100%;
  }
}
</style>
