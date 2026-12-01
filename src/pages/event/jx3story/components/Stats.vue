<template>
    <div class="m-stats-content" v-loading="loading">
        <PhoneResults
            v-if="data.isPhone"
            :list="list"
            :loading="loading"
            :ended="data.ended"
            :upcoming="data.upcoming"
            :empty-image="data.nullImg"
            @vote="handleVote"
        />
        <Ballot
            v-else-if="list.length"
            :year="data.year"
            :list="list"
            :ended="data.ended"
            :upcoming="data.upcoming"
            @vote="handleVote"
        />
        <div class="u-null" v-else-if="!loading">
            <img :src="data.nullImg" alt="页面尚未开放，敬请期待" />
        </div>
    </div>
</template>
<script>
import Ballot from "./Ballot.vue";
import PhoneResults from "./PhoneResults.vue";
import { getMyVote, vote } from "@/service/event/vote";
import { shuffle } from "lodash";
import User from "@jx3box/jx3box-common/js/user.js";
export default {
    name: "jx3storyStats",
    components: { Ballot, PhoneResults },
    emits: ["voted"],
    props: {
        data: {
            type: Object,
            required: true,
        },
    },
    data() {
        return {
            loading: false,
            list: [],
            lastVoteTime: 0,
        };
    },
    async created() {
        this.list = shuffle(this.data.program?.vote_items || [])
            .map((item) => ({ ...item }))
            .sort((a, b) => b.amount - a.amount);
        if (User.isLogin() && this.list.length && !this.data.ended) {
            this.loading = true;
            try {
                await this.loadMyVote(this.data.vote_id);
            } finally {
                this.loading = false;
            }
        }
    },
    methods: {
        async loadMyVote(id) {
            const myVote = await getMyVote(id);
            const ids = myVote.data?.data?.list || [];
            const list = ids.map((item) => item.vote_item_id);
            this.list = this.list.map((item) => ({
                ...item,
                active: list.includes(item.id),
            }));
        },
        async handleVote(item) {
            if (this.loading || this.data.ended || item.active || item.voting) return;
            const now = Date.now();
            if (now < this.data.startsAt || now >= this.data.endsAt) return;
            if (!User.isLogin()) {
                User.toLogin();
                return;
            }
            if (now - this.lastVoteTime < 1000) {
                return this.$message({
                    message: "投票速度太快啦！",
                    type: "warning",
                });
            }
            this.lastVoteTime = now;
            item.voting = true;
            try {
                await vote(this.data.vote_id, { vote_id_list: [item.id] }, { mute: true });
                item.active = true;
                item.amount = Number(item.amount) + 1;
                this.$emit("voted", item.id);
                this.$message.success("投票成功");
            } catch (error) {
                this.$message.error(error.response?.data?.msg || error.data?.msg || "投票未成功，请稍后再试");
            } finally {
                item.voting = false;
            }
        },
    },
};
</script>
