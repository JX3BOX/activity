<script setup>
import { computed, inject, ref, watch } from "vue";
import { Refresh } from "@element-plus/icons-vue";
import { useRoute, useRouter } from "vue-router";
import { useStorySeason } from "../season";
import Info from "../components/Info.vue";
import Vote from "../components/Vote.vue";
import Stats from "../components/Stats.vue";

const props = defineProps({ isPhone: Boolean });
const { year, years, season, isVoting, isUpcoming, startsAt, endsAt, loading, program, programLoading, recordVote } = useStorySeason();
const imageRoot = inject("__imgRoot");
const route = useRoute();
const router = useRouter();
const changeYear = ref(false);
const editionNames = { 2026: "二〇二六·菊", 2025: "二〇二五·兰", 2024: "二〇二四·梅" };
const components = { info: Info, vote: Vote, stats: Stats };
const key = computed(() => {
    const tab = route.query.key;
    if (props.isPhone && tab === "vote") return "stats";
    return Object.keys(components).includes(tab) ? tab : "info";
});
// The 2024 archive uses the shared horizontal event logo.
const logo = computed(() => imageRoot + (year.value === "2025" && !props.isPhone ? "2025/pc/logo.png" : "2026/pc/logo.png"));
const homeLink = computed(() => {
    const query = { ...route.query, year: year.value };
    delete query.key;
    return { path: "/", query };
});
const tabs = computed(() => {
    const info = { key: "info", name: "活动介绍" };
    if (props.isPhone) return [info, { key: "stats", name: isVoting.value ? "投票鉴赏" : "佳作共赏" }];
    return [info, { key: "stats", name: "投票鉴赏" }, { key: "vote", name: "佳作共赏" }];
});
const componentData = computed(() => ({
    ...season.value,
    program: program.value,
    ended: !isVoting.value,
    upcoming: isUpcoming.value,
    startsAt: startsAt.value,
    endsAt: endsAt.value,
    year: year.value,
    isPhone: props.isPhone,
    nullImg: `${imageRoot}2025/${props.isPhone ? "mini" : "web"}/null.png`,
}));
const contentLoading = computed(() => loading.value || (key.value !== "info" && programLoading.value));

watch(() => route.fullPath, () => { changeYear.value = false; });

function onChange(nextYear) {
    changeYear.value = false;
    router.push({ path: "/detail", query: { ...route.query, key: key.value, year: nextYear } });
}
</script>

<template>
    <div
        class="m-jx3story-main"
        :data-year="year"
        :class="[`m-${key}-main`, { 'm-vote-main-bg': program?.vote_items?.length }]"
    >
        <el-aside class="m-left">
            <div class="m-change">
                <router-link :to="homeLink"><img :src="logo" alt="茶馆风月录首页" /></router-link>
                <div class="m-change-item" :class="{ active: changeYear }" @keydown.esc="changeYear = false">
                    <button class="u-year" type="button" :aria-expanded="changeYear" @click="changeYear = !changeYear">
                        {{ isPhone ? editionNames[year] : year }}
                        <Refresh v-if="isPhone" aria-hidden="true" />
                    </button>
                    <ul class="u-ul" v-if="changeYear">
                        <li v-for="item in years" :key="item">
                            <button type="button" :class="{ active: item === year }" @click="onChange(item)">
                                {{ isPhone ? editionNames[item] : item }}
                            </button>
                        </li>
                    </ul>
                </div>
            </div>
            <nav class="m-tabs" aria-label="茶馆风月录">
                <router-link
                    v-for="item in tabs"
                    :key="item.key"
                    class="u-router"
                    :class="{ active: key === item.key }"
                    :aria-current-value="key === item.key ? 'page' : 'false'"
                    :to="{ path: '/detail', query: { ...$route.query, key: item.key, year } }"
                >
                    <span class="u-txt">{{ item.name }}</span>
                    <span class="u-mark"></span>
                </router-link>
            </nav>
        </el-aside>

        <el-main class="m-main" v-loading="contentLoading">
            <component
                v-if="!contentLoading"
                :is="components[key]"
                :key="year"
                :data="componentData"
                @voted="recordVote"
            />
        </el-main>
    </div>
</template>

<style lang="less">
@import "~@/assets/css/event/jx3story/new/detail.less";
@import "~@/assets/css/event/jx3story/new/phone.less";
</style>
