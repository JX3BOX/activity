<template>
    <main v-if="mobile" class="m-bigbang-mobile" :style="year && { backgroundImage: `url(${getYearImgUrl('bg.jpg')})` }">
        <MobileHeader v-if="year" :year="year" :years="mobileYears" :tip="tip" @change="onChange" />
        <div v-if="loading" class="m-bigbang-status" role="status">加载中…</div>
        <button v-else-if="failed" type="button" class="m-bigbang-status" @click="retry">加载失败，点击重试</button>
        <ol v-else-if="eventList.length" class="m-bigbang-list">
            <MobileEventCard
                v-for="(item, index) in eventList"
                :key="item.id"
                :item="item"
                :rank="index + 1"
                :href="postLink(item.link_user_id)"
                @vote="vote"
            />
        </ol>
        <img v-else class="m-bigbang-empty" :src="getImgUrl('null.png')" alt="暂无事件" />
    </main>
    <div
        v-else
        class="events-page"
        v-loading="loading"
        :style="{ backgroundImage: `url(${getYearImgUrl('bg.jpg')})` }"
    >
        <!-- 主视觉区域 -->
        <div class="events-page__header">
            <img class="events-page__header-title" :src="getImgUrl('title.png')" alt="剑三年度大事件" />
            <div class="events-page__header-year">
                <img :src="getYearImgUrl('year.png')" :alt="year" />
                <el-dropdown trigger="click" placement="bottom-start" @command="onChange">
                    <span class="u-change"></span>
                    <template #dropdown>
                        <el-dropdown-menu>
                        <el-dropdown-item v-for="(item, index) in list" :key="index" :command="item.year">
                            <span>{{ item.year }}</span>
                            <i class="el-icon-check"></i>
                        </el-dropdown-item>
                        </el-dropdown-menu>
                    </template>
                </el-dropdown>
            </div>
        </div>

        <!-- 内容区域 -->
        <div class="events-page__content">
            <!-- 羊皮纸提示 -->
            <div class="events-page__tip">{{ tip }}</div>

            <!-- 卷轴列表 -->
            <div class="events-page__scroll">
                <img :src="getImgUrl('bg__top.png')" class="scroll__top" alt="卷轴上端" />
                <div class="m-table" v-if="eventList.length">
                    <div class="m-table__header">
                        <span class="u-index">序号</span>
                        <span class="u-event">事件</span>
                        <span class="u-vote">我喜欢</span>
                    </div>
                    <div class="m-table__body">
                        <div v-if="loading" class="loading-state">加载中...</div>
                        <template v-else>
                            <a
                                v-for="(item, index) in eventList"
                                :key="index"
                                class="scroll__item"
                                target="_blank"
                                :href="postLink(item.link_user_id)"
                            >
                                <div class="item__rank">{{ index + 1 }}</div>
                                <div class="item__content">
                                    <div class="item__title">
                                        <span class="title">{{ item.title }}</span>
                                        <div class="u-tags" v-if="item.sub_title">
                                            <span class="u-tag" v-for="tag in item.sub_title.split('|')" :key="tag">
                                                {{ tag }}
                                            </span>
                                        </div>
                                    </div>
                                    <p class="item__desc">{{ item.content }}</p>
                                </div>
                                <div class="item__stats">
                                    <div class="u-btn u-btn--voted" v-if="item.disabled" @click.stop.prevent>
                                        已投票
                                    </div>
                                    <div class="u-btn u-btn--vote" @click.stop.prevent="vote(item)" v-else>
                                        喜欢！吃瓜！
                                    </div>
                                    <div class="u-count">人气: {{ item.amount }}</div>
                                </div>
                            </a>
                        </template>
                    </div>
                </div>
                <div class="m-table" v-else>
                    <img :src="getImgUrl('null.png')" />
                </div>
                <img :src="getImgUrl('bg__bottom.png')" class="scroll__bottom" alt="卷轴下端" />
            </div>
        </div>

        <!-- 右下角吉祥物 -->
        <div class="events-page__character" :class="{ visible: isInMainContent }">
            <img :src="getImgUrl('pin.png')" alt="吉祥物" />
        </div>

        <!-- 左下角 -->
        <div class="events-page__slogan" :class="{ visible: isInMainContent }">
            <img :src="getYearImgUrl('slogan.png')" class="bigbang-title" alt="剑三年度大事件2024" />
            <el-dropdown trigger="click" placement="bottom-start" @command="onChange">
                <span class="u-change"></span>
                <template #dropdown>
                    <el-dropdown-menu>
                    <el-dropdown-item v-for="(item, index) in list" :key="index" :command="item.year">
                        <span>{{ item.year }}</span>
                        <i class="el-icon-check"></i>
                    </el-dropdown-item>
                    </el-dropdown-menu>
                </template>
            </el-dropdown>
        </div>
    </div>
</template>

<script>
import { getMenu } from "@jx3box/jx3box-common/js/system";
import { debounce } from "lodash";
import { getVoteInfo, submitVote } from "@/service/event/bigbang";
import { __Root } from "@/utils/config";
import MobileHeader from "./components/MobileHeader.vue";
import MobileEventCard from "./components/MobileEventCard.vue";

export default {
    name: "EventsPage",
    components: { MobileHeader, MobileEventCard },
    props: { mobile: Boolean },
    inject: ["__imgRoot"],
    data() {
        return {
            list: null,
            eventList: [], // 待投票的事件列表
            loading: true,
            failed: false,
            loadVersion: 0,
            isInMainContent: false,
            tip: "踏入江湖，揭秘剑网3十大热门八卦！从深情告白到阵营风云，从副本黑幕到生活琐事，每一条都让你眼界大开。轻松一刻，尽在剑三八卦圈，大侠们，准备好瓜子，一起享受这场游戏界的八卦盛宴吧！",
        };
    },
    computed: {
        mobileYears() {
            return (this.list || []).map((item) => item.year).sort((a, b) => b - a);
        },
        year() {
            const year = this.$route.query.year;
            if (typeof year === "string" && /^\d{4}$/.test(year)) return year;
            if (!this.mobile) return "2025";
            // 等菜单确定最新年份，避免提前下载往年大图。
            return this.list ? this.mobileYears[0] || "2025" : "";
        },
        event_id() {
            return this.list?.find((item) => item.year === this.year)?.event_id || "";
        },
    },
    watch: {
        event_id: "loadEvents",
    },
    methods: {
        getImgUrl(name) {
            return `${this.__imgRoot}common/${name}`;
        },
        getYearImgUrl(name) {
            return `${this.__imgRoot}${this.year}/${name}`;
        },
        postLink(id) {
            return __Root + "knowledge/view/" + id;
        },
        onChange(year) {
            this.$router.push({ query: { ...this.$route.query, year } });
        },
        async loadMenu() {
            this.loading = true;
            this.failed = false;
            try {
                const items = await getMenu("bigbang_data");
                this.list = items.map((item) => ({ year: String(item.year), event_id: item.event_id }));
            } catch {
                this.failed = true;
            } finally {
                if (!this.event_id) this.loading = false;
            }
        },
        async loadEvents() {
            const id = this.event_id;
            const version = ++this.loadVersion;
            this.eventList = [];
            this.loading = Boolean(id);
            this.failed = false;
            if (!id) return;
            try {
                const { data } = await getVoteInfo(id);
                if (version !== this.loadVersion) return;
                const voted = data.data?.latest_vote_history_record?.vote_item_id_list || [];
                this.eventList = (data.data?.vote_items || []).map((item) => ({
                    ...item,
                    disabled: voted.includes(item.id),
                    voting: false,
                }));
            } catch {
                if (version === this.loadVersion) this.failed = true;
            } finally {
                if (version === this.loadVersion) this.loading = false;
            }
        },
        retry() {
            if (this.list) this.loadEvents();
            else this.loadMenu();
        },
        async vote(item) {
            if (item.disabled || item.voting) return;
            item.voting = true;
            try {
                await submitVote(this.event_id, { vote_id_list: [item.id] });
                this.$message.success("投票成功！");
                item.amount = Number(item.amount) + 1;
                item.disabled = true;
            } finally {
                item.voting = false;
            }
        },
    },
    mounted() {
        this.loadMenu();
        this.showDecoration = debounce(() => {
            this.isInMainContent = window.scrollY > 800;
        }, 100);
        window.addEventListener("scroll", this.showDecoration);
    },
    beforeUnmount() {
        window.removeEventListener("scroll", this.showDecoration);
        this.showDecoration.cancel();
    },
};
</script>

<style lang="less">
@import "~@/assets/css/event/bigbang/index.less";
@import "~@/assets/css/event/bigbang/mobile.less";
</style>
