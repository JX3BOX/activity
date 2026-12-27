<script setup>
import { computed, inject } from "vue";
import { useRoute } from "vue-router";
import { __cdn, __imgPath } from "@/utils/config";
import { useStorySeason } from "../season";
import Mini from "./Mini.vue";

defineProps({ isPhone: Boolean });

const route = useRoute();
const imageRoot = inject("__imgRoot");
const { year } = useStorySeason();
const home = computed(() => {
    if (year.value === "2024") {
        const original = __imgPath + "topic/jx3story/main/";
        return {
            poster: original + "main__bg.png",
            video: __cdn + "design/video/20231128-fengyue-bg.mp4",
            logo: original + "main__title.png",
        };
    }

    const base = imageRoot + year.value + "/pc/home/";
    return {
        poster: base + "bg.jpg",
        video: base + "bg.mp4",
        logo: base + "logo.png",
        yearImage: base + "year.png",
        particles: year.value === "2026" ? base + "lizi.webp" : "",
    };
});
</script>

<template>
    <Mini v-if="isPhone" />
    <router-link
        v-else
        :to="{ path: '/detail', query: { ...route.query, year, key: 'info' } }"
        class="p-jx3story"
        aria-label="进入茶馆风月录活动介绍"
    >
        <img class="u-background" :src="home.poster" alt="" />
        <video
            class="u-video"
            :src="home.video"
            :poster="home.poster"
            playsinline
            autoplay
            muted
            loop
            aria-hidden="true"
        ></video>
        <img class="u-logo" :src="home.logo" alt="茶馆风月录" />
        <img v-if="home.yearImage" class="u-year" :src="home.yearImage" :alt="year" />
        <span v-else class="u-year u-year-text">
            <span v-for="(character, index) in `-${year}-`" :key="index">{{ character }}</span>
        </span>
        <img v-if="home.particles" class="u-particles" :src="home.particles" alt="" />
    </router-link>
</template>

<style lang="less">
@import "~@/assets/css/event/jx3story/new/index.less";
</style>
