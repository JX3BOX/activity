<script setup>
import { computed, provide } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { isMiniProgram, isApp } from "@jx3box/jx3box-common/js/utils";
import { postStat } from "@jx3box/jx3box-common/js/stat";
import { __imgPath } from "@/utils/config";
import Footer from "./components/footer.vue";

const isPhone = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
const mobileDevice = isMiniProgram() || isApp() || isPhone;
// 桌面端内容区固定为 940px。
const narrow = useMediaQuery("(max-width: 939px)");
const mobile = computed(() => mobileDevice || narrow.value);
if (isApp()) localStorage.setItem("__env", "app");
provide("__imgRoot", __imgPath + "topic/jbsci/");
postStat("event", "jbsci");
</script>

<template>
    <div :class="mobile ? null : ['p-event', 'v-' + $route.name]">
        <CommonHeader v-if="!mobile" :overlayEnable="true" />
        <router-view :mobile="mobile" />
        <Footer v-if="!mobile" />
    </div>
</template>
