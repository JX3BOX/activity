<script setup>
import { computed, inject, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { Refresh } from "@element-plus/icons-vue";
import { useStorySeason } from "../season";

const route = useRoute();
const router = useRouter();
const imageRoot = inject("__imgRoot");
const { year, years, isVoting } = useStorySeason();
const editionNames = { 2026: "二〇二六·菊", 2025: "二〇二五·兰", 2024: "二〇二四·梅" };
const showYears = ref(false);
const title = computed(() => imageRoot + year.value + "/phone/" + (year.value === "2026" ? "title.png" : "logo.png"));
const entries = computed(() => [
    { key: "info", name: "活动介绍" },
    { key: "stats", name: isVoting.value ? "投票鉴赏" : "佳作共赏" },
]);

function selectYear(nextYear) {
    showYears.value = false;
    if (nextYear === year.value) return;
    router.replace({ path: "/", query: { ...route.query, year: nextYear } });
}
</script>

<template>
    <main class="p-jx3story-mini" :data-year="year">
        <img class="u-title" :src="title" alt="茶馆风月录" />
        <nav class="m-menu" aria-label="茶馆风月录">
            <router-link
                v-for="entry in entries"
                :key="entry.key"
                :to="{ path: '/detail', query: { ...route.query, key: entry.key, year } }"
                class="u-menu-item"
            >
                {{ entry.name }}
            </router-link>
        </nav>
        <button
            class="u-edition"
            type="button"
            :aria-label="editionNames[year] + '，选择届次'"
            :aria-expanded="showYears"
            @click="showYears = !showYears"
        >
            {{ editionNames[year] }}
            <Refresh aria-hidden="true" />
        </button>
        <div v-if="showYears" class="u-edition-mask" @click="showYears = false"></div>
        <div v-if="showYears" class="m-edition-list" role="listbox" aria-label="选择届次" @keydown.esc="showYears = false">
            <button
                v-for="item in years"
                :key="item"
                type="button"
                role="option"
                :aria-selected="item === year"
                :class="{ active: item === year }"
                @click="selectYear(item)"
            >
                {{ editionNames[item] }}
            </button>
        </div>
    </main>
</template>

<style lang="less">
@import "~@/assets/css/event/jx3story/new/mini.less";
</style>
