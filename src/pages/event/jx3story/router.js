import { createRouter, createWebHashHistory } from "vue-router";
const Index = () => import("./new/Index.vue");
const Detail = () => import("./new/Detail.vue");

const router = createRouter({
    history: createWebHashHistory(),
    routes: [
        {
            path: "/",
            name: "Index",
            component: Index,
        },
        {
            path: "/detail",
            name: "Detail",
            meta: { key: "detail" },
            component: Detail,
        },
    ],
});

export default router;
