<script setup>
import { computed, inject, shallowRef, watch } from "vue";
import { useRoute } from "vue-router";
import UserAvatar from "@/components/event/avatar.vue";
import { useUsers } from "../useUsers";

const props = defineProps({
    data: { type: Object, required: true },
    mobileYear: String,
});
const route = useRoute();
const imgRoot = inject("__imgRoot");
const years = computed(() => Object.keys(props.data).sort((a, b) => b - a));
const selected = shallowRef();
watch(
    () => route.query.year,
    (value) => (selected.value = years.value.includes(value) ? value : years.value[0]),
    { immediate: true }
);
const year = computed(() => props.mobileYear || selected.value);
const issues = computed(() => props.data[year.value] || []);
const ids = computed(() => issues.value.flatMap((issue) => issue.articles.map((item) => item.author)));
const { users, loading, failed, retry } = useUsers(ids);

function navigateToSeason(number) {
    document.getElementById(`m-season-${number}`)?.scrollIntoView({ behavior: "smooth" });
}
</script>

<template>
    <div :class="mobileYear ? 'journal-articles' : 'm-articles'">
        <div v-if="!mobileYear" class="m-filter">
            <h3>YEAR</h3>
            <div class="m-filter-list">
                <span v-for="item in years" :key="item" :class="{ active: year === item }" @click="selected = item">
                    {{ item }}
                </span>
            </div>
            <h3>SEASON</h3>
            <div class="m-filter-list">
                <a v-for="issue in issues" :key="issue.number" @click="navigateToSeason(issue.number)">
                    {{ issue.number }}
                </a>
            </div>
        </div>
        <button v-if="failed" type="button" class="journal-status" @click="retry">作者信息加载失败，点击重试</button>
        <div class="m-content">
            <section v-for="issue in issues" :id="`m-season-${issue.number}`" :key="`${year}-${issue.number}`">
                <div class="m-content-header">
                    <img v-if="issue.img" class="u-cover" :src="issue.img" alt="" />
                    <div class="m-content-title">
                        <h2>{{ issue.title }} SEASON {{ issue.number }}</h2>
                        <h3>{{ issue.title }}年度 第{{ issue.number }}季 期刊</h3>
                        <div v-if="!mobileYear" class="u-desc">{{ issue.desc }}</div>
                    </div>
                </div>
                <div v-if="!mobileYear" class="m-content-title">
                    <h2>ARTICLES</h2>
                    <h3>精选文章</h3>
                </div>
                <div class="m-content-list">
                    <div class="m-item" v-for="item in issue.articles" :key="item.id">
                        <a :href="item.href" :target="mobileYear ? null : '_blank'" class="cover">
                            <b class="u-year">{{ year }}</b>
                            <img v-if="item.cover" class="u-img" :src="item.cover" loading="lazy" alt="" />
                            <i class="u-mark" :class="[item.type, { hasImg: item.img, coverYear: year > 2023 }]">
                                {{ issue.number }}
                            </i>
                            <div class="u-title">{{ item.title }}</div>
                        </a>
                        <a
                            v-if="item.skillName"
                            :href="item.skillLink"
                            :target="mobileYear ? null : '_blank'"
                            class="m-xf"
                        >
                            <img v-if="item.skillIcon" class="u-icon" :src="item.skillIcon" loading="lazy" alt="" />
                            <span>{{ item.skillName }}</span>
                        </a>
                        <div class="info">
                            <a :href="item.href" :target="mobileYear ? null : '_blank'" class="u-title">
                                <span>{{ item.headline }}</span>
                                <img v-if="!mobileYear" :src="`${imgRoot}arr.svg`" alt="" />
                            </a>
                            <a :href="'/author/' + item.author" v-if="item.author" class="u-author">
                                <UserAvatar :src="users[item.author]?.user_avatar" :size="mobileYear ? 15 : 20" />
                                <span>{{
                                    users[item.author]?.display_name || (loading ? "…" : "UID " + item.author)
                                }}</span>
                            </a>
                            <span v-if="!mobileYear" class="u-desc">{{ item.summary }}</span>
                        </div>
                    </div>
                </div>
            </section>
            <p v-if="!issues.length" class="journal-status">本年度暂无精选作品</p>
        </div>
    </div>
</template>

<style lang="less">
.m-articles {
    .pb(20px);
    .m-content {
        padding: 0 20px;
        &-list {
            margin: 20px 0 40px 0;
            .flex;
            flex-wrap: wrap;
            gap: 30px 20px;
            .m-item {
                .pr;
                .w(286px);
                box-sizing: border-box;

                .cover {
                    .pr;
                    .db;
                    .size(100%,300px);
                    &::before {
                        content: "";
                        .pa;
                        .lb(0);
                        .size(100%,230px);
                        background-color: rgba(0, 0, 0, 0.2);
                    }
                    .u-year {
                        .pa;
                        .lt(12px,40px);
                        .fz(20px,28px);
                        .color(#fff);
                        .bold;
                    }
                    .u-mark {
                        .pa;
                        .rt(10px);
                        .fz(38px,40px);
                        .size(40px);
                        .x;
                        font-style: normal;
                        color: #fff;
                        &.bbs {
                            background-color: #1b824a;
                        }
                        &.fb {
                            background-color: #2d2a3d;
                        }
                        &.tool {
                            background-color: #156772;
                        }
                        &.bps {
                            background-color: #9a305e;
                        }
                        &.macro {
                            background-color: #00b7c7;
                        }
                        &.pvp {
                            background-color: #b05600;
                        }
                        &.hasImg {
                            background: transparent;
                        }
                        &.coverYear {
                            .rt(12px,13px);
                            .fz(38px,45px);
                            .size(45px);
                            background: transparent;
                            border: 2px solid rgba(255, 255, 255, 0.6);
                        }
                    }

                    .u-title {
                        .pa;
                        .lb(0,10px);
                        .size(100%);
                        .flex;
                        .fz(24px);
                        white-space: pre-line;
                        gap: 5px;
                        flex-direction: column;
                        padding: 120px 10px 0 10px;
                        box-sizing: border-box;
                        justify-content: flex-end;
                        color: #fff;
                        span:last-child {
                            .break(2);
                            .fz(18px);
                        }
                    }
                }
                .m-xf {
                    .pa;
                    .pointer;
                    .lt(10px,80px);
                    .flex;
                    .fz(20px);
                    align-items: center;
                    color: #fff;
                    gap: 3px;
                    user-select: none;
                    .u-icon {
                        .size(30px);
                        filter: invert(100%);
                    }
                }
                .info {
                    .fz(12px);
                    color: rgba(0, 0, 0, 0.6);
                    .u-title {
                        .w(100%);
                        .flex;
                        .fz(16px);
                        .color(#000);
                        gap: 10px;
                        justify-content: space-between;
                        padding: 10px 0;
                        align-items: center;
                        span {
                            .nobreak;
                        }
                    }
                    .u-author {
                        .flex;
                        gap: 3px;
                        align-items: center;
                        color: rgba(0, 0, 0, 0.6);
                    }
                    .u-desc {
                        .mt(10px);
                        .break(5);
                        //height: 52px;
                    }
                }
            }
        }

        &-header {
            .flex;
            .h(114px);
            gap: 20px;
            padding: 20px 0;
            border-top: 1px solid rgba(0, 0, 0, 0.1);
            .m-content-title {
                h2 {
                    .fz(20px);
                }
                h3 {
                    .fz(13px);
                }
                .u-desc {
                    .mt(10px);
                    .fz(12px);
                    .break(3);
                    color: rgba(0, 0, 0, 0.6);
                }
            }
        }
    }
}
</style>
