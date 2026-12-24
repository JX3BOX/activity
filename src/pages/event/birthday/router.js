import { createRouter, createWebHashHistory } from "vue-router";

const Birthday5 = () => import("./birthday5.vue");
const Birthday7 = () => import("./birthday7.vue");


const routes = [
    { name: "index", path: "/", redirect: { name: "birthday7" } },
    { name: "birthday5", path: "/5", component: Birthday5 },
    { name: "birthday7", path: "/7", component: Birthday7 },
];

const router = createRouter({
    history: createWebHashHistory(),
    routes,
});

// 兼容旧分享地址 ?game=2#/7，保留 App 环境及登录参数。
router.beforeEach((to) => {
    const url = new URL(location.href);
    const legacyGame = url.searchParams.get("game");
    if (legacyGame !== null) {
        url.searchParams.delete("game");
        history.replaceState(history.state, "", url);
    }
    if (to.name !== "birthday7") return;

    const tab = to.query.tab ?? legacyGame;
    const validTab = typeof tab === "string" && /^[1-4]$/.test(tab) ? tab : "1";
    if (to.query.tab !== validTab) {
        return { ...to, query: { ...to.query, tab: validTab }, replace: true };
    }
});

export default router;
