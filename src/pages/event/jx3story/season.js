import { computed, inject, provide, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useNow } from "@vueuse/core";
import { getMenu } from "@jx3box/jx3box-common/js/system";
import { getProgramDetail } from "@/service/event/vote";

const seasonKey = Symbol("jx3story");
const editions = ["2026", "2025", "2024"];

// The voting API returns Beijing time without an offset, or an ISO timestamp.
function voteTime(value) {
    if (!value) return NaN;
    const timestamp = String(value).replace(" ", "T");
    return Date.parse(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?$/.test(timestamp) ? timestamp + "+08:00" : timestamp);
}

export function provideStorySeason() {
    const route = useRoute();
    const year = computed(() => editions.includes(route.query.year) ? route.query.year : editions[0]);
    const menus = ref([]);
    const loading = ref(true);
    const season = computed(() => menus.value.find((item) => String(item.year) === year.value));
    const program = ref(null);
    const programLoading = ref(false);
    const now = useNow({ interval: 1000 });
    const startsAt = computed(() => voteTime(program.value?.start_at));
    const endsAt = computed(() => voteTime(program.value?.end_at));
    const isUpcoming = computed(() => now.value.getTime() < startsAt.value);
    const isVoting = computed(() => Number.isFinite(endsAt.value)
        ? now.value.getTime() < endsAt.value
        : year.value === editions[0]);

    getMenu("jx3story_data")
        .then((items) => { menus.value = items; })
        .catch(() => { menus.value = []; })
        .finally(() => { loading.value = false; });

    watch(() => season.value?.vote_id, async (id, _, onCleanup) => {
        let current = true;
        onCleanup(() => { current = false; });
        program.value = null;
        programLoading.value = Boolean(id);
        if (!id) return;
        try {
            const { data } = await getProgramDetail(id);
            if (current) program.value = data.data;
        } catch {
            if (current) program.value = null;
        } finally {
            if (current) programLoading.value = false;
        }
    }, { immediate: true });

    function recordVote(id) {
        const voted = program.value?.vote_items?.find((item) => item.id === id);
        if (voted) voted.amount = Number(voted.amount) + 1;
    }

    provide(seasonKey, { year, years: editions, season, isVoting, isUpcoming, startsAt, endsAt, loading, program, programLoading, recordVote });
}

export function useStorySeason() {
    return inject(seasonKey);
}
