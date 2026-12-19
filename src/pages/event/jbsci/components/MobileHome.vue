<script setup>
import { computed } from "vue";
import { ArrowRight, Notebook, User } from "@element-plus/icons-vue";
import { useUsers } from "../useUsers";

const props = defineProps({
    year: String,
    issues: Array,
    slider: Array,
    directory: Object,
    articlesLink: Object,
    authorsLink: Object,
});
const banner = computed(() => {
    const banners = props.slider.filter((item) => item.img && /作者|authors/i.test(item.title + item.link));
    const matched = banners.find(
        (item) => item.title?.includes(props.year) || item.link?.includes("year=" + props.year)
    );
    return matched?.img || banners[banners.length - 1]?.img || props.slider[0]?.img;
});
const articles = computed(() => props.issues.flatMap((issue) => issue.articles));
const contributors = computed(() => new Set(articles.value.map((item) => item.author).filter(Boolean)).size);
const picks = computed(() => articles.value.slice(0, 6));
const { users } = useUsers(computed(() => picks.value.map((item) => item.author)));
</script>

<template>
    <div class="journal-home">
        <RouterLink class="journal-banner" :to="articlesLink">
            <img v-if="banner" :src="banner" alt="" />
            <div>
                <p>ANNUAL SELECTION OF JX3 WRITINGS</p>
                <h2>{{ year }}年度精选</h2>
                <small>{{ articles.length }}篇入选作品 · {{ contributors }}位作者</small>
            </div>
        </RouterLink>
        <div class="journal-stats">
            <RouterLink :to="articlesLink">
                <h2>精选作品</h2>
                <strong>{{ articles.length }}</strong> ARTICLES
                <i><Notebook /></i>
            </RouterLink>
            <RouterLink :to="authorsLink">
                <h2>签约作者</h2>
                <strong>{{ directory.special.length + directory.members.length }}</strong> AUTHORS
                <i><User /></i>
            </RouterLink>
        </div>
        <div class="journal-picks-heading">
            <h2>本期精选</h2>
            <span>EDITOR'S PICK</span>
            <RouterLink :to="articlesLink">全部作品 <ArrowRight /></RouterLink>
        </div>
        <ol class="journal-picks">
            <li v-for="(item, index) in picks" :key="item.id">
                <a :href="item.href">
                    <span class="pick-number">{{ String(index + 1).padStart(2, "0") }}</span>
                    <span class="pick-title">
                        {{ item.headline }}
                        <small>{{ item.title.replace("\n", " ") }}</small>
                    </span>
                    <span class="pick-author">
                        {{ users[item.author]?.display_name }}
                        <small v-if="item.skillName">
                            <img v-if="item.skillIcon" :src="item.skillIcon" alt="" />{{ item.skillName }}
                        </small>
                    </span>
                </a>
            </li>
        </ol>
    </div>
</template>
