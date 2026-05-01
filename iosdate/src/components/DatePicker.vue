<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import WheelPicker from './WheelPicker.vue'

interface DatePickerProps {
  modelValue: Date
  minYear?: number
  maxYear?: number
}

const props = withDefaults(defineProps<DatePickerProps>(), {
  minYear: 1900,
  maxYear: 2100
})

const emit = defineEmits<{
  'update:modelValue': [value: Date]
}>()

const selectedYear = ref(props.modelValue.getFullYear())
const selectedMonth = ref(props.modelValue.getMonth() + 1)
const selectedDay = ref(props.modelValue.getDate())

const isLeapYear = (year: number): boolean => {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0)
}

const getDaysInMonth = (year: number, month: number): number => {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (month === 2 && isLeapYear(year)) {
    return 29
  }
  return daysInMonth[month - 1]
}

const yearOptions = computed(() => {
  const options: number[] = []
  for (let y = props.minYear; y <= props.maxYear; y++) {
    options.push(y)
  }
  return options
})

const monthOptions = computed(() => {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
})

const dayOptions = computed(() => {
  const days = getDaysInMonth(selectedYear.value, selectedMonth.value)
  const options: number[] = []
  for (let d = 1; d <= days; d++) {
    options.push(d)
  }
  return options
})

const formatDate = (year: number, month: number, day: number): string => {
  const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
  return `${year}年 ${monthNames[month - 1]} ${day}日`
}

const displayDate = computed(() => {
  return formatDate(selectedYear.value, selectedMonth.value, selectedDay.value)
})

watch([selectedYear, selectedMonth, selectedDay], ([year, month, day]) => {
  const maxDays = getDaysInMonth(year, month)
  if (day > maxDays) {
    selectedDay.value = maxDays
    return
  }
  emit('update:modelValue', new Date(year, month - 1, day))
}, { deep: true })

watch(() => props.modelValue, (newDate) => {
  selectedYear.value = newDate.getFullYear()
  selectedMonth.value = newDate.getMonth() + 1
  selectedDay.value = newDate.getDate()
})

onMounted(() => {
  selectedYear.value = props.modelValue.getFullYear()
  selectedMonth.value = props.modelValue.getMonth() + 1
  selectedDay.value = props.modelValue.getDate()
})
</script>

<template>
  <div class="date-picker">
    <div class="picker-container">
      <div class="picker-column">
        <div class="column-label">年</div>
        <WheelPicker 
          v-model="selectedYear" 
          :options="yearOptions"
        />
      </div>
      
      <div class="picker-column">
        <div class="column-label">月</div>
        <WheelPicker 
          v-model="selectedMonth" 
          :options="monthOptions"
        />
      </div>
      
      <div class="picker-column">
        <div class="column-label">日</div>
        <WheelPicker 
          v-model="selectedDay" 
          :options="dayOptions"
        />
      </div>
    </div>
    
    <div class="selected-date-display">
      <span class="label">已选择日期：</span>
      <span class="date-value">{{ displayDate }}</span>
    </div>
  </div>
</template>

<style scoped>
.date-picker {
  width: 100%;
}

.picker-container {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.picker-column {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.column-label {
  text-align: center;
  font-size: 14px;
  font-weight: 500;
  color: #86868b;
  margin-bottom: 8px;
}

.selected-date-display {
  background: #f5f5f7;
  border-radius: 12px;
  padding: 16px 20px;
  text-align: center;
}

.label {
  font-size: 14px;
  color: #86868b;
}

.date-value {
  font-size: 18px;
  font-weight: 600;
  color: #007aff;
  margin-left: 8px;
}
</style>
