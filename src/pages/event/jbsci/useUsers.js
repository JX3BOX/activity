import { shallowRef, watch } from "vue";
import { chunk, keyBy, uniq } from "lodash";
import { getUsers } from "@/service/event/topic";

export function useUsers(ids) {
    const users = shallowRef({});
    const loading = shallowRef(false);
    const failed = shallowRef(false);
    const retry = shallowRef(0);

    watch(
        [ids, retry],
        async ([list], _, onCleanup) => {
            let cancelled = false;
            onCleanup(() => (cancelled = true));
            failed.value = false;
            const missing = uniq(list.filter((id) => id && !users.value[id]));
            loading.value = !!missing.length;
            try {
                // CMS 批量接口只返回前 50 个 ID，历史年度可能超出此上限。
                for (const batch of chunk(missing, 50)) {
                    const { data } = await getUsers({ list: batch.join(",") });
                    if (cancelled) return;
                    users.value = { ...users.value, ...keyBy(data.data, "ID") };
                }
            } catch {
                if (!cancelled) failed.value = true;
            } finally {
                if (!cancelled) loading.value = false;
            }
        },
        { immediate: true }
    );
    return { users, loading, failed, retry: () => retry.value++ };
}
