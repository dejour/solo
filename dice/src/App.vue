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
        >
          <option v-for="num in 6" :key="num" :value="num">{{ num }}</option>
        </select>
      </div>
      <p class="hint">{{ isRolling ? '🎲 骰子正在翻滚...' : '点击任意位置投掷骰子' }}</p>
    </header>

    <!-- 结果显示区 -->
    <div class="result-section" :class="{ 'glow': isRolling }">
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

    <!-- 3D 场景容器 -->
    <div class="scene-wrapper">
      <DicePhysicsScene
        :diceCount="diceCount"
        :isRolling="isRolling"
        @rollComplete="onRollComplete"
        @diceValuesUpdate="onDiceValuesUpdate"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import DicePhysicsScene from './components/DicePhysicsScene.vue'

const diceCount = ref(3)
const diceValues = ref([])
const isRolling = ref(false)

const total = computed(() => {
  return diceValues.value.reduce((sum, val) => sum + val, 0)
})

const handleClick = () => {
  if (isRolling.value) return
  isRolling.value = true
}

const onRollComplete = (values) => {
  diceValues.value = [...values]
  isRolling.value = false
}

const onDiceValuesUpdate = (values) => {
  diceValues.value = [...values]
}

watch(diceCount, () => {
  if (!isRolling.value) {
    diceValues.value = []
  }
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 15px;
  cursor: pointer;
  user-select: none;
  background: linear-gradient(180deg, #0f0c29 0%, #302b63 50%, #24243e 100%);
}

.header {
  width: 100%;
  max-width: 900px;
  text-align: center;
  margin-bottom: 15px;
}

.controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 15px;
  margin-bottom: 10px;
}

.control-label {
  font-size: 18px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.5);
  letter-spacing: 1px;
}

.dice-select {
  padding: 12px 28px;
  font-size: 18px;
  font-weight: 700;
  color: #333;
  background: linear-gradient(145deg, #ffffff, #f0f0f0);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  box-shadow: 
    0 4px 20px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  outline: none;
  transition: all 0.3s ease;
}

.dice-select:hover {
  transform: translateY(-3px);
  box-shadow: 
    0 8px 30px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}

.hint {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.8);
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.result-section {
  text-align: center;
  margin-bottom: 20px;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  padding: 25px 50px;
  border-radius: 20px;
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
}

.result-section.glow {
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.2),
    0 0 40px rgba(102, 126, 234, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}

.total-display {
  margin-bottom: 12px;
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 15px;
}

.total-label {
  font-size: 22px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.9);
  text-transform: uppercase;
  letter-spacing: 2px;
}

.total-value {
  font-size: 72px;
  font-weight: 900;
  background: linear-gradient(135deg, #fff 0%, #a8edea 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: none;
  line-height: 1;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
}

.expression-display {
  font-size: 26px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.95);
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

.expression {
  opacity: 0.6;
  font-weight: 400;
}

.dice-value {
  transition: all 0.15s ease;
  display: inline-block;
  min-width: 1.5em;
}

.operator {
  margin: 0 8px;
  opacity: 0.7;
  font-weight: 400;
}

.scene-wrapper {
  flex: 1;
  display: flex;
  align-items: stretch;
  justify-content: center;
  width: 100%;
  max-width: 1000px;
  min-height: 450px;
}

@media (max-width: 768px) {
  .app-container {
    padding: 10px;
  }
  
  .result-section {
    padding: 20px 30px;
  }
  
  .total-value {
    font-size: 56px;
  }
  
  .total-label {
    font-size: 18px;
  }
  
  .expression-display {
    font-size: 20px;
  }
  
  .scene-wrapper {
    min-height: 350px;
  }
}
</style>
