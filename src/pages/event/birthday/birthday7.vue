<template>
    <!-- 魔盒七周年游乐园：打本梆梆锤 / 矿跑冲冲鸭 / 萌宠连连看 / 美人拼拼图 -->
    <div class="birthday7-page">
        <CommonHeader v-if="!isMobile" />
        <main class="birthday7" :class="{ 'is-mobile': isMobile }">
            <div class="backdrop" id="backdrop" aria-hidden="true"></div>
            <div class="title-art" aria-hidden="true">
                <img class="title-img active" data-title="1" :src="asset(`ui/title-game1.png`)" alt="" />
                <img class="title-img" data-title="2" :src="asset(`ui/title-game2.png`)" alt="" />
                <img class="title-img" data-title="3" :src="asset(`ui/title-game3.png`)" alt="" />
                <img class="title-img" data-title="4" :src="asset(`ui/title-game4.png`)" alt="" />
            </div>
            <div class="stage" id="stage">
                <header class="site-header">
                    <button class="mobile-back-btn" id="mobileBackBtn" type="button" aria-label="返回" aria-haspopup="dialog" aria-controls="closeOverlay">
                        <svg class="back-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 8 12l7 7" /></svg>
                    </button>
                    <div class="brand">
                        <a class="brand-home" :href="root" aria-label="魔盒七周年，返回剑网3魔盒首页">
                            <img class="brand-logo" :src="asset(`ui/logo.svg`)" alt="" />
                            <img class="brand-title" :src="asset(`7th_title.svg`)" alt="" />
                        </a>
                        <router-link class="brand-history" :to="{ name: 'birthday5' }">往年回顾 · 五周年</router-link>
                    </div>
                    <div class="event-title">
                        <span class="event-line"></span><span class="event-star">✦</span><span>魔盒七周年庆主题乐园</span><span class="event-star">✦</span><span class="event-line"></span>
                    </div>
                    <div class="mobile-game-title" id="mobileGameTitle">打本梆梆锤</div>
                    <button class="mobile-switch-btn" id="mobileSwitchBtn" type="button" aria-expanded="false" aria-controls="birthday7-menu">切换游戏</button>
                    <button class="music-btn" id="musicBtn" type="button" aria-label="关闭背景音乐" aria-pressed="true">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path class="icon-speaker" d="M4 9.5v5h3.5l4.5 3.8V5.7L7.5 9.5H4z" />
                            <path class="icon-wave" d="M15.8 8.8a4.5 4.5 0 0 1 0 6.4M18.4 6.4a8 8 0 0 1 0 11.2" />
                            <path class="icon-slash" d="M4 4l16 16" />
                        </svg>
                    </button>
                </header>

                <div class="mobile-menu-backdrop" id="mobileMenuBackdrop"></div>
                <aside class="sidebar" id="birthday7-menu" aria-label="七周年游戏菜单">
                    <nav class="side-menu">
                        <button class="side-item active" data-game="1" type="button">
                            <span class="side-icon"><img :src="asset(`ui/icon-game1.svg`)" alt="" /></span>
                            <span class="side-copy">
                                <strong>打本梆梆锤</strong>
                                <small class="reward-line">
                                    <span class="reward-claim" data-reward="1"><b role="button" tabindex="0">领取</b><span>7周年勋章</span></span>
                                </small>
                            </span>
                        </button>
                        <button class="side-item" data-game="2" type="button">
                            <span class="side-icon"><img :src="asset(`ui/icon-game2.svg`)" alt="" /></span>
                            <span class="side-copy">
                                <strong>矿跑冲冲鸭</strong>
                                <small class="reward-line">
                                    <span class="reward-claim" data-reward="2"><b role="button" tabindex="0">领取</b><span>7周年称号</span></span>
                                </small>
                            </span>
                        </button>
                        <button class="side-item" data-game="3" type="button">
                            <span class="side-icon"><img :src="asset(`ui/icon-game3.svg`)" alt="" /></span>
                            <span class="side-copy">
                                <strong>萌宠连连看</strong>
                                <small class="reward-line">
                                    <span class="reward-claim" data-reward="3"><b role="button" tabindex="0">领取</b><span>7周年头像框</span></span>
                                </small>
                            </span>
                        </button>
                        <button class="side-item" data-game="4" type="button">
                            <span class="side-icon"><img :src="asset(`ui/icon-game4.svg`)" alt="" /></span>
                            <span class="side-copy">
                                <strong>美人拼拼图</strong>
                                <small class="reward-line">
                                    <span class="reward-claim" data-reward="4"><b role="button" tabindex="0">领取</b><span>7周年主题装扮</span></span>
                                </small>
                            </span>
                        </button>
                    </nav>
                    <div class="side-user" :class="{ 'is-guest': !loggedIn }">
                        <img class="side-user__avatar" :src="userInfo.avatar" alt="" />
                        <div class="side-user__info">
                            <strong class="side-user__name" :class="{ 'is-link': !loggedIn }" @click="!loggedIn && goLogin()">{{ loggedIn ? userInfo.name : "请登录" }}</strong>
                            <small class="side-user__uid" v-if="loggedIn && userInfo.uid">UID {{ userInfo.uid }}</small>
                        </div>
                        <button v-if="loggedIn" class="side-user__logout" type="button" @click="logout">登出</button>
                    </div>

                    <button class="claim-btn" id="claimBtn" type="button">
                        <img :src="asset(`ui/get.svg`)" alt="一键领取" /><span class="claim-label">一键领取礼物</span>
                    </button>
                </aside>

                <section class="live-card" id="liveCard" aria-label="七周年小游戏">
                    <div class="game-stage" id="gameStage"></div>
                    <footer class="game-footer">
                        <div class="progress-wrap">
                            <div class="progress-meta"><span>本局进度</span><strong id="progressText">0/10</strong></div>
                            <div class="progress-track"><i class="progress-fill" id="progressFill"></i></div>
                        </div>
                        <div class="footer-actions" id="footerActions"></div>
                    </footer>
                    <div class="rules-overlay" id="rulesOverlay" aria-hidden="true">
                        <div class="rules-card" role="dialog" aria-labelledby="rulesTitle">
                            <span class="rules-kicker">HOW TO PLAY</span>
                            <h2 id="rulesTitle">规则说明</h2>
                            <p id="rulesBody"></p>
                            <button class="rules-start" id="rulesStart" type="button">开始游戏</button>
                        </div>
                    </div>
                </section>
            </div>

            <div class="toast" id="toast" role="status" aria-live="polite"></div>
            <div class="confetti-layer" id="confettiLayer" aria-hidden="true"></div>
            <div class="result-overlay" id="resultOverlay" aria-hidden="true">
                <div class="result-card" role="dialog" aria-modal="true" aria-labelledby="resultTitle">
                    <span class="result-kicker" id="resultKicker">周年游乐园</span>
                    <h2 id="resultTitle">完成</h2>
                    <p id="resultDesc"></p>
                    <p class="result-reward" id="resultReward"></p>
                    <div class="result-stats" id="resultStats"></div>
                    <div class="result-actions">
                        <button class="result-btn" id="resultBtn" type="button">再玩一次</button>
                        <button class="result-btn result-btn--ghost" id="resultNext" type="button">换个游戏</button>
                    </div>
                </div>
            </div>
            <div class="close-overlay" id="closeOverlay" aria-hidden="true">
                <div class="close-card" role="dialog" aria-modal="true" aria-labelledby="closeTitle">
                    <span class="close-kicker">LEAVE THE PARK?</span>
                    <h2 id="closeTitle">返回魔盒首页？</h2>
                    <p id="closeDesc">是否直接领取所有奖励后返回魔盒首页？</p>
                    <div class="close-actions">
                        <button class="close-cancel" id="closeCancel" type="button">先不返回</button>
                        <button class="close-confirm" id="closeConfirm" type="button">领取并返回</button>
                    </div>
                </div>
            </div>
            <aside class="rule-card" aria-label="规则说明">
                <div class="rule-head"><span>✦</span>规则说明</div>
                <p id="ruleText"></p>
            </aside>
            <div class="mobile-footer-logo" aria-hidden="true"><img :src="asset(`ui/logo.svg`)" alt="" /></div>
            <canvas class="bg-particles" id="bgParticles" aria-hidden="true"></canvas>
        </main>
    </div>
</template>

<script>
import { useHead } from "@vueuse/head";
import { useMediaQuery } from "@vueuse/core";
import { isEmbeddedApp, syncAppEnv } from "@/utils/env";
import { initGames, syncGameLayout, destroyGames } from "./birthday7/game.js";
import User from "@jx3box/jx3box-common/js/user";
import { __Root, __cdn, default_avatar } from "@/utils/config";

const CDN = __cdn + "design/event/birthday/2026_7th/";

// 正确按 UTF-8 解码 JWT payload（atob 只按 Latin-1 解，中文会乱码）
function decodeJwtPayload(token) {
    try {
        const part = String(token).split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
        const bin = atob(part);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return JSON.parse(new TextDecoder("utf-8").decode(bytes));
    } catch (e) {
        return null;
    }
}

// dev-only：本地联调时用 URL 参数一键写入登录态（仅 development 生效）
// 用法：/event/birthday?__token=<JWT>&avatar=<头像URL>#/7?tab=4
function applyDevLogin() {
    if (process.env.NODE_ENV !== "development") return;
    try {
        const sp = new URLSearchParams(location.search);
        const tk = sp.get("__token");
        if (!tk) return;
        localStorage.setItem("__token", tk);
        localStorage.setItem("token", tk);
        localStorage.setItem("logged_in", "true");
        localStorage.setItem("created_at", String(Date.now()));
        const p = decodeJwtPayload(tk);
        if (p) {
            if (p.uid) localStorage.setItem("uid", String(p.uid));
            if (p.name) localStorage.setItem("name", p.name);
            if (p.group) localStorage.setItem("group", String(p.group));
        }
        const av = sp.get("avatar");
        if (av) localStorage.setItem("avatar", av);
    } catch (e) {}
}

export default {
    name: "Birthday7",
    inject: ["__Links"],
    setup() {
        useHead({ meta: [{ name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" }] });
        return { narrowScreen: useMediaQuery("(max-width: 1024px)") };
    },
    data() {
        return {
            root: __Root,
            embeddedApp: false,
            loggedIn: false,
            userInfo: {
                name: "",
                uid: "",
                avatar: default_avatar,
            },
        };
    },
    computed: {
        isMobile() {
            return this.narrowScreen || this.embeddedApp;
        },
    },
    watch: {
        "$route.query.__env": {
            immediate: true,
            handler() {
                syncAppEnv();
                this.embeddedApp = isEmbeddedApp();
            },
        },
        isMobile: {
            flush: "post",
            handler() {
                syncGameLayout();
            },
        },
    },
    methods: {
        asset(src) {
            return CDN + src;
        },
        refreshUser() {
            try {
                const info = User.getInfo() || {};
                const loggedIn = User.isLogin();
                let name = info.name || "";
                let uid = info.uid && String(info.uid) !== "0" ? String(info.uid) : "";
                const tk = localStorage.getItem("__token") || localStorage.getItem("token") || "";
                const p = tk ? decodeJwtPayload(tk) : null;
                if (p) {
                    if (p.name) name = p.name;
                    if (p.uid) uid = String(p.uid);
                }
                this.loggedIn = loggedIn;
                this.userInfo = {
                    name: loggedIn ? name || "魔盒玩家" : "请登录",
                    uid: loggedIn ? uid : "",
                    avatar: info.avatar_origin || default_avatar,
                };
            } catch (e) {}
        },
        logout() {
            try {
                ["__token","token","logged_in","created_at","uid","group","name","status","bind_wx","avatar","jx3box_permission","is_teammate"].forEach(function (k) { localStorage.removeItem(k); });
                sessionStorage.removeItem("__token");
            } catch (e) {}
            try {
                const url = new URL(location.href);
                url.searchParams.delete("__token");
                url.searchParams.delete("avatar");
                location.href = url.toString();
            } catch (e) {
                location.reload();
            }
        },
        goLogin() {
            const links = this.__Links || {};
            const login = (links.account && links.account.login) || __Root + "account/login";
            window.location.href = login + (login.indexOf("?") > -1 ? "&" : "?") + "redirect=" + encodeURIComponent(location.href);
        },
    },
    created() {
        applyDevLogin();
        this.refreshUser();
    },
    mounted() {
        this.switchGame = initGames(Number(this.$route.query.tab), (tab) => {
            this.$router.replace({ query: { ...this.$route.query, tab } });
        });
    },
    beforeRouteUpdate(to, from) {
        if (to.query.tab !== from.query.tab) this.switchGame(Number(to.query.tab));
    },
    beforeUnmount() {
        destroyGames();
    },
};
</script>

<style lang="less">
@import "~@/assets/css/event/birthday/birthday7.less";
// CommonHeader 默认固定在视口顶部，在周年专题的滚动容器内为它保留独立一行。
.birthday7-page > .c-header {
    position: relative;
}
</style>
