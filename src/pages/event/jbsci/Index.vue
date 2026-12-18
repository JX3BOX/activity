<script setup>
import { computed, shallowRef } from "vue";
import { useRoute } from "vue-router";
import { buildJournal } from "./journal";
import { getTopic } from "@/service/event/topic";
import MobileApp from "./MobileApp.vue";
import Mark from "./components/mark.vue";
import Tabs from "./components/tabs.vue";
import SLIDER from "./components/slider.vue";
import ARTICLES from "./components/articles.vue";
import AUTHORS from "./components/authors.vue";
import INVITED from "./components/invited.vue";

defineProps({ mobile: Boolean });
const route = useRoute();
const pages = { SLIDER, ARTICLES, AUTHORS, INVITED };
const tab = computed(() => {
    const key = String(route.query.tab || "").toUpperCase();
    // 兼容专题轮播图中的 ?tab=sci 旧链接。
    if (key === "SCI") return "ARTICLES";
    return pages[key] || key === "ABOUT" ? key : "SLIDER";
});
const active = computed(() => (pages[tab.value] ? tab.value : "SLIDER"));
const mark = shallowRef(!sessionStorage.getItem("jbsci-mark") && !route.query.tab);
function closeMark() {
    setTimeout(() => {
        mark.value = false;
        sessionStorage.setItem("jbsci-mark", "true");
    }, 500);
}

const journal = shallowRef(null);
const failed = shallowRef(false);
async function load() {
    failed.value = false;
    try {
        const { data } = await getTopic("jbsci");
        journal.value = buildJournal(data.data);
    } catch {
        failed.value = true;
    }
}
load();

const componentData = computed(() => {
    const { issues, slider, authors, groups } = journal.value;
    return {
        ARTICLES: issues,
        AUTHORS: groups.length ? groups : authors,
        SLIDER: slider,
        INVITED: authors,
    }[active.value];
});
</script>

<template>
    <MobileApp v-if="mobile" :tab="tab" :journal="journal" :failed="failed" @retry="load" />
    <div v-else class="p-event-content" :class="active">
        <Mark v-if="mark && !$route.query.tab" @close="closeMark" />
        <Tabs :active="active" />
        <div class="m-main wp">
            <button v-if="failed" type="button" @click="load">加载失败，点击重试</button>
            <component v-else-if="journal" :is="pages[active]" :data="componentData" />
        </div>
    </div>
</template>

<style lang="less">
@import "~@/assets/css/event/jbsci/index.less";
</style>
