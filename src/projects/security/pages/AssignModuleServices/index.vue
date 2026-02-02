<template>
    <div class="flex flex-col gap-10 m-3 font-semibold">
        <div class="card">
            <Accordion>
                <AccordionTab v-for="parent in modulesStore.modulesDataWithServices" :key="parent.id">
                    <template #header> 
                        <input
                            type="checkbox" 
                            v-model="parent.isModuleAssigned" 
                            @change="toggleParentSelection(parent)" 
                            class="w-5 h-5 cursor-pointer chec mr-3" 
                        /> 
                        <span class="flex items-center gap-2 w-full">
                            <span class="font-bold whitespace-nowrap pr-3 text-xl">{{ parent.moduleName }}</span>
                            <Badge :value="getSelectedServiceCount(parent)" class="ml-auto mr-2" />
                            <button 
                                style="background-color: #078DFD;"
                                class="border w-10 h-10 flex justify-center items-center rounded-lg duration-300 p-6"
                                @click="handleAssign(parent)"
                            >
                                <label class="text-neutral-50">{{ $t('sec.common.save') }}</label>
                            </button>
                        </span>
                    </template>
                    <div class="grid grid-cols-2 md:grid-cols-3 gap-4 p-4">
                        <label v-for="child in parent.serviceTakens" :key="child.id" class="flex items-center gap-2">
                            <input 
                                type="checkbox" 
                                v-model="child.isServiceTaken" 
                                @change="updateParentSelection(parent)"
                                class="w-5 h-5 cursor-pointer chec" 
                            />
                            <span class="font-bold text-gray-500 text-sm">{{ child.serviceName }}</span>
                        </label>
                    </div>
                </AccordionTab>
            </Accordion>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
const modulesStore = UseModulesStore();

onMounted(async () => {
    await modulesStore.getModuleswithSer();
    initializeSelections();
});

const initializeSelections = () => {
    modulesStore.modulesDataWithServices.forEach(parent => {
        parent.isModuleAssigned = parent.serviceTakens.some(child => child.isServiceTaken);
    });
};

const getSelectedServiceCount = (parent) => {
    return parent.serviceTakens.filter(child => child.isServiceTaken).length;
};

const updateParentSelection = (parent) => {
    parent.isModuleAssigned = parent.serviceTakens.some(child => child.isServiceTaken);
};

const toggleParentSelection = (parent) => {
    if (!parent.isModuleAssigned) {
        parent.serviceTakens.forEach(child => child.isServiceTaken = false);
    }
};

const handleAssign = (parent) => {
    const selectedServiceIds = parent.serviceTakens
        .filter(child => child.isServiceTaken)
        .map(child => child.id);
 
    modulesStore.assignTakenWithServices({
         moduleId: parent.id,
        moduleAssigned:parent.isModuleAssigned,
        serviceTakens: selectedServiceIds });
};
</script>

<style scoped>
.grid {
    display: grid;
    gap: 1rem;
}

.chec {
    appearance: none;
    width: 20px;
    height: 20px;
    background-color: white;
    border: 2px solid #078DFD;
    border-radius: 5px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background 0.3s, border 0.3s;
}

.chec:checked {
    background-color: #078DFD;
    border-color: #078DFD;
    position: relative;
}

.chec:checked::after {
    content: '✔';
    color: white;
    font-size: 14px;
    font-weight: bold;
    display: block;
}
</style>
