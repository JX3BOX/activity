<script setup>
import { computed } from "vue";

const props = defineProps({
    item: { type: Object, required: true },
    rank: { type: Number, required: true },
    href: { type: String, required: true },
});
defineEmits(["vote"]);
const tags = computed(() => (props.item.sub_title || "").split("|").filter(Boolean));
</script>

<template>
    <li class="m-bigbang-card">
        <a :href="href" target="_blank" rel="noopener">
            <div class="m-bigbang-card__meta">
                <div class="m-bigbang-card__tags">
                    <span v-for="(tag, index) in tags" :key="index">{{ tag }}</span>
                </div>
                <span class="m-bigbang-card__count">人气：{{ item.amount }}</span>
            </div>
            <h2>{{ rank }}.{{ item.title }}</h2>
            <p v-if="item.content">{{ item.content }}</p>
        </a>
        <button
            type="button"
            :disabled="item.disabled || item.voting"
            :aria-busy="item.voting"
            @click="$emit('vote', item)"
        >
            {{ item.disabled ? "已投票" : item.voting ? "投票中…" : "喜欢！吃瓜！" }}
        </button>
    </li>
</template>
