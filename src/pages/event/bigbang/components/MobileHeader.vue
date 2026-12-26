<script setup>
import { computed, inject, shallowRef } from "vue";

const props = defineProps({
    year: { type: String, required: true },
    years: { type: Array, required: true },
    tip: { type: String, required: true },
});
const emit = defineEmits(["change"]);
const imgRoot = inject("__imgRoot");
const open = shallowRef(false);
const otherYears = computed(() => props.years.filter((year) => year !== props.year));

function selectYear(year) {
    open.value = false;
    emit("change", year);
}
</script>

<template>
    <header class="m-bigbang-header">
        <img
            class="m-bigbang-header__title"
            :class="{ 'is-legacy': year !== '2026' }"
            :src="imgRoot + (year === '2026' ? '2026/title.png' : 'common/title.png')"
            alt="剑三年度大事件"
        />
        <button
            type="button"
            class="m-bigbang-header__year"
            :aria-label="`当前 ${year} 年，切换年份`"
            :aria-expanded="open"
            aria-haspopup="dialog"
            :disabled="!otherYears.length"
            @click="open = true"
        >
            <img :src="`${imgRoot}${year}/year.png`" :alt="year" />
            <img v-if="otherYears.length" :src="imgRoot + 'common/change.png'" alt="" />
        </button>
    </header>
    <p class="m-bigbang-tip">{{ tip }}</p>
    <el-drawer
        v-model="open"
        class="m-bigbang-drawer"
        modal-class="m-bigbang-mask"
        title="切换年份"
        direction="btt"
        size="auto"
        :with-header="false"
    >
        <button v-for="value in otherYears" :key="value" type="button" @click="selectYear(value)">
            {{ value }}
        </button>
    </el-drawer>
</template>
