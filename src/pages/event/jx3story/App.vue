<script setup>
import { provide } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { isApp } from "@jx3box/jx3box-common/js/utils";
import { postStat } from "@jx3box/jx3box-common/js/stat";
import { __cdn } from "@/utils/config";
import { provideStorySeason } from "./season";

const isPhone = useMediaQuery("(max-width: 768px)");
provide("__imgRoot", __cdn + "design/event/jx3story/");
provideStorySeason();
if (isApp()) localStorage.setItem("__env", "app");
postStat("event", "jx3story");
</script>

<template>
    <div class="p-event" :class="{ isPhone }">
        <CommonHeader :overlayEnable="true" />
        <router-view v-slot="{ Component }">
            <component :is="Component" :is-phone="isPhone" />
        </router-view>
    </div>
</template>

<style lang="less">
@import "~@/assets/css/event/jx3story/common.less";
</style>
