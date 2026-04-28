<template>
  <div class="reimbursement-form">
    <el-card v-if="!submitted" class="form-card">
      <template #header>
        <div class="card-header">
          <h2>企业报销申请</h2>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        label-position="left"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="报销类型" prop="reimbursementType">
              <el-select
                v-model="formData.reimbursementType"
                placeholder="请选择报销类型"
                style="width: 100%"
              >
                <el-option label="差旅报销" value="travel" />
                <el-option label="采购报销" value="purchase" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="申请金额" prop="totalAmount">
              <el-input-number
                v-model="formData.totalAmount"
                :min="0"
                :precision="2"
                style="width: 100%"
                placeholder="请输入申请金额"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">类型详情</el-divider>

        <transition name="fade">
          <div v-if="formData.reimbursementType === 'travel'" key="travel">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="出发地" prop="travelInfo.departure">
                  <el-input
                    v-model="formData.travelInfo.departure"
                    placeholder="请输入出发地"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="目的地" prop="travelInfo.destination">
                  <el-input
                    v-model="formData.travelInfo.destination"
                    placeholder="请输入目的地"
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="出行日期" prop="travelInfo.travelDate">
                  <el-date-picker
                    v-model="formData.travelInfo.travelDate"
                    type="date"
                    placeholder="选择出行日期"
                    style="width: 100%"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
            </el-row>
          </div>

          <div v-else-if="formData.reimbursementType === 'purchase'" key="purchase">
            <el-form-item label="供应商" prop="purchaseInfo.supplier">
              <el-input
                v-model="formData.purchaseInfo.supplier"
                placeholder="请输入供应商名称"
              />
            </el-form-item>
          </div>
        </transition>

        <el-divider content-position="left">明细行</el-divider>

        <div class="detail-section">
          <div class="detail-header">
            <span>明细列表</span>
            <el-button type="primary" link @click="addDetailRow">
              + 新增明细
            </el-button>
          </div>

          <el-table
            :data="formData.detailRows"
            border
            row-key="id"
            @sort-change="handleSortChange"
          >
            <el-table-column label="序号" width="60" align="center">
              <template #default="{ $index }">
                {{ $index + 1 }}
              </template>
            </el-table-column>
            <el-table-column label="名称" prop="name">
              <template #default="{ row }">
                <el-form-item
                  :prop="`detailRows.${getIndexById(row.id)}.name`"
                  :rules="detailRules.name"
                  style="margin: 0"
                >
                  <el-input
                    v-model="row.name"
                    placeholder="请输入名称"
                    size="small"
                  />
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column label="金额" prop="amount" width="150">
              <template #default="{ row }">
                <el-form-item
                  :prop="`detailRows.${getIndexById(row.id)}.amount`"
                  :rules="detailRules.amount"
                  style="margin: 0"
                >
                  <el-input-number
                    v-model="row.amount"
                    :min="0"
                    :precision="2"
                    size="small"
                    style="width: 100%"
                    @change="calculateRowSubtotal(row)"
                  />
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column label="税率(%)" prop="taxRate" width="120">
              <template #default="{ row }">
                <el-form-item
                  :prop="`detailRows.${getIndexById(row.id)}.taxRate`"
                  :rules="detailRules.taxRate"
                  style="margin: 0"
                >
                  <el-select v-model="row.taxRate" size="small" @change="calculateRowSubtotal(row)">
                    <el-option :label="0" :value="0" />
                    <el-option :label="6" :value="6" />
                    <el-option :label="9" :value="9" />
                    <el-option :label="13" :value="13" />
                  </el-select>
                </el-form-item>
              </template>
            </el-table-column>
            <el-table-column label="税额" width="120" align="right">
              <template #default="{ row }">
                <span>{{ formatMoney(row.taxAmount) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="小计" width="120" align="right">
              <template #default="{ row }">
                <span style="font-weight: bold">{{ formatMoney(row.subtotal) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="排序" width="100" align="center">
              <template #default="{ $index }">
                <el-button
                  :icon="ArrowUp"
                  size="small"
                  circle
                  :disabled="$index === 0"
                  @click="moveRow($index, -1)"
                />
                <el-button
                  :icon="ArrowDown"
                  size="small"
                  circle
                  :disabled="$index === formData.detailRows.length - 1"
                  @click="moveRow($index, 1)"
                />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ row }">
                <el-button
                  type="danger"
                  link
                  size="small"
                  :disabled="formData.detailRows.length <= 1"
                  @click="deleteDetailRow(row.id)"
                >
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="total-summary">
            <div class="total-item">
              <span>明细不含税合计：</span>
              <span class="amount">{{ formatMoney(amountTotal) }}</span>
            </div>
            <div class="total-item">
              <span>税额合计：</span>
              <span class="amount">{{ formatMoney(taxTotal) }}</span>
            </div>
            <div class="total-item total-row">
              <span>明细总额合计：</span>
              <span class="amount highlight">{{ formatMoney(subtotalTotal) }}</span>
            </div>
          </div>
        </div>

        <el-divider content-position="left">发票附件</el-divider>

        <el-form-item label="上传发票">
          <el-upload
            ref="uploadRef"
            :auto-upload="false"
            :on-change="handleUploadChange"
            :on-remove="handleUploadRemove"
            :file-list="formData.invoices"
            :limit="10"
            list-type="picture"
            accept=".jpg,.jpeg,.png,.pdf"
          >
            <el-button type="primary">选择文件</el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持 jpg、jpeg、png、pdf 格式，最多上传 10 个文件
              </div>
            </template>
            <template #file="{ file }">
              <div class="upload-file-item">
                <el-image
                  v-if="isImageFile(file.name)"
                  :src="file.url"
                  :preview-src-list="getImagePreviewList(file)"
                  :preview-teleported="true"
                  fit="cover"
                  class="file-thumbnail"
                />
                <div v-else class="file-icon">
                  <el-icon :size="40"><Document /></el-icon>
                </div>
                <span class="file-name">{{ file.name }}</span>
                <span class="file-size">{{ formatFileSize(file.size) }}</span>
                <el-button
                  type="danger"
                  link
                  size="small"
                  class="delete-btn"
                  @click.stop="handleUploadRemove(file)"
                >
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </template>
          </el-upload>
        </el-form-item>

        <el-divider content-position="left">审批人</el-divider>

        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="一级审批人" prop="firstApprover">
              <el-select
                v-model="formData.firstApprover"
                placeholder="请选择一级审批人"
                style="width: 100%"
              >
                <el-option
                  v-for="item in approvers.firstLevel"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="二级审批人"
              prop="secondApprover"
              :required="needSecondApprover"
            >
              <el-select
                v-model="formData.secondApprover"
                placeholder="金额超过5000时必须选择"
                style="width: 100%"
                :disabled="!needSecondApprover"
              >
                <el-option
                  v-for="item in approvers.secondLevel"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <div v-if="needSecondApprover" class="warning-tip">
                <el-icon><Warning /></el-icon>
                <span>金额超过 5000，需要选择二级审批人</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider></el-divider>

        <div class="form-actions">
          <el-button type="primary" size="large" @click="handleSubmit" :loading="submitting">
            提交申请
          </el-button>
          <el-button size="large" @click="handleReset">重置</el-button>
        </div>
      </el-form>
    </el-card>

    <el-card v-else class="summary-card">
      <template #header>
        <div class="card-header">
          <h2>报销申请提交成功</h2>
          <el-tag type="success">已提交</el-tag>
        </div>
      </template>

      <div class="summary-content">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="报销类型">
            {{ formData.reimbursementType === 'travel' ? '差旅报销' : '采购报销' }}
          </el-descriptions-item>
          <el-descriptions-item label="申请金额">
            <span class="highlight-amount">{{ formatMoney(formData.totalAmount) }}</span>
          </el-descriptions-item>

          <template v-if="formData.reimbursementType === 'travel'">
            <el-descriptions-item label="出发地">
              {{ formData.travelInfo.departure || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="目的地">
              {{ formData.travelInfo.destination || '-' }}
            </el-descriptions-item>
            <el-descriptions-item label="出行日期" :span="2">
              {{ formData.travelInfo.travelDate || '-' }}
            </el-descriptions-item>
          </template>

          <template v-else>
            <el-descriptions-item label="供应商" :span="2">
              {{ formData.purchaseInfo.supplier || '-' }}
            </el-descriptions-item>
          </template>
        </el-descriptions>

        <el-divider content-position="left">明细信息</el-divider>

        <el-table :data="formData.detailRows" border stripe>
          <el-table-column label="序号" width="60" align="center">
            <template #default="{ $index }">
              {{ $index + 1 }}
            </template>
          </el-table-column>
          <el-table-column label="名称" prop="name" />
          <el-table-column label="金额" prop="amount" align="right">
            <template #default="{ row }">
              {{ formatMoney(row.amount) }}
            </template>
          </el-table-column>
          <el-table-column label="税率" prop="taxRate" align="center">
            <template #default="{ row }">
              {{ row.taxRate }}%
            </template>
          </el-table-column>
          <el-table-column label="税额" align="right">
            <template #default="{ row }">
              {{ formatMoney(row.taxAmount) }}
            </template>
          </el-table-column>
          <el-table-column label="小计" align="right">
            <template #default="{ row }">
              <span style="font-weight: bold">{{ formatMoney(row.subtotal) }}</span>
            </template>
          </el-table-column>
        </el-table>

        <div class="summary-total">
          <div class="total-row">
            <span>明细总额：</span>
            <span class="amount highlight">{{ formatMoney(subtotalTotal) }}</span>
          </div>
        </div>

        <el-divider content-position="left">发票附件</el-divider>

        <div v-if="formData.invoices.length > 0" class="invoice-list">
          <el-row :gutter="20">
            <el-col v-for="invoice in formData.invoices" :key="invoice.uid" :span="6">
              <div class="invoice-item">
                <el-image
                  v-if="isImageFile(invoice.name)"
                  :src="invoice.url"
                  :preview-src-list="getImagePreviewList(invoice)"
                  :preview-teleported="true"
                  fit="cover"
                  class="invoice-preview"
                />
                <div v-else class="invoice-icon">
                  <el-icon :size="48"><Document /></el-icon>
                </div>
                <span class="invoice-name">{{ invoice.name }}</span>
              </div>
            </el-col>
          </el-row>
        </div>
        <el-empty v-else description="暂无发票附件" :image-size="80" />

        <el-divider content-position="left">审批信息</el-divider>

        <el-descriptions :column="2" border>
          <el-descriptions-item label="一级审批人">
            {{ getApproverName('firstLevel', formData.firstApprover) }}
          </el-descriptions-item>
          <el-descriptions-item label="二级审批人">
            {{ formData.secondApprover ? getApproverName('secondLevel', formData.secondApprover) : '-' }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <div class="summary-actions">
        <el-button type="primary" size="large" @click="handleNewApplication">
          新建申请
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import {
  ElMessage,
  ElMessageBox
} from 'element-plus'
import {
  ArrowUp,
  ArrowDown,
  Document,
  Delete,
  Warning
} from '@element-plus/icons-vue'

const formRef = ref(null)
const uploadRef = ref(null)
const submitting = ref(false)
const submitted = ref(false)

const formData = reactive({
  reimbursementType: '',
  totalAmount: null,
  travelInfo: {
    departure: '',
    destination: '',
    travelDate: ''
  },
  purchaseInfo: {
    supplier: ''
  },
  detailRows: [],
  invoices: [],
  firstApprover: '',
  secondApprover: ''
})

const approvers = {
  firstLevel: [
    { label: '张三（部门经理）', value: 'zhangsan' },
    { label: '李四（部门经理）', value: 'lisi' },
    { label: '王五（部门经理）', value: 'wangwu' }
  ],
  secondLevel: [
    { label: '赵六（财务总监）', value: 'zhaoliu' },
    { label: '钱七（财务总监）', value: 'qianqi' },
    { label: '孙八（副总经理）', value: 'sunba' }
  ]
}

const detailRules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' }
  ],
  taxRate: [{ required: true, message: '请选择税率', trigger: 'change' }]
}

const formRules = reactive({
  reimbursementType: [
    { required: true, message: '请选择报销类型', trigger: 'change' }
  ],
  totalAmount: [
    { required: true, message: '请输入申请金额', trigger: 'blur' },
    { type: 'number', min: 0.01, message: '金额必须大于0', trigger: 'blur' }
  ],
  travelInfo: {
    departure: [
      {
        validator: (rule, value, callback) => {
          if (formData.reimbursementType === 'travel' && !value) {
            callback(new Error('请输入出发地'))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ],
    destination: [
      {
        validator: (rule, value, callback) => {
          if (formData.reimbursementType === 'travel' && !value) {
            callback(new Error('请输入目的地'))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ],
    travelDate: [
      {
        validator: (rule, value, callback) => {
          if (formData.reimbursementType === 'travel' && !value) {
            callback(new Error('请选择出行日期'))
          } else {
            callback()
          }
        },
        trigger: 'change'
      }
    ]
  },
  purchaseInfo: {
    supplier: [
      {
        validator: (rule, value, callback) => {
          if (formData.reimbursementType === 'purchase' && !value) {
            callback(new Error('请输入供应商'))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ]
  },
  firstApprover: [
    { required: true, message: '请选择一级审批人', trigger: 'change' }
  ],
  secondApprover: [
    {
      validator: (rule, value, callback) => {
        if (needSecondApprover.value && !value) {
          callback(new Error('金额超过5000时必须选择二级审批人'))
        } else {
          callback()
        }
      },
      trigger: 'change'
    }
  ]
})

const needSecondApprover = computed(() => {
  return formData.totalAmount !== null && formData.totalAmount >= 5000
})

const amountTotal = computed(() => {
  return formData.detailRows.reduce((sum, row) => sum + (row.amount || 0), 0)
})

const taxTotal = computed(() => {
  return formData.detailRows.reduce((sum, row) => sum + (row.taxAmount || 0), 0)
})

const subtotalTotal = computed(() => {
  return formData.detailRows.reduce((sum, row) => sum + (row.subtotal || 0), 0)
})

const generateId = () => {
  return Date.now() + Math.random().toString(36).substr(2, 9)
}

const addDetailRow = () => {
  formData.detailRows.push({
    id: generateId(),
    name: '',
    amount: null,
    taxRate: 0,
    taxAmount: 0,
    subtotal: 0
  })
}

const deleteDetailRow = (id) => {
  const index = formData.detailRows.findIndex(row => row.id === id)
  if (index !== -1 && formData.detailRows.length > 1) {
    formData.detailRows.splice(index, 1)
  }
}

const getIndexById = (id) => {
  return formData.detailRows.findIndex(row => row.id === id)
}

const calculateRowSubtotal = (row) => {
  const amount = row.amount || 0
  const taxRate = row.taxRate || 0
  row.taxAmount = parseFloat((amount * taxRate / 100).toFixed(2))
  row.subtotal = parseFloat((amount + row.taxAmount).toFixed(2))
}

const moveRow = (index, direction) => {
  const newIndex = index + direction
  if (newIndex < 0 || newIndex >= formData.detailRows.length) return
  
  const temp = formData.detailRows[index]
  formData.detailRows.splice(index, 1)
  formData.detailRows.splice(newIndex, 0, temp)
}

const handleSortChange = (sortInfo) => {
  console.log('排序变更:', sortInfo)
}

const formatMoney = (amount) => {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '¥0.00'
  }
  return `¥${parseFloat(amount).toFixed(2)}`
}

const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

const isImageFile = (fileName) => {
  const ext = fileName.toLowerCase().split('.').pop()
  return ['jpg', 'jpeg', 'png'].includes(ext)
}

const getImagePreviewList = (file) => {
  if (isImageFile(file.name)) {
    return [file.url]
  }
  return []
}

const handleUploadChange = (file, fileList) => {
  formData.invoices = [...fileList]
}

const handleUploadRemove = (file, fileList) => {
  const index = formData.invoices.findIndex(item => item.uid === file.uid)
  if (index !== -1) {
    formData.invoices.splice(index, 1)
  }
}

const getApproverName = (level, value) => {
  const list = approvers[level] || []
  const item = list.find(item => item.value === value)
  return item ? item.label : value
}

const validateForm = async () => {
  try {
    await formRef.value.validate()
    
    if (formData.totalAmount !== subtotalTotal.value) {
      ElMessage.error('申请金额必须等于明细总额合计')
      return false
    }
    
    return true
  } catch (error) {
    console.error('表单校验失败:', error)
    return false
  }
}

const handleSubmit = async () => {
  const isValid = await validateForm()
  if (!isValid) return
  
  try {
    await ElMessageBox.confirm(
      '确认提交报销申请吗？提交后将进入审批流程。',
      '提交确认',
      {
        confirmButtonText: '确认提交',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    submitting.value = true
    
    await new Promise(resolve => setTimeout(resolve, 1000))
    
    submitting.value = false
    submitted.value = true
    ElMessage.success('报销申请提交成功！')
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('提交失败:', error)
      ElMessage.error('提交失败，请稍后重试')
    }
  }
}

const handleReset = () => {
  formRef.value.resetFields()
  formData.detailRows = []
  formData.invoices = []
  addDetailRow()
}

const handleNewApplication = () => {
  submitted.value = false
  handleReset()
}

onMounted(() => {
  addDetailRow()
})
</script>

<style scoped>
.reimbursement-form {
  width: 100%;
  max-width: 1200px;
}

.form-card,
.summary-card {
  width: 100%;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  font-size: 14px;
  color: #606266;
}

.total-summary {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}

.total-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #606266;
}

.total-item.total-row {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.total-item .amount {
  min-width: 100px;
  text-align: right;
}

.total-item .amount.highlight {
  color: #409eff;
  font-size: 18px;
}

.warning-tip {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 6px;
  font-size: 12px;
  color: #e6a23c;
}

.form-actions {
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 20px;
}

.summary-content {
  padding: 10px 0;
}

.highlight-amount {
  font-size: 18px;
  font-weight: bold;
  color: #409eff;
}

.summary-total {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}

.summary-total .total-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.summary-total .amount {
  min-width: 100px;
  text-align: right;
}

.summary-total .amount.highlight {
  color: #409eff;
  font-size: 20px;
}

.invoice-list {
  margin-top: 10px;
}

.invoice-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fafafa;
}

.invoice-preview {
  width: 80px;
  height: 80px;
  border-radius: 4px;
  margin-bottom: 8px;
}

.invoice-icon {
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  margin-bottom: 8px;
  color: #909399;
}

.invoice-name {
  font-size: 12px;
  color: #606266;
  word-break: break-all;
  text-align: center;
  max-width: 100%;
}

.summary-actions {
  display: flex;
  justify-content: center;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.upload-file-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background-color: #fafafa;
}

.file-thumbnail {
  width: 50px;
  height: 50px;
  border-radius: 4px;
}

.file-icon {
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  color: #909399;
}

.file-name {
  flex: 1;
  font-size: 13px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.file-size {
  font-size: 12px;
  color: #909399;
  min-width: 60px;
}

.delete-btn {
  padding: 4px;
}
</style>
