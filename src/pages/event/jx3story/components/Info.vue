<template>
    <div v-loading="loading">
        <div class="m-info-content" v-if="content">
            <h1 class="u-title">{{ data.year }}年茶馆风月录</h1>
            <div class="m-info" v-html="content"></div>
        </div>
        <div class="u-null" v-else-if="!loading">
            <img :src="data.nullImg" alt="页面尚未开放，敬请期待" />
        </div>
    </div>
</template>
<script>
import { getEventAc } from "@/service/event/jx3story";

function prepareContent(html) {
    if (!html) return "";
    const template = document.createElement("template");
    template.innerHTML = html;
    // Mobile body text is 12px, while headings and decorative elements keep their CMS typography.
    template.content.querySelectorAll("h1, h2, h3, h4, h5, h6, [aria-hidden='true']").forEach((block) => {
        block.classList.add("u-story-keep-size");
        block.querySelectorAll("*").forEach((child) => child.classList.add("u-story-keep-size"));
    });
    return template.innerHTML;
}

export default {
    name: "jx3storyInfo",
    props: {
        data: {
            type: Object,
            default: () => {},
        },
    },
    data() {
        return {
            loading: false,
            content: "",
        };
    },
    computed: {
        ac_id() {
            return this.data.ac_id || "";
        },
    },
    watch: {
        ac_id: {
            handler(id) {
                this.content = "";
                id && this.loadInfo(id);
            },
            immediate: true,
        },
    },
    methods: {
        loadInfo(id) {
            this.loading = true;
            getEventAc(id)
                .then((post) => {
                    this.content = prepareContent(post);
                })
                .finally(() => {
                    this.loading = false;
                });
        },
    },
};
</script>

<style lang="less">
// .m-info-content {
// width: 960px;
// background: linear-gradient(180deg, rgba(245, 241, 228, 1) 0%, rgba(209, 205, 192, 1) 100%);
// border: 10px solid rgba(115, 109, 106, 1);
// backdrop-filter: blur(10px);
// display: flex;
// flex-direction: column;
// justify-content: flex-start;
// align-items: center;
// padding: 40px 120px 40px 120px;
// margin:100px auto 0 50px;
// }
</style>
