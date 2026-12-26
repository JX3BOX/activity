<script setup>
import { computed, provide } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { isMiniProgram, isApp } from "@jx3box/jx3box-common/js/utils";
import { postStat } from "@jx3box/jx3box-common/js/stat";
import { __cdn } from "@/utils/config";

const narrow = useMediaQuery("(max-width: 768px)");
const mobileDevice = isMiniProgram() || isApp() || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
const mobile = computed(() => mobileDevice || narrow.value);

provide("__imgRoot", __cdn + "design/event/bigbang/");
if (isApp()) localStorage.setItem("__env", "app");
postStat("event", "bigbang");
</script>

<template>
    <div class="p-event" :class="'v-' + $route.name">
        <CommonHeader v-if="!mobile" :overlayEnable="true" />
        <router-view :mobile="mobile" />
        <CommonFooter v-if="!mobile" />
    </div>
</template>

<style lang="less">
@import "~@/assets/css/event/welcome/common.less";
</style>
