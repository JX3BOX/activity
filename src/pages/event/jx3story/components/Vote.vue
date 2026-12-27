<script setup>
import { ref } from "vue";
import { shuffle } from "lodash";
import { __Root } from "@/utils/config";

const props = defineProps({ data: { type: Object, required: true } });
const works = ref(shuffle(props.data.program?.vote_items || []).map((item) => ({
    ...item,
    ropeLength: Math.floor(Math.random() * 220),
    settled: false,
})));
</script>

<template>
    <div class="m-vote-content">
        <div v-if="works.length" class="m-vote-list">
            <a
                v-for="(item, index) in works"
                :key="item.id"
                class="m-vote-item"
                :href="`${__Root}community/${item.content}`"
                target="_blank"
                rel="noopener"
                :class="{ falling: item.settled }"
                :style="{ animationDelay: `${index * 0.1}s` }"
                @animationend.self="item.settled = true"
            >
                <span class="u-top" :style="{ aspectRatio: `100 / ${item.ropeLength + 124}` }"></span>
                <span class="u-vote"><span class="u-title">{{ item.title }}</span></span>
                <span class="u-bottom"></span>
            </a>
        </div>
        <div v-else class="u-null">
            <img :src="data.nullImg" alt="页面尚未开放，敬请期待" />
        </div>
    </div>
</template>
