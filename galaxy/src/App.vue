<template>
  <div class="app-container">
    <div class="demo-section">
      <h1 class="title">机械计数器数字滚动</h1>
      <p class="subtitle">Number Roller - Vue3 Component</p>
      
      <div class="main-display">
        <NumberRoller
          ref="mainRoller"
          :value="displayValue"
          :duration="2500"
          :digit-height="72"
          :show-separator="true"
          @start="onStart"
          @finish="onFinish"
        />
      </div>

      <div class="status-bar">
        <span class="status" :class="{ active: isRolling }">
          {{ isRolling ? '滚动中...' : '已完成' }}
        </span>
      </div>

      <div class="controls">
        <button class="btn btn-primary" @click="randomValue">
          随机数字
        </button>
        <button class="btn btn-secondary" @click="triggerStart">
          重新滚动
        </button>
        <button class="btn btn-accent" @click="setValue(999999)">
          设置最大值
        </button>
      </div>

      <div class="examples-section">
        <h2 class="section-title">更多示例</h2>
        
        <div class="examples-grid">
          <div class="example-card">
            <h3>基础用法</h3>
            <div class="example-display">
              <NumberRoller
                :value="12345"
                :duration="2000"
                :digit-height="48"
              />
            </div>
            <code class="example-code">
              value: 12345
            </code>
          </div>

          <div class="example-card">
            <h3>大数字</h3>
            <div class="example-display">
              <NumberRoller
                :value="123456789"
                :duration="3000"
                :digit-height="48"
                :show-separator="true"
              />
            </div>
            <code class="example-code">
              value: 123,456,789
            </code>
          </div>

          <div class="example-card">
            <h3>补零填充</h3>
            <div class="example-display">
              <NumberRoller
                :value="42"
                :min-digits="6"
                :duration="2000"
                :digit-height="48"
                :show-separator="false"
              />
            </div>
            <code class="example-code">
              minDigits: 6
            </code>
          </div>

          <div class="example-card">
            <h3>自定义分隔符</h3>
            <div class="example-display">
              <NumberRoller
                :value="9876543"
                :duration="2500"
                :digit-height="48"
                :show-separator="true"
                separator=" "
              />
            </div>
            <code class="example-code">
              separator: " "
            </code>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import NumberRoller from './components/NumberRoller.vue'

const displayValue = ref(123456)
const isRolling = ref(false)
const mainRoller = ref<InstanceType<typeof NumberRoller> | null>(null)

const onStart = () => {
  isRolling.value = true
}

const onFinish = () => {
  isRolling.value = false
}

const setValue = (value: number) => {
  displayValue.value = value
}

const randomValue = () => {
  const min = 10000
  const max = 999999999
  displayValue.value = Math.floor(Math.random() * (max - min + 1)) + min
}

const triggerStart = () => {
  mainRoller.value?.start()
}
</script>

<style lang="less" scoped>
.app-container {
  min-height: 100vh;
  padding: 40px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.demo-section {
  width: 100%;
  max-width: 900px;
}

.title {
  font-size: 2.5rem;
  font-weight: 700;
  color: #ffffff;
  text-align: center;
  margin-bottom: 8px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
}

.subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.6);
  text-align: center;
  margin-bottom: 40px;
  letter-spacing: 2px;
}

.main-display {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 60px 40px;
  background: linear-gradient(145deg, 
    rgba(20, 20, 40, 0.8) 0%, 
    rgba(30, 30, 60, 0.9) 100%
  );
  border-radius: 20px;
  margin-bottom: 24px;
  box-shadow: 
    0 20px 60px rgba(0, 0, 0, 0.4),
    inset 0 1px 0 rgba(255, 255, 255, 0.05);
  font-size: 2.5rem;
}

.status-bar {
  display: flex;
  justify-content: center;
  margin-bottom: 32px;
}

.status {
  font-size: 0.9rem;
  padding: 8px 24px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.05);
  color: rgba(255, 255, 255, 0.5);
  transition: all 0.3s ease;

  &.active {
    background: rgba(100, 200, 255, 0.15);
    color: #64c8ff;
    box-shadow: 0 0 20px rgba(100, 200, 255, 0.2);
  }
}

.controls {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-bottom: 60px;
  flex-wrap: wrap;
}

.btn {
  padding: 14px 32px;
  font-size: 0.95rem;
  font-weight: 600;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
  letter-spacing: 0.5px;

  &:hover {
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);

  &:hover {
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.5);
  }
}

.btn-secondary {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: #ffffff;
  box-shadow: 0 4px 15px rgba(17, 153, 142, 0.4);

  &:hover {
    box-shadow: 0 6px 20px rgba(17, 153, 142, 0.5);
  }
}

.btn-accent {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #ffffff;
  box-shadow: 0 4px 15px rgba(245, 87, 108, 0.4);

  &:hover {
    box-shadow: 0 6px 20px rgba(245, 87, 108, 0.5);
  }
}

.examples-section {
  margin-top: 40px;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #ffffff;
  text-align: center;
  margin-bottom: 32px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.examples-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 24px;
}

.example-card {
  background: linear-gradient(145deg, 
    rgba(20, 20, 40, 0.6) 0%, 
    rgba(30, 30, 60, 0.7) 100%
  );
  border-radius: 16px;
  padding: 24px;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
  }

  h3 {
    font-size: 1rem;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 20px;
    font-weight: 500;
  }
}

.example-display {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  margin-bottom: 16px;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 12px;
  font-size: 1.2rem;
}

.example-code {
  font-family: 'SF Mono', monospace;
  font-size: 0.8rem;
  color: rgba(255, 255, 255, 0.5);
  background: rgba(0, 0, 0, 0.3);
  padding: 8px 16px;
  border-radius: 8px;
  display: inline-block;
}
</style>
