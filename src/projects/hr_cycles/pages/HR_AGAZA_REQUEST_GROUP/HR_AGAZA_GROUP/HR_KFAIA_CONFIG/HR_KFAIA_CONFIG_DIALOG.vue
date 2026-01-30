<template>
  <Dialog header="إعدادات تقرير الكفائة" modal :style="{ width: '30vw' }" >
    <div class="flex flex-col gap-4 items-end w-full h-full justify-start font-bold pt-6">
      <div class="flex flex-row items-center justify-between w-full gap-2">
        <span> تفعيل المجموعة</span>

        <InputNumber @input="changeNumber" v-model="PeriodValue" class="w-2/3" />
      </div>
      <div class="flex flex-row items-center justify-between w-full gap-2">
        <span> معدل التكرار كل </span>

        <Dropdown
          v-on:change="CalcEndDate"
          :disabled="PeriodValue == null"
          v-model="PeriodType"
          :options="RecType"
          option-label="TypeName"
          class="w-2/3"
          date-format="yy/mm/dd"
        ></Dropdown>
      </div>
      <div class="flex flex-row items-center justify-between w-full gap-2">
        <span> تاريخ البداية </span>

        <Calendar
          v-on:date-select="CalcEndDate"
          :disabled="PeriodType == null || PeriodValue == null"
          v-model="StartDate"
          class="w-2/3 relative"
          :min-date="new Date()"
          date-format="yy/mm/dd"
        ></Calendar>
      </div>
      <div class="flex flex-row items-center justify-between w-full gap-2">
        <span> تاريخ النهاية </span>

        <Calendar v-model="EndDate" class="w-2/3 relative" disabled="true" date-format="yy/mm/dd"></Calendar>
      </div>
      <div class="items-end flex justify-end w-full">
        <Button  severity="success"  @click="SubmitActivationParams"><span>
          {{ buttonLabel }}
        </span></Button>
      </div>
    </div>
  </Dialog>
</template>

<script setup>
import { watch, ref, reactive, defineEmits } from 'vue'
import { number, object } from 'yup'
import { useHrKfaiaItemStore } from '@/projects/hr_cycles/stores/hrKfaiaItemStore.js'

const HrKfaiaConfigStore = useHrKfaiaItemStore()
const emit = defineEmits()
const props = defineProps({
  GROUPID: {
    type: number,
    required: true
  },

  OldConfig: {
    type: object,
    required: true,
    default: null
  },
  configDialogVisible: {
    type: Boolean,
    required: true
  }
})
function convertDataFormat(dateString) {
  const [day, month, year] = dateString.split('/')
  const formatDate = `${year}/${day}/${month}`
  return formatDate
}
const buttonLabel = ref()
const PeriodValue = ref(null)
const PeriodType = ref(null)
const StartDate = ref(null)
const EndDate = ref(null)
const editFlag = ref(true)
const CalcEndDate = () => {
  if (StartDate.value) {
    const newDay = PeriodValue.value
    const updateDate = new Date(StartDate.value)

    if (PeriodType.value.code == 1) {
      EndDate.value = convertDataFormat(new Date(updateDate.setDate(updateDate.getDate() + newDay)).toLocaleDateString())
    } else if (PeriodType.value.code == 2) {
      EndDate.value = convertDataFormat(new Date(updateDate.setDate(updateDate.getDate() + newDay * 7)).toLocaleDateString())
    } else if (PeriodType.value.code == 0) {
      EndDate.value = convertDataFormat(new Date(updateDate.setHours(updateDate.getHours() + newDay )).toLocaleDateString())
    } else if (PeriodType.value.code == 3) {
      EndDate.value = convertDataFormat(new Date(updateDate.setMonth(updateDate.getMonth() + newDay)).toLocaleDateString())
    } else if (PeriodType.value.code == 4) {
      EndDate.value = convertDataFormat(new Date(updateDate.setFullYear(updateDate.getFullYear() + newDay)).toLocaleDateString())
    } else EndDate.value = null
  }
}
function changeNumber(newvalue) {
  PeriodValue.value = newvalue.value
  CalcEndDate()
}
const RecType = reactive([
  { TypeName: 'ساعة', code: 0 },

  { TypeName: 'يوم', code: 1 },
  { TypeName: 'اسبوع', code: 2 },
  { TypeName: 'شهر', code: 3 },
  { TypeName: 'سنة', code: 4 }
])
watch(
  () => props.configDialogVisible,
  async (newVal) => {
    props.OldConfig == '' ? (buttonLabel.value = 'إضافة') : (buttonLabel.value = 'تعديل')
    if (newVal) {
      if (props.OldConfig != '') {
        PeriodType.value = RecType.find((x) => x.code == props.OldConfig.REPORT_PERIOD_TYPE)
        StartDate.value = convertDataFormat(new Date(props.OldConfig.START_DATE).toLocaleDateString())
        EndDate.value = convertDataFormat(new Date(props.OldConfig.END_DATE).toLocaleDateString())
        PeriodValue.value = parseInt(props.OldConfig.REPORT_PERIOD_VALUE)
      }
    } else ResetData()
  }
)

const SubmitActivationParams = async () => {
  if (PeriodType.value == null || EndDate.value == null || StartDate.value == null || PeriodValue.value == null) {
   
  } else {
    let formData = new FormData()
    formData.append('START_DATE', new Date(StartDate.value).toDateString())
    formData.append('END_DATE', new Date(EndDate.value).toDateString())
    formData.append('REPORT_PERIOD_TYPE', PeriodType.value.code)
    formData.append('REPORT_PERIOD_VALUE', PeriodValue.value)
    formData.append('HR_REQUEST_GROUP', props.GROUPID)
    try {
      await HrKfaiaConfigStore.createHrKfaiaConfig(formData)
      
      emit('closeConfigDialog')
    } catch (error) {
     
    }
    editFlag.value = true
  }
}

const ResetData = () => {
  PeriodType.value = null
  EndDate.value = null
  StartDate.value = null
  PeriodValue.value = null
}
</script>

<style>
.formConfigGroup div {
  display: flex-end;
  text-align: end;
  /* justify-content: start; */
}
</style>
