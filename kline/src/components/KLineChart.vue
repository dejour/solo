<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'

const chartRef = ref(null)
let chartInstance = null

const generateKLineData = () => {
  const data = []
  let basePrice = 100
  const now = new Date()
  
  for (let i = 120; i >= 0; i--) {
    const date = new Date(now)
    date.setDate(date.getDate() - i)
    
    const randomFactor = Math.random() * 0.06 - 0.03
    const openPrice = basePrice
    const closePrice = openPrice * (1 + randomFactor)
    const highPrice = Math.max(openPrice, closePrice) * (1 + Math.random() * 0.02)
    const lowPrice = Math.min(openPrice, closePrice) * (1 - Math.random() * 0.02)
    const volume = Math.floor(Math.random() * 1000000 + 500000)
    
    basePrice = closePrice
    
    data.push({
      date: date.toISOString().split('T')[0],
      open: Number(openPrice.toFixed(2)),
      close: Number(closePrice.toFixed(2)),
      high: Number(highPrice.toFixed(2)),
      low: Number(lowPrice.toFixed(2)),
      volume: volume
    })
  }
  
  return data
}

const calculateMA = (data, dayCount) => {
  const result = []
  
  for (let i = 0; i < data.length; i++) {
    if (i < dayCount - 1) {
      result.push('-')
      continue
    }
    
    let sum = 0
    for (let j = 0; j < dayCount; j++) {
      sum += data[i - j].close
    }
    result.push(Number((sum / dayCount).toFixed(2)))
  }
  
  return result
}

const initChart = () => {
  if (!chartRef.value) return
  
  chartInstance = echarts.init(chartRef.value)
  
  const rawData = generateKLineData()
  const dates = rawData.map(item => item.date)
  const klineData = rawData.map(item => [item.open, item.close, item.low, item.high])
  const volumeData = rawData.map((item, index) => {
    const direction = item.open <= item.close ? 1 : -1
    return [dates[index], item.volume, direction]
  })
  const ma5Data = calculateMA(rawData, 5)
  const ma10Data = calculateMA(rawData, 10)
  
  const option = {
    backgroundColor: '#1a1a2e',
    animation: false,
    legend: {
      data: ['K线', 'MA5', 'MA10', '成交量'],
      inactiveColor: '#777',
      textStyle: {
        color: '#fff'
      },
      top: 10
    },
    grid: [
      {
        left: '10%',
        right: '8%',
        top: '15%',
        bottom: '40%'
      },
      {
        left: '10%',
        right: '8%',
        top: '75%',
        bottom: '20%',
        height: '10%'
      }
    ],
    xAxis: [
      {
        type: 'category',
        data: dates,
        gridIndex: 0,
        boundaryGap: true,
        axisLine: {
          lineStyle: {
            color: '#8392A5'
          }
        },
        axisLabel: {
          color: '#8392A5',
          showMinLabel: false,
          showMaxLabel: false
        },
        splitLine: {
          show: false
        }
      },
      {
        type: 'category',
        gridIndex: 1,
        data: dates,
        boundaryGap: true,
        axisLine: {
          lineStyle: {
            color: '#8392A5'
          }
        },
        axisLabel: {
          color: '#8392A5',
          showMinLabel: false,
          showMaxLabel: false
        },
        splitLine: {
          show: false
        }
      }
    ],
    yAxis: [
      {
        scale: true,
        gridIndex: 0,
        splitLine: {
          lineStyle: {
            color: ['rgba(131, 146, 165, 0.2)']
          }
        },
        axisLine: {
          lineStyle: {
            color: '#8392A5'
          }
        },
        axisLabel: {
          color: '#8392A5'
        }
      },
      {
        scale: true,
        gridIndex: 1,
        splitNumber: 2,
        axisLabel: {
          color: '#8392A5'
        },
        axisLine: {
          show: false
        },
        splitLine: {
          show: false
        }
      }
    ],
    axisPointer: {
      link: [
        {
          xAxisIndex: [0, 1]
        }
      ]
    },
    dataZoom: [
      {
        type: 'inside',
        xAxisIndex: [0, 1],
        start: 70,
        end: 100
      },
      {
        show: true,
        type: 'slider',
        xAxisIndex: [0, 1],
        bottom: '3%',
        start: 70,
        end: 100,
        handleStyle: {
          color: '#D3DAE6'
        },
        textStyle: {
          color: '#8392A5'
        },
        dataBackground: {
          areaStyle: {
            color: '#8392A5'
          },
          lineStyle: {
            color: '#8392A5'
          }
        },
        borderColor: '#8392A5',
        fillerColor: 'rgba(131, 146, 165, 0.2)',
        handleIcon: 'M10.7,11.9v-1.3H9.3v1.3c-4.9,0.3-8.8,4.4-8.8,9.4c0,5,3.9,9.1,8.8,9.4v1.3h1.3v-1.3c4.9-0.3,8.8-4.4,8.8-9.4C19.5,16.3,15.6,12.2,10.7,11.9z M13.3,24.4H6.7V23h6.6V24.4z M13.3,19.6H6.7v-1.4h6.6V19.6z',
        handleSize: '80%',
        brushSelect: false
      }
    ],
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'cross'
      },
      backgroundColor: 'rgba(26, 26, 46, 0.95)',
      borderColor: '#8392A5',
      borderWidth: 1,
      textStyle: {
        color: '#fff'
      },
      formatter: function (params) {
        let result = `<div style="padding: 8px;">`
        let date = ''
        let klineData = null
        let volume = null
        let ma5 = null
        let ma10 = null
        
        for (let i = 0; i < params.length; i++) {
          const param = params[i]
          
          if (param.seriesName === 'K线') {
            date = param.name
            const data = param.data
            klineData = {
              open: data[1],
              close: data[2],
              low: data[3],
              high: data[4]
            }
          } else if (param.seriesName === '成交量') {
            volume = param.data[1]
          } else if (param.seriesName === 'MA5') {
            ma5 = param.value
          } else if (param.seriesName === 'MA10') {
            ma10 = param.value
          }
        }
        
        if (date) {
          result += `<div style="font-weight: bold; margin-bottom: 8px;">${date}</div>`
        }
        
        if (klineData) {
          const change = Number((klineData.close - klineData.open).toFixed(2))
          const changePercent = Number(((change / klineData.open) * 100).toFixed(2))
          const isRise = change >= 0
          const color = isRise ? '#00da3c' : '#ec0000'
          const sign = isRise ? '+' : ''
          
          result += `
            <div style="margin-bottom: 4px;">开盘: <span style="color: ${color};">${klineData.open}</span></div>
            <div style="margin-bottom: 4px;">收盘: <span style="color: ${color};">${klineData.close}</span></div>
            <div style="margin-bottom: 4px;">最高: <span style="color: ${color};">${klineData.high}</span></div>
            <div style="margin-bottom: 4px;">最低: <span style="color: ${color};">${klineData.low}</span></div>
            <div style="margin-bottom: 4px;">涨跌: <span style="color: ${color};">${sign}${change} (${sign}${changePercent}%)</span></div>
          `
        }
        
        if (volume) {
          result += `<div style="margin-bottom: 4px;">成交量: ${(volume / 10000).toFixed(2)}万</div>`
        }
        
        if (ma5 && ma5 !== '-') {
          result += `<div style="margin-bottom: 4px;">MA5: <span style="color: #ec008c;">${ma5}</span></div>`
        }
        
        if (ma10 && ma10 !== '-') {
          result += `<div style="margin-bottom: 4px;">MA10: <span style="color: #0091ea;">${ma10}</span></div>`
        }
        
        result += '</div>'
        
        return result
      }
    },
    series: [
      {
        name: 'K线',
        type: 'candlestick',
        xAxisIndex: 0,
        yAxisIndex: 0,
        data: klineData,
        itemStyle: {
          color: '#00da3c',
          color0: '#ec0000',
          borderColor: '#00da3c',
          borderColor0: '#ec0000'
        }
      },
      {
        name: 'MA5',
        type: 'line',
        xAxisIndex: 0,
        yAxisIndex: 0,
        data: ma5Data,
        smooth: true,
        lineStyle: {
          color: '#ec008c',
          width: 1,
          opacity: 0.8
        },
        symbol: 'none',
        step: false
      },
      {
        name: 'MA10',
        type: 'line',
        xAxisIndex: 0,
        yAxisIndex: 0,
        data: ma10Data,
        smooth: true,
        lineStyle: {
          color: '#0091ea',
          width: 1,
          opacity: 0.8
        },
        symbol: 'none',
        step: false
      },
      {
        name: '成交量',
        type: 'bar',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: volumeData.map(item => ({
          value: [item[0], item[1]],
          itemStyle: {
            color: item[2] >= 0 ? 'rgba(0, 218, 60, 0.8)' : 'rgba(236, 0, 0, 0.8)'
          }
        }))
      }
    ]
  }
  
  chartInstance.setOption(option)
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>

<template>
  <div class="chart-container">
    <div ref="chartRef" class="chart"></div>
  </div>
</template>

<style scoped>
.chart-container {
  flex: 1;
  width: 100%;
  min-height: 600px;
}

.chart {
  width: 100%;
  height: 100%;
  border-radius: 8px;
  overflow: hidden;
}
</style>
