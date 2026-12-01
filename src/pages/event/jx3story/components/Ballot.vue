<script setup>
import { showAvatar } from "@jx3box/jx3box-common/js/utils";
import { __Root } from "@/utils/config";

defineProps({
    year: { type: String, required: true },
    list: { type: Array, required: true },
    ended: Boolean,
    upcoming: Boolean,
});
defineEmits(["vote"]);
</script>

<template>
    <section class="m-ballot">
        <h1 class="m-ballot-heading">{{ year }}年茶馆风月录作品投票</h1>
        <table class="m-ballot-table">
            <thead>
                <tr>
                    <th scope="col">序号</th>
                    <th scope="col">入选作品</th>
                    <th scope="col">作者</th>
                    <th scope="col">当前票数</th>
                    <th scope="col">投票</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="(item, index) in list" :key="item.id">
                    <td>{{ index + 1 }}</td>
                    <td class="u-work">
                        <a :href="`${__Root}community/${item.content}`" target="_blank">《{{ item.title }}》</a>
                    </td>
                    <td>
                        <a v-if="item.user_info" class="u-author" :href="`${__Root}author/${item.user_info.id}`" target="_blank">
                            <img :src="showAvatar(item.user_info.avatar)" alt="" />
                            {{ item.user_info.display_name }}
                        </a>
                    </td>
                    <td class="u-count">{{ item.amount }}票</td>
                    <td>
                        <button
                            type="button"
                            class="u-ballot-button"
                            :disabled="ended || upcoming || item.active || item.voting"
                            @click="$emit('vote', item)"
                        >
                            <el-icon v-if="!ended && !upcoming && !item.active"><Stamp /></el-icon>
                            {{ ended ? "已结束" : upcoming ? "未开始" : item.active ? "已投票" : "投票" }}
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>
</template>
