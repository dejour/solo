<template>
  <div class="chart-wrapper" ref="chartRef"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { elements, elementTypes, getElementPosition } from '../data/periodicTable.js'

const chartRef = ref(null)
let chartInstance = null

// 准备图表数据 - 按元素类型分组
function prepareChartData() {
  const groupedData = {}
  
  // 初始化每个元素类型的数组
  Object.keys(elementTypes).forEach(type => {
    groupedData[type] = []
  })
  
  // 将元素分配到对应类型的数组中
  elements.forEach(element => {
    const position = getElementPosition(element)
    const typeInfo = elementTypes[element.type]
    
    groupedData[element.type].push({
      name: element.symbol,
      value: [position.x, position.y],
      atomicNumber: element.atomicNumber,
      symbol: element.symbol,
      elementName: element.name,
      type: element.type,
      period: element.period,
      group: element.group,
      mass: element.mass,
      electronConfig: element.electronConfig,
      description: element.description,
      itemStyle: {
        color: typeInfo.bgColor,
        borderColor: typeInfo.color,
        borderWidth: 2
      }
    })
  })
  
  return groupedData
}

// 创建系列配置
function createSeries(groupedData) {
  return Object.entries(groupedData).map(([type, data]) => {
    const typeInfo = elementTypes[type]
    return {
      type: 'scatter',
      name: typeInfo.name,
      coordinateSystem: 'cartesian2d',
      data: data,
      symbolSize: [70, 70],
      symbol: 'rect',
      itemStyle: {
        color: typeInfo.bgColor,
        borderColor: typeInfo.color,
        borderWidth: 2,
        borderRadius: 4
      },
      label: {
        show: true,
        formatter: function(params) {
          return params.data.atomicNumber + '\n' + params.data.symbol + '\n' + params.data.elementName
        },
        lineHeight: 18
      },
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowColor: 'rgba(0, 0, 0, 0.3)'
        },
        scale: true
      }
    }
  })
}

// 格式化tooltip
function formatTooltip(params) {
  const element = params.data
  const typeInfo = elementTypes[element.type]
  
  let html = ''
  html += '<div style="font-weight: bold; font-size: 16px; margin-bottom: 10px; color: ' + typeInfo.color + ';">'
  html += element.symbol + ' - ' + element.elementName
  html += '</div>'
  
  html += '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 5px;">'
  html += '<div><strong>原子序数:</strong> ' + element.atomicNumber + '</div>'
  html += '<div><strong>元素类型:</strong> ' + typeInfo.name + '</div>'
  html += '<div><strong>相对原子质量:</strong> ' + element.mass + '</div>'
  html += '<div><strong>周期:</strong> 第' + element.period + '周期</div>'
  html += '<div><strong>族:</strong> 第' + element.group + '族</div>'
  html += '<div><strong>电子排布:</strong> ' + element.electronConfig + '</div>'
  html += '</div>'
  
  html += '<div style="margin-top: 10px; padding-top: 10px; border-top: 1px solid #eee;">'
  html += '<em>' + element.description + '</em>'
  html += '</div>'
  
  return html
}

// 初始化图表
function initChart() {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const groupedData = prepareChartData()
  const series = createSeries(groupedData)
  
  const option = {
    title: {
      text: '化学元素周期表',
      left: 'center',
      top: 10,
      textStyle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333'
      }
    },
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      borderColor: '#ddd',
      borderWidth: 1,
      padding: 15,
      textStyle: {
        color: '#333',
        fontSize: 14
      },
      formatter: formatTooltip
    },
    legend: {
      data: Object.values(elementTypes).map(item => item.name),
      left: 'center',
      top: 60,
      itemWidth: 15,
      itemHeight: 15,
      textStyle: {
        fontSize: 12
      },
      selectedMode: true
    },
    grid: {
      left: 50,
      right: 50,
      top: 130,
      bottom: 50,
      containLabel: true
    },
    xAxis: {
      type: 'value',
      min: -1,
      max: 18,
      axisLabel: {
        show: true,
        fontSize: 12,
        fontWeight: 'bold',
        color: '#666',
        formatter: function(value) {
          if (value >= 0 && value < 18 && Number.isInteger(value)) {
            return (value + 1).toString()
          }
          return ''
        }
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        show: false
      },
      axisTick: {
        show: false
      }
    },
    yAxis: {
      type: 'value',
      min: -1,
      max: 10,
      axisLabel: {
        show: true,
        fontSize: 12,
        fontWeight: 'bold',
        color: '#666',
        formatter: function(value) {
          if (value >= 0 && value < 7 && Number.isInteger(value)) {
            return (value + 1).toString()
          }
          if (value === 8) return '镧系'
          if (value === 9) return '锕系'
          return ''
        }
      },
      axisLine: {
        lineStyle: {
          color: '#ddd'
        }
      },
      splitLine: {
        show: false
      },
      axisTick: {
        show: false
      }
    },
    series: series
  }
  
  chartInstance.setOption(option)
  
  // 响应窗口大小变化
  window.addEventListener('resize', handleResize)
}

// 处理窗口大小变化
function handleResize() {
  if (chartInstance) {
    chartInstance.resize()
  }
}

// 组件挂载时初始化图表
onMounted(async () => {
  await nextTick()
  initChart()
})

// 组件卸载时销毁图表
onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
  }
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.chart-wrapper {
  width: 100%;
  height: 800px;
  min-height: 600px;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}
</style>
