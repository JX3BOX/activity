import {
    getMyMedals,
    getMyHonors,
    getMyDecorations,
    getMedalCatalog,
    getHonorCatalog,
    getAvatarCatalog,
    getSkinCatalog,
    getBirthdayCardSetting,
    getBirthdayCard,
    triggerBirthdayCard,
    medalReceive,
    decorationReceive,
} from "@/service/event/birthday";

const key = "jx3box-birthday-7";
const theme = ["atcard", "homebg", "sidebar", "calendar", "comment"];
const decorationParts = { 3: ["avatar"], 4: theme };
const unavailable = "暂未开放领取";

function list(response) {
    const data = response.data.data;
    if (!Array.isArray(data)) throw new Error("Invalid reward list");
    return data;
}

function errorMessage(error) {
    const data = error?.response?.data || error?.data;
    return data?.msg || data?.message || "暂时无法确认领取状态，请稍后重试";
}

// 领取流水与实际持有可能不同。重复领取、请求超时和贺卡未中奖都要按个人中心的持有列表确认。
async function issue(ids, send, check) {
    let failure;
    let response;
    try {
        response = await send();
    } catch (error) {
        failure = error;
    }
    const owned = await check();
    const code = Number((failure?.response?.data || failure?.data)?.code);
    let message = failure ? errorMessage(failure) : "尚未到账，请稍后再试";
    if ([20024, 20025, 60004].includes(code)) {
        message = "已有领取记录但未查到奖励，请联系管理员";
    } else if (ids.includes(2) && response?.data?.data?.reason) {
        message = "本次贺卡未中奖，活动期间可明天再试";
    }
    const result = {};
    for (const id of ids) {
        result[id] = owned[id] ? { claimed: true, received: !failure } : { message };
    }
    return result;
}

async function syncMedal(claim) {
    const check = async () => ({ 1: list(await getMyMedals()).some((item) => item.medal === key) });
    if ((await check())[1]) return { 1: { claimed: true } };
    if (!claim) return {};
    const medals = list(await getMedalCatalog());
    if (!medals.some((item) => item.name === key && item.type === "user" && item.status === 1)) {
        return { 1: { message: unavailable } };
    }
    return issue([1], () => medalReceive({ medal_name: key }, { mute: true }), check);
}

// 贺卡 ID 与周年活动 ID 分属两个系统，只触发显式绑定的本届称号贺卡。
async function syncHonor(claim) {
    const setting = await getBirthdayCardSetting("birthday7_honor_event_id");
    const id = Number(setting.data.data?.val);
    if (!Number.isSafeInteger(id) || id <= 0) return { 2: { message: unavailable } };
    const card = (await getBirthdayCard(id)).data.data;
    const honorId = card?.award_user_honor?.[0];
    if (
        card?.event_slug !== key ||
        card.award_user_honor?.length !== 1 ||
        !Number.isSafeInteger(honorId) ||
        honorId <= 0 ||
        card.award_user_medal?.length ||
        card.award_good_id?.length
    ) {
        return { 2: { message: unavailable } };
    }
    const check = async () => ({ 2: list(await getMyHonors()).some((item) => Number(item.honor_id) === honorId) });
    if ((await check())[2]) return { 2: { claimed: true } };
    if (!claim) return {};
    // 贺卡发放数为零时服务端不会发放附加称号。
    if (
        !card.boxcoin_range?.some((range) => range.prob > 0) ||
        card.boxcoin_range.some((range) => range.value <= 0 || range.prob < 0) ||
        !list(await getHonorCatalog()).some((item) => item.id === honorId)
    ) {
        return { 2: { message: unavailable } };
    }
    return issue([2], () => triggerBirthdayCard(id), check);
}

async function loadDecorations() {
    const owned = list(await getMyDecorations(key))
        .filter((item) => item.val === key)
        .map((item) => item.type);
    return { 3: owned.includes("avatar"), 4: theme.every((type) => owned.includes(type)), owned };
}

// 装扮接口只校验活动时间，资源未发布也可能写入流水，先检查公开目录。
async function isPublished(id) {
    if (id === 3) return (await getAvatarCatalog()).data.data[key]?.status === 1;
    const skin = (await getSkinCatalog()).data[key];
    return theme.every((type) => skin?.types?.includes(type));
}

async function syncDecorations(ids, claim) {
    const current = await loadDecorations();
    const result = {};
    await Promise.all(
        ids.map(async (id) => {
            if (current[id]) result[id] = { claimed: true };
            else if (claim) {
                try {
                    if (!(await isPublished(id))) result[id] = { message: unavailable };
                } catch (error) {
                    result[id] = { message: errorMessage(error) };
                }
            }
        })
    );
    const pending = ids.filter((id) => !result[id]);
    if (!claim || !pending.length) return result;
    const missing = pending.flatMap((id) => decorationParts[id]).filter((type) => !current.owned.includes(type));
    const send = () => decorationReceive({ key, type: missing.join(",") }, { mute: true });
    try {
        return { ...result, ...(await issue(pending, send, loadDecorations)) };
    } catch (error) {
        for (const id of pending) result[id] = { message: errorMessage(error) };
        return result;
    }
}

// 一键领取分组独立处理，某一组失败时其余奖励仍然可以到账。
export async function syncRewards(ids, { claim = false } = {}) {
    const result = {};
    async function run(group, sync) {
        if (!group.length) return;
        try {
            Object.assign(result, await sync());
        } catch (error) {
            for (const id of group) result[id] = { message: errorMessage(error) };
        }
    }
    const decorations = ids.filter((id) => decorationParts[id]);
    await Promise.all([
        ids.includes(1) && run([1], () => syncMedal(claim)),
        ids.includes(2) && run([2], () => syncHonor(claim)),
        run(decorations, () => syncDecorations(decorations, claim)),
    ]);
    return result;
}
