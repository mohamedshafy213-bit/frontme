<template>
    <Dialog
    :visible="visible"
    :header="isEdit ? 'تعديل مخالفة طالب' : 'إضافة مخالفة طالب'"
    :style="dialogStyle"
    :modal="true"
    @update:visible="$emit('update:visible', $event)"
    @hide="handleClose"
    >
    <div class="dialog-content" :class="{ 'expanded-layout': isExpanded }">
        <!-- Main Form Section -->
        <div class="main-form-section">
            <div class="flex flex-col gap-4">
                <div class="grid grid-cols-2 gap-4">
                <div class="field flex flex-col">
                    <label for="empSerial" class="required mb-3">الطالب</label>
                    <Select
                    id="empSerial"
                    v-model="formData.emp_serial"
                    :options="filteredEmployees"
                    optionLabel="fullName"
                    optionValue="id"
                    placeholder="اختر الطالب"
                    :invalid="!!(errors.emp_serial && touchedFields.emp_serial)"
                    :loading="punishmentStore.isLoadingEmployees"
                    showClear
                    filter
                    @filter="onEmployeeFilter"
                    @show="onEmployeeDropdownShow"
                    @change="onFieldChange('emp_serial')"
                    @blur="onFieldBlur('emp_serial')"
                    >
                        <template #value="slotProps">
                            <span v-if="slotProps.value">
                                {{ filteredEmployees.find(e => e.id === slotProps.value)?.fullName || slotProps.value }}
                            </span>
                            <span v-else>
                                {{ slotProps.placeholder }}
                            </span>
                        </template>
                        <template #option="slotProps">
                            <span>{{ slotProps.option.fullName }}</span>
                        </template>
                    </Select>
                    <small v-if="errors.emp_serial && touchedFields.emp_serial" class="text-red-600">{{ errors.emp_serial }}</small>
                </div>
                
                <div class="field flex flex-col">
                    <label for="crimeCodeId" class="required mb-3">نوع المخالفة</label>
                    <Select
                    id="crimeCodeId"
                    v-model="formData.crimeCodeId"
                    :options="filteredCrimeCodes"
                    optionLabel="name"
                    optionValue="id"
                    placeholder="اختر نوع المخالفة"
                    :invalid="!!(errors.crimeCodeId && touchedFields.crimeCodeId)"
                    :loading="punishmentStore.isLoadingCrimeCodes"
                    showClear
                    filter
                    @filter="onCrimeCodeFilter"
                    @show="onCrimeCodeDropdownShow"
                    @change="onFieldChange('crimeCodeId')"
                    @blur="onFieldBlur('crimeCodeId')"
                    >
                        <template #value="slotProps">
                            <span v-if="slotProps.value">
                                {{ filteredCrimeCodes.find(c => c.id === slotProps.value)?.name || slotProps.value }}
                            </span>
                            <span v-else>
                                {{ slotProps.placeholder }}
                            </span>
                        </template>
                        <template #option="slotProps">
                            <span>{{ slotProps.option.name }}</span>
                        </template>
                    </Select>
                    <small v-if="errors.crimeCodeId && touchedFields.crimeCodeId" class="text-red-600">{{ errors.crimeCodeId }}</small>
                </div>
                </div>
                
                <div class="field flex flex-col">
                <label for="crimeTxt" class="required mb-3">تفاصيل المخالفة</label>
                <Textarea
                    id="crimeTxt"
                    v-model="formData.crimeTxt"
                    :invalid="!!(errors.crimeTxt && touchedFields.crimeTxt)"
                    rows="3"
                    @input="onFieldChange('crimeTxt')"
                    @blur="onFieldBlur('crimeTxt')"
                />
                <small v-if="errors.crimeTxt && touchedFields.crimeTxt" class="text-red-600">{{ errors.crimeTxt }}</small>
                </div>
                
                <div class="grid grid-cols-2 gap-4">
                <!-- <div class="field flex flex-col">
                    <label for="decisionNumber" class="required mb-3">رقم القرار</label>
                    <InputNumber
                    id="decisionNumber"
                    v-model="formData.decisionNumber"
                    :invalid="!!(errors.decisionNumber && touchedFields.decisionNumber)"
                    :useGrouping="false"
                    placeholder="أدخل رقم القرار"
                    @input="onFieldChange('decisionNumber')"
                    @blur="onFieldBlur('decisionNumber')"
                    />
                    <small v-if="errors.decisionNumber && touchedFields.decisionNumber" class="text-red-600">{{ errors.decisionNumber }}</small>
                </div> -->
                
                <div class="field flex flex-col">
                    <label for="actionDate" class="required mb-3">تاريخ الإجراء</label>
                    <DatePicker
                    id="actionDate"
                    v-model="formData.actionDate"
                    :invalid="!!(errors.actionDate && touchedFields.actionDate)"
                    dateFormat="dd/mm/yy"
                    @date-select="onFieldChange('actionDate')"
                    @blur="onFieldBlur('actionDate')"
                    />
                    <small v-if="errors.actionDate && touchedFields.actionDate" class="text-red-600">{{ errors.actionDate }}</small>
                </div>
                
                <div class="field flex flex-col">
                    <label for="sectionId" class="mb-3">طابور</label>
                    <Select
                    id="sectionId"
                    v-model="formData.sectionId"
                    :options="filteredSections"
                    optionLabel="name"
                    optionValue="id"
                    placeholder="اختر الطابور"
                    :invalid="!!(errors.sectionId && touchedFields.sectionId)"
                    :loading="punishmentStore.isLoadingSections"
                    showClear
                    filter
                    @filter="onSectionFilter"
                    @show="onSectionDropdownShow"
                    @change="onFieldChange('sectionId')"
                    @blur="onFieldBlur('sectionId')"
                    >
                        <template #value="slotProps">
                            <span v-if="slotProps.value">
                                {{ filteredSections.find(s => s.id === slotProps.value)?.name || slotProps.value }}
                            </span>
                            <span v-else class="text-slate-500">
                                {{ slotProps.placeholder }}
                            </span>
                        </template>
                        <template #option="slotProps">
                            <div>{{ slotProps.option.name }}</div>
                        </template>
                    </Select>
                    <small v-if="errors.sectionId && touchedFields.sectionId" class="text-red-600">{{ errors.sectionId }}</small>
                </div>
                </div>
                
                <div class="field flex flex-col">
                <label for="PUNISHER_ID" class="required mb-3">المعاقب</label>
                <Select
                    id="PUNISHER_ID"
                    v-model="formData.PUNISHER_ID"
                    :options="filteredPunishers"
                    optionLabel="fullName"
                    optionValue="id"
                    placeholder="اختر المعاقب"
                    :invalid="!!(errors.PUNISHER_ID && touchedFields.PUNISHER_ID)"
                    :loading="loadingPunishers"
                    showClear
                    filter
                    @filter="onPunisherFilter"
                    @show="onPunisherDropdownShow"
                    @change="onFieldChange('PUNISHER_ID')"
                    @blur="onFieldBlur('PUNISHER_ID')"
                >
                    <template #value="slotProps">
                        <span v-if="slotProps.value">
                            {{ filteredPunishers.find(p => p.id === slotProps.value)?.fullName || slotProps.value }}
                        </span>
                        <span v-else>
                            {{ slotProps.placeholder }}
                        </span>
                    </template>
                    <template #option="slotProps">
                        <span>{{ slotProps.option.fullName }}</span>
                    </template>
                </Select>
                <small v-if="errors.PUNISHER_ID && touchedFields.PUNISHER_ID" class="text-red-600">{{ errors.PUNISHER_ID }}</small>
                </div>
                
                <!-- Only show checkboxes in edit mode -->
                <div v-if="isEdit" class="grid grid-cols-2 gap-4">
                <div class="field flex items-center gap-2">
                    <Checkbox
                    id="isCanceled"
                    v-model="formData.isCanceled"
                    :binary="true"
                    @change="onCanceledChange"
                    />
                    <label for="isCanceled" class="cursor-pointer">رفع العقوبة</label>
                </div>
                </div>
                
                <div class="flex justify-between gap-3 pt-4">
                <Button
                    :label="isEdit ? 'تحديث' : 'إضافة'"
                    class="w-40 h-10"
                    :loading="punishmentStore.isLoading"
                    @click="handleSubmit"
                />
                <Button
                    class="w-40 h-10"
                    label="إلغاء"
                    severity="secondary"
                    @click="handleClose"
                />
                </div>
            </div>
        </div>

        <!-- Additional Details Section (appears on the right when expanded) -->
        <div v-if="isExpanded" class="additional-details-section">
            <div v-if="isEdit && formData.isCanceled" class="border-2 border-red-200 rounded-lg p-4 bg-red-50 h-full">
                <h4 class="font-bold text-red-700 mb-3">تفاصيل الرفع</h4>
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div class="field flex flex-col">
                        <label for="cancelDate" class="required mb-3">تاريخ الرفع</label>
                        <DatePicker
                            id="cancelDate"
                            v-model="formData.cancelDate"
                            :invalid="!!(errors.cancelDate && touchedFields.cancelDate)"
                            dateFormat="dd/mm/yy"
                            @date-select="onFieldChange('cancelDate')"
                            @blur="onFieldBlur('cancelDate')"
                        />
                        <small v-if="errors.cancelDate && touchedFields.cancelDate" class="text-red-600">{{ errors.cancelDate }}</small>
                    </div>
                    <div class="field flex flex-col">
                        <label for="cancelKararDate" class="required mb-3">تاريخ قرار الرفع</label>
                        <DatePicker
                            id="cancelKararDate"
                            v-model="formData.cancelKararDate"
                            :invalid="!!(errors.cancelKararDate && touchedFields.cancelKararDate)"
                            dateFormat="dd/mm/yy"
                            @date-select="onFieldChange('cancelKararDate')"
                            @blur="onFieldBlur('cancelKararDate')"
                        />
                        <small v-if="errors.cancelKararDate && touchedFields.cancelKararDate" class="text-red-600">{{ errors.cancelKararDate }}</small>
                    </div>
                    <div class="field flex flex-col">
                        <label for="cancelKararNo" class="required mb-3">رقم قرار الرفع</label>
                        <InputText
                            id="cancelKararNo"
                            v-model="formData.cancelKararNo"
                            :invalid="!!(errors.cancelKararNo && touchedFields.cancelKararNo)"
                            @input="onFieldChange('cancelKararNo')"
                            @blur="onFieldBlur('cancelKararNo')"
                        />
                        <small v-if="errors.cancelKararNo && touchedFields.cancelKararNo" class="text-red-600">{{ errors.cancelKararNo }}</small>
                    </div>
                </div>
            </div>
        </div>
    </div>
    </Dialog>
</template>

<script setup>
import { ref, computed, watch, onMounted, reactive } from "vue";
import * as yup from "yup";
import { usePunishmentStore } from "../../stores/punishmentStore";
import { apiPost } from "@/utilities/fetchApi";

// Props
const props = defineProps({
    visible: {
        type: Boolean,
        default: false
    },
    isEdit: {
        type: Boolean,
        default: false
    },
    editData: {
        type: Object,
        default: () => ({})
    }
});

// Emits
const emit = defineEmits(['update:visible', 'success', 'refresh']);

// Store
const punishmentStore = usePunishmentStore();

// Computed property for dialog style based on checkbox states
const dialogStyle = computed(() => {
    if (formData.isCanceled) {
        return { 
            width: '90rem', 
            maxWidth: '95vw',
            height: 'auto', 
            maxHeight: '90vh'
        };
    }
    return { 
        width: '60rem',
        maxWidth: '90vw',
        height: 'auto'
    };
});

// Computed property to check if dialog is expanded
const isExpanded = computed(() => {
    return formData.isCanceled;
});

// Form data
const formData = reactive({
    emp_serial: null,
    crimeCodeId: null,
    crimeTxt: "",
    decisionNumber: "",
    PUNISHER_ID: null,
    actionDate: null,
    sectionId: null,
    isCanceled: false,
    isSettled: false,
    cancelDate: null,
    cancelKararNo: "",
    cancelKararDate: null,
    settledDate: null
});

// Validation state
const errors = ref({});
const touchedFields = ref({});

// Reactive data for filtering
const filteredEmployees = ref([]);
const filteredCrimeCodes = ref([]);
const filteredSections = ref([]);
const filteredPunishers = ref([]);
const employeeSearchTerm = ref('');
const crimeCodeSearchTerm = ref('');
const sectionSearchTerm = ref('');
const punisherSearchTerm = ref('');
const loadingPunishers = ref(false);

// Computed for getting data from store
const employees = computed(() => punishmentStore.getEmployeesData);
const crimeCodes = computed(() => punishmentStore.getCrimeCodesData);
const sections = computed(() => punishmentStore.getSectionsData);

// Validation schema
const getValidationSchema = () => {
    return yup.object().shape({
        emp_serial: yup.string().nullable().required("الطالب مطلوب").test('is-valid-employee', 'يجب اختيار طالب صحيح', function(value) {
            return value && !isNaN(Number(value)) && Number(value) > 0;
        }),
        crimeCodeId: yup.number().nullable().required("نوع المخالفة مطلوب").positive("يجب اختيار نوع مخالفة صحيح"),
        crimeTxt: yup.string().required("تفاصيل المخالفة مطلوبة"),
        decisionNumber: yup.string().nullable().optional("رقم القرار مطلوب"),
        PUNISHER_ID: yup.number().nullable().required("المعاقب مطلوب").positive("يجب اختيار معاقب صحيح"),
        actionDate: yup.date().nullable().required("تاريخ الإجراء مطلوب"),
        sectionId:  yup.number().nullable().required("نوع المخالفة مطلوب"),
        isCanceled: yup.boolean().default(false),
        isSettled: yup.boolean().default(false),
        cancelDate: yup.date().nullable().when('isCanceled', {
            is: true,
            then: (schema) => schema.required("تاريخ الرفع مطلوب عند الرفع"),
            otherwise: (schema) => schema.nullable()
        }),
        cancelKararNo: yup.string().when('isCanceled', {
            is: true,
            then: (schema) => schema.required("رقم قرار الرفع مطلوب عند الرفع"),
            otherwise: (schema) => schema.nullable()
        }),
        cancelKararDate: yup.date().nullable().when('isCanceled', {
            is: true,
            then: (schema) => schema.required("تاريخ قرار الرفع مطلوب عند الرفع"),
            otherwise: (schema) => schema.nullable()
        }),
        settledDate: yup.date().nullable().when('isSettled', {
            is: true,
            then: (schema) => schema.required("تاريخ التعديل مطلوب عند التعديل"),
            otherwise: (schema) => schema.nullable()
        })
    });
};

// Validation functions
const validateField = async (fieldName) => {
    try {
        const schema = getValidationSchema();
        await schema.validateAt(fieldName, formData);
        delete errors.value[fieldName];
    } catch (err) {
        errors.value[fieldName] = err.message;
    }
};

const validateForm = async () => {
    try {
        const schema = getValidationSchema();
        await schema.validate(formData, { abortEarly: false });
        errors.value = {};
        return true;
    } catch (err) {
        const validationErrors = {};
        err.inner.forEach(error => {
            validationErrors[error.path] = error.message;
        });
        errors.value = validationErrors;
        return false;
    }
};

// Field event handlers
const onFieldChange = (fieldName) => {
    touchedFields.value[fieldName] = true;
    validateField(fieldName);
};

const onFieldBlur = (fieldName) => {
    touchedFields.value[fieldName] = true;
    validateField(fieldName);
};

const onCanceledChange = () => {
    if (formData.isCanceled) {
        formData.isSettled = false;
        formData.settledDate = null;
        delete errors.value.settledDate;
    } else {
        formData.cancelDate = null;
        formData.cancelKararNo = "";
        formData.cancelKararDate = null;
        delete errors.value.cancelDate;
        delete errors.value.cancelKararNo;
        delete errors.value.cancelKararDate;
    }
};

// Store-based data fetching functions
const fetchEmployees = async (searchTerm = '', forceRefresh = false) => {
    try {
        const employeeList = await punishmentStore.getEmployees(searchTerm, forceRefresh);
        
        if (searchTerm) {
            filteredEmployees.value = employeeList;
        } else {
            filteredEmployees.value = employeeList;
        }
    } catch (err) {
        console.error("Error loading employees:", err);
        filteredEmployees.value = [];
    }
};

const fetchCrimeCodes = async (searchTerm = '') => {
    try {
        const crimeCodeList = await punishmentStore.getCrimeCodes();
        
        if (searchTerm) {
            filteredCrimeCodes.value = crimeCodeList.filter(code => 
                code.name?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        } else {
            filteredCrimeCodes.value = crimeCodeList;
        }
    } catch (err) {
        console.error("Error loading crime codes:", err);
        filteredCrimeCodes.value = [];
    }
};

const fetchSections = async (searchTerm = '', forceRefresh = false) => {
    try {
        const sectionList = await punishmentStore.getSections(searchTerm, forceRefresh);
        
        if (searchTerm) {
            filteredSections.value = sectionList;
        } else {
            filteredSections.value = sectionList;
        }
    } catch (err) {
        console.error("Error loading sections:", err);
        filteredSections.value = [];
    }
};

// Fetch punishers from API
const fetchPunishers = async (searchTerm = '') => {
    try {
        loadingPunishers.value = true;
        const response = await apiPost("/sis_api/Person/FindByUniversityAndPersonType", {
            universityId: 2,
            personType: 3
        }, false);
        
        const persons = response.data.objects || [];
        
        // Map persons to include fullName
        const punishersList = persons.map(person => ({
            id: person.id,
            fullName: `${person.firstName || ''} ${person.middleName || ''} ${person.lastName || ''}`.trim(),
            firstName: person.firstName,
            middleName: person.middleName,
            lastName: person.lastName
        }));
        
        if (searchTerm) {
            const query = searchTerm.toLowerCase();
            filteredPunishers.value = punishersList.filter(p => 
                p.fullName.toLowerCase().includes(query)
            );
        } else {
            filteredPunishers.value = punishersList;
        }
    } catch (err) {
        console.error("Error loading punishers:", err);
        filteredPunishers.value = [];
    } finally {
        loadingPunishers.value = false;
    }
};

// Debounced search functions
let employeeSearchTimeout;
let crimeCodeSearchTimeout;
let sectionSearchTimeout;

const debounce = (func, delay) => {
    return (...args) => {
        clearTimeout(employeeSearchTimeout);
        employeeSearchTimeout = setTimeout(() => func.apply(null, args), delay);
    };
};

const debouncecrimeCode = (func, delay) => {
    return (...args) => {
        clearTimeout(crimeCodeSearchTimeout);
        crimeCodeSearchTimeout = setTimeout(() => func.apply(null, args), delay);
    };
};

const debounceSection = (func, delay) => {
    return (...args) => {
        clearTimeout(sectionSearchTimeout);
        sectionSearchTimeout = setTimeout(() => func.apply(null, args), delay);
    };
};

const debouncedEmployeeSearch = debounce(fetchEmployees, 300);
const debouncedCrimeCodeSearch = debouncecrimeCode(fetchCrimeCodes, 300);
const debouncedSectionSearch = debounceSection(fetchSections, 300);

// Dropdown event handlers
const onEmployeeFilter = (event) => {
    const query = event.value.toLowerCase();
    employeeSearchTerm.value = query;
    
    if (query.length >= 2) {
        debouncedEmployeeSearch(query);
    } else if (query.length === 0) {
        filteredEmployees.value = employees.value;
    } else {
        filteredEmployees.value = employees.value.filter(emp => 
            emp.fullName?.toLowerCase().includes(query)
        );
    }
};

const onCrimeCodeFilter = (event) => {
    const query = event.value.toLowerCase();
    crimeCodeSearchTerm.value = query;
    
    if (query.length >= 2) {
        debouncedCrimeCodeSearch(query);
    } else if (query.length === 0) {
        filteredCrimeCodes.value = crimeCodes.value;
    } else {
        filteredCrimeCodes.value = crimeCodes.value.filter(code => 
            code.name?.toLowerCase().includes(query)
        );
    }
};

const onEmployeeDropdownShow = () => {
    if (!punishmentStore.employeesLoaded) {
        fetchEmployees();
    }
};

const onCrimeCodeDropdownShow = () => {
    if (!punishmentStore.crimeCodesLoaded) {
        fetchCrimeCodes();
    }
};

const onSectionFilter = (event) => {
    const query = event.value.toLowerCase();
    sectionSearchTerm.value = query;
    
    if (query.length >= 2) {
        debouncedSectionSearch(query);
    } else if (query.length === 0) {
        filteredSections.value = sections.value;
    } else {
        filteredSections.value = sections.value.filter(section => 
            section.name?.toLowerCase().includes(query)
        );
    }
};

const onSectionDropdownShow = () => {
    if (!punishmentStore.sectionsLoaded) {
        fetchSections();
    }
};

// Punisher filter handlers
const onPunisherFilter = (event) => {
    const query = event.value.toLowerCase();
    punisherSearchTerm.value = query;
    
    if (query.length >= 2) {
        fetchPunishers(query);
    } else if (query.length === 0) {
        fetchPunishers();
    } else {
        filteredPunishers.value = filteredPunishers.value.filter(p => 
            p.fullName?.toLowerCase().includes(query)
        );
    }
};

const onPunisherDropdownShow = () => {
    if (filteredPunishers.value.length === 0) {
        fetchPunishers();
    }
};

// Helper function to parse date from API without timezone issues
const parseDateFromAPI = (dateString) => {
    if (!dateString) return null;
    
    try {
        if (dateString instanceof Date) {
            return dateString;
        }
        
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return null;
        
        return date;
    } catch (error) {
        console.error('Error parsing date:', error);
        return null;
    }
};

// Helper function to format date without timezone issues
const formatDateForAPI = (date) => {
    if (!date) return null;
    
    if (date instanceof Date) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const day = date.getDate();
        return new Date(Date.UTC(year, month, day)).toISOString().split('T')[0];
    }
    
    if (typeof date === 'string') {
        const parsedDate = new Date(date);
        if (!isNaN(parsedDate.getTime())) {
            const year = parsedDate.getFullYear();
            const month = parsedDate.getMonth();
            const day = parsedDate.getDate();
            return new Date(Date.UTC(year, month, day)).toISOString().split('T')[0];
        }
    }
    
    return null;
};

// Form management
const resetForm = () => {
    Object.assign(formData, {
        emp_serial: null,
        crimeCodeId: null,
        crimeTxt: "",
        decisionNumber: "",
        PUNISHER_ID: null,
        actionDate: null,
        sectionId: null,
        isCanceled: false,
        isSettled: false,
        cancelDate: null,
        cancelKararNo: "",
        cancelKararDate: null,
        settledDate: null
    });
    errors.value = {};
    touchedFields.value = {};
};

const setFormValues = async (data) => {
    try {
        if (!punishmentStore.employeesLoaded) {
            await fetchEmployees();
        }
        
        Object.assign(formData, {
            emp_serial: data.emp_serial ? String(data.emp_serial) : null,
            crimeCodeId: data.crimeCodeId || null,
            crimeTxt: data.crimeTxt || "",
            decisionNumber: data.decisionNumber || "",
            PUNISHER_ID: data.PUNISHER_ID || null,
            actionDate: parseDateFromAPI(data.actionDate),
            sectionId: data.sectionId ? Number(data.sectionId) : null,
            isCanceled: Boolean(data.isCanceled),
            isSettled: Boolean(data.isSettled),
            cancelDate: parseDateFromAPI(data.cancelDate),
            cancelKararNo: data.cancelKararNo || "",
            cancelKararDate: parseDateFromAPI(data.cancelKararDate),
            settledDate: parseDateFromAPI(data.settledDate)
        });
        
        errors.value = {};
        touchedFields.value = {};
    } catch (error) {
        console.error('Error setting form values:', error);
    }
};

// Watch for edit data changes
watch(() => props.editData, async (newData) => {
    if (props.isEdit && newData && Object.keys(newData).length > 0) {
        await setFormValues(newData);
    }
}, { immediate: true, deep: true });

// Watch for dialog visibility changes
watch(() => props.visible, async (newValue) => {
    if (newValue) {
        if (props.isEdit && props.editData && Object.keys(props.editData).length > 0) {
            await setFormValues(props.editData);
        } else if (!props.isEdit) {
            resetForm();
        }
    } else {
        resetForm();
    }
}, { immediate: true });

// Watch for store data changes to update filtered lists
watch(() => employees.value, (newEmployees) => {
    if (newEmployees && newEmployees.length > 0) {
        filteredEmployees.value = newEmployees;
    }
}, { immediate: true });

watch(() => crimeCodes.value, (newCrimeCodes) => {
    if (newCrimeCodes && newCrimeCodes.length > 0) {
        filteredCrimeCodes.value = newCrimeCodes;
    }
}, { immediate: true });

watch(() => sections.value, (newSections) => {
    if (newSections && newSections.length > 0) {
        filteredSections.value = newSections;
    }
}, { immediate: true });

// Load data on mount
onMounted(async () => {
    const loadPromises = [];
    
    if (!punishmentStore.employeesLoaded) {
        loadPromises.push(fetchEmployees());
    }
    
    if (!punishmentStore.crimeCodesLoaded) {
        loadPromises.push(fetchCrimeCodes());
    }
    
    if (!punishmentStore.sectionsLoaded) {
        loadPromises.push(fetchSections());
    }
    
    // Load punishers on mount
    loadPromises.push(fetchPunishers());
    
    Promise.all(loadPromises).catch(err => {
        console.error("Error pre-loading dropdown data:", err);
    });
});

// Handlers
const handleClose = () => {
    emit('update:visible', false);
    resetForm();
};

const createData = async (validatedData) => {
    try {
        const dataToSend = {
            emp_serial: Number(validatedData.emp_serial),
            crimeCodeId: validatedData.crimeCodeId,
            crimeTxt: validatedData.crimeTxt,
            decisionNumber: validatedData.decisionNumber,
            PUNISHER_ID: validatedData.PUNISHER_ID,
            actionDate: formatDateForAPI(validatedData.actionDate),
            sectionId: validatedData.sectionId || null,
            isCanceled: false,
            isSettled: false
        };
        
        const response = await punishmentStore.createPunishment(dataToSend);
        
        emit('refresh', { action: 'create', data: response.singleObject || response });
        emit('success', 'تم إضافة المخالفة بنجاح');
        handleClose();
    } catch (err) {
        console.error("Error creating employee punishment:", err);
        emit('error', punishmentStore.getError || 'حدث خطأ أثناء إضافة المخالفة');
    }
};

const updateData = async (validatedData) => {
    try {
        const dataToSend = {
            id: props.editData.id,
            emp_serial: Number(validatedData.emp_serial),
            crimeCodeId: validatedData.crimeCodeId,
            crimeTxt: validatedData.crimeTxt,
            decisionNumber: validatedData.decisionNumber,
            PUNISHER_ID: validatedData.PUNISHER_ID,
            actionDate: formatDateForAPI(validatedData.actionDate),
            sectionId: validatedData.sectionId || null,
            isCanceled: validatedData.isCanceled,
            isSettled: validatedData.isSettled
        };

        if (validatedData.isCanceled) {
            dataToSend.cancelDate = formatDateForAPI(validatedData.cancelDate);
            dataToSend.cancelKararNo = validatedData.cancelKararNo;
            dataToSend.cancelKararDate = formatDateForAPI(validatedData.cancelKararDate);
        }

        if (validatedData.isSettled) {
            dataToSend.settledDate = formatDateForAPI(validatedData.settledDate);
        }
        
        const response = await punishmentStore.updatePunishment(dataToSend);
        
        emit('refresh', { action: 'update', data: response });
        emit('success', 'تم تحديث المخالفة بنجاح');
        handleClose();
    } catch (err) {
        console.error("Error updating employee punishment:", err);
        emit('error', punishmentStore.getError || 'حدث خطأ أثناء تحديث المخالفة');
    }
};

const handleSubmit = async () => {
    Object.keys(formData).forEach(key => {
        touchedFields.value[key] = true;
    });
    
    const isValid = await validateForm();
    if (!isValid) {
        return;
    }
    
    if (props.isEdit) {
        await updateData(formData);
    } else {
        await createData(formData);
    }
};
</script>

<style scoped>
.dialog-content {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
    min-height: 0;
    width: 100%;
}

.dialog-content.expanded-layout {
    flex-direction: row;
    flex-wrap: nowrap;
    gap: 2rem;
    align-items: flex-start;
}

.main-form-section {
    flex: 1;
    min-width: 0;
}

.additional-details-section {
    flex: 1;
    min-width: 0;
}

.expanded-layout .main-form-section {
    flex: 1.2;
    min-width: 20rem;
}

.expanded-layout .additional-details-section {
    flex: 0.8;
    min-width: 18rem;
}

.required::after {
    content: " *";
    color: red;
}

/* Responsive: stack vertically only on narrow screens */
@media (max-width: 1100px) {
    .dialog-content.expanded-layout {
        flex-direction: column;
        flex-wrap: wrap;
        gap: 1rem;
    }
    
    .expanded-layout .main-form-section,
    .expanded-layout .additional-details-section {
        flex: 1;
        min-width: 0;
    }
}
</style>
