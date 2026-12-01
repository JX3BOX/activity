<script setup>
import { showAvatar } from "@jx3box/jx3box-common/js/utils";
import { __Root } from "@/utils/config";

defineProps({
    list: { type: Array, required: true },
    loading: Boolean,
    ended: Boolean,
    upcoming: Boolean,
    emptyImage: { type: String, required: true },
});
defineEmits(["vote"]);

</script>

<template>
    <ol v-if="list.length" class="m-phone-results" :class="{ 'is-ranking': ended }" :aria-label="ended ? '佳作共赏' : '投票鉴赏'">
        <li v-for="(item, index) in list" :key="item.id" class="m-result">
            <span v-if="ended" class="u-rank">{{ index + 1 }}</span>
            <a class="u-work" :href="`${__Root}community/${item.content}`" :title="item.title" target="_blank">{{ item.title }}</a>
            <a v-if="item.user_info" class="u-writer" :href="`${__Root}author/${item.user_info.id}`" :title="item.user_info.display_name" target="_blank">
                <img :src="showAvatar(item.user_info.avatar)" alt="" />
                <span>{{ item.user_info.display_name }}</span>
            </a>
            <span v-if="ended" class="u-count">{{ item.amount }}票</span>
            <button
                v-else
                type="button"
                class="u-vote-button"
                :disabled="upcoming || item.active || item.voting"
                @click="$emit('vote', item)"
            >
                <el-icon v-if="!upcoming && !item.active"><Stamp /></el-icon>{{ upcoming ? "未开始" : item.active ? "已投票" : "投票" }}
            </button>
        </li>
    </ol>
    <div v-else-if="!loading" class="u-null"><img :src="emptyImage" alt="暂无入选作品" /></div>
</template>
