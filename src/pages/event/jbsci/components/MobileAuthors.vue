<script setup>
import { computed } from "vue";
import UserAvatar from "@/components/event/avatar.vue";
import { useUsers } from "../useUsers";

const props = defineProps({ directory: { type: Object, required: true } });
const ids = computed(() => [...props.directory.special, ...props.directory.members]);
const { users, failed, loading, retry } = useUsers(ids);
const groups = computed(() => [
    { title: "特约作者", special: true, ids: props.directory.special },
    { title: "签约作者", special: false, ids: props.directory.members },
]);
</script>

<template>
    <div class="journal-authors">
        <template v-for="group in groups" :key="group.title">
            <section v-if="group.ids.length" :class="{ special: group.special }">
                <h2>{{ group.title }} <img src="@/assets/img/event/jbsci.svg" svg-inline /> 名录</h2>
                <div class="author-grid">
                    <a v-for="id in group.ids" :key="id" :href="'/author/' + id">
                        <UserAvatar :src="users[id]?.user_avatar" :size="group.special ? 96 : 72" />
                        <span>{{ users[id]?.display_name || (loading ? "…" : "UID " + id) }}</span>
                    </a>
                </div>
            </section>
        </template>
        <button v-if="failed" type="button" class="journal-status" @click="retry">作者信息加载失败，点击重试</button>
        <p v-if="!ids.length" class="journal-status">本年度暂无作者</p>
    </div>
</template>
