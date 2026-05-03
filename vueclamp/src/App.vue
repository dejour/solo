<template>
  <div class="app">
    <header class="app-header">
      <h1>VueClamp</h1>
      <p class="app-subtitle">Vue 3 文本截断组件库 - 不依赖任何第三方库</p>
    </header>

    <div class="demo-container">
      <div class="width-control">
        <label for="width-slider">容器宽度: {{ wrapperWidth }}px</label>
        <input
          id="width-slider"
          type="range"
          min="200"
          max="800"
          v-model="wrapperWidth"
          class="width-slider"
        />
      </div>
      
      <div class="resizable-wrapper" ref="wrapperRef" :style="{ width: wrapperWidth + 'px' }">
        
        <section class="demo-section">
          <div class="demo-header">
            <h2>LineClamp</h2>
            <span class="demo-description">普通多行文本截断，支持展开/收起</span>
          </div>
          <div class="demo-content">
            <div class="demo-card">
              <h3 class="demo-card-title">默认 3 行截断</h3>
              <LineClamp :text="longText" />
            </div>
            
            <div class="demo-card">
              <h3 class="demo-card-title">2 行截断</h3>
              <LineClamp :text="mediumText" :lines="2" />
            </div>
          </div>
        </section>

        <section class="demo-section">
          <div class="demo-header">
            <h2>RichLineClamp</h2>
            <span class="demo-description">富文本截断，保持 HTML 标签结构完整</span>
          </div>
          <div class="demo-content">
            <div class="demo-card">
              <h3 class="demo-card-title">带链接和样式的富文本</h3>
              <RichLineClamp :html="richHtml1" :lines="3" />
            </div>
            
            <div class="demo-card">
              <h3 class="demo-card-title">带图标和加粗的文本</h3>
              <RichLineClamp :html="richHtml2" :lines="2" />
            </div>
          </div>
        </section>

        <section class="demo-section">
          <div class="demo-header">
            <h2>InlineClamp</h2>
            <span class="demo-description">单行文本截断，保留关键前缀或后缀</span>
          </div>
          <div class="demo-content">
            <div class="demo-card">
              <h3 class="demo-card-title">长文件名</h3>
              <div class="inline-demo">
                <InlineClamp text="this_is_a_very_long_document_name_that_needs_truncation_2026.pdf" />
              </div>
            </div>
            
            <div class="demo-card">
              <h3 class="demo-card-title">长路径</h3>
              <div class="inline-demo">
                <InlineClamp text="/Users/developer/projects/vueclamp/src/components/InlineClamp.vue" />
              </div>
            </div>
            
            <div class="demo-card">
              <h3 class="demo-card-title">长邮箱</h3>
              <div class="inline-demo">
                <InlineClamp text="very.long.email.address.with.multiple.dots@example-domain.com" />
              </div>
            </div>
          </div>
        </section>

        <section class="demo-section">
          <div class="demo-header">
            <h2>WrapClamp</h2>
            <span class="demo-description">标签组截断，最多显示 2 行，超出显示 +N more</span>
          </div>
          <div class="demo-content">
            <div class="demo-card">
              <h3 class="demo-card-title">技术标签</h3>
              <WrapClamp :tags="techTags" :maxLines="2" />
            </div>
            
            <div class="demo-card">
              <h3 class="demo-card-title">分类标签（带颜色）</h3>
              <WrapClamp :tags="categoryTags" :maxLines="2" />
            </div>
          </div>
        </section>
      </div>
      
      <div class="resize-hint">
        <span>← 拖动左侧边框调整容器宽度 →</span>
      </div>
    </div>

    <section class="api-section">
      <h2>组件 API</h2>
      
      <div class="api-grid">
        <div class="api-card">
          <h3>LineClamp</h3>
          <table class="api-table">
            <tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr>
            <tr><td>text</td><td>String</td><td>''</td><td>要显示的文本</td></tr>
            <tr><td>lines</td><td>Number</td><td>3</td><td>最大显示行数</td></tr>
            <tr><td>expandable</td><td>Boolean</td><td>true</td><td>是否允许展开/收起</td></tr>
            <tr><td>expandText</td><td>String</td><td>'展开'</td><td>展开按钮文字</td></tr>
            <tr><td>collapseText</td><td>String</td><td>'收起'</td><td>收起按钮文字</td></tr>
          </table>
        </div>
        
        <div class="api-card">
          <h3>RichLineClamp</h3>
          <table class="api-table">
            <tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr>
            <tr><td>html</td><td>String</td><td>''</td><td>要显示的 HTML 内容</td></tr>
            <tr><td>lines</td><td>Number</td><td>3</td><td>最大显示行数</td></tr>
            <tr><td>expandable</td><td>Boolean</td><td>true</td><td>是否允许展开/收起</td></tr>
            <tr><td>ellipsis</td><td>String</td><td>'...'</td><td>截断符号</td></tr>
          </table>
        </div>
        
        <div class="api-card">
          <h3>InlineClamp</h3>
          <table class="api-table">
            <tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr>
            <tr><td>text</td><td>String</td><td>''</td><td>要显示的文本</td></tr>
            <tr><td>type</td><td>String</td><td>'auto'</td><td>auto/filename/path/email</td></tr>
            <tr><td>ellipsis</td><td>String</td><td>'...'</td><td>截断符号</td></tr>
            <tr><td>prefixLength</td><td>Number</td><td>8</td><td>保留前缀字符数</td></tr>
            <tr><td>suffixLength</td><td>Number</td><td>8</td><td>保留后缀字符数</td></tr>
          </table>
        </div>
        
        <div class="api-card">
          <h3>WrapClamp</h3>
          <table class="api-table">
            <tr><th>属性</th><th>类型</th><th>默认值</th><th>说明</th></tr>
            <tr><td>tags</td><td>Array</td><td>[]</td><td>标签数组</td></tr>
            <tr><td>maxLines</td><td>Number</td><td>2</td><td>最大显示行数</td></tr>
          </table>
          <p class="api-note">标签格式: { label: '名称', color?: { bg: '#xxx', text: '#xxx' } }</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { LineClamp, RichLineClamp, InlineClamp, WrapClamp } from './components'

const wrapperRef = ref(null)
const wrapperWidth = ref(500)

const longText = `这是一段很长的示例文本，用于演示 LineClamp 组件的多行截断功能。这个组件可以在文本超过指定行数时自动截断，并在末尾显示省略号。同时支持展开/收起功能，让用户可以查看完整的文本内容。LineClamp 组件会自动监听容器宽度变化，当容器宽度改变时会实时重新计算截断位置。这对于响应式布局非常有用，因为用户可能会在不同尺寸的屏幕上查看内容，或者在桌面端调整浏览器窗口大小。测试文本继续延伸，确保内容足够长以便于演示截断效果。`

const mediumText = `这是一个中等长度的文本示例。LineClamp 组件支持自定义最大显示行数，你可以通过 lines 属性来控制。这里演示的是 2 行截断效果。`

const richHtml1 = `<p>这是一段包含 <strong>加粗文本</strong>、<em>斜体文本</em> 和 <a href="#" style="color: #3b82f6; text-decoration: underline;">点击访问链接</a> 的富文本内容。RichLineClamp 组件能够智能地处理 HTML 标签，确保截断时不会破坏标签结构，避免出现未闭合的标签问题。这对于展示带有格式的长内容非常重要，因为我们不希望在截断时出现像 <code>&lt;strong&gt;text...</code> 这样不完整的 HTML 结构。让我们继续添加更多内容，确保这段富文本足够长，可以看到明显的截断效果。富文本截断的关键在于保持标签结构的完整性。</p>`

const richHtml2 = `<div><span style="display: inline-block; width: 16px; height: 16px; background: #f59e0b; border-radius: 4px; margin-right: 4px; vertical-align: middle;"></span><strong>重要提示：</strong>RichLineClamp 会遍历所有文本节点，计算每个字符的宽度，然后在合适的位置截断。它会确保所有 HTML 标签都正确闭合。我们添加更多内容来测试截断效果，确保这段文本足够长，可以在多行显示后被正确截断。</div>`

const techTags = [
  { label: 'Vue 3' },
  { label: 'Vite' },
  { label: 'TypeScript' },
  { label: 'JavaScript' },
  { label: 'CSS3' },
  { label: 'Tailwind' },
  { label: 'Node.js' },
  { label: 'Webpack' },
  { label: 'Rollup' },
  { label: 'ESLint' },
  { label: 'Prettier' },
  { label: 'Jest' },
  { label: 'Testing Library' }
]

const categoryTags = [
  { label: '前端开发', color: { bg: '#dbeafe', text: '#1d4ed8' } },
  { label: '后端开发', color: { bg: '#dcfce7', text: '#166534' } },
  { label: '移动端', color: { bg: '#fef3c7', text: '#92400e' } },
  { label: 'DevOps', color: { bg: '#fce7f3', text: '#9d174d' } },
  { label: 'AI/ML', color: { bg: '#f3e8ff', text: '#6b21a8' } },
  { label: '数据库', color: { bg: '#e0e7ff', text: '#3730a3' } },
  { label: '云服务', color: { bg: '#cffafe', text: '#0e7490' } },
  { label: '安全', color: { bg: '#fee2e2', text: '#991b1b' } }
]


</script>

<style scoped>
.app {
  max-width: 1200px;
  margin: 0 auto;
}

.app-header {
  text-align: center;
  margin-bottom: 40px;
  padding: 20px;
}

.app-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #1f2937;
  margin-bottom: 12px;
}

.app-subtitle {
  font-size: 1.1rem;
  color: #6b7280;
}

.demo-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.width-control {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 20px;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.width-control label {
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
  min-width: 120px;
}

.width-slider {
  width: 250px;
  height: 6px;
  -webkit-appearance: none;
  appearance: none;
  background: #e5e7eb;
  border-radius: 3px;
  outline: none;
}

.width-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  background: #3b82f6;
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.2s;
}

.width-slider::-webkit-slider-thumb:hover {
  background: #2563eb;
}

.width-slider::-moz-range-thumb {
  width: 18px;
  height: 18px;
  background: #3b82f6;
  border-radius: 50%;
  cursor: pointer;
  border: none;
}

.resizable-wrapper {
  position: relative;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 24px;
  margin: 0 auto;
  transition: box-shadow 0.2s;
}

.resizable-wrapper:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.demo-section {
  margin-bottom: 32px;
}

.demo-section:last-child {
  margin-bottom: 0;
}

.demo-header {
  margin-bottom: 16px;
  padding-bottom: 8px;
  border-bottom: 2px solid #f3f4f6;
}

.demo-header h2 {
  font-size: 1.25rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 4px;
}

.demo-description {
  font-size: 0.875rem;
  color: #6b7280;
}

.demo-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.demo-card {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
}

.demo-card-title {
  font-size: 0.875rem;
  font-weight: 500;
  color: #4b5563;
  margin-bottom: 12px;
}

.inline-demo {
  background: white;
  padding: 12px;
  border-radius: 6px;
  border: 1px solid #e5e7eb;
}

.api-section {
  margin-top: 60px;
  padding: 40px 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.api-section h2 {
  text-align: center;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 32px;
}

.api-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

.api-card {
  background: #f9fafb;
  border-radius: 8px;
  padding: 20px;
}

.api-card h3 {
  font-size: 1rem;
  font-weight: 600;
  color: #1f2937;
  margin-bottom: 16px;
}

.api-table {
  width: 100%;
  font-size: 0.75rem;
  border-collapse: collapse;
}

.api-table th,
.api-table td {
  padding: 6px 8px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.api-table th {
  font-weight: 600;
  color: #4b5563;
  background: #f3f4f6;
}

.api-table td {
  color: #6b7280;
}

.api-note {
  margin-top: 12px;
  font-size: 0.75rem;
  color: #9ca3af;
}
</style>
