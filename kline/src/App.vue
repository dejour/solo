<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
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
    } else {
      let sum = 0
      for (let j = 0; j < dayCount; j++) {
        sum += data[i - j].close
      }
      result.push(Number((sum / dayCount).toFixed(2)))
    }
  }
  
  return result
}

const initChart = () => {
  console.log('=== initChart called ===')
  console.log('chartRef.value:', chartRef.value)
  
  if (!chartRef.value) {
    console.log('chartRef is null, returning early')
    return
  }
  
  if (chartInstance) {
    console.log('disposing previous chart instance')
    chartInstance.dispose()
  }
  
  console.log('initializing echarts...')
  chartInstance = echarts.init(chartRef.value)
  console.log('chart instance created:', chartInstance)
  
  console.log('generating data...')
  const rawData = generateKLineData()
  console.log('rawData count:', rawData.length)
  
  const dates = rawData.map(item => item.date)
  const klineData = rawData.map(item => [item.open, item.close, item.low, item.high])
  const volumeData = rawData.map(item => {
    const isRise = item.open <= item.close
    return {
      value: item.volume,
      itemStyle: {
        color: isRise ? 'rgba(0, 218, 60, 0.8)' : 'rgba(236, 0, 0, 0.8)'
      }
    }
  })
  
  console.log('calculating MA5...')
  const ma5Data = calculateMA(rawData, 5)
  console.log('calculating MA10...')
  const ma10Data = calculateMA(rawData, 10)
  
  console.log('building option...')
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
        top: 60,
        bottom: '40%'
      },
      {
        left: '10%',
        right: '8%',
        top: '72%',
        bottom: 80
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
          color: '#8392A5'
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
          color: '#8392A5'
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
            color: 'rgba(131, 146, 165, 0.2)'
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
        bottom: 20,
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
        let result = '<div style="padding: 8px;">'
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
              open: data[0],
              close: data[1],
              low: data[2],
              high: data[3]
            }
          } else if (param.seriesName === '成交量') {
            volume = param.value
          } else if (param.seriesName === 'MA5') {
            ma5 = param.value
          } else if (param.seriesName === 'MA10') {
            ma10 = param.value
          }
        }
        
        if (date) {
          result += '<div style="font-weight: bold; margin-bottom: 8px;">' + date + '</div>'
        }
        
        if (klineData) {
          const change = Number((klineData.close - klineData.open).toFixed(2))
          const changePercent = Number(((change / klineData.open) * 100).toFixed(2))
          const isRise = change >= 0
          const color = isRise ? '#00da3c' : '#ec0000'
          const sign = isRise ? '+' : ''
          
          result += '<div style="margin-bottom: 4px;">开盘: <span style="color: ' + color + ';">' + klineData.open + '</span></div>'
          result += '<div style="margin-bottom: 4px;">收盘: <span style="color: ' + color + ';">' + klineData.close + '</span></div>'
          result += '<div style="margin-bottom: 4px;">最高: <span style="color: ' + color + ';">' + klineData.high + '</span></div>'
          result += '<div style="margin-bottom: 4px;">最低: <span style="color: ' + color + ';">' + klineData.low + '</span></div>'
          result += '<div style="margin-bottom: 4px;">涨跌: <span style="color: ' + color + ';">' + sign + change + ' (' + sign + changePercent + '%)</span></div>'
        }
        
        if (volume) {
          result += '<div style="margin-bottom: 4px;">成交量: ' + (volume / 10000).toFixed(2) + '万</div>'
        }
        
        if (ma5 && ma5 !== '-') {
          result += '<div style="margin-bottom: 4px;">MA5: <span style="color: #ec008c;">' + ma5 + '</span></div>'
        }
        
        if (ma10 && ma10 !== '-') {
          result += '<div style="margin-bottom: 4px;">MA10: <span style="color: #0091ea;">' + ma10 + '</span></div>'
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
        symbol: 'none'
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
        symbol: 'none'
      },
      {
        name: '成交量',
        type: 'bar',
        xAxisIndex: 1,
        yAxisIndex: 1,
        data: volumeData
      }
    ]
  }
  
  console.log('setting option...')
  chartInstance.setOption(option)
  console.log('=== K线图初始化完成 ===')
}

const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize()
  }
}

onMounted(async () => {
  console.log('=== K线图 onMounted called ===')
  console.log('chartRef before nextTick:', chartRef.value)
  
  await nextTick()
  
  console.log('chartRef after nextTick:', chartRef.value)
  
  setTimeout(() => {
    console.log('=== setTimeout callback, calling initChart ===')
    initChart()
    window.addEventListener('resize', handleResize)
  }, 100)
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
  <div class="app-container">
    <h1 class="title">股票 K 线图</h1>
    <div ref="chartRef" class="chart"></div>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  width: 100%;
  height: 100%;
  background-color: #1a1a2e;
  color: #fff;
}

#app {
  width: 100%;
  height: 100%;
}

.app-container {
  padding: 20px;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.title {
  margin-bottom: 20px;
  color: #fff;
  font-size: 24px;
}

.chart {
  width: 100%;
  flex: 1;
  min-height: 600px;
}
</style>
