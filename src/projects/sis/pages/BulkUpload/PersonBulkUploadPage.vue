<template>
  <div class="bulk-upload-page" :dir="isRtl ? 'rtl' : 'ltr'">
    <div class="wizard-shell">
      <header class="wizard-header">
        <div>
          <h1 class="wizard-title">استيراد بيانات الطلاب </h1>
          <p class="wizard-subtitle">استيراد بيانات الطلاب عبر ملف Excel/CSV بخطوات واضحة ومراجعة دقيقة.</p>
        </div>
        <Button
          v-if="currentStep > 1"
          label="بدء من جديد"
          icon="pi pi-refresh"
          severity="secondary"
          outlined
          @click="resetWizard"
        />
      </header>

      <section class="stepper-wrapper">
        <div class="stepper-track"></div>
        <div class="stepper-progress" :style="{ width: stepProgressWidth }"></div>
        <div class="stepper-items">
          <div
            v-for="step in steps"
            :key="step.id"
            class="step-item"
            :class="{
              active: currentStep === step.id,
              done: currentStep > step.id
            }"
          >
            <div class="step-badge">
              <i v-if="currentStep > step.id" class="pi pi-check"></i>
              <span v-else>{{ step.id }}</span>
            </div>
            <span class="step-label">{{ step.label }}</span>
          </div>
        </div>
      </section>

      <section class="wizard-content">
        <div v-if="currentStep === 1" class="space-y-6">
          <div class="section-card">
            <div class="section-header">
              <h2 class="section-title">تحميل قالب Excel</h2>
              <Button
                label="تحميل ملف النموذج"
                icon="pi pi-download"
                :loading="templateDownloading"
                @click="downloadTemplate"
              />
            </div>
            <p class="section-hint">قم بتحميل القالب ثم املأ البيانات بنفس ترتيب الأعمدة.</p>
          </div>

          <div class="section-card">
            <div class="section-header">
              <h2 class="section-title">دليل تعبئة الحقول</h2>
              <Button
                :label="showFieldGuide ? 'إخفاء الدليل' : 'عرض الدليل'"
                icon="pi pi-book"
                severity="secondary"
                outlined
                @click="showFieldGuide = !showFieldGuide"
              />
            </div>

            <div v-if="showFieldGuide" class="guide-panel">
              <div class="guide-panel-header">
                <h3 class="guide-title">الحقول الإلزامية</h3>
                <span class="guide-count">{{ requiredFields.length }} حقل مطلوب</span>
              </div>
              <ul class="guide-list guide-list-inline">
                <li v-for="field in requiredFields" :key="field.key" class="guide-pill">
                  {{ field.labelAr }}
                </li>
              </ul>
              <p class="guide-note">
                القوائم المنسدلة والاختيارات المرجعية متاحة مباشرة داخل ملف Excel النموذجي.
              </p>
            </div>
          </div>

          <div class="section-card">
            <div class="section-header">
              <h2 class="section-title">رفع ملف البيانات</h2>
              <span class="section-hint">{{ maxFileSizeMb }}MB الحد الأقصى - CSV أو XLSX</span>
            </div>

            <div class="upload-zone" @dragover.prevent @drop.prevent="onFileDrop">
              <input
                ref="fileInputRef"
                type="file"
                accept=".csv,.xlsx"
                class="hidden"
                @change="onFileChange"
              />

              <i class="pi pi-cloud-upload upload-icon"></i>
              <h3 class="upload-title">اسحب الملف هنا أو اختر للتصفح</h3>
              <p class="upload-subtitle">يتم الانتقال تلقائيا لخطوة ربط الأعمدة بعد القراءة.</p>

              <Button
                label="اختيار ملف"
                icon="pi pi-folder-open"
                :loading="uploadLoading"
                @click="triggerFileInput"
              />

              <p v-if="selectedFile" class="selected-file">
                {{ selectedFile.name }} ({{ formatFileSize(selectedFile.size) }})
              </p>
            </div>
          </div>
        </div>

        <div v-else-if="currentStep === 2" class="space-y-6">
          <div class="section-card">
            <div class="section-header">
              <h2 class="section-title">ربط الأعمدة</h2>
              <span class="section-hint">الصفوف المقروءة: {{ uploadRows.length }}</span>
            </div>
            <p class="section-hint">
              طابق كل حقل بالنظام مع عمود من الملف. يتم تطبيق مطابقة تلقائية أولية ويمكن تعديلها.
            </p>
          </div>

          <div class="section-card">
            <div class="table-scroll">
              <table class="mapping-table">
                <thead>
                  <tr>
                    <th>حقل النظام</th>
                    <th>عمود الملف</th>
                    <th>بيانات نموذجية</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in mappingRows" :key="row.key">
                    <td>
                      <div class="field-meta">
                        <span class="field-name">
                          {{ row.labelAr }}
                          <span v-if="row.required" class="required-mark">*</span>
                        </span>
                        <span
                          v-if="row.isAutoMatched && row.hasMatch"
                          class="field-tag success"
                        >
                          مطابق تلقائي
                        </span>
                        <span
                          v-else-if="row.required && !row.hasMatch"
                          class="field-tag warning"
                        >
                          مطلوب
                        </span>
                      </div>
                    </td>
                    <td>
                      <select
                        class="mapping-select"
                        :class="{
                          warning: row.required && !row.hasMatch,
                          success: row.hasMatch && row.isAutoMatched
                        }"
                        :value="columnMapping[row.key] || ''"
                        @change="onMappingChange(row.key, $event.target.value)"
                      >
                        <option value="">اختر عمود...</option>
                        <option v-for="header in uploadHeaders" :key="header" :value="header">
                          {{ header }}
                        </option>
                      </select>
                    </td>
                    <td>{{ row.sampleValue || "-" }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="alert warning" v-if="!mappingCompletion.canProceed">
            <i class="pi pi-exclamation-triangle"></i>
            <span>
              تم ربط {{ mappingCompletion.requiredMapped }} من {{ mappingCompletion.requiredTotal }} من الحقول
              الإلزامية.
            </span>
          </div>

          <div class="actions">
            <Button label="السابق" icon="pi pi-arrow-right" severity="secondary" outlined @click="currentStep = 1" />
            <Button
              label="التالي"
              icon="pi pi-arrow-left"
              iconPos="right"
              :disabled="!mappingCompletion.canProceed || validationLoading"
              :loading="validationLoading"
              @click="goToValidationStep"
            />
          </div>
        </div>

        <div v-else-if="currentStep === 3" class="space-y-6">
          <div class="alert warning" v-if="invalidRowsCount > 0">
            <i class="pi pi-exclamation-triangle"></i>
            <span>
              تم العثور على {{ invalidRowsCount }} سجل يحتوي على أخطاء من إجمالي {{ validationRows.length }}.
            </span>
          </div>
          <div class="alert success" v-else>
            <i class="pi pi-check-circle"></i>
            <span>كل السجلات صالحة. يمكنك المتابعة إلى خطوة إصلاح الأخطاء/التأكيد.</span>
          </div>

          <div class="section-card">
            <div class="table-controls">
              <div class="left-controls">
                <label class="control-label">
                  عرض
                  <select v-model.number="rowsPerPage" class="rows-select">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                  سجل
                </label>
              </div>
              <div class="right-controls">
                <label class="switch-label">
                  <input type="checkbox" v-model="showErrorsOnly" />
                  <span>إظهار الصفوف التي بها مشاكل فقط</span>
                </label>
                <Button
                  label="إعادة التحقق"
                  icon="pi pi-sync"
                  severity="secondary"
                  outlined
                  :loading="validationLoading"
                  @click="runValidation(validationRows.map(stripRowForApi), false)"
                />
              </div>
            </div>

            <div class="table-scroll">
              <table class="validation-table">
                <thead>
                  <tr>
                    <th class="status-col">الحالة</th>
                    <th v-for="field in displayColumns" :key="field.key">{{ field.labelAr }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="row in pagedValidationRows"
                    :key="row.rowNumber"
                    :class="{ 'invalid-row': !row.isValid }"
                  >
                    <td class="status-col">
                      <div class="status-cell">
                        <span class="row-number">#{{ row.rowNumber }}</span>
                        <i v-if="row.isValid" class="pi pi-check-circle text-green-600"></i>
                        <i v-else class="pi pi-times-circle text-red-500"></i>
                      </div>
                    </td>

                    <td
                      v-for="field in displayColumns"
                      :key="`${row.rowNumber}-${field.key}`"
                      class="editable-cell"
                      :class="{ 'cell-error': hasCellError(row, field.key) }"
                      @click="startCellEdit(row.rowNumber, field.key)"
                    >
                      <select
                        v-if="isCellEditing(row.rowNumber, field.key) && isLookupField(field.key)"
                        class="cell-select"
                        :value="getLookupCellValue(row, field.key)"
                        @click.stop
                        @change="onLookupCellChange(row, field.key, $event.target.value)"
                      >
                        <option value="">اختر...</option>
                        <option
                          v-for="item in getLookupItemsByField(field.key, row)"
                          :key="`${field.key}-${item.id}`"
                          :value="item.id"
                        >
                          {{ getLookupDisplayName(item) }}
                        </option>
                      </select>
                      <label
                        v-else-if="isCellEditing(row.rowNumber, field.key) && isCheckboxField(field.key)"
                        class="cell-checkbox"
                        @click.stop
                      >
                        <input
                          type="checkbox"
                          :checked="getCheckboxValue(row, field.key)"
                          @change="onCheckboxCellChange(row, field.key, $event.target.checked)"
                        />
                        <span>{{ getCheckboxValue(row, field.key) ? "نعم" : "لا" }}</span>
                      </label>
                      <input
                        v-else-if="isCellEditing(row.rowNumber, field.key)"
                        v-model="row[field.key]"
                        class="cell-input"
                        @click.stop
                        @keyup.enter="commitCellEdit()"
                        @blur="commitCellEdit()"
                      />
                      <div v-else class="cell-view">
                        <span>{{ row[field.key] || "-" }}</span>
                        <i
                          v-if="hasCellError(row, field.key)"
                          class="pi pi-info-circle error-icon"
                          :title="cellErrorText(row, field.key)"
                        ></i>
                      </div>
                    </td>
                  </tr>
                  <tr v-if="!pagedValidationRows.length">
                    <td :colspan="displayColumns.length + 1" class="empty-row">
                      لا توجد بيانات للعرض.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="table-footer">
              <span>{{ visibleRangeText }}</span>
              <div class="pager">
                <Button
                  label="السابق"
                  severity="secondary"
                  outlined
                  size="small"
                  :disabled="currentPage <= 1"
                  @click="goToPage(currentPage - 1)"
                />
                <span>{{ currentPage }} / {{ totalPages }}</span>
                <Button
                  label="التالي"
                  severity="secondary"
                  outlined
                  size="small"
                  :disabled="currentPage >= totalPages"
                  @click="goToPage(currentPage + 1)"
                />
              </div>
            </div>
          </div>

          <div class="actions">
            <Button label="السابق" icon="pi pi-arrow-right" severity="secondary" outlined @click="currentStep = 2" />
            <Button
              label="التالي"
              icon="pi pi-arrow-left"
              iconPos="right"
              :disabled="!canMoveToFixStep"
              @click="goToFixStep"
            />
          </div>
        </div>

        <div v-else-if="currentStep === 4" class="space-y-6">
          <div class="alert success">
            <i class="pi pi-check-circle"></i>
            <span>تم إصلاح جميع الأخطاء. يمكنك الآن تأكيد الاستيراد.</span>
          </div>

          <div class="section-card">
            <div class="table-controls">
              <div class="left-controls">
                <label class="control-label">
                  عرض
                  <select v-model.number="rowsPerPage" class="rows-select">
                    <option :value="10">10</option>
                    <option :value="25">25</option>
                    <option :value="50">50</option>
                    <option :value="100">100</option>
                  </select>
                  سجل
                </label>
              </div>
              <div class="right-controls">
                <label class="switch-label">
                  <input type="checkbox" v-model="showErrorsOnly" />
                  <span>إظهار الصفوف التي بها مشاكل فقط</span>
                </label>
              </div>
            </div>

            <div v-if="filteredValidationRows.length === 0" class="empty-state">
              <i class="pi pi-inbox"></i>
              <h3>لا توجد بيانات للعرض</h3>
              <p>تمت معالجة الأخطاء السابقة بنجاح. يمكنك المتابعة إلى الاستيراد النهائي.</p>
            </div>
            <div v-else class="table-scroll">
              <table class="validation-table">
                <thead>
                  <tr>
                    <th class="status-col">الحالة</th>
                    <th v-for="field in displayColumns" :key="field.key">{{ field.labelAr }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in pagedValidationRows" :key="row.rowNumber">
                    <td class="status-col">
                      <div class="status-cell">
                        <span class="row-number">#{{ row.rowNumber }}</span>
                        <i v-if="row.isValid" class="pi pi-check-circle text-green-600"></i>
                        <i v-else class="pi pi-times-circle text-red-500"></i>
                      </div>
                    </td>
                    <td v-for="field in displayColumns" :key="`${row.rowNumber}-${field.key}`">{{ row[field.key] || "-" }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div class="actions">
            <Button label="السابق" icon="pi pi-arrow-right" severity="secondary" outlined @click="currentStep = 3" />
            <Button
              label="تأكيد الاستيراد"
              icon="pi pi-check"
              iconPos="right"
              :disabled="invalidRowsCount > 0 || importState === 'importing'"
              @click="openImportStep"
            />
          </div>
        </div>

        <div v-else-if="currentStep === 5" class="space-y-6">
          <div class="section-card import-center" v-if="importState === 'importing'">
            <div class="progress-ring" :style="{ '--progress': `${importProgress}%` }">
              <span class="progress-ring-value">{{ importProgress }}%</span>
            </div>
            <h2 class="section-title mt-2">جاري استيراد الملف...</h2>
            <p class="section-hint">يرجى الانتظار حتى اكتمال العملية.</p>
          </div>

          <div class="section-card" v-else-if="importState === 'completed'">
            <div class="result-header">
              <div class="result-icon" :class="{ danger: importResult?.failedCount > 0 }">
                <i class="pi" :class="importResult?.failedCount > 0 ? 'pi-exclamation-triangle' : 'pi-check'"></i>
              </div>
              <div>
                <h2 class="section-title">{{ importResult?.message || "تمت المعالجة" }}</h2>
                <p class="section-hint">ملخص نتيجة الاستيراد</p>
              </div>
            </div>

            <div class="stats-grid">
              <div class="stat-card">
                <span>إجمالي السجلات</span>
                <strong>{{ importResult?.totalRecords ?? 0 }}</strong>
              </div>
              <div class="stat-card success">
                <span>ناجح</span>
                <strong>{{ importResult?.importedCount ?? 0 }}</strong>
              </div>
              <div class="stat-card danger">
                <span>فشل</span>
                <strong>{{ importResult?.failedCount ?? 0 }}</strong>
              </div>
            </div>

            <div class="actions">
              <Button label="الذهاب إلى قائمة الطلاب" icon="pi pi-users" @click="goToStudentsList" />
              <Button
                label="تحميل تقرير الاستيراد"
                icon="pi pi-download"
                severity="secondary"
                outlined
                @click="downloadImportReport"
              />
            </div>
          </div>

          <div class="section-card import-center" v-else>
            <i class="pi pi-times-circle text-red-500 text-5xl"></i>
            <h2 class="section-title">تعذر تنفيذ الاستيراد</h2>
            <Button label="إعادة المحاولة" icon="pi pi-refresh" @click="startImport" />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useToast } from "primevue/usetoast";
import { useI18n } from "vue-i18n";
import { apiGet, apiPost } from "@/utilities/fetchApi";

const router = useRouter();
const toast = useToast();
const { locale } = useI18n();

const isRtl = computed(() => locale.value === "ar");

const steps = [
  { id: 1, label: "رفع الملف" },
  { id: 2, label: "ربط الأعمدة" },
  { id: 3, label: "مراجعة البيانات" },
  { id: 4, label: "إصلاح الأخطاء" },
  { id: 5, label: "تأكيد الاستيراد" },
];

const currentStep = ref(1);
const stepProgressWidth = computed(() => {
  const maxIndex = steps.length - 1;
  const ratio = (currentStep.value - 1) / maxIndex;
  return `${Math.max(0, Math.min(1, ratio)) * 100}%`;
});

const templateDownloading = ref(false);
const metadataLoading = ref(false);
const uploadLoading = ref(false);
const validationLoading = ref(false);

const maxFileSizeMb = ref(5);
const acceptedExtensions = ref([".csv", ".xlsx"]);
const showFieldGuide = ref(true);

const fileInputRef = ref(null);
const selectedFile = ref(null);

const uploadHeaders = ref([]);
const uploadRows = ref([]);

const systemFields = ref(defaultFields());
const lookupReference = ref(defaultLookups());

const columnMapping = ref({});
const autoMappedFields = ref({});

const validationRows = ref([]);
const rowsPerPage = ref(25);
const currentPage = ref(1);
const showErrorsOnly = ref(false);
const editingCell = ref({ rowNumber: null, fieldKey: null });

const importState = ref("idle");
const importProgress = ref(0);
const importResult = ref(null);

let revalidateTimer = null;
let importTimer = null;

const lookupFieldSources = {
  gender: "genders",
  bloodType: "bloodTypes",
  nationality: "nationalities",
  religion: "religions",
  governate: "governates",
  district: "districts",
  batch: "batches",
  academicLevel: "academicLevels",
  academicLevelIteration: "academicLevelIterations",
  group: "groups",
};

const lookupFieldIdProps = {
  gender: "genderId",
  bloodType: "bloodTypeId",
  nationality: "nationalityId",
  religion: "religionId",
  governate: "governateId",
  district: "districtId",
  batch: "batchId",
  academicLevel: "academicLevelId",
  academicLevelIteration: "academicLevelIterationId",
  group: "groupId",
};

const checkboxFieldParsedProps = {
  isMilitary: "isMilitaryParsed",
  currentEnrollment: "currentEnrollmentParsed",
};

const requiredFields = computed(() => systemFields.value.filter((field) => field.required));
const displayColumns = computed(() => systemFields.value);

const mappingRows = computed(() =>
  systemFields.value.map((field) => {
    const mappedHeader = columnMapping.value[field.key] || "";
    return {
      ...field,
      mappedHeader,
      hasMatch: !!mappedHeader,
      isAutoMatched: !!autoMappedFields.value[field.key],
      sampleValue: mappedHeader ? firstSampleValue(mappedHeader) : "",
    };
  })
);

const mappedHeaders = computed(() => Object.values(columnMapping.value).filter((value) => !!value));
const hasDuplicateMappings = computed(() => new Set(mappedHeaders.value).size !== mappedHeaders.value.length);

const mappingCompletion = computed(() => {
  const requiredTotal = requiredFields.value.length;
  const requiredMapped = requiredFields.value.filter((field) => !!columnMapping.value[field.key]).length;
  return {
    requiredMapped,
    requiredTotal,
    canProceed:
      requiredMapped === requiredTotal &&
      !hasDuplicateMappings.value &&
      uploadRows.value.length > 0,
  };
});

const mappedDataRows = computed(() => uploadRows.value.map((row) => mapUploadRowToCanonical(row)));
const invalidRowsCount = computed(() => validationRows.value.filter((row) => !row.isValid).length);

const filteredValidationRows = computed(() => {
  if (showErrorsOnly.value) {
    return validationRows.value.filter((row) => !row.isValid);
  }
  return validationRows.value;
});

const totalPages = computed(() => {
  const count = Math.ceil(filteredValidationRows.value.length / rowsPerPage.value);
  return count > 0 ? count : 1;
});

const pagedValidationRows = computed(() => {
  const start = (currentPage.value - 1) * rowsPerPage.value;
  const end = start + rowsPerPage.value;
  return filteredValidationRows.value.slice(start, end);
});

const visibleRangeText = computed(() => {
  if (filteredValidationRows.value.length === 0) {
    return "عرض 0 من أصل 0";
  }
  const start = (currentPage.value - 1) * rowsPerPage.value + 1;
  const end = Math.min(currentPage.value * rowsPerPage.value, filteredValidationRows.value.length);
  return `عرض ${start}-${end} من أصل ${filteredValidationRows.value.length}`;
});

const canMoveToFixStep = computed(
  () => validationRows.value.length > 0 && invalidRowsCount.value === 0 && !validationLoading.value
);

const downloadTemplate = async () => {
  templateDownloading.value = true;
  try {
    const response = await apiGet("/sis_api/api/bulkupload/person/template", { responseType: "blob" });
    const fileName = extractDownloadName(response?.headers?.["content-disposition"]) || "Person_Upload_Template.xlsx";
    const contentType =
      response?.headers?.["content-type"] ||
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    triggerDownload(response.data, fileName, contentType);
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "خطأ",
      detail: "فشل تحميل القالب.",
      life: 3000,
    });
  } finally {
    templateDownloading.value = false;
  }
};

const loadMetadata = async () => {
  metadataLoading.value = true;
  try {
    const response = await apiGet("/sis_api/api/bulkupload/person/metadata");
    const payload = response?.data || {};

    if (Array.isArray(payload.fields) && payload.fields.length > 0) {
      systemFields.value = payload.fields.map(normalizeFieldDefinition);
    } else {
      systemFields.value = defaultFields();
    }

    const defaultLookupValues = defaultLookups();
    const genders = normalizeLookupItems(payload?.lookups?.genders);
    const militaryOptions = normalizeLookupItems(payload?.lookups?.militaryOptions);
    const currentEnrollmentOptions = normalizeLookupItems(payload?.lookups?.currentEnrollmentOptions);

    lookupReference.value = {
      genders: genders.length ? genders : defaultLookupValues.genders,
      bloodTypes: normalizeLookupItems(payload?.lookups?.bloodTypes),
      nationalities: normalizeLookupItems(payload?.lookups?.nationalities),
      religions: normalizeLookupItems(payload?.lookups?.religions),
      governates: normalizeLookupItems(payload?.lookups?.governates),
      districts: normalizeLookupItems(payload?.lookups?.districts),
      batches: normalizeLookupItems(payload?.lookups?.batches),
      academicLevels: normalizeLookupItems(payload?.lookups?.academicLevels),
      academicLevelIterations: normalizeLookupItems(payload?.lookups?.academicLevelIterations),
      groups: normalizeLookupItems(payload?.lookups?.groups),
      militaryOptions: militaryOptions.length ? militaryOptions : defaultLookupValues.militaryOptions,
      currentEnrollmentOptions: currentEnrollmentOptions.length
        ? currentEnrollmentOptions
        : defaultLookupValues.currentEnrollmentOptions,
    };

    if (payload.maxFileSizeMb) {
      maxFileSizeMb.value = Number(payload.maxFileSizeMb);
    }

    if (Array.isArray(payload.acceptedExtensions) && payload.acceptedExtensions.length > 0) {
      acceptedExtensions.value = payload.acceptedExtensions;
    }
  } catch (error) {
    systemFields.value = defaultFields();
    lookupReference.value = defaultLookups();
  } finally {
    metadataLoading.value = false;
  }
};

const triggerFileInput = () => fileInputRef.value?.click();

const onFileChange = async (event) => {
  const [file] = event.target.files || [];
  if (!file) {
    return;
  }
  await processSelectedFile(file);
  event.target.value = "";
};

const onFileDrop = async (event) => {
  const [file] = event.dataTransfer?.files || [];
  if (!file) {
    return;
  }
  await processSelectedFile(file);
};

const processSelectedFile = async (file) => {
  if (!validateFile(file)) {
    return;
  }

  selectedFile.value = file;
  uploadLoading.value = true;

  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiPost("/sis_api/api/bulkupload/person/upload", formData, false);
    const payload = response?.data || {};

    uploadHeaders.value = Array.isArray(payload.headers) ? payload.headers : [];
    uploadRows.value = Array.isArray(payload.rows) ? payload.rows : [];

    if (!uploadHeaders.value.length || !uploadRows.value.length) {
      toast.add({
        severity: "warn",
        summary: "تنبيه",
        detail: "لم يتم العثور على بيانات صالحة داخل الملف.",
        life: 4000,
      });
      return;
    }

    initializeColumnMapping();
    resetValidationState();
    currentStep.value = 2;
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "خطأ",
      detail: "تعذر قراءة الملف. تأكد من الصيغة والمحتوى.",
      life: 4000,
    });
  } finally {
    uploadLoading.value = false;
  }
};

const validateFile = (file) => {
  const extension = `.${(file.name.split(".").pop() || "").toLowerCase()}`;
  const allowed = acceptedExtensions.value.map((item) => item.toLowerCase());
  if (!allowed.includes(extension)) {
    toast.add({
      severity: "error",
      summary: "صيغة غير مدعومة",
      detail: "الصيغ المدعومة هي CSV و XLSX فقط.",
      life: 4000,
    });
    return false;
  }

  const maxBytes = maxFileSizeMb.value * 1024 * 1024;
  if (file.size > maxBytes) {
    toast.add({
      severity: "error",
      summary: "الحجم كبير",
      detail: `حجم الملف يجب ألا يتجاوز ${maxFileSizeMb.value}MB.`,
      life: 4000,
    });
    return false;
  }

  return true;
};

const initializeColumnMapping = () => {
  const nextMapping = {};
  const autoFlags = {};
  const used = new Set();

  for (const field of systemFields.value) {
    const match = findBestHeaderForField(field, used);
    nextMapping[field.key] = match || "";
    autoFlags[field.key] = !!match;
    if (match) {
      used.add(match);
    }
  }

  columnMapping.value = nextMapping;
  autoMappedFields.value = autoFlags;
};

const findBestHeaderForField = (field, usedHeaders) => {
  const aliases = [field.labelAr, ...(field.aliases || [])]
    .map((item) => normalizeHeader(item))
    .filter(Boolean);

  for (const header of uploadHeaders.value) {
    if (usedHeaders.has(header)) {
      continue;
    }
    const normalizedHeader = normalizeHeader(header);
    if (aliases.includes(normalizedHeader)) {
      return header;
    }
  }

  let bestHeader = "";
  let bestScore = 0;
  for (const header of uploadHeaders.value) {
    if (usedHeaders.has(header)) {
      continue;
    }
    const normalizedHeader = normalizeHeader(header);
    for (const alias of aliases) {
      const score = fuzzyScore(normalizedHeader, alias);
      if (score > bestScore) {
        bestScore = score;
        bestHeader = header;
      }
    }
  }

  return bestScore >= 0.45 ? bestHeader : "";
};

const onMappingChange = (fieldKey, selectedHeader) => {
  const newValue = selectedHeader || "";
  Object.keys(columnMapping.value).forEach((key) => {
    if (key !== fieldKey && columnMapping.value[key] === newValue) {
      columnMapping.value[key] = "";
    }
  });

  columnMapping.value[fieldKey] = newValue;
  autoMappedFields.value[fieldKey] = false;
};

const goToValidationStep = async () => {
  if (!mappingCompletion.value.canProceed) {
    return;
  }
  currentStep.value = 3;
  await runValidation(mappedDataRows.value, false);
};

const runValidation = async (rows = mappedDataRows.value, keepCurrentStep = true) => {
  if (!rows.length) {
    return;
  }

  validationLoading.value = true;
  try {
    const payload = rows.map(stripRowForApi);
    const response = await apiPost("/sis_api/api/bulkupload/person/validate", payload, false);
    const responseRows = Array.isArray(response?.data?.rows) ? response.data.rows : [];
    validationRows.value = responseRows.map((row, index) => normalizeValidationRow(row, index));
    currentPage.value = 1;

    if (!keepCurrentStep && currentStep.value < 3) {
      currentStep.value = 3;
    }
    if (currentStep.value === 4 && invalidRowsCount.value > 0) {
      currentStep.value = 3;
      showErrorsOnly.value = false;
    }
  } catch (error) {
    toast.add({
      severity: "error",
      summary: "خطأ",
      detail: "فشل التحقق من البيانات.",
      life: 3500,
    });
  } finally {
    validationLoading.value = false;
  }
};

const normalizeValidationRow = (row, index) => {
  const normalized = {
    rowNumber: row?.rowNumber ?? index + 2,
    isValid: !!row?.isValid,
    errors: Array.isArray(row?.errors) ? row.errors.filter(Boolean) : [],
    fieldErrors: normalizeFieldErrors(row?.fieldErrors),
    genderId: row?.genderId ?? null,
    nationalityId: row?.nationalityId ?? null,
    religionId: row?.religionId ?? null,
    bloodTypeId: row?.bloodTypeId ?? null,
    governateId: row?.governateId ?? null,
    districtId: row?.districtId ?? null,
    batchId: row?.batchId ?? null,
    academicLevelId: row?.academicLevelId ?? null,
    academicLevelIterationId: row?.academicLevelIterationId ?? null,
    groupId: row?.groupId ?? null,
    currentEnrollmentParsed: row?.currentEnrollmentParsed ?? null,
    isMilitaryParsed: row?.isMilitaryParsed ?? null,
  };

  for (const field of systemFields.value) {
    normalized[field.key] = cleanCell(row?.[field.key]);
  }

  applyControlledFieldDisplay(normalized);
  return normalized;
};

const normalizeFieldErrors = (fieldErrors) => {
  if (!fieldErrors || typeof fieldErrors !== "object") {
    return {};
  }

  const normalized = {};
  for (const [key, value] of Object.entries(fieldErrors)) {
    if (Array.isArray(value)) {
      normalized[key] = value.filter(Boolean).map((item) => String(item));
    } else if (value) {
      normalized[key] = [String(value)];
    } else {
      normalized[key] = [];
    }
  }
  return normalized;
};

const getLookupDisplayName = (item) =>
  item?.nameAr || item?.nameEn || (item?.id != null ? `#${item.id}` : "");

const isLookupField = (fieldKey) => !!lookupFieldSources[fieldKey];
const isCheckboxField = (fieldKey) => !!checkboxFieldParsedProps[fieldKey];

const getLookupSourceItems = (fieldKey) => {
  const source = lookupFieldSources[fieldKey];
  if (!source) {
    return [];
  }
  const items = lookupReference.value?.[source];
  return Array.isArray(items) ? items : [];
};

const findLookupItemById = (fieldKey, id) => {
  if (id == null) {
    return null;
  }
  const numericId = Number(id);
  if (Number.isNaN(numericId)) {
    return null;
  }
  return getLookupSourceItems(fieldKey).find((item) => Number(item.id) === numericId) || null;
};

const findLookupIdByText = (fieldKey, value) => {
  const normalizedValue = normalizeHeader(value);
  if (!normalizedValue) {
    return null;
  }

  const item = getLookupSourceItems(fieldKey).find((lookupItem) => {
    const nameAr = normalizeHeader(lookupItem?.nameAr || "");
    const nameEn = normalizeHeader(lookupItem?.nameEn || "");
    return normalizedValue === nameAr || normalizedValue === nameEn;
  });
  return item?.id ?? null;
};

const resolveLookupId = (row, fieldKey) => {
  const idProp = lookupFieldIdProps[fieldKey];
  if (!idProp) {
    return null;
  }

  const rawId = row?.[idProp];
  if (rawId != null && rawId !== "") {
    const numericId = Number(rawId);
    return Number.isNaN(numericId) ? null : numericId;
  }

  return findLookupIdByText(fieldKey, row?.[fieldKey]);
};

const getLookupItemsByField = (fieldKey, row) => {
  const items = getLookupSourceItems(fieldKey);
  if (!items.length) {
    return [];
  }

  if (fieldKey === "district") {
    const governateId = resolveLookupId(row, "governate");
    if (governateId == null) {
      return items;
    }
    const filtered = items.filter((item) => Number(item.parentId) === governateId);
    return filtered.length ? filtered : items;
  }

  if (fieldKey === "academicLevelIteration") {
    const academicLevelId = resolveLookupId(row, "academicLevel");
    if (academicLevelId == null) {
      return items;
    }
    const filtered = items.filter((item) => Number(item.parentId) === academicLevelId);
    return filtered.length ? filtered : items;
  }

  if (fieldKey === "group") {
    const academicLevelIterationId = resolveLookupId(row, "academicLevelIteration");
    if (academicLevelIterationId == null) {
      return items;
    }
    const filtered = items.filter((item) => Number(item.parentId) === academicLevelIterationId);
    return filtered.length ? filtered : items;
  }

  return items;
};

const getLookupCellValue = (row, fieldKey) => {
  const id = resolveLookupId(row, fieldKey);
  return id == null ? "" : String(id);
};

const clearDependentFields = (row, fieldKey) => {
  if (fieldKey === "governate") {
    row.districtId = null;
    row.district = "";
  }

  if (fieldKey === "academicLevel") {
    row.academicLevelIterationId = null;
    row.academicLevelIteration = "";
    row.groupId = null;
    row.group = "";
  }

  if (fieldKey === "academicLevelIteration") {
    row.groupId = null;
    row.group = "";
  }
};

const onLookupCellChange = (row, fieldKey, selectedId) => {
  const idProp = lookupFieldIdProps[fieldKey];
  if (!idProp) {
    return;
  }

  const numericId = selectedId === "" ? null : Number(selectedId);
  if (numericId == null || Number.isNaN(numericId)) {
    row[idProp] = null;
    row[fieldKey] = "";
    clearDependentFields(row, fieldKey);
    commitCellEdit();
    return;
  }

  const filteredOptions = getLookupItemsByField(fieldKey, row);
  const selectedItem =
    filteredOptions.find((item) => Number(item.id) === numericId) || findLookupItemById(fieldKey, numericId);

  row[idProp] = numericId;
  row[fieldKey] = getLookupDisplayName(selectedItem);
  clearDependentFields(row, fieldKey);
  commitCellEdit();
};

const getCheckboxValue = (row, fieldKey) => {
  const parsedProp = checkboxFieldParsedProps[fieldKey];
  const parsed = parsedProp ? row?.[parsedProp] : null;
  if (parsed === true || parsed === 1) {
    return true;
  }
  if (parsed === false || parsed === 0) {
    return false;
  }
  return normalizeHeader(row?.[fieldKey]) === normalizeHeader("نعم");
};

const onCheckboxCellChange = (row, fieldKey, checked) => {
  const parsedProp = checkboxFieldParsedProps[fieldKey];
  if (parsedProp) {
    row[parsedProp] = !!checked;
  }
  row[fieldKey] = checked ? "نعم" : "لا";
  commitCellEdit();
};

const applyControlledFieldDisplay = (row) => {
  for (const fieldKey of Object.keys(lookupFieldSources)) {
    const idProp = lookupFieldIdProps[fieldKey];
    if (!idProp) {
      continue;
    }
    const hasError = hasCellError(row, fieldKey);
    if (hasError) {
      row[idProp] = null;
      row[fieldKey] = "";
      continue;
    }
    const selectedItem = findLookupItemById(fieldKey, row[idProp]);
    if (selectedItem) {
      row[fieldKey] = getLookupDisplayName(selectedItem);
    }
  }

  for (const [fieldKey, parsedProp] of Object.entries(checkboxFieldParsedProps)) {
    const parsedValue = row?.[parsedProp];
    const hasError = hasCellError(row, fieldKey);
    if (hasError) {
      row[parsedProp] = null;
      row[fieldKey] = "";
      continue;
    }
    if (parsedValue === true || parsedValue === 1) {
      row[fieldKey] = "نعم";
    } else if (parsedValue === false || parsedValue === 0) {
      row[fieldKey] = "لا";
    }
  }
};

const startCellEdit = (rowNumber, fieldKey) => {
  if (isCellEditing(rowNumber, fieldKey)) {
    return;
  }
  editingCell.value = { rowNumber, fieldKey };
};

const isCellEditing = (rowNumber, fieldKey) =>
  editingCell.value.rowNumber === rowNumber && editingCell.value.fieldKey === fieldKey;

const commitCellEdit = () => {
  editingCell.value = { rowNumber: null, fieldKey: null };
  scheduleRevalidation();
};

const scheduleRevalidation = () => {
  if (revalidateTimer) {
    clearTimeout(revalidateTimer);
  }
  revalidateTimer = setTimeout(() => {
    runValidation(validationRows.value.map(stripRowForApi), true);
  }, 450);
};

const hasCellError = (row, fieldKey) => {
  const errors = row?.fieldErrors?.[fieldKey];
  return Array.isArray(errors) && errors.length > 0;
};

const cellErrorText = (row, fieldKey) => {
  const errors = row?.fieldErrors?.[fieldKey];
  return Array.isArray(errors) ? errors.join(" | ") : "";
};

const goToFixStep = () => {
  if (!canMoveToFixStep.value) {
    return;
  }
  showErrorsOnly.value = true;
  currentStep.value = 4;
};

const openImportStep = async () => {
  if (invalidRowsCount.value > 0 || importState.value === "importing") {
    return;
  }
  currentStep.value = 5;
  await startImport();
};

const startImport = async () => {
  importState.value = "importing";
  importProgress.value = 0;
  importResult.value = null;

  if (importTimer) {
    clearInterval(importTimer);
  }
  importTimer = setInterval(() => {
    if (importProgress.value < 93) {
      importProgress.value += Math.floor(Math.random() * 4) + 1;
    }
  }, 260);

  try {
    const payload = validationRows.value.map(stripRowForApi);
    const response = await apiPost("/sis_api/api/bulkupload/person/confirm", payload, false);
    importResult.value = normalizeImportResult(response?.data);
    importProgress.value = 100;
    importState.value = "completed";

    if ((importResult.value?.failedCount || 0) === 0) {
      toast.add({
        severity: "success",
        summary: "تم",
        detail: "تم استيراد الملف بنجاح.",
        life: 3000,
      });
    } else if ((importResult.value?.importedCount || 0) > 0) {
      toast.add({
        severity: "warn",
        summary: "استيراد جزئي",
        detail: "تم الاستيراد مع وجود بعض الأخطاء. يمكنك تحميل التقرير.",
        life: 4500,
      });
    } else {
      toast.add({
        severity: "error",
        summary: "فشل الاستيراد",
        detail: "لم يتم استيراد أي سجل. راجع التقرير.",
        life: 4500,
      });
    }
  } catch (error) {
    importState.value = "error";
    importProgress.value = 0;
    toast.add({
      severity: "error",
      summary: "خطأ",
      detail: "تعذر تنفيذ الاستيراد.",
      life: 3500,
    });
  } finally {
    if (importTimer) {
      clearInterval(importTimer);
      importTimer = null;
    }
  }
};

const normalizeImportResult = (data) => ({
  message: data?.message || "تمت المعالجة.",
  totalRecords: Number(data?.totalRecords ?? validationRows.value.length),
  readyToImport: Number(data?.readyToImport ?? validationRows.value.length),
  importedCount: Number(data?.importedCount ?? 0),
  failedCount: Number(data?.failedCount ?? 0),
  validationFailedCount: Number(data?.validationFailedCount ?? 0),
  failedRows: Array.isArray(data?.failedRows) ? data.failedRows : [],
  errors: Array.isArray(data?.errors) ? data.errors : [],
});

const downloadImportReport = () => {
  const reportRows =
    importResult.value?.failedRows?.length > 0
      ? importResult.value.failedRows
      : validationRows.value
          .filter((row) => !row.isValid)
          .map((row) => ({
            rowNumber: row.rowNumber,
            nationalId: row.nationalId || "",
            fullName: [row.firstName, row.middleName, row.lastName].filter(Boolean).join(" "),
            errors: row.errors || [],
          }));

  if (!reportRows.length) {
    toast.add({
      severity: "info",
      summary: "لا يوجد تقرير",
      detail: "لا توجد أخطاء لإنشاء تقرير.",
      life: 3000,
    });
    return;
  }

  const lines = [
    ["RowNumber", "NationalId", "FullName", "Errors"].join(","),
    ...reportRows.map((row) =>
      [
        row.rowNumber,
        escapeCsvValue(row.nationalId || ""),
        escapeCsvValue(row.fullName || ""),
        escapeCsvValue(Array.isArray(row.errors) ? row.errors.join(" | ") : String(row.errors || "")),
      ].join(",")
    ),
  ];

  const csvContent = lines.join("\n");
  const blob = new Blob(["\uFEFF", csvContent], { type: "text/csv;charset=utf-8" });
  triggerDownload(blob, `person_bulk_upload_report_${Date.now()}.csv`, "text/csv;charset=utf-8");
};

const goToStudentsList = () => {
  router.push("/structure/students");
};

const resetValidationState = () => {
  validationRows.value = [];
  rowsPerPage.value = 25;
  currentPage.value = 1;
  showErrorsOnly.value = false;
  editingCell.value = { rowNumber: null, fieldKey: null };
  importState.value = "idle";
  importResult.value = null;
  importProgress.value = 0;
};

const resetWizard = () => {
  if (revalidateTimer) {
    clearTimeout(revalidateTimer);
    revalidateTimer = null;
  }
  if (importTimer) {
    clearInterval(importTimer);
    importTimer = null;
  }

  currentStep.value = 1;
  selectedFile.value = null;
  uploadHeaders.value = [];
  uploadRows.value = [];
  columnMapping.value = {};
  autoMappedFields.value = {};
  resetValidationState();
};

const firstSampleValue = (header) => {
  for (const row of uploadRows.value) {
    const value = cleanCell(row?.cells?.[header]);
    if (value) {
      return value;
    }
  }
  return "";
};

const mapUploadRowToCanonical = (sourceRow) => {
  const row = {
    rowNumber: sourceRow?.rowNumber,
    isValid: true,
    errors: [],
  };

  for (const field of systemFields.value) {
    const header = columnMapping.value[field.key];
    row[field.key] = header ? cleanCell(sourceRow?.cells?.[header]) : "";
  }

  return row;
};

const stripRowForApi = (row) => {
  const payload = {
    rowNumber: row.rowNumber,
    isValid: true,
    errors: [],
    genderId: row.genderId ?? null,
    nationalityId: row.nationalityId ?? null,
    religionId: row.religionId ?? null,
    bloodTypeId: row.bloodTypeId ?? null,
    governateId: row.governateId ?? null,
    districtId: row.districtId ?? null,
    batchId: row.batchId ?? null,
    academicLevelId: row.academicLevelId ?? null,
    academicLevelIterationId: row.academicLevelIterationId ?? null,
    groupId: row.groupId ?? null,
    currentEnrollmentParsed: row.currentEnrollmentParsed ?? null,
    isMilitaryParsed: row.isMilitaryParsed ?? null,
  };

  for (const field of systemFields.value) {
    payload[field.key] = cleanCell(row[field.key]);
  }

  return payload;
};

const cleanCell = (value) => (value == null ? "" : String(value).trim());

const normalizeHeader = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[\s_\-()./\\]/g, "");

const fuzzyScore = (a, b) => {
  if (!a || !b) {
    return 0;
  }
  if (a === b) {
    return 1;
  }
  if (a.startsWith(b) || b.startsWith(a)) {
    return 0.98;
  }
  if (a.includes(b) || b.includes(a)) {
    return 0.95;
  }

  let common = 0;
  const setA = new Set(a.split(""));
  const setB = new Set(b.split(""));
  for (const ch of setA) {
    if (setB.has(ch)) {
      common++;
    }
  }
  return common / Math.max(setA.size, setB.size);
};

const normalizeFieldDefinition = (field) => ({
  key: field.key,
  labelAr: field.labelAr || field.key,
  required: !!field.required,
  aliases: Array.isArray(field.aliases) ? field.aliases : [],
});

function normalizeLookupItems(items) {
  const resolveNumber = (...values) => {
    for (const value of values) {
      if (value === null || value === undefined || value === "") {
        continue;
      }
      const numeric = Number(value);
      if (!Number.isNaN(numeric)) {
        return numeric;
      }
    }
    return null;
  };

  const resolveText = (...values) => {
    for (const value of values) {
      if (value === null || value === undefined) {
        continue;
      }
      const text = String(value).trim();
      if (text) {
        return text;
      }
    }
    return "";
  };

  return Array.isArray(items)
    ? items
        .map((item, index) => {
          const resolvedId = resolveNumber(item?.id, item?.Id, item?.value, item?.Value);
          const nameAr = resolveText(
            item?.nameAr,
            item?.NameAr,
            item?.titleAr,
            item?.TitleAr,
            item?.labelAr,
            item?.LabelAr,
            item?.name,
            item?.Name,
            item?.title,
            item?.Title,
            item?.label,
            item?.Label
          );
          const nameEn = resolveText(
            item?.nameEn,
            item?.NameEn,
            item?.titleEn,
            item?.TitleEn,
            item?.labelEn,
            item?.LabelEn,
            item?.name,
            item?.Name,
            item?.title,
            item?.Title,
            item?.label,
            item?.Label
          );
          const parentId = resolveNumber(
            item?.parentId,
            item?.ParentId,
            item?.governateId,
            item?.GovernateId,
            item?.academicLevelId,
            item?.AcademicLevelId,
            item?.academicLevelIterationId,
            item?.AcademicLevelIterationId
          );

          return {
            id: resolvedId ?? index + 1,
            nameAr: nameAr || nameEn || `#${resolvedId ?? index + 1}`,
            nameEn: nameEn || nameAr || `#${resolvedId ?? index + 1}`,
            parentId,
          };
        })
        .filter((item) => item.id != null)
    : [];
}

function defaultFields() {
  return [
  { key: "firstName", labelAr: "الاسم الأول", required: true, aliases: ["الاسم الاول", "first name", "firstname"] },
  { key: "middleName", labelAr: "الاسم الأوسط", required: true, aliases: ["الاسم الاوسط", "middle name", "middlename"] },
  { key: "lastName", labelAr: "الاسم الأخير", required: true, aliases: ["الاسم الاخير", "last name", "lastname"] },
  { key: "nationalId", labelAr: "الرقم القومي", required: true, aliases: ["national id", "id national", "id"] },
  { key: "birthDate", labelAr: "تاريخ الميلاد", required: true, aliases: ["تاريخ الميلاد (YYYY-MM-DD)", "birth date", "dob"] },
  { key: "gender", labelAr: "النوع", required: true, aliases: ["gender", "sex"] },
  { key: "bloodType", labelAr: "فصيلة الدم", required: false, aliases: ["blood type", "blood"] },
  { key: "phoneNumber", labelAr: "الهاتف", required: true, aliases: ["phone", "mobile"] },
  { key: "email", labelAr: "البريد الإلكتروني", required: true, aliases: ["email", "mail"] },
  { key: "address", labelAr: "العنوان", required: false, aliases: ["address", "addr"] },
  { key: "nationality", labelAr: "الجنسية", required: false, aliases: ["nationality"] },
  { key: "religion", labelAr: "الديانة", required: false, aliases: ["religion"] },
  { key: "governate", labelAr: "المحافظة", required: false, aliases: ["governorate", "governate"] },
  { key: "district", labelAr: "المركز/القسم", required: false, aliases: ["district", "center", "section"] },
  { key: "batch", labelAr: "الدفعة", required: false, aliases: ["batch"] },
  { key: "academicLevel", labelAr: "المستوى الأكاديمي", required: false, aliases: ["academic level", "level"] },
  { key: "academicLevelIteration", labelAr: "السنة/الفصل الدراسي", required: false, aliases: ["academic iteration", "academic level iteration", "semester", "year"] },
  { key: "group", labelAr: "المجموعة", required: false, aliases: ["group", "section group"] },
  { key: "currentEnrollment", labelAr: "المسجل بهم حالياً (نعم/لا)", required: false, aliases: ["current enrollment", "is current", "current"] },
  { key: "isMilitary", labelAr: "عسكري (نعم/لا)", required: false, aliases: ["is military", "military", "عسكري"] },
  ];
}

function defaultLookups() {
  return {
  genders: normalizeLookupItems([
    { id: 1, nameAr: "ذكر", nameEn: "Male" },
    { id: 2, nameAr: "أنثى", nameEn: "Female" },
  ]),
  militaryOptions: normalizeLookupItems([
    { id: 1, nameAr: "نعم", nameEn: "Yes" },
    { id: 0, nameAr: "لا", nameEn: "No" },
  ]),
  nationalities: [],
  religions: [],
  bloodTypes: [],
  governates: [],
  districts: [],
  batches: [],
  academicLevels: [],
  academicLevelIterations: [],
  groups: [],
  currentEnrollmentOptions: normalizeLookupItems([
    { id: 1, nameAr: "نعم", nameEn: "Yes" },
    { id: 0, nameAr: "لا", nameEn: "No" },
  ]),
  };
}

const extractDownloadName = (contentDisposition) => {
  if (!contentDisposition) {
    return "";
  }
  const match = /filename\\*?=(?:UTF-8''|\"?)([^;\"\\n]+)/i.exec(contentDisposition);
  if (!match || !match[1]) {
    return "";
  }
  return decodeURIComponent(match[1].replace(/\"/g, "").trim());
};

const triggerDownload = (data, fileName, mimeType) => {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mimeType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

const formatFileSize = (size) => {
  if (!size && size !== 0) {
    return "";
  }
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
};

const escapeCsvValue = (value) => {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes("\"") || text.includes("\n")) {
    return `"${text.replace(/\"/g, "\"\"")}"`;
  }
  return text;
};

const goToPage = (page) => {
  const target = Math.max(1, Math.min(totalPages.value, Number(page) || 1));
  currentPage.value = target;
};

watch(rowsPerPage, () => {
  currentPage.value = 1;
});

watch(
  () => filteredValidationRows.value.length,
  () => {
    if (currentPage.value > totalPages.value) {
      currentPage.value = totalPages.value;
    }
  }
);

watch(currentStep, (step) => {
  if (step === 4) {
    showErrorsOnly.value = true;
  }
});

onMounted(async () => {
  await loadMetadata();
});

onBeforeUnmount(() => {
  if (revalidateTimer) {
    clearTimeout(revalidateTimer);
  }
  if (importTimer) {
    clearInterval(importTimer);
  }
});
</script>

<style scoped>
.bulk-upload-page {
  --primary: #135bec;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
  --surface-0: #ffffff;
  --surface-50: #f8fafc;
  --surface-200: #e2e8f0;
  --surface-700: #334155;

  min-height: calc(100vh - 1rem);
  padding: 1rem;
  background: linear-gradient(165deg, #f8fafc 0%, #eef2ff 40%, #f8fafc 100%);
  color: var(--surface-700);
  font-family: "Cairo", "Inter", sans-serif;
}

.wizard-shell {
  max-width: 1320px;
  margin: 0 auto;
  background: var(--surface-0);
  border: 1px solid var(--surface-200);
  border-radius: 20px;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.wizard-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.5rem 2rem;
  border-bottom: 1px solid var(--surface-200);
}

.wizard-title {
  margin: 0;
  font-size: 1.7rem;
  font-weight: 700;
  color: #0f172a;
}

.wizard-subtitle {
  margin: 0.45rem 0 0;
  color: #64748b;
  font-size: 0.95rem;
}

.stepper-wrapper {
  position: relative;
  padding: 1.25rem 2rem 0.75rem;
}

.stepper-track,
.stepper-progress {
  position: absolute;
  top: 2rem;
  left: 4.5rem;
  right: 4.5rem;
  height: 2px;
  border-radius: 999px;
}

.stepper-track {
  background: #dbe3ef;
}

.stepper-progress {
  right: auto;
  background: linear-gradient(90deg, var(--primary), #1d4ed8);
  transition: width 0.35s ease;
}

.stepper-items {
  position: relative;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0.5rem;
}

.step-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
  text-align: center;
}

.step-badge {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  border: 1px solid #dbe3ef;
  background: #f1f5f9;
  color: #64748b;
  font-weight: 700;
  position: relative;
  z-index: 2;
}

.step-item.active .step-badge {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
  box-shadow: 0 8px 20px rgba(19, 91, 236, 0.3);
}

.step-item.done .step-badge {
  background: var(--success);
  border-color: var(--success);
  color: #fff;
}

.step-label {
  font-size: 0.84rem;
  color: #64748b;
  font-weight: 600;
}

.step-item.active .step-label,
.step-item.done .step-label {
  color: #1e293b;
}

.wizard-content {
  padding: 1.5rem 2rem 2rem;
}

.section-card {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  padding: 1rem 1.1rem;
  background: #fff;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.6rem;
}

.section-title {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
}

.section-hint {
  margin: 0;
  font-size: 0.88rem;
  color: #64748b;
}

.guide-title {
  font-size: 0.94rem;
  font-weight: 700;
  margin: 0;
}

.guide-list {
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.45rem;
  font-size: 0.88rem;
}

.guide-panel {
  border: 1px solid #dbeafe;
  background: linear-gradient(180deg, #f8fbff 0%, #ffffff 100%);
  border-radius: 12px;
  padding: 0.85rem;
}

.guide-panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 0.65rem;
}

.guide-count {
  font-size: 0.78rem;
  background: #e0ebff;
  color: #1d4ed8;
  border: 1px solid #c7dcff;
  border-radius: 999px;
  padding: 0.16rem 0.52rem;
  font-weight: 700;
}

.guide-list-inline {
  grid-template-columns: repeat(auto-fit, minmax(165px, 1fr));
}

.guide-pill {
  list-style: none;
  background: #ffffff;
  border: 1px solid #dbeafe;
  border-radius: 8px;
  padding: 0.42rem 0.55rem;
  font-size: 0.83rem;
  color: #1e3a8a;
  font-weight: 600;
}

.guide-note {
  margin: 0.72rem 0 0;
  font-size: 0.82rem;
  color: #475569;
}

.upload-zone {
  border: 2px dashed #cbd5e1;
  border-radius: 14px;
  padding: 2.2rem 1rem;
  text-align: center;
  background: #f8fafc;
}

.upload-icon {
  font-size: 2.3rem;
  color: var(--primary);
}

.upload-title {
  margin: 0.75rem 0 0.25rem;
  font-size: 1.05rem;
  font-weight: 700;
}

.upload-subtitle {
  margin: 0 0 1rem;
  font-size: 0.88rem;
  color: #64748b;
}

.selected-file {
  margin: 0.8rem 0 0;
  font-size: 0.84rem;
  color: #0f172a;
}

.table-scroll {
  overflow-x: auto;
}

.mapping-table,
.validation-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 980px;
}

.mapping-table th,
.mapping-table td,
.validation-table th,
.validation-table td {
  border: 1px solid #e2e8f0;
  padding: 0.6rem 0.7rem;
  vertical-align: middle;
  font-size: 0.84rem;
}

.mapping-table th,
.validation-table th {
  background: #f8fafc;
  font-weight: 700;
  color: #1e293b;
}

.field-meta {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.field-name {
  font-weight: 600;
}

.required-mark {
  color: var(--danger);
}

.field-tag {
  font-size: 0.72rem;
  border-radius: 999px;
  padding: 0.15rem 0.5rem;
}

.field-tag.success {
  color: #047857;
  background: #d1fae5;
}

.field-tag.warning {
  color: #92400e;
  background: #fef3c7;
}

.mapping-select {
  width: 100%;
  height: 34px;
  border-radius: 8px;
  border: 1px solid #cbd5e1;
  background: #fff;
  padding: 0 0.5rem;
}

.mapping-select.success {
  border-color: #86efac;
  background: #f0fdf4;
}

.mapping-select.warning {
  border-color: #fcd34d;
  background: #fffbeb;
}

.table-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 0.75rem;
}

.left-controls,
.right-controls {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.rows-select {
  margin: 0 0.35rem;
  border: 1px solid #cbd5e1;
  border-radius: 7px;
  padding: 0.15rem 0.35rem;
  background: #fff;
}

.switch-label {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.84rem;
}

.status-col {
  min-width: 85px;
  text-align: center;
}

.status-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
}

.row-number {
  font-size: 0.73rem;
  color: #64748b;
}

.invalid-row {
  background: #fffdfd;
}

.editable-cell {
  min-width: 145px;
  cursor: pointer;
}

.cell-error {
  background: #fff1f2;
}

.cell-input {
  width: 100%;
  height: 30px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 0 0.45rem;
  outline: none;
}

.cell-select {
  width: 100%;
  height: 30px;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 0 0.35rem;
  outline: none;
  background: #fff;
}

.cell-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.83rem;
  user-select: none;
}

.cell-view {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.45rem;
}

.error-icon {
  color: var(--danger);
  font-size: 0.78rem;
}

.empty-row {
  text-align: center;
  color: #64748b;
}

.table-footer {
  margin-top: 0.75rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  font-size: 0.8rem;
  color: #64748b;
}

.pager {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.alert {
  border-radius: 10px;
  padding: 0.65rem 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  border: 1px solid transparent;
}

.alert.warning {
  color: #92400e;
  background: #fffbeb;
  border-color: #fcd34d;
}

.alert.success {
  color: #065f46;
  background: #ecfdf5;
  border-color: #6ee7b7;
}

.actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.8rem;
}

.empty-state {
  min-height: 260px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.55rem;
  color: #64748b;
}

.empty-state i {
  font-size: 2rem;
  color: #94a3b8;
}

.import-center {
  min-height: 340px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.7rem;
  text-align: center;
}

.progress-ring {
  --progress: 0%;
  width: 180px;
  height: 180px;
  border-radius: 999px;
  background: conic-gradient(var(--primary) var(--progress), #dbe3ef var(--progress));
  display: grid;
  place-items: center;
  position: relative;
}

.progress-ring::after {
  content: "";
  position: absolute;
  width: 136px;
  height: 136px;
  border-radius: 999px;
  background: #fff;
}

.progress-ring-value {
  position: relative;
  z-index: 1;
  font-size: 2rem;
  font-weight: 800;
  color: var(--primary);
}

.result-header {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.result-icon {
  width: 52px;
  height: 52px;
  border-radius: 999px;
  display: grid;
  place-items: center;
  background: #dcfce7;
  color: #15803d;
  font-size: 1.4rem;
}

.result-icon.danger {
  background: #fee2e2;
  color: #b91c1c;
}

.stats-grid {
  margin-top: 1rem;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.7rem;
}

.stat-card {
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  padding: 0.7rem;
  display: grid;
  gap: 0.3rem;
  background: #f8fafc;
}

.stat-card strong {
  font-size: 1.45rem;
  color: #0f172a;
}

.stat-card.success {
  background: #ecfdf5;
  border-color: #6ee7b7;
}

.stat-card.success strong {
  color: #047857;
}

.stat-card.danger {
  background: #fff1f2;
  border-color: #fda4af;
}

.stat-card.danger strong {
  color: #be123c;
}

@media (max-width: 1024px) {
  .wizard-header,
  .wizard-content,
  .stepper-wrapper {
    padding-left: 1rem;
    padding-right: 1rem;
  }

  .guide-list-inline {
    grid-template-columns: 1fr;
  }

  .stepper-track,
  .stepper-progress {
    left: 2.7rem;
    right: 2.7rem;
  }
}

@media (max-width: 768px) {
  .wizard-title {
    font-size: 1.35rem;
  }

  .stepper-items {
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 0.2rem;
  }

  .step-label {
    font-size: 0.72rem;
  }

  .wizard-header {
    flex-direction: column;
    align-items: stretch;
  }

  .table-controls,
  .table-footer,
  .actions {
    flex-direction: column;
    align-items: stretch;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }
}
</style>
