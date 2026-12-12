<template>
    <div
        class="home-entry"
        :class="{ 'is-ready': ready, 'is-opening': opening, 'is-leaving': leaving, 'is-dismissed': dismissed }"
    >
        <div class="home-entry__page" :style="{ backgroundImage: `url(${homePreview})` }" aria-hidden="true"></div>
        <div class="home-entry__shade" aria-hidden="true"></div>

        <main
            class="home-entry__stage"
            aria-label="魔盒七周年庆活动入口"
            :aria-hidden="dismissed ? 'true' : 'false'"
            :inert="dismissed"
        >
            <div class="ticket-wrap">
                <div class="ticket-float">
                    <button
                        ref="ticket"
                        class="ticket"
                        type="button"
                        :aria-label="opening ? '正在打开魔盒七周年游乐园' : '打开魔盒七周年游乐园'"
                        :disabled="!ready || opening"
                        @click="openTicket"
                    >
                        <span class="ticket__half ticket__half--left">
                            <img :src="ticketLeft" alt="" draggable="false" />
                        </span>
                        <span class="ticket__half ticket__half--right">
                            <img :src="ticketRight" alt="" draggable="false" />
                            <span class="ticket__avatar" aria-hidden="true">
                                <img :src="avatarUrl" alt="" draggable="false" @error="onAvatarError" />
                            </span>
                        </span>
                    </button>

                    <button
                        class="close-btn"
                        type="button"
                        aria-label="关闭七周年票券"
                        :disabled="opening || claiming || dismissed"
                        @click="closeEntry"
                    >
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </div>

                <div class="ticket-actions">
                    <button
                        class="action-btn action-btn--primary"
                        type="button"
                        :disabled="!ready || opening || claiming || dismissed"
                        @click="openTicket"
                    >
                        前往乐园
                    </button>
                    <button
                        class="action-btn action-btn--secondary"
                        type="button"
                        :disabled="!ready || opening || claiming || dismissed"
                        @click="claimGift"
                    >
                        {{ claiming ? "领取中…" : "直接领奖" }}
                    </button>
                </div>
            </div>
        </main>

        <transition name="toast">
            <div v-if="toast" class="home-entry__toast" role="status" aria-live="polite">{{ toast }}</div>
        </transition>
    </div>
</template>

<script>
// 本地离线首页预览：用真实首页截图做底，重点验证七周年票券的入场与开启动效。
// 访问 / 查看完整入场；加 ?preview=1 后点击票券会停在分裂态，方便和设计稿比对。
// 正式接入首页时，把 ticket 部分抽成全局浮层组件即可，票券尺寸按 1920 设计稿等比缩放。
import homePreview from "@/assets/img/event/birthday7/home-preview-1920.jpg";
import User from "@jx3box/jx3box-common/js/user";
import { __cdn } from "@/utils/config";

const DEFAULT_TARGET = "/event/birthday/#/7";
const DEFAULT_AVATAR = "https://cdn.jx3box.com/image/common/avatar.png";
// 票券左右两半走 CDN 资源，避免把大图打进代码包。
const HOME_CDN = `${__cdn}design/event/birthday/2026_7th/home/`;
const TICKET_LEFT_URL = HOME_CDN + "card1.png";
const TICKET_RIGHT_URL = HOME_CDN + "card2.png";

export default {
    name: "HomeEntry",
    data() {
        return {
            homePreview,
            ticketLeft: TICKET_LEFT_URL,
            ticketRight: TICKET_RIGHT_URL,
            avatarUrl: DEFAULT_AVATAR,
            ready: false,
            opening: false,
            // 本地设计走查：?preview=1 时只播放分裂动画，不跳转，方便截图比对。
            holdOpen: new URLSearchParams(window.location.search).get("preview") === "1",
            leaving: false,
            dismissed: false,
            claiming: false,
            toast: "",
            readyTimer: null,
            navigateTimer: null,
            leaveTimer: null,
            dismissTimer: null,
            toastTimer: null,
        };
    },
    mounted() {
        this.refreshAvatar();
        window.addEventListener("focus", this.refreshAvatar);
        window.addEventListener("storage", this.refreshAvatar);
        document.addEventListener("visibilitychange", this.onVisibilityChange);
        document.addEventListener("keydown", this.onKeydown);

        // 票券落位后再允许点击，避免下落过程中被误触。
        this.readyTimer = window.setTimeout(() => {
            this.ready = true;
        }, 980);
    },
    beforeUnmount() {
        window.clearTimeout(this.readyTimer);
        window.clearTimeout(this.navigateTimer);
        window.clearTimeout(this.leaveTimer);
        window.clearTimeout(this.dismissTimer);
        window.clearTimeout(this.toastTimer);
        window.removeEventListener("focus", this.refreshAvatar);
        window.removeEventListener("storage", this.refreshAvatar);
        document.removeEventListener("visibilitychange", this.onVisibilityChange);
        document.removeEventListener("keydown", this.onKeydown);
    },
    methods: {
        refreshAvatar() {
            try {
                if (!User.isLogin()) {
                    this.avatarUrl = DEFAULT_AVATAR;
                    return;
                }

                const info = User.getInfo() || {};
                const origin = info.avatar_origin || "";
                if (!origin || origin === DEFAULT_AVATAR) {
                    this.avatarUrl = DEFAULT_AVATAR;
                    return;
                }

                this.avatarUrl = info.avatar || origin;
            } catch (e) {
                this.avatarUrl = DEFAULT_AVATAR;
            }
        },
        onAvatarError() {
            if (this.avatarUrl !== DEFAULT_AVATAR) {
                this.avatarUrl = DEFAULT_AVATAR;
            }
        },
        onVisibilityChange() {
            if (document.visibilityState === "visible") {
                this.refreshAvatar();
            }
        },
        claimGift() {
            if (!this.ready || this.opening || this.claiming || this.dismissed) return;

            this.claiming = true;
            this.toast = "🎁 魔盒七周年庆礼物已领取";
            this.toastTimer = window.setTimeout(() => {
                this.toast = "";
            }, 2600);

            // 先给出领取反馈，再把票券层收起，露出首页。
            this.dismissTimer = window.setTimeout(() => {
                this.dismiss();
            }, 600);
        },
        closeEntry() {
            if (!this.ready || this.opening || this.claiming || this.dismissed) return;
            this.dismiss();
        },
        dismiss() {
            if (this.dismissed) return;
            this.dismissed = true;
            this.claiming = false;
        },
        onKeydown(e) {
            if (e.key === "Escape") this.closeEntry();
        },
        openTicket() {
            if (!this.ready || this.opening || this.claiming || this.dismissed) return;

            this.opening = true;

            // 左右两半分离、右侧票根旋转，动画结束后进入七周年小游戏专题页。
            this.navigateTimer = window.setTimeout(() => {
                if (this.holdOpen) return;
                this.leaving = true;
                this.leaveTimer = window.setTimeout(() => {
                    const target = new URLSearchParams(window.location.search).get("to") || DEFAULT_TARGET;
                    window.location.assign(target);
                }, 220);
            }, 720);
        },
    },
};
</script>

<style>
html,
body,
#app {
    width: 100%;
    min-height: 100%;
    margin: 0;
    background: #080611;
}

body {
    overflow: hidden;
}
</style>

<style scoped>
.home-entry {
    position: fixed;
    inset: 0;
    overflow: hidden;
    background: #080611;
    isolation: isolate;
    --ticket-w: min(24.792vw, 44.074vh);
    transition: opacity 0.22s ease;
}

.home-entry.is-leaving {
    opacity: 0;
}

.home-entry__page {
    position: absolute;
    inset: 0;
    background-position: center top;
    background-size: cover;
    background-repeat: no-repeat;
    transform: scale(1.004);
    transform-origin: center top;
    user-select: none;
}

.home-entry__shade {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: #000;
    opacity: 0;
    transition: opacity 0.75s ease 0.12s;
    pointer-events: none;
}

.home-entry.is-ready .home-entry__shade {
    opacity: 0.5;
}

/* 点击后背景回到常态，和设计稿的点击态一致。 */
.home-entry.is-opening .home-entry__shade {
    opacity: 0;
    transition-duration: 0.45s;
    transition-delay: 0s;
}

.home-entry__stage {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: opacity 0.35s ease, transform 0.35s ease;
}

.home-entry.is-dismissed {
    pointer-events: none;
}

.home-entry.is-dismissed .home-entry__stage {
    opacity: 0;
    transform: scale(0.985);
}

.home-entry.is-dismissed .home-entry__shade {
    opacity: 0;
    transition-duration: 0.35s;
    transition-delay: 0s;
}

.ticket-wrap {
    position: relative;
    width: var(--ticket-w);
    aspect-ratio: 476 / 203;
    animation: ticket-fall 1.12s cubic-bezier(0.18, 0.86, 0.26, 1.04) both;
}

.ticket-float {
    position: absolute;
    inset: 0;
    z-index: 2;
    animation: ticket-float 5.2s ease-in-out 1.25s infinite;
}

.ticket {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
    margin: 0;
    padding: 0;
    border: 0;
    border-radius: 16px;
    background: transparent;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    filter: drop-shadow(0 24px 30px rgba(31, 19, 74, 0.42));
    transition: filter 0.35s ease, transform 0.35s ease;
    appearance: none;
}

.ticket:focus-visible {
    outline: 2px solid rgba(255, 247, 210, 0.9);
    outline-offset: 10px;
}

.ticket:hover {
    filter: brightness(1.035) drop-shadow(0 28px 36px rgba(31, 19, 74, 0.5));
}

.ticket:disabled {
    cursor: default;
    opacity: 1;
}

.ticket-actions {
    position: absolute;
    left: 50%;
    top: calc(100% + 22px);
    z-index: 3;
    display: flex;
    align-items: center;
    gap: 12px;
    transform: translate(-50%, 8px);
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.35s ease, transform 0.35s ease;
}

.home-entry.is-ready .ticket-actions {
    opacity: 1;
    transform: translate(-50%, 0);
    pointer-events: auto;
    transition-delay: 0.16s;
}

.home-entry.is-opening .ticket-actions,
.home-entry.is-dismissed .ticket-actions {
    opacity: 0;
    transform: translate(-50%, 8px);
    pointer-events: none;
    transition-delay: 0s;
}

.action-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 138px;
    height: 46px;
    padding: 0 26px;
    border-radius: 999px;
    font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: 0.08em;
    line-height: 1.3;
    white-space: nowrap;
    text-align: center;
    cursor: pointer;
    appearance: none;
    transition: transform 0.2s ease, filter 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease,
        border-color 0.2s ease, color 0.2s ease;
}

.action-btn--primary {
    border: 1px solid rgba(255, 246, 206, 0.8);
    background: linear-gradient(180deg, #fff4c9 0%, #ffdf8b 42%, #eebc55 100%);
    color: #4b2e08;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.45);
    box-shadow: 0 12px 30px rgba(29, 17, 70, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.85);
}

.action-btn--primary:hover {
    transform: translateY(-1px);
    filter: brightness(1.035);
    box-shadow: 0 15px 34px rgba(29, 17, 70, 0.42), inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.action-btn--secondary {
    border: 1px solid rgba(255, 226, 150, 0.55);
    background: rgba(13, 10, 28, 0.52);
    color: #ffe8b0;
    text-shadow: 0 1px 8px rgba(0, 0, 0, 0.45);
    box-shadow: 0 10px 26px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(8px);
}

.action-btn--secondary:hover {
    transform: translateY(-1px);
    border-color: rgba(255, 226, 150, 0.8);
    background: rgba(35, 25, 65, 0.78);
    color: #fff0c2;
}

.action-btn:active {
    transform: translateY(0) scale(0.99);
}

.action-btn:disabled {
    cursor: default;
    opacity: 0.78;
    filter: saturate(0.85);
    transform: none;
}

.close-btn {
    position: absolute;
    top: -18px;
    right: -16px;
    z-index: 4;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: 1px solid rgba(255, 255, 255, 0.32);
    border-radius: 50%;
    background: rgba(13, 10, 28, 0.55);
    color: rgba(255, 255, 255, 0.9);
    box-shadow: 0 8px 22px rgba(0, 0, 0, 0.22);
    backdrop-filter: blur(8px);
    cursor: pointer;
    appearance: none;
    opacity: 0;
    pointer-events: none;
    transform: translateY(4px) scale(0.92);
    transition: opacity 0.3s ease, transform 0.3s ease, background-color 0.2s ease, border-color 0.2s ease,
        color 0.2s ease;
}

.home-entry.is-ready .close-btn {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0) scale(1);
    transition-delay: 0.12s;
}

.home-entry.is-opening .close-btn,
.home-entry.is-dismissed .close-btn {
    opacity: 0;
    pointer-events: none;
    transform: translateY(4px) scale(0.92);
    transition-delay: 0s;
}

.close-btn svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
}

.close-btn:hover {
    transform: scale(1.08);
    border-color: rgba(255, 226, 150, 0.65);
    background: rgba(30, 22, 55, 0.8);
    color: #ffe6a8;
}

.close-btn:disabled {
    cursor: default;
    opacity: 0.55;
}

.action-btn:focus-visible,
.close-btn:focus-visible {
    outline: 2px solid rgba(255, 240, 190, 0.9);
    outline-offset: 4px;
}

.home-entry__toast {
    position: absolute;
    left: 50%;
    bottom: 8.5%;
    z-index: 5;
    transform: translateX(-50%);
    padding: 12px 22px;
    border: 1px solid rgba(255, 220, 140, 0.45);
    border-radius: 999px;
    background: rgba(15, 10, 30, 0.86);
    color: #ffe7ad;
    font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif;
    font-size: 14px;
    letter-spacing: 0.06em;
    line-height: 1.4;
    white-space: nowrap;
    box-shadow: 0 16px 44px rgba(0, 0, 0, 0.35);
    backdrop-filter: blur(10px);
    pointer-events: none;
}

.toast-enter-active,
.toast-leave-active {
    transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
    opacity: 0;
    transform: translate(-50%, 8px);
}

.ticket__half {
    position: absolute;
    top: 0;
    height: 100%;
    display: block;
    overflow: hidden;
    pointer-events: none;
    will-change: transform;
    transition: transform 0.64s cubic-bezier(0.2, 0.82, 0.22, 1);
    transform-origin: 50% 50%;
}

.ticket__half--left {
    left: 0;
    width: 73.9496%;
    border-radius: 16px 0 0 16px;
}

.ticket__half--right {
    left: 74.7899%;
    width: 25.2101%;
    border-radius: 0 16px 16px 0;
}

/* 票根头像：设计稿 64x64，相对右半 120x203 定位，随票根一起旋转。
   优先使用登录用户头像；未登录或加载失败时回退到魔盒默认头像。 */
.ticket__avatar {
    position: absolute;
    left: 23.3333%;
    top: 11.3301%;
    width: 53.3333%;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 0 0 4px #fff;
    z-index: 2;
}

.ticket__avatar img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 42%;
}

.ticket__half img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    pointer-events: none;
    user-select: none;
}

/* 点击后：左半向左让开 11px，右半向右移动 50.92px 并顺时针旋转 17.76deg。 */
.home-entry.is-opening .ticket__half--left {
    transform: translate3d(-3.125%, 0, 0);
}

.home-entry.is-opening .ticket__half--right {
    transform: translate3d(42.433%, 0, 0) rotate(17.76deg);
}

@keyframes ticket-fall {
    0% {
        opacity: 0;
        transform: translate3d(0, -108vh, 0) rotate(-6deg) scale(0.96);
    }
    12% {
        opacity: 1;
    }
    68% {
        opacity: 1;
        transform: translate3d(0, 14px, 0) rotate(1.1deg) scale(1.012);
    }
    84% {
        transform: translate3d(0, -6px, 0) rotate(-0.35deg) scale(0.998);
    }
    100% {
        opacity: 1;
        transform: translate3d(0, 0, 0) rotate(0deg) scale(1);
    }
}

@keyframes ticket-float {
    0%,
    100% {
        transform: translate3d(0, 0, 0);
    }
    50% {
        transform: translate3d(0, -6px, 0);
    }
}

@media (max-width: 760px) {
    .home-entry {
        --ticket-w: min(88vw, 52vh);
    }

    .ticket__avatar {
        box-shadow: 0 0 0 3px #fff;
    }

    .ticket-actions {
        top: calc(100% + 18px);
        gap: 10px;
    }

    .action-btn {
        min-width: 126px;
        height: 44px;
        padding: 0 18px;
        font-size: 14px;
    }

    .close-btn {
        top: -14px;
        right: -12px;
        width: 34px;
        height: 34px;
    }

    .close-btn svg {
        width: 14px;
        height: 14px;
    }

    .home-entry__toast {
        bottom: 7%;
        padding: 10px 16px;
        font-size: 12px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .ticket-wrap,
    .ticket {
        animation-duration: 0.01ms !important;
        animation-delay: 0ms !important;
        animation-iteration-count: 1 !important;
    }

    .ticket__half {
        transition-duration: 0.2s;
    }

    .home-entry__stage,
    .ticket-actions,
    .home-entry__shade {
        transition-duration: 0.01ms !important;
    }
}
</style>
