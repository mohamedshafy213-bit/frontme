<template>
  <Dialog
    dir="rtl"
    v-model:visible="visible"
    modal
    :header="dialogTitle"
    :closable="false"
    :style="{ width: '70vw', maxWidth: '1200px', height: '' }"
    style="max-width: none"
    class="modern-dialog"
  >
    <!-- Add scrollable content wrapper -->
    <div class="dialog-content-wrapper">
      <form @submit.prevent="handleSubmit" class="space-y-1 m-1">
        <!-- Main Content Grid - Two Columns -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <!-- Left Column -->
          <div class="space-y-4">
            <!-- Applicant Selection -->
            <div v-show="props.isAdminMode" class="bg-slate-50 p-4 rounded-lg">
              <h3 class="text-lg font-semibold text-slate-800 mb-4">
                معلومات مقدم الطلب
              </h3>
              
              <div class="space-y-2">
                <label class="block text-sm font-medium text-slate-700">
                  مقدم الطلب <span class="text-red-500">*</span>
                </label>
                <Select
                  v-show="props.isAdminMode"
                  v-model="formData.applicantEmployee"
                  :options="props.allEmployees"
                  optionLabel="employee_name"
                  placeholder="اختر مقدم الطلب"
                  filter
                  :filterMatchMode="'contains'"
                  :virtualScrollerOptions="{ itemSize: 38 }"
                  class="w-full"
                  :class="{ 'p-invalid': errors.applicantEmployee }"
                  :loading="props.isLoadingEmployees"
                  showClear
                >
                  <template #option="slotProps">
                    <div class="items-center">
                      {{ slotProps.option.employee_name }}
                    </div>
                  </template>
                </Select>
           
                <small v-if="errors.applicantEmployee" class="text-red-500">
                  {{ errors.applicantEmployee }}
                </small>
              </div>
            </div>

            <!-- Leave for Student Section - Show only for categories 1, 2, or 3 -->
            <div v-if="showLeaveForStudentOption" class="bg-slate-50 p-4 rounded-lg">
              <h3 class="text-lg font-semibold text-slate-800 mb-4">
                نوع الطلب
              </h3>
              
              <div class="space-y-4">
                <!-- Leave Target Type Selection -->
                <div class="space-y-2">
                  <div class="bg-white p-4 rounded-lg border-2 border-slate-200">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <!-- Personal Leave Option -->
                      <div
                        class="p-3 rounded-lg border-2 cursor-pointer transition-all duration-200"
                        :class="
                          formData.leaveTargetType === 'personal'
                            ? 'border-green-500 bg-green-50'
                            : 'border-slate-200 hover:border-slate-300'
                        "
                        @click="formData.leaveTargetType = 'personal'"
                      >
                        <div class="flex items-center gap-3">
                          <div class="flex items-center">
                            <input
                              type="radio"
                              :checked="formData.leaveTargetType === 'personal'"
                              @change="formData.leaveTargetType = 'personal'"
                              class="text-green-600 focus:ring-green-500"
                            />
                          </div>
                          <div class="flex-1">
                            <div class="font-medium text-slate-800">
                              {{ categoryWord }} شخصية
                            </div>
                            <div class="text-sm text-slate-600">
                              طلب {{ categoryWord }} للمستخدم الحالي
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Student Leave Option -->
                      <div
                        class="p-3 rounded-lg border-2 cursor-pointer transition-all duration-200"
                        :class="
                          formData.leaveTargetType === 'student'
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300'
                        "
                        @click="formData.leaveTargetType = 'student'"
                      >
                        <div class="flex items-center gap-3">
                          <div class="flex items-center">
                            <input
                              type="radio"
                              :checked="formData.leaveTargetType === 'student'"
                              @change="formData.leaveTargetType = 'student'"
                              class="text-blue-600 focus:ring-blue-500"
                            />
                          </div>
                          <div class="flex-1">
                            <div class="font-medium text-slate-800">
                              {{ categoryWord }} لطالب
                            </div>
                            <div class="text-sm text-slate-600">
                              طلب {{ categoryWord }} نيابة عن طالب
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Person Selection (shown when "student" is selected) -->
                <div v-if="formData.leaveTargetType === 'student'" class="space-y-2">
                  <label class="block text-sm font-medium text-slate-700">
                    اختر الطالب <span class="text-red-500">*</span>
                  </label>
                  <Select
                    v-model="formData.forPersonId"
                    :options="personsList"
                    optionLabel="nameAr"
                    optionValue="id"
                    placeholder="اختر الطالب"
                    filter
                    :filterMatchMode="'contains'"
                    :virtualScrollerOptions="{ itemSize: 38 }"
                    class="w-full"
                    :class="{ 'p-invalid': errors.forPersonId }"
                    :loading="isLoadingPersons"
                    showClear
                  >
                    <template #option="slotProps">
                      <div class="items-center">
                        {{ slotProps.option.nameAr }}
                        <span v-if="slotProps.option.nationalId" class="text-slate-500 text-sm ms-2">
                          ({{ slotProps.option.nationalId }})
                        </span>
                      </div>
                    </template>
                  </Select>
                  <small v-if="errors.forPersonId" class="text-red-500">
                    {{ errors.forPersonId }}
                  </small>
                </div>
              </div>
            </div>

            <!-- Category Specific Fields -->
            <div v-if="categoryId === 1" class="bg-slate-50 p-4 rounded-lg">
              <h3 class="text-lg font-semibold text-slate-800 mb-4">
                تفاصيل الإجازة/الاذن
              </h3>
              <div class="space-y-4">
                <!-- Leave Type -->
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-slate-700">
                    نوع الإجازة/الاذن <span class="text-red-500">*</span>
                  </label>
                  <Select
                    v-model="formData.leaveType"
                    :options="leaveTypes"
                    optionLabel="AGAZA_N"
                    placeholder="اختر نوع الإجازة/الاذن"
                    filter
                    class="w-full"
                    :class="{ 'p-invalid': errors.leaveType }"
                    :disabled="props.isAdminMode && !formData.applicantEmployee"
                    @change="onLeaveTypeChange"
                  >
                    <template #option="slotProps">
                      <div class="items-center">
                        {{ slotProps.option.AGAZA_N }}
                      </div>
                    </template>
                  </Select>
                  <small v-if="errors.leaveType" class="text-red-500">
                    {{ errors.leaveType }}
                  </small>
                  <small v-if="props.isAdminMode && !formData.applicantEmployee" class="text-orange-600 text-sm">
                    يجب اختيار الموظف أولاً لتمكين اختيار نوع الإجازة
                  </small>
                </div>
                <!-- Balance Type Selection - Show for leave types with HAS_START_BALANCE -->
                <div
                  v-if="formData.leaveType?.HAS_START_BALANCE"
                  class="space-y-3"
                >
                  <label class="block text-sm font-medium text-slate-700">
                    نوع الرصيد <span class="text-red-500">*</span>
                  </label>
                  <div
                    class="bg-white p-4 rounded-lg border-2 border-slate-200"
                  >
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <!-- Current Balance Option -->
                      <div
                        class="p-3 rounded-lg border-2 cursor-pointer transition-all duration-200"
                        :class="
                          !formData.useTransferredBalance
                            ? 'border-green-500 bg-green-50'
                            : 'border-slate-200 hover:border-slate-300'
                        "
                        @click="selectBalanceType(false)"
                      >
                        <div class="flex items-center gap-3">
                          <div class="flex items-center">
                            <input
                              type="radio"
                              :checked="!formData.useTransferredBalance"
                              @change="selectBalanceType(false)"
                              class="text-green-600 focus:ring-green-500"
                            />
                          </div>
                          <div class="flex-1">
                            <div class="font-medium text-slate-800">
                              الرصيد الحالي
                            </div>
                            <div class="text-sm text-slate-600">
                              استخدام رصيد السنة الحالية
                            </div>
                          </div>
                        </div>
                      </div>

                      <!-- Transferred Balance Option -->
                      <div
                        class="p-3 rounded-lg border-2 cursor-pointer transition-all duration-200"
                        :class="
                          formData.useTransferredBalance
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-slate-200 hover:border-slate-300'
                        "
                        @click="selectBalanceType(true)"
                      >
                        <div class="flex items-center gap-3">
                          <div class="flex items-center">
                            <input
                              type="radio"
                              :checked="formData.useTransferredBalance"
                              @change="selectBalanceType(true)"
                              class="text-blue-600 focus:ring-blue-500"
                            />
                          </div>
                          <div class="flex-1">
                            <div class="font-medium text-slate-800">
                              الرصيد المرحل
                            </div>
                            <div class="text-sm text-slate-600">
                              استخدام الرصيد المرحل من السنة السابقة
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Is Applied Checkbox - Show only if leave type has IS_APPLIED true -->
                <div
                  v-if="formData.leaveType?.IS_APPLIED"
                  class="space-y-2"
                >
                  <div class="bg-white p-4 rounded-lg border-2 border-slate-200">
                    <div class="flex items-center gap-3">
                      <Checkbox
                        id="isApplied"
                        v-model="formData.isAppliedChecked"
                        :binary="true"
                      />
                      <label for="isApplied" class="font-medium text-slate-800 cursor-pointer">
                        يطبق
                      </label>
                    </div>
                  </div>
                </div>

                <!-- Sadad Decision Checkboxes - Only for SPECIAL leave types -->
                <div
                  v-if="shouldShowSadadDecision"
                  class="space-y-2"
                >
                  <label class="block text-sm font-medium text-slate-700">
                    قرار السداد
                  </label>
                  <div class="bg-white p-3 rounded-lg border border-slate-300">
                    <div class="flex gap-6">
                      <div class="flex items-center gap-2">
                        <input
                          type="radio"
                          id="sadadYes"
                          :checked="formData.sadadDecision === true"
                          :disabled="isSadadDecisionDisabled"
                          @change="formData.sadadDecision = true"
                          class="sadad-radio"
                        />
                        <label 
                          for="sadadYes" 
                          class="font-medium text-slate-800 cursor-pointer"
                          :class="formData.sadadDecision === true ? 'text-green-700 font-semibold' : ''"
                        >
                          أرغب
                        </label>
                      </div>
                      <div class="flex items-center gap-2">
                        <input
                          type="radio"
                          id="sadadNo"
                          :checked="formData.sadadDecision === false"
                          :disabled="isSadadDecisionDisabled"
                          @change="formData.sadadDecision = false"
                          class="sadad-radio"
                        />
                        <label 
                          for="sadadNo" 
                          class="font-medium text-slate-800 cursor-pointer"
                          :class="formData.sadadDecision === false ? 'text-red-700 font-semibold' : ''"
                        >
                          لا أرغب
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
                <!-- Acting Employee dropdown removed - now handled conditionally in approval steps -->
              </div>
            </div>
            <!-- Date Selection Section -->
            <div class="bg-slate-50 p-4 rounded-lg">
              <div class="flex gap-4">
                <!-- From Date -->
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-slate-700">
                    من<span class="text-red-500">*</span>
                  </label>
                  <!-- :minDate="minDate" -->

                  <DatePicker
                    v-model="formData.fromDate"
                    iconDisplay="input"
                    dateFormat="yy/mm/dd"
                    placeholder="اختر تاريخ البداية"
                    class="w-full"
                    :class="{ 'p-invalid': errors.fromDate }"
                    @date-select="onFromDateChange"
                  />
                  <small v-if="errors.fromDate" class="text-red-500">
                    {{ errors.fromDate }}
                  </small>
                </div>

                <!-- To Date -->
                <div v-if="categoryId !== 3" class="space-y-2">
                  <label class="block text-sm font-medium text-slate-700">
                    الى<span class="text-red-500">*</span>
                  </label>
                  <DatePicker
                    v-model="formData.toDate"
                    :disabled="!formData.fromDate"
                    :minDate="formData.fromDate"
                    iconDisplay="input"
                    dateFormat="yy/mm/dd"
                    placeholder="اختر تاريخ النهاية"
                    class="w-full"
                    :class="{ 'p-invalid': errors.toDate }"
                    @date-select="calculateDays"
                  />
                  <small v-if="errors.toDate" class="text-red-500">
                    {{ errors.toDate }}
                  </small>
                </div>
                <div
                  v-if="calculatedDays > 0"
                  class="mt-2 flex flex-col items-center px-4 py-1 bg-blue-50 border border-blue-400 rounded-lg"
                >
                  <div class="text-blue-800 font-medium text-center">
                    {{ formatDaysToYMD(calculatedDays) }}
                  </div>
                </div>
              </div>

              <!-- Days Count Display -->
            </div>

            <!-- Department Selection for Category 2 -->
            <div v-if="categoryId === 2" class="bg-slate-50 p-4 rounded-lg">
              <h3 class="text-lg font-semibold text-slate-800 mb-4">
                تفاصيل المأمورية
              </h3>

              <div class="space-y-4">
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-slate-700">
                    الجهة <span class="text-red-500">*</span>
                  </label>
                  <div class="flex gap-2">
                    <InputText
                      v-model="selectedDepartmentName"
                      :disabled="true"
                      placeholder="اختر الجهة من القائمة"
                      class="flex-1"
                      :class="{ 'p-invalid': errors.department }"
                    />
                    <Button
                      type="button"
                      label="اختر الجهة"
                      @click="customTreeRef.dialogVisible = true"
                      class="bg-blue-600 hover:bg-blue-700"
                    />
                  </div>
                  <small v-if="errors.department" class="text-red-500">
                    {{ errors.department }}
                  </small>
                </div>

                <!-- Mission Purpose Notes Field -->
                <div class="space-y-2">
                  <label class="block text-sm font-medium text-slate-700">
                    الغرض من المأمورية
                  </label>
                  <Textarea
                    v-model="formData.missionPurpose"
                    placeholder="أدخل الغرض من المأمورية..."
                    rows="4"
                    class="w-full"
                    :autoResize="true"
                  />
                </div>
              </div>
            </div>

            <!-- Clinic Selection for Category 3 -->
            <div v-if="categoryId === 3" class="bg-slate-50 p-4 rounded-lg">
           
              <div class="space-y-2">
                <label class="block text-sm font-medium text-slate-700">
                  العيادة <span class="text-red-500">*</span>
                </label>
                <Select
                  v-model="formData.clinic"
                  :options="clinics"
                  optionLabel="CLINIC_NAME"
                  placeholder="اختر العيادة"
                  filter
                  class="w-full"
                  :class="{ 'p-invalid': errors.clinic }"
                >
                  <template #option="slotProps">
                    <div class="items-center">
                      {{ slotProps.option.CLINIC_NAME }}
                    </div>
                  </template>
                </Select>
                <small v-if="errors.clinic" class="text-red-500">
                  {{ errors.clinic }}
                </small>
              </div>
            </div>
          </div>

          <!-- Right Column -->
          <div class="space-y-4">
            <!-- Enhanced Leave Balance Information Section -->
            <div
              v-if="formData.leaveType && categoryId === 1"
              class="bg-white p-4 rounded-lg border"
            >
              <h4 class="font-semibold text-slate-800 mb-3">معلومات الرصيد والحد الأقصى</h4>

              <!-- Loading state for balance data -->
              <div
                v-if="isLoadingBalance"
                class="flex justify-center items-center py-8"
              >
                <ProgressSpinner
                  style="width: 40px; height: 40px"
                  strokeWidth="4"
                />
                <span class="mr-3 text-slate-600"
                  >جاري تحميل بيانات الرصيد...</span
                >
              </div>

              <!-- Balance Information -->
              <div v-else class="space-y-2">
             
                <!-- Max Limit Information - Show in both add and edit modes when API data is available -->
        <div v-if="getCurrentAgazaData() || (!props.isAddMode && (editData?._original?.MAXLIMIT || editData?.MAXLIMIT))" class="mt-4 p-3 rounded-lg border bg-blue-50 border-blue-200">
                  <div class="grid grid-cols-3 gap-4 text-sm">
                    <!-- Balance Field -->
                    <div class="text-center">
                      <div class="font-medium text-blue-800">
                        الحد الاقصى
                      </div>
                      <div class="text-lg font-bold text-blue-700">
                        {{ formatDaysToYMD(getCurrentAgazaData()?.MAX_LIMIT || editData?._original?.MAXLIMIT || editData?.MAXLIMIT) }}
                      </div>
                    </div>
                    
                    <!-- Used Field -->
                    <div class="text-center">
                      <div class="font-medium text-blue-800">
                        {{ props.isAddMode ? 'المستخدم قبل الإضافة' : 'المستخدم قبل التعديل' }}
                      </div>
                      <div class="text-lg font-bold text-blue-700">
                        {{ formatDaysToYMD(getCurrentAgazaData()?.USED_DAYS || editData?._original?.USED_DAYS || 0) }}
                      </div>
                    </div>
                    
                    <!-- Remaining Field (calculated from date changes) -->
                    <div class="text-center">
                      <div class="font-medium text-blue-800">
                        {{ props.isAddMode ? 'المتبقي قبل الإضافة' : 'المتبقي قبل التعديل' }}
                      </div>
                      <div class="text-lg font-bold text-blue-700">
                        {{ formatDaysToYMD(calculatedRemainingDays) }}
                      </div>
                    </div>
                  </div>
                  
                  <!-- Informational warning when limit is exceeded -->
                  <div v-if="calculatedRemainingDays < 0" class="mt-3 p-2 bg-orange-100 rounded border border-orange-300">
                    <div class="flex items-center gap-2">
                      <AlertCircle class="w-4 h-4 text-orange-600" />
                      <span class="text-orange-800 font-medium text-sm">
                        ملاحظة: عدد الأيام المطلوبة ({{ calculatedDays }}) يتجاوز الحد الأقصى المسموح ({{ formatDaysToYMD(getCurrentAgazaData()?.MAX_LIMIT || editData?._original?.MAXLIMIT || editData?.MAXLIMIT) }})
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Balance Display Grid -->
                <div v-if="leaveBalanceData" class="space-y-2">
                  <!-- Balance Grid -->
                  <div
                    class="grid gap-1 text-sm"
                    :class="getBalanceGridClass()"
                  >
                    <!-- Show Current Balance only if NOT using transferred balance or no balance selection -->
                    <div
                      v-if="
                        !formData.useTransferredBalance ||
                        !formData.leaveType?.HAS_START_BALANCE
                      "
                      class="flex justify-center items-center  rounded-lg"
                      :class="
                        !formData.useTransferredBalance &&
                        formData.leaveType?.HAS_START_BALANCE
                          ? 'bg-green-100 border-2 border-green-300'
                          : 'bg-slate-50'
                      "
                    >
                      <div class="font-medium  text-slate-600">
                         إجمالي الرصيد الحالي :
                      </div>
                      <div
                        class="text-lg font-bold"
                        :class="
                          !formData.useTransferredBalance &&
                          formData.leaveType?.HAS_START_BALANCE
                            ? 'text-green-700'
                            : 'text-slate-700'
                        "
                      >
                        {{ leaveBalanceData.AGAZA_RASID || 0 }}
                      </div>
                    </div>

                    <!-- Show Transferred Balance only if using transferred balance or no balance selection -->
                    <div
                      v-if="
                        formData.useTransferredBalance ||
                        !formData.leaveType?.HAS_START_BALANCE
                      "
                      class="text-center p-3 rounded-lg"
                      :class="
                        formData.useTransferredBalance &&
                        formData.leaveType?.HAS_START_BALANCE
                          ? 'bg-blue-100 border-2 border-blue-300'
                          : 'bg-slate-50'
                      "
                    >
                      <div class="font-medium text-slate-600">
                        إجمالي الرصيد المرحل :
                      </div>  
                      <div
                        class="text-lg font-bold"
                        :class="
                          formData.useTransferredBalance &&
                          formData.leaveType?.HAS_START_BALANCE
                            ? 'text-blue-700'
                            : 'text-slate-700'
                        "
                      >
                        {{ leaveBalanceData.RASID_MORAHAL || 0 }}
                      </div>
                    </div>

                    <!-- Always show consumed and remaining -->
                    <div class="flex justify-center items-center   rounded-lg">
                      <div class="font-medium  text-slate-600"> المستهلك :</div>
                      <div class="text-lg font-bold  text-orange-600">
                        {{ getConsumedDays() }}
                      </div>
                    </div>

                    <div
                      class="flex justify-center items-center  rounded-lg"
                      :class="
                        remainingBalance >= 0 ? 'bg-purple-50' : 'bg-red-50'
                      "
                    >
                      <div class="font-medium text-slate-600">المتبقي :</div>
                      <div
                        class="text-lg font-bold"
                        :class="
                          remainingBalance >= 0
                            ? 'text-purple-600'
                            : 'text-red-600'
                        "
                      >
                        {{ remainingBalance }}
                      </div>
                    </div>
                  </div>


                  <!-- Informational Warning for Balance -->
                  <div
                    v-if="shouldPreventSaveDueToBalance"
                    class="p-3 bg-orange-100 rounded-lg border-2 border-orange-300"
                  >
                    <div class="flex items-center gap-2">
                      <AlertCircle class="w-4 h-4 text-orange-600" />
                      <span class="text-orange-800 font-bold text-sm">
                        ملاحظة: عدد أيام الإجازة/الاذن المطلوبة ({{
                          calculatedDays
                        }}) يتجاوز الرصيد المتاح ({{ remainingBalance }})
                      </span>
                    </div>
                  </div>

                  <!-- Positive Balance Confirmation -->
                  <div
                    v-else-if="calculatedDays > 0 && calculatedDays <= remainingBalance"
                    class="p-3 bg-green-50 rounded-lg border border-green-200"
                  >
                    <div class="flex items-center gap-2">
                      <CheckCircle class="w-4 h-4 text-green-600" />
                      <span class="text-green-800 font-medium text-sm">
                        يمكن استخدام {{ calculatedDays }} أيام من الرصيد المتاح
                        ({{ remainingBalance }})
                      </span>
                    </div>
                  </div>
                </div>

                <!-- No Balance Data State - Compact Version -->
                <div
                  v-else-if="!isLoadingBalance"
                  class="text-center p-3 bg-slate-50 rounded-lg"
                >
                  <AlertCircle class="w-5 h-5 text-slate-400 mb-1" />
                  <p class="text-slate-600 text-sm">
                    {{
                      leaveTypeNotFound
                        ? `لا توجد بيانات رصيد متاحة لنوع الإجازة/الاذن "${formData.leaveType?.AGAZA_N}"`
                        : "لا توجد بيانات رصيد متاحة لهذا النوع من الإجازات/الاذونات"
                    }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Approvals Section -->
            <div class="bg-slate-50 p-4 rounded-lg">
              <h3 class="text-lg font-semibold text-slate-800 mb-4">
                التصديقات
              </h3>
              <div class="space-y-3">
                <div
                  v-for="(approval, index) in approvals"
                  :key="index"
                  class="bg-white p-3 rounded-lg border"
                >
                  <div class="space-y-2">
                    <div
                      class="flex items-center gap-2 text-sm font-medium text-slate-700"
                    >
                      <span>{{ approval.label }}</span>
                      <span
                        class="text-orange-500"
                      >
                       {{ approval.stepData.JOB_NAME !== 'Unknown' ? ('(' + approval.stepData.JOB_NAME + ')') : '' }}
                      </span>
                    </div>
                    <Select
                      v-model="approval.selectedEmployee"
                      :options="approval.employees"
                      optionLabel="EmployeeName"
                      :disabled="approval.employees.length === 1"
                      filter
                      placeholder="اختر الموظف المسؤول"
                      class="w-full approval-dropdown"
                      :class="{
                        'p-invalid': errors[`approval_${index}`],
                        'bg-slate-100': approval.employees.length === 1,
                      }"
                    />
                    <small
                      v-if="errors[`approval_${index}`]"
                      class="text-red-500"
                    >
                      {{ errors[`approval_${index}`] }}
                    </small>
                  </div>
                </div>
              </div>
            </div>

            <!-- Attendance Deduction Section -->
            <div v-if="cycleCategoryData" class="bg-slate-50 p-4 rounded-lg">
              <h3 class="text-lg font-semibold text-slate-800 mb-4">
                حسبة الحضور
              </h3>
              <div class="bg-white p-4 rounded-lg border border-slate-200">
                <div class="space-y-3">
                  <!-- Total Attendance Points -->
                  <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-slate-700">
                      درجة الحضور الحالية:
                    </span>
                    <span 
                      v-if="isLoadingAttendanceDegree"
                      class="text-lg font-bold text-slate-500"
                    >
                      جاري التحميل...
                    </span>
                    <span 
                      v-else-if="currentAttendanceDegree === null"
                      class="text-lg font-bold text-orange-600"
                    >
                      لايوجد تسكين للطالب
                    </span>
                    <span 
                      v-else
                      class="text-lg font-bold text-slate-800"
                    >
                      {{ currentAttendanceDegree }}
                    </span>
                  </div>

                  <!-- Deduction Per Day -->
                  <div class="flex justify-between items-center">
                    <span class="text-sm font-medium text-slate-700">
                      درجات الخصم لليوم الواحد:
                    </span>
                    <span class="text-lg font-bold text-blue-600">
                      {{ cycleCategoryData.DEGREE || 0 }}
                    </span>
                  </div>

                  <!-- Total Deduction -->
                  <div class="flex justify-between items-center pt-2 border-t border-slate-200">
                    <span class="text-sm font-medium text-slate-700">
                      إجمالي درجات الخصم ({{ categoryId === 3 ? 1 : calculatedDays }} يوم):
                    </span>
                    <span class="text-lg font-bold text-orange-600">
                      {{ totalAttendanceDeduction }}
                    </span>
                  </div>

                  <!-- Remaining Points -->
                  <div class="flex justify-between items-center pt-2 border-t-2 border-slate-300">
                    <span class="text-sm font-semibold text-slate-800">
                      الباقي من درجات الحضور:
                    </span>
                    <span 
                      v-if="remainingAttendancePoints === null"
                      class="text-xl font-bold text-orange-600"
                    >
                      لايوجد تسكين للطالب
                    </span>
                    <span 
                      v-else
                      class="text-xl font-bold"
                      :class="remainingAttendancePoints >= 0 ? 'text-green-600' : 'text-red-600'"
                    >
                      {{ remainingAttendancePoints }}
                    </span>
                  </div>

                  <!-- Warning if remaining is negative -->
                  <div 
                    v-if="remainingAttendancePoints !== null && remainingAttendancePoints < 0"
                    class="mt-3 p-3 bg-red-50 rounded-lg border border-red-200"
                  >
                    <div class="flex items-center gap-2">
                      <AlertCircle class="w-4 h-4 text-red-600" />
                      <span class="text-sm text-red-800 font-medium">
                        عدد أيام الإجازة يتجاوز الحد المسموح به للحضور
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>

    <!-- Dialog Footer -->
    <div class="flex justify-between w-full pt-2 border-t">
      <Button
        :label="isAddMode ? 'إضافة' : 'تعديل'"
        @click="handleSubmit"
        :loading="isLoading"
        class="px-8 py-2 bg-blue-600 hover:bg-blue-700"
      />
      <Button
        severity="secondary"
        label="إلغاء"
        @click="closeDialog"
        class="px-8 py-2"
      />
    </div>
  </Dialog>

  <!-- Department Selection Tree (for Category 2) -->
  <CustomTree
  
v-if="categoryId === 2"
    ref="customTreeRef"
    @sendObject="handleReceivedGeha"
  />
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useLeaveRequestsStore } from "@/projects/hr_cycles/stores/leaveRequestsStore";
import { useLeaveTypesStore } from "@/projects/hr_cycles/stores/leaveTypesStore";
import { useHrWorkCatStore } from "@/projects/hr_cycles/stores/hrWorkCatStore";
import { useLeaveBalanceStore } from "@/projects/hr_cycles/stores/leaveBalanceStore";

import CustomTree from "@/components/CustomTree.vue";
const visible = defineModel(false);

// Props
const props = defineProps({
  isAddMode: {
    type: Boolean,
    default: true,
  },
  requestId: {
    type: [String, Number],
    default: null,
  },
  editData: {
    type: Object,
    default: null,
  },
  leaveTypes: {
    type: Array,
    default: () => [],
  },
  leaveStatuses: {
    type: Array,
    default: () => [],
  },
  allEmployees: {
    type: Array,
    default: () => [],
  },
  isLoadingEmployees: {
    type: Boolean,
    default: false,
  },
  isAdminMode: {
    type: Boolean,
    default: false,
  },
});

// Dependencies
const route = useRoute();
const leaveRequestsStore = useLeaveRequestsStore();
const leaveTypesStore = useLeaveTypesStore();
const hrWorkCatStore = useHrWorkCatStore();
const leaveBalanceStore = useLeaveBalanceStore();


// Reactive state
const isLoading = ref(false);
const isLoadingBalance = ref(false);
const customTreeRef = ref();
const selectedDepartmentName = ref("");
const calculatedDays = ref(0);
const errors = ref({});
const isLoadingEditData = ref(false); // Flag to prevent calculateDays during edit data loading
// allEmployees removed - now using employeesByStep structure
const userWorkCatId = ref(null);
const leaveBalanceData = ref(null);
const leaveTypeNotFound = ref(false); // Add this to track when leave type is not found
const loggedInUserName = ref(""); // Logged-in user name for non-admin mode
const employeeAgazaBalance = ref(null); // New: Store employee agaza balance data
// Leave for Student feature
const isLoadingPersons = ref(false);
const personsList = ref([]);
const cycleCategoryData = ref(null);
const isLoadingCycleCategory = ref(false);
const currentAttendanceDegree = ref(null); // Will be updated from API, null means no enrollment
const isLoadingAttendanceDegree = ref(false);
const emit = defineEmits(["success", "fetchEmployees", "closeDialog", "refresh", "update:modelValue"]);

// Form data
const formData = ref({
  fromDate: null,
  toDate: null,
  leaveType: null,
  department: null,
  clinic: null,
  daysCount: 0,
  useTransferredBalance: false,
  isAppliedChecked: false,
  applicantEmployee: null, // Add applicant employee field
  missionPurpose: null, // Notes field for category 2 (missions)
  sadadDecision: null, // Sadad decision: true (أرغب), false (لا أرغب), or null
  // Leave for Student feature
  leaveTargetType: 'personal', // 'personal' (اجازة شخصية) or 'student' (اجازة لطالب)
  forPersonId: null, // Selected person/student when leaveTargetType is 'student'
});

// Approvals data structure
const approvals = ref([]);

// Computed properties
const categoryId = computed(() => Number(route.params.categoryId));

// Computed property to get the category word based on categoryId
const categoryWord = computed(() => {
  if (categoryId.value === 1) return "اجازة";
  if (categoryId.value === 2) return "مامورية";
  if (categoryId.value === 3) return "عيادة";
  return "اجازة"; // default
});

const dialogTitle = computed(() => {
  const categoryName =
    categoryId.value === 1
      ? "إجازة/اذن"
      : categoryId.value === 2
      ? "مأمورية"
      : "عيادة";
  return props.isAddMode ? `إضافة ${categoryName}` : `تعديل ${categoryName}`;
});

const minDate = computed(() => new Date());

const leaveTypes = computed(
  () => props.leaveTypes || leaveTypesStore.agazaTypes || []
);

const clinics = computed(() => leaveTypesStore.clinics || []);

// Acting employee options removed - now handled conditionally in approval steps

// Computed for remaining balance
const remainingBalance = computed(() => {
  if (!leaveBalanceData.value) return 0;

  let availableBalance = 0;
  let taken = 0;

  if (formData.value.leaveType && formData.value.leaveType.HAS_START_BALANCE) {
    if (formData.value.useTransferredBalance) {
      availableBalance = leaveBalanceData.value.RASID_MORAHAL || 0;
      taken = leaveBalanceData.value.RASID_MORAHAL_TAKEN || 0;
    } else {
      availableBalance = leaveBalanceData.value.AGAZA_RASID || 0;
      taken = leaveBalanceData.value.AGAZA_TAKEN || 0;
    }
  } else {
    availableBalance =
      (leaveBalanceData.value.AGAZA_RASID || 0) +
      (leaveBalanceData.value.RASID_MORAHAL || 0);
    taken = (leaveBalanceData.value.AGAZA_TAKEN || 0) + (leaveBalanceData.value.RASID_MORAHAL_TAKEN || 0);
  }

  return availableBalance - taken;
});

// Computed to check if balance validation should prevent saving (DISABLED - backend handles validation)
const shouldPreventSaveDueToBalance = computed(() => {
  // Always return false - let backend handle validation
  return false;
});

// Computed to check if max limit validation should prevent saving (DISABLED - backend handles validation)
const shouldPreventSaveDueToMaxLimit = computed(() => {
  // Always return false - let backend handle validation
  return false;
});

// Computed to check if sadad decision checkboxes should be shown
const shouldShowSadadDecision = computed(() => {
  if (!formData.value.leaveType) return false;
  
  // Only show for SPECIAL leave types
  if (!formData.value.leaveType.SPECIAL) return false;
  
  // Check if PersonWorkFlag is true
  const personWorkFlag = formData.value.leaveType.INSURANCE_AGAZA_SADAD_PersonWorkFlag;
  return personWorkFlag === true;
});

// Computed to check if sadad decision checkboxes should be disabled
const isSadadDecisionDisabled = computed(() => {
  if (!formData.value.leaveType) return false;
  
  // Disable if PersonWorkFlag is true AND SadadFlag is true
  const personWorkFlag = formData.value.leaveType.INSURANCE_AGAZA_SADAD_PersonWorkFlag;
  const sadadFlag = formData.value.leaveType.INSURANCE_AGAZA_SADAD_SadadFlag;
  
  return personWorkFlag === true && sadadFlag === true;
});

// Computed: Show Leave for Student option only for categories 1, 2, or 3
const showLeaveForStudentOption = computed(() => {
  return [1, 2, 3].includes(categoryId.value);
});

// Computed: Total attendance deduction
const totalAttendanceDeduction = computed(() => {
  if (!cycleCategoryData.value || !cycleCategoryData.value.DEGREE) return 0;
  // For category 3 (clinic), always use 1 day
  const daysToUse = categoryId.value === 3 ? 1 : (calculatedDays.value || 0);
  return daysToUse * (cycleCategoryData.value.DEGREE || 0);
});

// Computed: Remaining attendance points
const remainingAttendancePoints = computed(() => {
  if (currentAttendanceDegree.value === null) {
    return null; // Return null if no attendance degree
  }
  return currentAttendanceDegree.value - totalAttendanceDeduction.value;
});

// Function to fetch persons list for Leave for Student feature
const fetchPersonsList = async (search = "") => {
  // If we already have data and no search query, don't refetch (unless we want to support search)
  // For now, let's allow refetching or use a simple check
  // if (personsList.value.length > 0 && !search) return; 
  
  isLoadingPersons.value = true;
  try {
    const response = await apiGet(`/hrcycles_apihrcycles_api/HR_ABS_EMPLOYEES/GetPersons`, { search });
    personsList.value = response.data || [];
  } catch (error) {
    console.error("Error fetching persons list:", error);
    personsList.value = [];
  } finally {
    isLoadingPersons.value = false;
  }
};

// Function to fetch cycle category data
const fetchCycleCategory = async () => {
  if (!categoryId.value) return;
  
  isLoadingCycleCategory.value = true;
  try {
    const response = await apiGet(`hrcycles_api/hrcycles_api/CycleCategory/GetCycleCategoryById/${categoryId.value}`);
    cycleCategoryData.value = response.data.singleObject || response.data || null;
  } catch (error) {
    console.error("Error fetching cycle category:", error);
    cycleCategoryData.value = null;
  } finally {
    isLoadingCycleCategory.value = false;
  }
};

// Function to fetch current attendance degree
const fetchCurrentAttendanceDegree = async () => {
  if (!categoryId.value) return;
  
  // Check if cycleCategoryData is loaded and has COURSE_ID
  if (!cycleCategoryData.value || !cycleCategoryData.value.COURSE_ID) {
    currentAttendanceDegree.value = null; // Set to null until data is loaded
    return;
  }
  
  isLoadingAttendanceDegree.value = true;
  try {
    // Determine empSerial based on leave target type
    let empSerial = 0;
    
    if (formData.value.leaveTargetType === 'student' && formData.value.forPersonId) {
      // For student leave: use the selected student's ID as empSerial
      empSerial = formData.value.forPersonId;
    } else {
      // For personal leave: use current user's EMP_SERIAL
      const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
      
      if (props.isAdminMode && formData.value.applicantEmployee) {
        // Admin mode: use selected employee
        empSerial = formData.value.applicantEmployee.id;
      } else if (props.isAdminMode && !props.isAddMode && props.editData?._original?.EMP_SERIAL) {
        // Admin mode editing: use employee from record
        empSerial = props.editData._original.EMP_SERIAL;
      } else {
        // Regular user mode: use logged-in user
        empSerial = userInfo?.EMP_SERIAL || 0;
      }
    }
    
    if (!empSerial) {
      currentAttendanceDegree.value = null; // Set to null if no empSerial
      return;
    }
    
    // Call API to get current attendance degree
    const response = await apiPost("/sis_api/FinalGrade/GetCurrentDegree", {
      empSerial: empSerial,
      courseId: cycleCategoryData.value.COURSE_ID
    }, false); // Disable toast for this API call
    
    // Extract degree from response
    if (response?.data?.singleObject?.degree !== undefined && response?.data?.singleObject?.degree !== null) {
      currentAttendanceDegree.value = response.data.singleObject.degree;
    } else if (response?.data?.degree !== undefined && response?.data?.degree !== null) {
      currentAttendanceDegree.value = response.data.degree;
    } else {
      currentAttendanceDegree.value = null; // Set to null if no degree found
    }
  } catch (error) {
    console.error("Error fetching current attendance degree:", error);
    // Log more details about the error
    if (error.response) {
      console.error("Response status:", error.response.status);
      console.error("Response data:", error.response.data);
    }
    currentAttendanceDegree.value = null; // Set to null on error
  } finally {
    isLoadingAttendanceDegree.value = false;
  }
};

// Watch for leave target type changes to load persons when "student" is selected
watch(() => formData.value.leaveTargetType, async (newValue) => {
  if (newValue === 'student' && personsList.value.length === 0) {
    await fetchPersonsList();
  }
  // Clear selected person when switching back to personal
  if (newValue === 'personal') {
    formData.value.forPersonId = null;
  }
  // Refresh attendance degree when leave target type changes
  await fetchCurrentAttendanceDegree();
});

// Watch for student selection changes to refresh attendance degree
watch(() => formData.value.forPersonId, async (newValue) => {
  if (formData.value.leaveTargetType === 'student' && newValue) {
    await fetchCurrentAttendanceDegree();
  }
});

// Watch for applicant employee changes in admin mode to refresh attendance degree
watch(() => formData.value.applicantEmployee, async () => {
  if (formData.value.leaveTargetType === 'personal') {
    await fetchCurrentAttendanceDegree();
  }
});

// Helper function to get current agaza data for selected leave type
const getCurrentAgazaData = () => {
  if (!employeeAgazaBalance.value || !formData.value.leaveType) return null;
  
  return employeeAgazaBalance.value.find(
    (item) => item.AGAZA_TYPE_ID === formData.value.leaveType.ID
  );
};

// Computed property for remaining days (uses API REMAINING when available)
const calculatedRemainingDays = computed(() => {
  const currentAgazaData = getCurrentAgazaData();
  const editMaxLimit =
    props.editData?._original?.MAXLIMIT || props.editData?.MAXLIMIT;
  const editUsedDays =
    props.editData?._original?.USED_DAYS || props.editData?.USED_DAYS || 0;

  // Prefer backend-calculated remaining if provided
  if (currentAgazaData && currentAgazaData.REMAINING != null) {
    return currentAgazaData.REMAINING;
  }

  // Get balance and original used days from API or edit data
  const balance = currentAgazaData?.MAX_LIMIT || editMaxLimit || 0;
  const originalUsedDays = currentAgazaData?.USED_DAYS || editUsedDays || 0;

  // Simple calculation: Balance - Used
  const remaining = balance - originalUsedDays;

  return Math.max(0, remaining); // Don't show negative values
});



// Method to fetch balance data from API
const fetchLeaveBalance = async (employeeSerial, isTransferred = false) => {
  if (!employeeSerial) {
    console.warn("Employee serial is required to fetch balance");
    return;
  }

  isLoadingBalance.value = true;

  try {
    await leaveBalanceStore.fetchLeaveBalancesByEmployee(
      employeeSerial,
      isTransferred
    );
    const response = leaveBalanceStore.leaveBalances;

    if (response && response.length > 0) {
      const balanceData = response.find(
        (item) => item.AGAZA_TYPE_ID === formData.value.leaveType?.ID
      );

      if (balanceData) {
        leaveBalanceData.value = balanceData;
      } else {
        leaveBalanceData.value = null;
        leaveTypeNotFound.value = true; // Set flag to true
      }
    } else {
      leaveBalanceData.value = null;
      leaveTypeNotFound.value = true; // Set flag to true
    }
  } catch (error) {
    leaveBalanceData.value = null;
    leaveTypeNotFound.value = true; // Set flag to true
  } finally {
    isLoadingBalance.value = false;
  }
};

// Method to fetch employee agaza balance from new API
const fetchEmployeeAgazaBalance = async (employeeSerial) => {
  if (!employeeSerial) {
    console.warn("Employee serial is required to fetch agaza balance");
    return;
  }

  try {
    const response =
      await leaveRequestsStore.getEmployeeAgazaBalance(employeeSerial);

    // Support both plain array and { listOfObjects: [...] } response shapes
    const data = response?.listOfObjects || response;

    if (Array.isArray(data) && data.length > 0) {
      employeeAgazaBalance.value = data;
    } else {
      employeeAgazaBalance.value = null;
    }
  } catch (error) {
    console.error("Error fetching employee agaza balance:", error);
    employeeAgazaBalance.value = null;
  }
};

const getEmployeesForApprovalStep = (employeesByStep, approvalStep, allApprovalSteps) => {
  // Get employees based on approval step type using the new grouped structure
  // ID 1 = القائد المباشر (Direct Manager) - use group "1"
  if (approvalStep.AGAZA_STEPS_TYPES_ID === 1) {
    const employees = employeesByStep["1"] || [];
    return employees;
  }

  // ID 2 = وظيفة (Job) - use group "2" 
  if (approvalStep.AGAZA_STEPS_TYPES_ID === 2) {
    const employees = employeesByStep["2"] || [];
    return employees;
  }

  // ID 3 = القائم بالاعمال (Acting Employee) - use group "3"
  // Filter out employees who are already in steps 1 or 2
  if (approvalStep.AGAZA_STEPS_TYPES_ID === 3) {
    let step3Employees = employeesByStep["3"] || [];
    
    // FALLBACK: If group 3 is empty, use group 1 as fallback
    if (step3Employees.length === 0) {
      step3Employees = employeesByStep["1"] || [];
    }
    
    // Get all employee IDs from steps 1 and 2
    const step1Employees = employeesByStep["1"] || [];
    const step2Employees = employeesByStep["2"] || [];
    
    const excludeEmployeeIds = [
      ...step1Employees.map(emp => emp.Id),
      ...step2Employees.map(emp => emp.Id)
    ];
    
    
    // Filter out employees who are in steps 1 or 2
    const filteredEmployees = step3Employees.filter(emp => !excludeEmployeeIds.includes(emp.Id));
    
    // FALLBACK: If after filtering we have no employees, return the unfiltered list
    if (filteredEmployees.length === 0 && step3Employees.length > 0) {
      return step3Employees;
    }
    
    return filteredEmployees;
  }

  // For other step types, return empty array
  return [];
};

// Methods
const validateForm = () => {
  errors.value = {};
  let isValid = true;

  // Only validate applicantEmployee in admin mode
  if (props.isAdminMode && !formData.value.applicantEmployee) {
    errors.value.applicantEmployee = "مقدم الطلب مطلوب";
    isValid = false;
  }

  if (!formData.value.fromDate) {
    errors.value.fromDate = "تاريخ البداية مطلوب";
    isValid = false;
  }

  if (categoryId.value !== 3 && !formData.value.toDate) {
    errors.value.toDate = "تاريخ النهاية مطلوب";
    isValid = false;
  }

  if (
    formData.value.fromDate &&
    formData.value.toDate &&
    formData.value.fromDate > formData.value.toDate
  ) {
    errors.value.toDate = "تاريخ النهاية يجب أن يكون بعد تاريخ البداية";
    isValid = false;
  }

  if (categoryId.value === 1) {
    if (!formData.value.leaveType) {
      errors.value.leaveType = "نوع الإجازة مطلوب";
      isValid = false;
    }

    if (
      leaveBalanceData.value &&
      calculatedDays.value > remainingBalance.value
    ) {
      console.warn(
        `Requested days (${calculatedDays.value}) exceed available balance (${remainingBalance.value})`
      );
    }

    // Max limit validation using original used days
    const currentAgazaData = getCurrentAgazaData();
    const editMaxLimit = props.editData?._original?.MAXLIMIT || props.editData?.MAXLIMIT;
    const editUsedDays = props.editData?._original?.USED_DAYS || props.editData?.USED_DAYS || 0;

    const balance = currentAgazaData?.MAX_LIMIT || editMaxLimit;
    const originalUsedDays = currentAgazaData?.USED_DAYS || editUsedDays || 0;

    if (balance) {
      const remaining = balance - originalUsedDays - calculatedDays.value;
      if (remaining < 0) {
        console.warn(
          `Requested days exceed available balance. Remaining: ${remaining}`
        );
      }
    }
  }

  if (categoryId.value === 2 && !formData.value.department) {
    errors.value.department = "الجهة مطلوبة";
    isValid = false;
  }

  if (categoryId.value === 3 && !formData.value.clinic) {
    errors.value.clinic = "العيادة مطلوبة";
    isValid = false;
  }

  approvals.value.forEach((approval, index) => {
    if (!approval.selectedEmployee) {
      errors.value[`approval_${index}`] = `${approval.label} مطلوب`;
      isValid = false;
    }
  });

  return isValid;
};

const calculateDays = () => {
  // Don't calculate during edit data loading to preserve API values
  if (isLoadingEditData.value) return;
  
  if (formData.value.fromDate && formData.value.toDate) {
    // Create new dates at midnight to avoid time component issues
    const fromDate = new Date(formData.value.fromDate);
    fromDate.setHours(0, 0, 0, 0);
    
    const toDate = new Date(formData.value.toDate);
    toDate.setHours(0, 0, 0, 0);
    
    // Calculate difference in days
    const diffTime = toDate - fromDate;
    const diffDays = diffTime / (1000 * 60 * 60 * 24);
    
    // Add 1 to include both start and end dates (inclusive)
    calculatedDays.value = Math.floor(diffDays) + 1;
    formData.value.daysCount = calculatedDays.value;
  } else {
    calculatedDays.value = 0;
    formData.value.daysCount = 0;
  }
};


const onFromDateChange = () => {
  if (
    formData.value.toDate &&
    formData.value.fromDate > formData.value.toDate
  ) {
    formData.value.toDate = null;
  }
  calculateDays();
};

// ENHANCED: Leave type change handler with automatic balance loading for edit mode
const onLeaveTypeChange = async () => {
  if (formData.value.leaveType) {
    // Reset balance data and flags
    leaveBalanceData.value = null;
    leaveTypeNotFound.value = false; // Reset flag

    // Reset isAppliedChecked when leave type changes (unless in edit mode)
    if (props.isAddMode) {
      formData.value.isAppliedChecked = false;
    }

    // Handle sadad decision based on flags
    const personWorkFlag = formData.value.leaveType.INSURANCE_AGAZA_SADAD_PersonWorkFlag;
    const sadadFlag = formData.value.leaveType.INSURANCE_AGAZA_SADAD_SadadFlag;
    
    if (formData.value.leaveType.SPECIAL && personWorkFlag === true) {
      if (sadadFlag === true) {
        // If PersonWorkFlag is true AND SadadFlag is true: disable checkboxes, default to true (أرغب)
        formData.value.sadadDecision = true;
      } else {
        // If PersonWorkFlag is true AND SadadFlag is false: enable checkboxes, reset to null
        if (props.isAddMode) {
          formData.value.sadadDecision = null;
        }
      }
    } else {
      // Otherwise: don't show checkboxes, set to null
      formData.value.sadadDecision = null;
    }

    // Get EMP_SERIAL based on mode
    let empSerial;
    if (props.isAdminMode && formData.value.applicantEmployee) {
      // Admin mode: use selected employee
      empSerial = formData.value.applicantEmployee.id;
    } else {
      // Regular user mode: use logged-in user
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      empSerial = userInfo?.EMP_SERIAL;
    }

    // Fetch employee agaza balance from new API (only once per employee)
    if (empSerial && !employeeAgazaBalance.value) {
      await fetchEmployeeAgazaBalance(empSerial);
    }

    // Check if this leave type has start balance option
    if (formData.value.leaveType.HAS_START_BALANCE) {
      ;
      // In edit mode, if we have existing balance type preference, use it
      // Otherwise set default to current balance (false)
      if (
        !props.isAddMode &&
        props.editData?._original.isTransferred !== undefined
      ) {
        formData.value.useTransferredBalance =
          props.editData._original.isTransferred;
      } else {
        formData.value.useTransferredBalance = false;
      }

      // Fetch balance data with the selected type
      if (empSerial) {
        await fetchLeaveBalance(
          empSerial,
          formData.value.useTransferredBalance
        );
      }
    } else {
      // For leave types without start balance option, fetch immediately
      formData.value.useTransferredBalance = false;

      if (empSerial) {
        await fetchLeaveBalance(empSerial, false);
      }
    }
  } else {
    // Clear balance data when no leave type is selected
    leaveBalanceData.value = null;
    leaveTypeNotFound.value = false; // Reset flag
    formData.value.isAppliedChecked = false;
    employeeAgazaBalance.value = null; // Clear agaza balance data
  }
};

const validateLeaveBalance = () => {
  if (
    remainingBalance.value !== null &&
    calculatedDays.value > remainingBalance.value
  ) {
    // Validation logic
  }
};

const findDepartmentName = (selectedKey, deptList) => {
  for (const dept of deptList) {
    if (dept.key === selectedKey) {
      return dept.label;
    }
    if (dept.children) {
      const found = findDepartmentName(selectedKey, dept.children);
      if (found) return found;
    }
  }
  return "";
};

const handleReceivedGeha = (geha) => {
  // Set the selected department data
  formData.value.department = geha.key;
  selectedDepartmentName.value = geha.label;

  // Close the tree dialog
  customTreeRef.value.dialogVisible = false;

};



const prepareFormData = () => {
  const submitData = new FormData();

  // Format date as YYYY-MM-DD for reliable backend parsing
  const formatDateForBackend = (date) => {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  submitData.append("FROM__DATE", formatDateForBackend(formData.value.fromDate));
  submitData.append(
    "TO__DATE",
    formatDateForBackend(formData.value.toDate) || formatDateForBackend(new Date())
  );
  submitData.append("CATEGORY_ID", categoryId.value);
  
  // Send calculated number of days from frontend
  // For category 3 (clinic), it's always 1 day, otherwise use calculatedDays
  const daysToSend = categoryId.value === 3 ? 1 : calculatedDays.value || 0;
  submitData.append("NO_DAYS", daysToSend.toString());
  
  // Add EMP_SERIAL for the applicant
  // If leave is for student, use student's ID, otherwise use current user's EMP_SERIAL
  if (formData.value.leaveTargetType === 'student' && formData.value.forPersonId) {
    // Leave for student: use the selected student's ID as empSerial
    const empSerial = formData.value.forPersonId;
    console.log("EMP_SERIAL (student):", empSerial);
    submitData.append("EMP_SERIAL", empSerial);
  } else {
    // Personal leave: use current user's EMP_SERIAL
    if (props.isAdminMode && formData.value.applicantEmployee) {
      // Admin mode: use selected employee
      console.log("Selected applicant employee:", formData.value.applicantEmployee);
      const empSerial = formData.value.applicantEmployee.id;
      console.log("EMP_SERIAL to send:", empSerial);
      submitData.append("EMP_SERIAL", empSerial);
    } else if (!props.isAdminMode) {
      // Regular user mode: use logged-in user's EMP_SERIAL
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      const empSerial = userInfo?.EMP_SERIAL;
      if (empSerial) {
        console.log("EMP_SERIAL (logged-in user):", empSerial);
        submitData.append("EMP_SERIAL", empSerial);
      }
    }
  }

  // Create structured approval data with step names
  const approvalData = approvals.value
    .filter(approval => approval.selectedEmployee)
    .map(approval => {
      const empCode = approval.selectedEmployee?.Id ||
                     approval.selectedEmployee?.EMP_SERIAL ||
                     approval.selectedEmployee?.Key;
      const stepName = approval.stepData?.AGAZA_STEPS_TYPES_NAME || approval.label;
      return {
        empCode: empCode,
        stepName: stepName,
        stepTypeId: approval.stepData?.AGAZA_STEPS_TYPES_ID
      };
    })
    .filter(item => item.empCode);

  // Send employee codes (for backward compatibility)
  let empCodes = approvalData.map(item => item.empCode).join(",");
  // Backend requires all_EMP_C; if no approvers selected, fall back to applicant emp_serial
  if (!empCodes) {
    const applicantEmp =
      (props.isAdminMode ? formData.value.applicantEmployee?.id : null) ||
      JSON.parse(localStorage.getItem("userInfo") || "{}")?.EMP_SERIAL ||
      null;
    if (applicantEmp) {
      empCodes = applicantEmp.toString();
    }
  }
  // Last resort to satisfy backend validation
  if (!empCodes) {
    empCodes = "0";
  }
  submitData.append("all_EMP_C", empCodes);

  // Send step names with employee codes
  const stepNames = approvalData.map(item => item.stepName).join(",");
  submitData.append("approval_step_names", stepNames);

  // Send structured approval data as JSON
  const structuredApprovals = approvalData.map(item => ({
    empCode: item.empCode,
    stepName: item.stepName,
    stepTypeId: item.stepTypeId
  }));
  submitData.append("structured_approvals", JSON.stringify(structuredApprovals));


  // Handle EMP_EMP_SERIAL for القائم بالاعمال (step type 3)
  const actingEmployeeStep = approvals.value.find(
    (approval) => approval.stepData?.AGAZA_STEPS_TYPES_ID === 3
  );
  if (actingEmployeeStep && actingEmployeeStep.selectedEmployee) {
    const empEmpSerial = 
      actingEmployeeStep.selectedEmployee.Id ||
      actingEmployeeStep.selectedEmployee.EMP_SERIAL ||
      actingEmployeeStep.selectedEmployee.Key;
    if (empEmpSerial) {
      submitData.append("EMP_EMP_SERIAL", empEmpSerial);
    }
  }

  if (categoryId.value === 1) {
    submitData.append("ABS_TYPE_ID", formData.value.leaveType.ID);
    // EMP_EMP_SERIAL now handled through approval steps
    submitData.append("AGAZA_N", formData.value.leaveType.AGAZA_N);

    // Enhanced: Always include isTransferred based on selection
    if (formData.value.leaveType.HAS_START_BALANCE) {
      // Send true if user selected transferred balance, false for current balance
      submitData.append(
        "isTransferred",
        formData.value.useTransferredBalance.toString()
      );
    } else {
      // For leave types without balance selection, default to false (current balance)
      submitData.append("isTransferred", "false");
    }

    // Include isApplied checkbox value if the leave type has IS_APPLIED enabled
    if (formData.value.leaveType.IS_APPLIED) {
      submitData.append("IS_APPLIED", formData.value.isAppliedChecked.toString());
    }

    // Include sadad_decision if it's not null
    if (formData.value.sadadDecision !== null && formData.value.sadadDecision !== undefined) {
      submitData.append("sadad_decision", formData.value.sadadDecision.toString());
    } else {
      // Send null explicitly if needed
      submitData.append("sadad_decision", "");
    }
  }

  if (categoryId.value === 2 && formData.value.department) {
    submitData.append("TO_UNITE", formData.value.department);
    // Add mission purpose notes if provided
    if (formData.value.missionPurpose) {
      submitData.append("NOTES", formData.value.missionPurpose);
    }
  }

  if (categoryId.value === 3 && formData.value.clinic) {
    submitData.append("CLINIC_ID", formData.value.clinic.ID);
  }

  // Leave for Student feature - append these fields for all categories
  if (formData.value.leaveTargetType === 'student' && formData.value.forPersonId) {
    submitData.append("FOR_PERSON_ID", formData.value.forPersonId);
    submitData.append("IS_FOR_STUDENT", "true");
  } else {
    submitData.append("IS_FOR_STUDENT", "false");
  }

  return submitData;
};

const handleSubmit = async () => {
  if (!validateForm()) {
    return;
  }

  if (categoryId.value === 1) {
    validateLeaveBalance();
  }

  isLoading.value = true;

  try {
    const submitData = prepareFormData();

    if (props.isAddMode) {
      await leaveRequestsStore.addLeaveRequest(submitData);
    } else {
      await leaveRequestsStore.EDIT_HR_ABS_EMPLOYEES_DATA(submitData, props.requestId);
    }
    ;
    emit("success");
    closeDialog();
  } catch (error) {
    console.error("Error submitting form:", error);
  } finally {
    isLoading.value = false;
  }
};

const closeDialog = () => {
  visible.value = false;
  resetForm();
};

const resetForm = () => {
  formData.value = {
    fromDate: null,
    toDate: null,
    leaveType: null,
    department: null,
    clinic: null,
    daysCount: 0,
    useTransferredBalance: false,
    isAppliedChecked: false,
    applicantEmployee: null,
    missionPurpose: null,
    sadadDecision: null,
    // Leave for Student feature
    leaveTargetType: 'personal',
    forPersonId: null,
  };
  selectedDepartmentName.value = "";
  calculatedDays.value = 0;
  errors.value = {};
  approvals.value = [];
  leaveBalanceData.value = null;
  leaveTypeNotFound.value = false; // Reset flag
  employeeAgazaBalance.value = null; // Reset agaza balance data
  isLoadingEditData.value = false; // Reset edit data loading flag
  cycleCategoryData.value = null; // Reset cycle category data
  currentAttendanceDegree.value = null; // Reset attendance degree to null
};

// ENHANCED: Load edit data from props with automatic balance loading
const loadEditData = async () => {
  if (!props.isAddMode && props.editData) {
    // Set flag to prevent calculateDays from running during data loading
    isLoadingEditData.value = true;
    
    // Convert date strings to Date objects
    formData.value.fromDate = props.editData.fromDate
      ? new Date(props.editData.fromDate)
      : null;
    formData.value.toDate = props.editData.toDate
      ? new Date(props.editData.toDate)
      : null;
    formData.value.daysCount = props.editData._original?.DAYS_NO || props.editData.DAYS_NO || 0;

    // ENHANCED: Set balance type preference BEFORE setting leave type
    if (props.editData._original.isTransferred !== undefined) {
      formData.value.useTransferredBalance =
        props.editData._original.isTransferred;
    }

    // Set calculated days from actual API data (DAYS_NO) instead of calculated daysCount
    calculatedDays.value = props.editData._original?.DAYS_NO || props.editData.DAYS_NO || 0;

    // Load applicant employee from EMP_SERIAL
    if (props.editData._original?.EMP_SERIAL) {
      // Wait a bit to ensure employees are loaded
      setTimeout(() => {
        const selectedApplicant = props.allEmployees.find(
          (emp) => emp.id == props.editData._original.EMP_SERIAL
        );
        if (selectedApplicant) {
          formData.value.applicantEmployee = selectedApplicant;
        }
      }, 100);
    }

    // Leave for Student feature - Load data
    if (props.editData._original?.IS_FOR_STUDENT === true) {
      formData.value.leaveTargetType = 'student';
      formData.value.forPersonId = props.editData._original.FOR_PERSON_ID;
      
      // Load persons list if needed
      await fetchPersonsList();
    } else {
      formData.value.leaveTargetType = 'personal';
      formData.value.forPersonId = null;
    }

    // For category 1 (leave requests)
    if (categoryId.value === 1) {
      // Find and set leave type
      if (props.editData.leaveTypeName || props.editData.ABS_TYPE_NAME) {
        const leaveTypeName =
          props.editData.leaveTypeName || props.editData.ABS_TYPE_NAME;
        formData.value.leaveType = leaveTypes.value.find(
          (lt) => lt.AGAZA_N === leaveTypeName
        );
      }

      // Acting employee assignment removed - now handled through approval steps

      // ENHANCED: Load balance type preference and fetch balance data
      if (props.editData._original.isTransferred !== undefined) {
        formData.value.useTransferredBalance =
          props.editData._original.isTransferred;
      }

      // Automatically fetch balance data if leave type is selected
      if (formData.value.leaveType) {
        // Get EMP_SERIAL based on mode
        let empSerial;
        if (props.isAdminMode && props.editData._original?.EMP_SERIAL) {
          // Admin mode: use the employee from the record being edited
          empSerial = props.editData._original.EMP_SERIAL;
        } else {
          // Regular user mode: use logged-in user
          const userInfo = JSON.parse(localStorage.getItem("userInfo"));
          empSerial = userInfo?.EMP_SERIAL;
        }

        if (empSerial) {
          // Fetch employee agaza balance from new API
          await fetchEmployeeAgazaBalance(empSerial);

          // Use the balance type from edit data or default to false
          const balanceType =
            props.editData._original.isTransferred !== undefined
              ? props.editData._original.isTransferred
              : false;

          await fetchLeaveBalance(empSerial, balanceType);
        }
      }

      // Load IS_APPLIED checkbox state if available
      if (props.editData._original?.IS_APPLIED !== undefined) {
        formData.value.isAppliedChecked = props.editData._original.IS_APPLIED;
      }

      // Load sadad_decision if available
      if (props.editData._original?.sadad_decision !== undefined && props.editData._original?.sadad_decision !== null) {
        formData.value.sadadDecision = props.editData._original.sadad_decision;
      } else {
        // Apply the same logic as onLeaveTypeChange for edit mode
        const personWorkFlag = formData.value.leaveType?.INSURANCE_AGAZA_SADAD_PersonWorkFlag;
        const sadadFlag = formData.value.leaveType?.INSURANCE_AGAZA_SADAD_SadadFlag;
        
        if (formData.value.leaveType?.SPECIAL && personWorkFlag === true) {
          if (sadadFlag === true) {
            formData.value.sadadDecision = true;
          } else {
            formData.value.sadadDecision = null;
          }
        } else {
          formData.value.sadadDecision = null;
        }
      }
    }

    // For category 2 (missions)
    if (categoryId.value === 2) {
      if (props.editData.departmentId) {
        formData.value.department = props.editData.departmentId;
        selectedDepartmentName.value = props.editData.departmentName || "";
      }
      // Load mission purpose notes if available
      if (props.editData._original?.NOTES || props.editData?.NOTES) {
        formData.value.missionPurpose = props.editData._original?.NOTES || props.editData?.NOTES || "";
      }
    }

    // For category 3 (clinic)
    if (categoryId.value === 3) {
      if (props.editData.clinicId) {
        formData.value.clinic = clinics.value.find(
          (c) => c.ID === props.editData.clinicId
        );
      }
    }

    // Handle approvals - enhanced for new API structure
    if (props.editData._original?.EMP_DEMAND_APPROVAL) {
      // Wait a bit to ensure approvals array is populated
      setTimeout(() => {
        props.editData._original.EMP_DEMAND_APPROVAL.forEach(
          (empId, index) => {
            if (approvals.value[index]) {
              // Find the employee in the approval's employee list using Id field
              const selectedEmployee = approvals.value[index].employees.find(
                (emp) => emp.Id === empId || emp.EMP_SERIAL === empId || emp.Key === empId
              );

              if (selectedEmployee) {
                approvals.value[index].selectedEmployee = selectedEmployee;
              }
            }
          }
        );

        // Handle EMP_EMP_SERIAL for step 3 (القائم بالاعمال) separately
        if (props.editData._original?.EMP_EMP_SERIAL) {
          const step3Approval = approvals.value.find(
            (approval) => approval.stepData?.AGAZA_STEPS_TYPES_ID === 3
          );
          
          if (step3Approval) {
            const selectedStep3Employee = step3Approval.employees.find(
              (emp) => emp.Id === props.editData._original.EMP_EMP_SERIAL || 
                       emp.EMP_SERIAL === props.editData._original.EMP_EMP_SERIAL ||
                       emp.Key === props.editData._original.EMP_EMP_SERIAL
            );
            
            if (selectedStep3Employee) {
              step3Approval.selectedEmployee = selectedStep3Employee;
            }
          }
        }
      }, 100);
    }
  }
  
    // Reset flag to allow calculateDays to run normally after data loading
  isLoadingEditData.value = false;
  
  // Refresh attendance degree after loading edit data
  await fetchCurrentAttendanceDegree();
};

const loadReferenceData = async () => {
  try {
    // Fetch cycle category data for attendance calculation
    await fetchCycleCategory();
    
    // Fetch current attendance degree
    await fetchCurrentAttendanceDegree();
    
    // Get EMP_SERIAL based on mode
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    let empSerial;
    
    if (props.isAdminMode && formData.value.applicantEmployee) {
      // Admin mode: use selected employee
      empSerial = formData.value.applicantEmployee.id;
    } else if (props.isAdminMode && !props.isAddMode && props.editData?._original?.EMP_SERIAL) {
      // Admin mode editing: use employee from record
      empSerial = props.editData._original.EMP_SERIAL;
    } else {
      // Regular user mode or fallback: use logged-in user
      empSerial = userInfo?.EMP_SERIAL;
    }

    console.log("loadReferenceData - empSerial:", empSerial, "userInfo:", userInfo);

    if (!userWorkCatId.value || !userWorkCatId.value.workCatId) {
      if (empSerial) {
        try {
          userWorkCatId.value = await hrWorkCatStore.getEmployeeCatId(empSerial);
          console.log("loadReferenceData - userWorkCatId:", userWorkCatId.value);
        } catch (catError) {
          console.error("Error fetching workCatId:", catError);
        }
      }
    }
    
    if (!userWorkCatId.value || !userWorkCatId.value.workCatId) {
      // Use a fallback or show error
      console.warn("No workCatId found for employee (empSerial:", empSerial, "), skipping approval steps loading");
      // Don't return early - still load other data
    }

    // Load AgazaStepsTypes lookup data first
    await leaveTypesStore.fetchAgazaStepsLookupData();

    // Load departments as tree structure for category 2 (مأمورية)
    // Note: CustomTree component now handles department loading internally

    // Load clinics for category 3 (عيادة)
    if (categoryId.value === 3) {
      await leaveTypesStore.fetchClinics();
    }

    // Only load approval steps if we have a valid workCatId
    if (userWorkCatId.value && userWorkCatId.value.workCatId) {
      const approvalStepsResponse = await leaveTypesStore.getApprovalSteps(
        userWorkCatId.value.workCatId,
        categoryId.value
      );

      // Extract approval steps from the API response structure
      const approvalSteps = approvalStepsResponse?.listOfObjects || approvalStepsResponse || [];
      
   
      // Extract only the essential approval step data
      const simplifiedApprovalSteps = approvalSteps.map((step) => ({
        AGAZA_STEPS_TYPES_ID: step.AGAZA_STEPS_TYPES_ID,
        AGAZA_STEPS_TYPES_NAME: step.AGAZA_STEPS_TYPES_NAME,
        JOB_C: step.JOB_C,
        ORDER_ID: step.ORDER_ID,
        ...(step.JOB_NAME && { job_n: step.JOB_NAME }),
      }));

      // Get employees grouped by step - new response structure
      let employeesByStep = {};
      try {
     
        const employeesResponse =
          await leaveRequestsStore.getRequiredEmployeesForDet(
            userWorkCatId.value.workCatId,
            empSerial,
            simplifiedApprovalSteps
          );
        
        employeesByStep = employeesResponse?.EmployeesByStep || {};
      } catch (error) {
        employeesByStep = {};
      }

      approvals.value = await Promise.all(
        approvalSteps
          .map(async (step) => {
            const stepEmployees = getEmployeesForApprovalStep(employeesByStep, step, approvalSteps);

          const approval = {
            label: step.AGAZA_STEPS_TYPES_NAME || step.job_n || "موافق",
            stepId: step.ID,
            orderID: step.ORDER_ID,
            employees: stepEmployees,
            selectedEmployee:
              stepEmployees.length === 1 ? stepEmployees[0] : null,
            stepData: step,
          };
          
          return approval;
        })
        .sort((a, b) => b.orderID - a.orderID) // Changed to descending order (highest first)
      );
    } // End of if (userWorkCatId.value && userWorkCatId.value.workCatId)
    

    // After loading reference data, load edit data if available
    await loadEditData();
  } catch (error) {
    console.error("Error loading reference data:", error);
  }
};

// Watch for dialog visibility changes
watch(visible, async (newVal) => {
  if (newVal) {
    // Fetch employees when dialog opens (only fetches once due to caching in parent)
    emit("fetchEmployees");
    
    // Auto-select logged-in user for non-admin mode
    if (!props.isAdminMode && props.isAddMode) {
      const userInfo = JSON.parse(localStorage.getItem("userInfo"));
      const empSerial = userInfo?.EMP_SERIAL;
      
      // Wait a bit to ensure employees are loaded
      setTimeout(() => {
        const loggedInEmployee = props.allEmployees.find(
          (emp) => emp.id == empSerial
        );
        if (loggedInEmployee) {
          formData.value.applicantEmployee = loggedInEmployee;
          loggedInUserName.value = loggedInEmployee.employee_name || userInfo?.EMP_NAME || "المستخدم الحالي";
        }
      }, 100);
    }
    
    await loadReferenceData();
  } else {
    resetForm();
  }
});

// Watch for editData changes
watch(
  () => props.editData,
  async () => {
    if (props.editData && !props.isAddMode && approvals.value.length > 0) {
      await loadEditData();
    }
  },
  { immediate: true, deep: true }
);

// Watch for date changes to calculate days
watch(
  [() => formData.value.fromDate, () => formData.value.toDate],
  calculateDays
);

// Watch for applicant employee changes in admin mode to refresh balance data
watch(
  () => formData.value.applicantEmployee,
  async (newEmployee, oldEmployee) => {
    // Only clear and refresh data if not in edit mode loading phase
    if (props.isAdminMode && newEmployee && newEmployee !== oldEmployee && !isLoadingEditData.value) {
      // Clear leave type when employee changes in add mode
      if (props.isAddMode) {
        formData.value.leaveType = null;
      }
      leaveBalanceData.value = null;
      employeeAgazaBalance.value = null;
      
      // Only trigger if leave type is selected
      if (formData.value.leaveType) {
        const empSerial = newEmployee.id;
        if (empSerial) {
          // Fetch both agaza balance and leave balance
          await fetchEmployeeAgazaBalance(empSerial);
          await fetchLeaveBalance(empSerial, formData.value.useTransferredBalance);
        }
      }
    }
  }
);

const getConsumedDays = () => {
  if (!leaveBalanceData.value) return 0;

  if (formData.value.leaveType && formData.value.leaveType.HAS_START_BALANCE) {
    if (formData.value.useTransferredBalance) {
      return leaveBalanceData.value.RASID_MORAHAL_TAKEN || 0;
    } else {
      return leaveBalanceData.value.AGAZA_TAKEN || 0;
    }
  } else {
    // For leave types without balance selection, show total consumed
    return (leaveBalanceData.value.AGAZA_TAKEN || 0) + (leaveBalanceData.value.RASID_MORAHAL_TAKEN || 0);
  }
};

const selectBalanceType = async (useTransferred) => {
  formData.value.useTransferredBalance = useTransferred;

  // Fetch balance data immediately when selection changes
  const userInfo = JSON.parse(localStorage.getItem("userInfo"));
  const empSerial = userInfo?.EMP_SERIAL;

  if (empSerial && formData.value.leaveType) {
    await fetchLeaveBalance(empSerial, useTransferred);
  }
};

const getBalanceGridClass = () => {
  if (formData.value.leaveType && formData.value.leaveType.HAS_START_BALANCE) {
    // When using balance selection, show 3 columns (selected balance, consumed, remaining)
    return "grid-cols-1 md:grid-cols-3";
  }
  // When no balance selection needed, show 4 columns (current, transferred, consumed, remaining)
  return "grid-cols-2 lg:grid-cols-4";
};

// Convert days to years, months, days format
const formatDaysToYMD = (totalDays) => {
  if (!totalDays || totalDays <= 0) return '0 يوم';
  
  const years = Math.floor(totalDays / 365);
  const months = Math.floor((totalDays % 365) / 30);
  const days = Math.floor((totalDays % 365) % 30);
  
  const parts = [];
  if (years > 0) parts.push(`${years}  سنة`);
  if (months > 0) parts.push(`${months}  شهر`);
  if (days > 0) parts.push(`${days}  يوم`);
  
  return parts.join(', ') || '0 يوم';
};

onMounted(async () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem("userInfo"));
    const empSerial = userInfo?.EMP_SERIAL;

    if (empSerial) {
      userWorkCatId.value = await hrWorkCatStore.getEmployeeCatId(empSerial);
    }

    // Set logged-in user info for non-admin mode
    if (!props.isAdminMode) {
      loggedInUserName.value = userInfo?.EMP_NAME || "المستخدم الحالي";
    }

    // Removed hrWorkCatStore.getEmployees() call as it's no longer needed
    // The القائم بالاعمال dropdown is now conditionally handled in the approval steps
  } catch (error) {
    console.error("Error in onMounted:", error);
  }
});
</script>

<style scoped>
/* Dialog height control */
:deep(.modern-dialog .p-dialog) {
  max-height: 85vh;
}

:deep(.modern-dialog .p-dialog-content) {
  padding: 0;
  max-height: calc(85vh - 120px); /* Subtract header and footer height */
}

.dialog-content-wrapper {
  max-height: calc(85vh - 120px);
  overflow-y: auto;
  padding: 1.5rem;
}

:deep(.modern-dialog .p-dialog-header) {
  background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%);
  color: white;
  border-radius: 0.5rem 0.5rem 0 0;
  flex-shrink: 0;
}

:deep(.modern-dialog .p-dialog-footer) {
  padding: 1rem 1.5rem;
  background: #f8fafc;
  border-radius: 0 0 0.5rem 0.5rem;
  flex-shrink: 0;
}

:deep(.p-invalid) {
  border-color: #ef4444;
  box-shadow: 0 0 0 1px #ef4444;
}

/* Ensure consistent dropdown sizing in approvals */
:deep(.approval-dropdown .p-dropdown) {
  width: 100%;
  min-height: 40px;
}

:deep(.approval-dropdown .p-dropdown .p-inputtext) {
  width: 100%;
}

/* Styling for balance type selection */
:deep(.p-checkbox) {
  width: 1.2rem;
  height: 1.2rem;
}

:deep(.p-checkbox .p-checkbox-box) {
  width: 1.2rem;
  height: 1.2rem;
  border-radius: 0.375rem;
}

:deep(.p-checkbox:not(.p-checkbox-disabled) .p-checkbox-box.p-highlight) {
  background: #3b82f6;
  border-color: #3b82f6;
}

/* Loading spinner styling */
:deep(.p-progress-spinner-svg) {
  animation: p-progress-spinner-rotate 2s linear infinite;
}

@keyframes p-progress-spinner-rotate {
  100% {
    transform: rotate(360deg);
  }
}

.space-y-2 > * + * {
  margin-top: 0.5rem;
}

.space-y-3 > * + * {
  margin-top: 0.75rem;
}

.space-y-4 > * + * {
  margin-top: 1rem;
}

.space-y-6 > * + * {
  margin-top: 1.5rem;
}

/* Responsive adjustments */
@media (max-width: 1024px) {
  :deep(.modern-dialog) {
    width: 95vw !important;
    height: 90vh !important;
  }

  .dialog-content-wrapper {
    max-height: calc(90vh - 120px);
  }
}

@media (max-width: 768px) {
  :deep(.modern-dialog) {
    width: 98vw !important;
    height: 95vh !important;
  }

  .dialog-content-wrapper {
    max-height: calc(95vh - 120px);
    padding: 1rem;
  }
}

/* Balance information animations */
.balance-card {
  transition: all 0.3s ease;
}

.balance-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* Warning animation */
@keyframes pulse-warning {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.8;
  }
}

.warning-pulse {
  animation: pulse-warning 2s ease-in-out infinite;
}

/* Scrollbar styling */
.dialog-content-wrapper::-webkit-scrollbar {
  width: 6px;
}

.dialog-content-wrapper::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 3px;
}

.dialog-content-wrapper::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 3px;
}

.dialog-content-wrapper::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Sadad Decision Radio Button Styling */
.sadad-radio {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
  accent-color: #3b82f6;
}

.sadad-radio:checked {
  accent-color: #3b82f6;
}

.sadad-radio:disabled {
  cursor: not-allowed;
  opacity: 0.7;
}

.sadad-radio:checked:disabled {
  accent-color: #3b82f6;
  opacity: 1;
}
</style>
