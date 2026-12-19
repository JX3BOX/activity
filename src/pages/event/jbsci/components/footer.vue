<script setup>
import { computed, reactive, shallowRef } from "vue";
import { getBreadcrumb } from "@/service/event/topic";

const props = defineProps({ inline: Boolean });
const entries = reactive([
    { label: "ABOUT JBSCI", name: "关于JBSCI", key: "event_jbsci_about" },
    { label: "PROCESS", name: "特约/入选", key: "event_jbsci_author" },
]);
const active = shallowRef(0);
const visible = shallowRef(false);
const current = computed(() => entries[active.value]);

async function open(index) {
    active.value = index;
    visible.value = !props.inline;
    const entry = entries[index];
    if (entry.content || entry.loading) return;
    entry.loading = true;
    try {
        entry.content = await getBreadcrumb(entry.key);
    } catch {
        entry.content = "";
    } finally {
        entry.loading = false;
    }
}

if (props.inline) open(0);
</script>

<template>
    <div v-if="inline" class="jbsci-about">
        <div class="about-tabs">
            <button
                v-for="(entry, i) in entries"
                :key="entry.key"
                type="button"
                :aria-pressed="i === active"
                @click="open(i)"
            >
                {{ entry.name }}
            </button>
        </div>
        <div v-if="current.content" class="jbsci-description" v-html="current.content"></div>
        <p v-else-if="current.loading">加载中…</p>
        <button v-else type="button" @click="open(active)">内容加载失败，点击重试</button>
    </div>
    <footer v-else class="m-footer" :class="{ index: !$route.query.tab || $route.query.tab === 'index' }">
        <div class="wp">
            <button v-for="(entry, i) in entries" :key="entry.key" class="u-item" type="button" @click="open(i)">
                <span class="u-label">{{ entry.label }}</span>
                <span>{{ entry.name }}</span>
            </button>
        </div>
        <el-dialog
            v-model="visible"
            class="m-jbsci-dialog"
            width="840px"
            :title="current.name"
            align-center
            destroy-on-close
        >
            <template #header>
                <div class="dialog-title">
                    <span class="u-label">{{ current.label }}</span>
                    <span>{{ current.name }}</span>
                </div>
            </template>
            <div v-if="current.content" class="jbsci-description" v-html="current.content"></div>
            <p v-else-if="current.loading">加载中…</p>
            <button v-else type="button" @click="open(active)">内容加载失败，点击重试</button>
        </el-dialog>
    </footer>
</template>

<style lang="less">
.m-footer {
    .flex;
    .h(70px);
    border-top: 1px solid rgba(0, 0, 0, 0.1);
    align-items: center;
    &.index .wp {
        .w(100%);
    }
    .wp {
        .auto(x);
        .flex;
        gap: 20px;
        align-items: center;
    }
    .u-item {
        .flex;
        .pointer;
        .fz(10px);
        justify-content: center;
        min-height: 44px;
        color: #ba9624;
        flex-direction: column;
        align-items: flex-start;
        .u-label {
            .fz(13px);
            color: #666;
        }
        &:hover .u-label,
        &:focus-visible .u-label {
            color: #997508;
            text-decoration: underline;
        }
    }
}
.jbsci-description {
    white-space: pre-line;
    overflow-wrap: anywhere;
    line-height: 1.8;
    a {
        color: #997508;
        text-decoration: underline;
    }
}
.m-jbsci-dialog {
    max-width: calc(100vw - 32px);
    .dialog-title {
        .flex;
        .fz(24px);
        padding-top: 20px;
        color: #000;
        flex-direction: column;
        align-items: center;
        .u-label {
            .fz(20px);
            color: #ba9624;
        }
    }
    .jbsci-description {
        .auto(x);
        .scrollbar;
        max-width: 760px;
        overflow: auto;
        max-height: 55vh;
        font-size: 14px;
    }
}
</style>
