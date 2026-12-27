<script setup>
import { computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppSelectDrawer from "@/components/common/AppSelectDrawer.vue";
import MobileHome from "./components/MobileHome.vue";
import Articles from "./components/articles.vue";
import MobileAuthors from "./components/MobileAuthors.vue";
import About from "./components/footer.vue";

const props = defineProps({ journal: Object, tab: String, failed: Boolean });
defineEmits(["retry"]);
const route = useRoute();
const router = useRouter();
const tabs = {
    SLIDER: { label: "首页" },
    ARTICLES: { label: "作品", title: "精选作品" },
    AUTHORS: { label: "作者", title: "签约作者" },
    ABOUT: { label: "关于", title: "关于 JBSCI" },
};
const active = computed(() => (props.tab === "INVITED" ? "AUTHORS" : props.tab));
const years = computed(() => {
    if (!props.journal) return [];
    const { issues, directories } = props.journal;
    const available = active.value === "AUTHORS" ? directories : issues;
    return Object.keys(available).sort((a, b) => b - a);
});
const year = computed(() => (years.value.includes(route.query.year) ? route.query.year : years.value[0]));
const yearOptions = computed(() => years.value.map((value) => ({ value, label: `${value}年度` })));
const directory = computed(() => props.journal?.directories[year.value] || { special: [], members: [] });

function toTab(tab) {
    return { query: { ...route.query, tab, year: year.value } };
}
function changeYear(value) {
    router.replace({ query: { ...route.query, year: value } });
}
watch([active, year], () => window.scrollTo({ top: 0, behavior: "instant" }));
</script>

<template>
    <div class="jbsci-mobile">
        <main>
            <div class="journal-heading" :class="{ masthead: active === 'SLIDER' }">
                <template v-if="active === 'SLIDER'">
                    <p>JX3BOX SCIENCE CITATION INDEX</p>
                    <h1>JBSCI<small>期刊</small></h1>
                    <img class="journal-logo" src="@/assets/img/event/jbsci.svg" svg-inline />
                </template>
                <template v-else>
                    <h1>{{ tabs[active].title }}</h1>
                    <p>
                        {{ active }}<template v-if="active !== 'ABOUT' && year">/{{ year }}</template>
                    </p>
                </template>
                <AppSelectDrawer
                    v-if="active !== 'ABOUT' && year"
                    :key="active"
                    title="选择年度"
                    :model-value="year"
                    :options="yearOptions"
                    @change="changeYear"
                >
                    <button
                        type="button"
                        class="year-picker"
                        aria-haspopup="dialog"
                        :aria-label="`切换年度，当前 ${year} 年度`"
                    >
                        <span>{{ year }}年度 <img src="@/assets/img/event/change.svg" alt="" /></span>
                    </button>
                </AppSelectDrawer>
            </div>
            <About v-if="active === 'ABOUT'" inline />
            <button v-else-if="failed" type="button" class="journal-status" @click="$emit('retry')">
                加载失败，点击重试
            </button>
            <p v-else-if="!journal" class="journal-status">加载中…</p>
            <p v-else-if="!year" class="journal-status">暂无数据</p>
            <MobileHome
                v-else-if="active === 'SLIDER'"
                :year="year"
                :issues="journal.issues[year]"
                :slider="journal.slider"
                :directory="directory"
                :articles-link="toTab('ARTICLES')"
                :authors-link="toTab('AUTHORS')"
            />
            <Articles v-else-if="active === 'ARTICLES'" :data="journal.issues" :mobile-year="year" />
            <MobileAuthors v-else :directory="directory" />
        </main>
        <nav class="journal-nav" aria-label="JBSCI 导航">
            <RouterLink
                v-for="(item, key) in tabs"
                :key="key"
                :to="toTab(key)"
                :aria-current-value="active === key ? 'page' : 'false'"
                :class="{ selected: active === key }"
            >
                {{ item.label }}
            </RouterLink>
        </nav>
    </div>
</template>

<style lang="less">
@import "~@/assets/css/event/jbsci/mobile.less";
</style>
