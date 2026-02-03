<template>
    <div class="flex pl-14  justify-between items-center w-full">
        <div class="mt-3 pr-8 pb-4 flex h-20 rounded-2xl" style="width: 32%; ">
            <IconField class="flex-grow flex rounded-2xl" iconPosition="left">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"
                    xmlns:xlink="http://www.w3.org/1999/xlink">
                    <rect width="20" height="20" fill="url(#pattern0_1621_3568)" fill-opacity="0.7" />
                    <defs>
                        <pattern id="pattern0_1621_3568" patternContentUnits="objectBoundingBox" width="1" height="1">
                            <use xlink:href="#image0_1621_3568" transform="scale(0.01)" />
                        </pattern>
                        <image id="image0_1621_3568" width="100" height="100"
                            xlink:href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAYAAABw4pVUAAAACXBIWXMAAAsTAAALEwEAmpwYAAAFLElEQVR4nO2cWYjVVRzHPzrTQmVJkG2mGSRlj+0Rllk9hC1IJJbUQ9DgWMxDRDZDSGQRZNRMKE1KC61U0IKR4hDtPWQbtJELVDomWYjVoNZ048Dv4TLMOf//3Ll37u937u8D50Xwzvmd7/+c33IWcBzHcRzHcRzHcZwMOQY4F1gC3AM8BKwG+oFe4EHgTmAhcBZwWLM7nBtHAdfLoH8PVMbY/gE+AVYC84C2ZhtkkUnA5cBzwF81iJBqO4GHgTnNNtICk4Grgc/qLEKsbQIuaLbRWpkHfDtBQoxsbwKzmj0AWjgOeL5JQlS3IaAHaKeFmQvsqHEA98nStgF4RUR9TZahMNMO1Pi7HwLTaUHukgio7ED9DKwBbig5YOFLPwPoAF4WAcv+rd+Ay2ghx91bcmCCYC/K4IT/Nx6OAG6SGVDmbx8Q8bNmsoSyRYMxDKwFTmvgUvleyX6EGZYta0oMQvAL50xQrhNmzK4SoiwiQ1YUGP6flEHamxDlbSixfM0nIxbIgMcM/hu4pslL6coSjj6L6OsUYE/C0N+Bi9DBMlmiUiGx+TxlIGHgn8B56GJZwUzpxjA3FoS0V6KTBwqW11MxyNEFEcxy9BJ8ysaC2pc5licM2liHRK/RTAN+TdigbalNcnhidgw1MOGrN0sSgryBIToThqzADiF5fD+RN52JEWIbTHtlT9wSlyY+rpDIqmdOwoD7sclHEXt2WNijvy/S+WHDmW7Kl1yCcj6OdHwTdjlSktjR7AofoOojOwcjHe/ANq9G7ArLmVrmJ6b2bGyzNGJX+AAPRSmxOtAu7JMKVtSGv49HOjyAfdoTy/F1KOXtSIdXkwexo6zhLLGpeL2bPBiwll99HenwHeTB6xH7HkMpWyMdvpU8iJ2YWYdSvot0uJM8iOUiIZhRyeZIh+8mD2KbVmGH0ZTTW0UefGFt93NdpMNvYZ9JiXrWYpTSHenwFuwzI5Gpn41Srk3srp2AbRYnbJuC4oMBsa9oEbZZG7HrG5QTy0VewC5tcll0NLv6UE5f4oDZFGxyRWLmqy0sVl/ejHX+NmzyUsSefXIRSH2Zemci2mrDFqcD/0bseRojxA46VICbscUzCVvCamCC6YnNnEE592uBCxPXEz6XZNEM/Ykvqw/9HAJ8mbAhPG5j7qLO/kQytQDdPJIQ4ysDh8XHfM9ij+JD1wsTV/DCv1+MUcJbVT8kRNkKHI8uzi94gegpjDM3ETZWpKQdSi5axPgj0defgGPJgJ6EkaH9qGD5uqpgZhyUqCsLZiUcfLVPaYajD8753oJZHFoXmTAT2F5gbLXD7JvAPCVk4e+W6NeqVhSjMiJ5vKWBd8KnykMBRbM2tGetJYD1FqMyIgrrqOOMmSGh+N6Sf7/Par5Rixj7xyDMkFRcw2MxJ9ZwSPp2ef0n9UpDdRuWJ2hpFTG2i6PvKeFMYzMnnCN+VI4YdUppv0t+8wnxDbtr+O3dih80aJgYM0fkKVvGubTVq70DnEQLi1F9r72sk21E+0Uea86G8YgxsiDZnyjd17sNylWCcIcwG+olRjUnyybXYIOE+FSitzAzs6IRYlTTLg9g9o7Tz4QX4T6QjNz6XcemiTEa0+TluRCSPilP822Wd3q3yYZSGPj1cmdjqWyzqj+IUI8Ea1uBGKEy6s93TwAuhiJcDEW4GIpwMRThYijCxVCEi6EIF0MRLoYiXAxFuBiKcDGU0TXBVVunBOGwgFdtlYviJXRForgYynyK+wzHcRzHcRzHcRzHcciX/wG+nSZji3neuQAAAABJRU5ErkJggg==" />
                    </defs>
                </svg>
                
                <InputText v-model="searchQuery" :placeholder="$t('sec.common.search')" class="text-2xl" />
            </IconField>
        </div>
        <div class="flex">
            <Button @click="OpenaddDialog(null, 0)" class=" h-12 w-65 flex gap-6 items-center">

                <p class="flex text-xl font-bold">{{ $t('sec.modules.addApplication') }}</p>
                <font-awesome-icon :icon="['fas', 'plus']" size="xl" class="text-white flex" flip="horizontal" />
            </Button>
        </div>

    </div>

    <div class="text-center pr-8 pl-11 pb-10 font-bold text-xl ease-in-out">
        <DataTable :value="filteredModules"  scrollable scrollHeight="500px" responsiveLayout="scroll">
            <Column field="id" header="#" class="text-right font-bold" style="width: 10%"></Column>
            <Column field="moduleName" :header="$t('sec.modules.applicationName')" sortable class="text-right font-bold" style="width: 30%"></Column>
            <Column field="icon" :header="$t('sec.common.brand')" class="text-right" style="width: 30%">
                <template #body="{ data }">
                    <i :class="data.icon" :style="{ fontSize: '1.2rem', color: data.color }"></i>
                </template>
            </Column>
            <Column field="color" :header="$t('sec.common.color')" class="text-right" style="width: 30%">
                <template #body="{ data }">
                    <span :style="{ display: 'inline-block', width: '20px', height: '20px', backgroundColor: data.color, borderRadius: '50%' }"></span>
                </template>
            </Column>
            <Column class="text-right" header="" field="actions">
                <template #body="{ data }">
                    <div class="action-buttons flex gap-2 w-auto h-auto">
                        <!-- Edit Button -->
                        <button
                            class="border border-blue-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-blue-200 duration-300  bg-white"
                            @click="OpenaddDialog(data, 1);">

                            <svg class="" width="24" height="24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path fill-rule="evenodd" clip-rule="evenodd"
                                    d="M21.4549 5.41632C21.5499 5.56052 21.5922 5.7331 21.5747 5.9049C21.5573 6.07671 21.481 6.23721 21.3589 6.35932L12.1659 15.5513C12.0718 15.6453 11.9545 15.7126 11.8259 15.7463L7.99689 16.7463C7.87032 16.7793 7.73732 16.7787 7.61109 16.7444C7.48485 16.7101 7.36978 16.6434 7.27729 16.5509C7.18479 16.4584 7.1181 16.3434 7.08382 16.2171C7.04955 16.0909 7.04888 15.9579 7.08189 15.8313L8.08189 12.0033C8.1118 11.8887 8.16679 11.7821 8.24289 11.6913L17.4699 2.47032C17.6105 2.32987 17.8011 2.25098 17.9999 2.25098C18.1986 2.25098 18.3893 2.32987 18.5299 2.47032L21.3589 5.29832C21.3938 5.33516 21.4259 5.3746 21.4549 5.41632ZM19.7679 5.82832L17.9999 4.06132L9.48189 12.5793L8.85689 14.9723L11.2499 14.3473L19.7679 5.82832Z"
                                    fill="#078DFD" />
                                <path
                                    d="M19.641 17.1601C19.9143 14.824 20.0016 12.47 19.902 10.1201C19.8997 10.0647 19.9088 10.0094 19.929 9.95778C19.9491 9.90614 19.9798 9.85925 20.019 9.82008L21.003 8.83608C21.0299 8.80904 21.064 8.79033 21.1013 8.78222C21.1385 8.77411 21.1774 8.77693 21.2131 8.79034C21.2488 8.80375 21.2798 8.82719 21.3025 8.85783C21.3252 8.88847 21.3386 8.92502 21.341 8.96308C21.5257 11.7543 21.4554 14.5566 21.131 17.3351C20.895 19.3571 19.271 20.9421 17.258 21.1671C13.7633 21.5538 10.2367 21.5538 6.74201 21.1671C4.73001 20.9421 3.10501 19.3571 2.86901 17.3351C2.45512 13.7905 2.45512 10.2097 2.86901 6.66508C3.10501 4.64308 4.72901 3.05808 6.74201 2.83308C9.39446 2.54012 12.0667 2.46888 14.731 2.62008C14.7691 2.62281 14.8057 2.63642 14.8363 2.65929C14.867 2.68215 14.8904 2.71332 14.9039 2.7491C14.9173 2.78487 14.9203 2.82376 14.9123 2.86115C14.9044 2.89854 14.8859 2.93287 14.859 2.96008L13.866 3.95208C13.8272 3.99092 13.7808 4.02136 13.7297 4.04149C13.6786 4.06162 13.6239 4.07101 13.569 4.06908C11.3458 3.99293 9.11993 4.07815 6.90901 4.32408C6.26295 4.39558 5.65986 4.6828 5.19717 5.13933C4.73447 5.59586 4.43919 6.19504 4.35901 6.84008C3.95787 10.2684 3.95787 13.7318 4.35901 17.1601C4.43919 17.8051 4.73447 18.4043 5.19717 18.8608C5.65986 19.3174 6.26295 19.6046 6.90901 19.6761C10.264 20.0511 13.736 20.0511 17.092 19.6761C17.7381 19.6046 18.3412 19.3174 18.8039 18.8608C19.2666 18.4043 19.5608 17.8051 19.641 17.1601Z"
                                    fill="#078DFD" />
                            </svg>
                        </button>
                        <!-- Delete Button -->
                        <button @click="deleteModule(data)"
                            class="border border-red-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-red-200 duration-300 bg-white">

                            <svg width="24" height="25" viewBox="0 0 24 25" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M10.1538 3.57143H13.8462C13.8462 3.09783 13.6516 2.64362 13.3054 2.30874C12.9592 1.97385 12.4896 1.78571 12 1.78571C11.5104 1.78571 11.0408 1.97385 10.6946 2.30874C10.3484 2.64362 10.1538 3.09783 10.1538 3.57143ZM8.30769 3.57143C8.30769 2.62423 8.6967 1.71582 9.38914 1.04605C10.0816 0.376274 11.0207 0 12 0C12.9793 0 13.9184 0.376274 14.6109 1.04605C15.3033 1.71582 15.6923 2.62423 15.6923 3.57143H23.0769C23.3217 3.57143 23.5565 3.6655 23.7296 3.83294C23.9027 4.00038 24 4.22749 24 4.46429C24 4.70109 23.9027 4.92819 23.7296 5.09563C23.5565 5.26307 23.3217 5.35714 23.0769 5.35714H22.0357L19.8111 21.1393C19.6602 22.2088 19.1138 23.1892 18.273 23.899C17.4323 24.6089 16.3541 25 15.2382 25H8.76185C7.64588 25 6.56771 24.6089 5.72695 23.899C4.8862 23.1892 4.3398 22.2088 4.18892 21.1393L1.96431 5.35714H0.923077C0.678262 5.35714 0.443473 5.26307 0.270363 5.09563C0.0972524 4.92819 0 4.70109 0 4.46429C0 4.22749 0.0972524 4.00038 0.270363 3.83294C0.443473 3.6655 0.678262 3.57143 0.923077 3.57143H8.30769ZM10.1538 9.82143C10.1538 9.58463 10.0566 9.35753 9.88348 9.19008C9.71037 9.02264 9.47558 8.92857 9.23077 8.92857C8.98595 8.92857 8.75117 9.02264 8.57806 9.19008C8.40495 9.35753 8.30769 9.58463 8.30769 9.82143V18.75C8.30769 18.9868 8.40495 19.2139 8.57806 19.3813C8.75117 19.5488 8.98595 19.6429 9.23077 19.6429C9.47558 19.6429 9.71037 19.5488 9.88348 19.3813C10.0566 19.2139 10.1538 18.9868 10.1538 18.75V9.82143ZM14.7692 8.92857C15.014 8.92857 15.2488 9.02264 15.4219 9.19008C15.5951 9.35753 15.6923 9.58463 15.6923 9.82143V18.75C15.6923 18.9868 15.5951 19.2139 15.4219 19.3813C15.2488 19.5488 15.014 19.6429 14.7692 19.6429C14.5244 19.6429 14.2896 19.5488 14.1165 19.3813C13.9434 19.2139 13.8462 18.9868 13.8462 18.75V9.82143C13.8462 9.58463 13.9434 9.35753 14.1165 9.19008C14.2896 9.02264 14.5244 8.92857 14.7692 8.92857ZM6.01846 20.8982C6.10906 21.5398 6.43688 22.1279 6.94125 22.5537C7.44562 22.9795 8.09238 23.2142 8.76185 23.2143H15.2382C15.9079 23.2146 16.5551 22.9802 17.0599 22.5543C17.5647 22.1285 17.8927 21.5401 17.9834 20.8982L20.1729 5.35714H3.82708L6.01846 20.8982Z"
                                    fill="#DB2929" />
                            </svg>
                        </button>
                        <!-- Settings Button -->
                        <button
                            class="border border-gray-500 w-10 h-10 flex justify-center items-center rounded-lg hover:bg-gray-200 duration-300  bg-white"
                            @click="OpenaddDialog(data, 2)">
                            <svg width="21" height="21" viewBox="0 0 21 21" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path
                                    d="M10.4282 13.4797C12.0851 13.4797 13.4282 12.1903 13.4282 10.5997C13.4282 9.00915 12.0851 7.71973 10.4282 7.71973C8.77137 7.71973 7.42822 9.00915 7.42822 10.5997C7.42822 12.1903 8.77137 13.4797 10.4282 13.4797Z"
                                    stroke="#707070" stroke-width="1.5" />
                                <path
                                    d="M12.1932 1.14592C11.8262 1 11.3602 1 10.4282 1C9.49618 1 9.03018 1 8.66318 1.14592C8.42037 1.24241 8.19974 1.3839 8.01391 1.56229C7.82808 1.74069 7.6807 1.95249 7.58019 2.1856C7.48819 2.39968 7.45118 2.65024 7.43718 3.01408C7.43067 3.27705 7.35479 3.53414 7.21663 3.7613C7.07846 3.98846 6.88254 4.17826 6.64718 4.31296C6.40799 4.44138 6.13877 4.50945 5.86472 4.51079C5.59066 4.51213 5.32073 4.44671 5.08018 4.32064C4.74418 4.14976 4.50118 4.05568 4.26018 4.02496C3.7345 3.9586 3.20288 4.09533 2.78219 4.40512C2.46819 4.6384 2.23418 5.02528 1.76818 5.8C1.30218 6.57472 1.06818 6.9616 1.01718 7.3408C0.98282 7.59083 1.0001 7.84492 1.06805 8.08854C1.136 8.33216 1.25328 8.56054 1.41318 8.76064C1.56118 8.94496 1.76818 9.09952 2.08918 9.29344C2.56218 9.57856 2.86619 10.0643 2.86619 10.6C2.86619 11.1357 2.56218 11.6214 2.08918 11.9056C1.76818 12.1005 1.56018 12.255 1.41318 12.4394C1.25328 12.6395 1.136 12.8678 1.06805 13.1115C1.0001 13.3551 0.98282 13.6092 1.01718 13.8592C1.06918 14.2374 1.30218 14.6253 1.76718 15.4C2.23418 16.1747 2.46719 16.5616 2.78219 16.7949C2.99062 16.9484 3.22852 17.061 3.48229 17.1262C3.73606 17.1914 4.00073 17.208 4.26119 17.175C4.50119 17.1443 4.74418 17.0502 5.08018 16.8794C5.32073 16.7533 5.59066 16.6879 5.86472 16.6892C6.13877 16.6906 6.40799 16.7586 6.64718 16.887C7.13018 17.1558 7.41718 17.6502 7.43718 18.1859C7.45118 18.5507 7.48719 18.8003 7.58019 19.0144C7.6807 19.2475 7.82808 19.4593 8.01391 19.6377C8.19974 19.8161 8.42037 19.9576 8.66318 20.0541C9.03018 20.2 9.49618 20.2 10.4282 20.2C11.3602 20.2 11.8262 20.2 12.1932 20.0541C12.436 19.9576 12.6566 19.8161 12.8425 19.6377C13.0283 19.4593 13.1757 19.2475 13.2762 19.0144C13.3682 18.8003 13.4052 18.5507 13.4192 18.1859C13.4392 17.6502 13.7262 17.1549 14.2092 16.887C14.4484 16.7586 14.7176 16.6906 14.9917 16.6892C15.2657 16.6879 15.5356 16.7533 15.7762 16.8794C16.1122 17.0502 16.3552 17.1443 16.5952 17.175C16.8556 17.208 17.1203 17.1914 17.3741 17.1262C17.6278 17.061 17.8657 16.9484 18.0742 16.7949C18.3892 16.5626 18.6222 16.1747 19.0882 15.4C19.5542 14.6253 19.7882 14.2384 19.8392 13.8592C19.8735 13.6092 19.8563 13.3551 19.7883 13.1115C19.7204 12.8678 19.6031 12.6395 19.4432 12.4394C19.2952 12.255 19.0882 12.1005 18.7672 11.9066C18.5331 11.7697 18.339 11.578 18.2032 11.3495C18.0673 11.121 17.994 10.8631 17.9902 10.6C17.9902 10.0643 18.2942 9.57856 18.7672 9.2944C19.0882 9.09952 19.2962 8.94496 19.4432 8.76064C19.6031 8.56054 19.7204 8.33216 19.7883 8.08854C19.8563 7.84492 19.8735 7.59083 19.8392 7.3408C19.7872 6.96256 19.5542 6.57472 19.0892 5.8C18.6222 5.02528 18.3892 4.6384 18.0742 4.40512C17.8657 4.25161 17.6278 4.13902 17.3741 4.07379C17.1203 4.00856 16.8556 3.99197 16.5952 4.02496C16.3552 4.05568 16.1122 4.14976 15.7752 4.32064C15.5348 4.44654 15.265 4.51187 14.9912 4.51052C14.7173 4.50918 14.4483 4.44121 14.2092 4.31296C13.9738 4.17826 13.7779 3.98846 13.6397 3.7613C13.5016 3.53414 13.4257 3.27705 13.4192 3.01408C13.4052 2.64928 13.3692 2.39968 13.2762 2.1856C13.1757 1.95249 13.0283 1.74069 12.8425 1.56229C12.6566 1.3839 12.436 1.24241 12.1932 1.14592Z"
                                    stroke="#707070" stroke-width="1.5" />
                            </svg>
                        </button>
                    </div>
                </template>
            </Column>
        </DataTable>
    </div>
    <Paginator 
    class="pb-10"
    :totalItems="modulesStore.modulesData.length"
    :itemsPerPage="itemsPerPage"
    :currentPage="currentPage"
    @page-change="handlePageChange"
/>
<DeleteDialog v-if="displayDeleteDialog" v-model="displayDeleteDialog" :itemType="$t('sec.modules.application')"
    :itemName="selectedValue.moduleName" @confirm="confirmDelete(selectedValue.id)">
  </DeleteDialog>
    <ReusableCard
     v-if="OpenDialog" 
     v-model:visible="OpenDialog"
      @close="OpenDialog = false" 
      dialogWidth="35vw"
        :editdata="selectedValue"
        :modules="modulesStore.modulesData"
         :addType=dialogType
          v-model="dialogType"
         namePlaceholder="اسم التطبيق"
         @add-page="addNewModule"
         @edit-page="editCurrentModule"
        dropdownPlaceholder="التأمين و السرية" @submit="submit" />




</template>

<script setup>
import ReusableCard from '../Modules/Components/DialogCard.vue'; // Import the reusable card
import { useI18n } from 'vue-i18n';
import { UseModulesStore } from "@/projects/security/stores/ModulesStore";
const { t } = useI18n();

const currentPage = ref(1);
const itemsPerPage = ref(5);
const OpenDialog = ref(false);
const dialogType = ref(0);
const selectedValue = ref(null);
const searchQuery = ref("");
const modulesStore = UseModulesStore();
const displayDeleteDialog = ref(false);

onMounted(() => {
    modulesStore.getModules();
});

const OpenaddDialog = (data, type) => {
    dialogType.value = data ? type : 0;
    OpenDialog.value = true;
    selectedValue.value = data || null;
};
const confirmDelete =async (id) => {
    const success = await modulesStore.deleteModule(id);
    if (success) {
    modulesStore.modulesData = modulesStore.modulesData.filter((module) => module.id !== id);
      displayDeleteDialog.value = false;

    } else {
        alert(t('sec.modules.failedToAddApplication'));
    }
};
const deleteModule = (data) => {
  selectedValue.value = data;
  displayDeleteDialog.value = true;
};

const addNewModule = async (newData) => {
    console.log(newData);
    const success = await modulesStore.addModule(newData);
    console.log(success+"asdasdasfffffffffffffffffff");
    if (success) {
        OpenDialog.value = false;
    } else {
        alert(t('sec.modules.failedToEditApplication'));
    }
};

const editCurrentModule = async (newData) => {
    console.log(newData);
    const success = await modulesStore.editModule(newData);
    console.log(success + " editedSuccess");

    if (success) {
        // Find index of the module
        const index = modulesStore.modulesData.findIndex(module => module.id === newData.id);
        
        // If found, update the module reactively
        if (index !== -1) {
            modulesStore.modulesData.splice(index, 1, newData);
        }

        OpenDialog.value = false;
    } else {
        alert(t('sec.modules.failedToEditApplication'));
    }
};

const filteredModules = computed(() => {
    let filteredData = modulesStore.modulesData.filter((module) =>
        module.moduleName.toLowerCase().includes(searchQuery.value.toLowerCase())
    );

    // Apply Pagination
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;
    return filteredData.slice(start, end);
});

const handlePageChange = (newPage) => {
    currentPage.value = newPage;
};
</script>

<style scoped>
.p-datatable {
    direction: rtl;
    text-align: right;
}

.p-datatable thead th,
.p-datatable tbody td {
    text-align: right !important;
}
</style>