import User from "@jx3box/jx3box-common/js/user";
import {
    getBirthdayCardHistory,
    getFestivalSettings,
    triggerBirthdayCard,
    claimBirthdayBadges,
    getBirthdayMedals,
    getBirthdayHonors,
    getBirthdayDecorations,
} from "@/service/event/birthday";

// 对应 UC 的节日贺卡 36。首页切换到其他节日后，乐园不能触发其他贺卡。
const cardId = 36;
const key = "jx3box-birthday-7";
const honorId = 52;
const themeParts = ["atcard", "homebg", "sidebar", "calendar", "comment"];
const unknown = "暂时无法确认贺卡领取情况，请稍后重试";
const noReward = "本次未获得贺卡奖励";

async function findReceipt() {
    const { data } = await getBirthdayCardHistory();
    if (data.code !== 0) throw new Error(unknown);
    const records = data.data?.list;
    if (records == null) return null;
    if (!Array.isArray(records)) throw new Error(unknown);
    return records.find((item) => Number(item.event_id) === cardId && Number(item.trigger_status) === 1);
}

async function claimCard() {
    // 首页在创建 iframe 前已发奖，查看收藏后再进乐园也只需要核对流水。
    const record = await findReceipt();
    if (record) return record.event_reward_count > 0 ? {} : { message: noReward };

    // 直接进入乐园的用户，首次领奖或游戏结算时才需要触发同一张贺卡。
    const { data } = await getFestivalSettings();
    const config = Object.fromEntries(data.data.map(({ key, val }) => [key, Number(val)]));
    const enabled = config.festival_enable || (config.festival_test && User.isSuperAdmin());
    if (!enabled || config.festival_id !== cardId) return { message: "七周年贺卡暂未开放领取" };

    let response;
    try {
        response = await triggerBirthdayCard(cardId);
    } catch (error) {
        const failure = error?.response?.data || error?.data;
        // 首页或其他标签页可能已在查询和触发之间完成发放。超时后同样先核对流水。
        if (failure?.code && Number(failure.code) !== 60004) return { message: failure.msg || unknown };
        const receipt = await findReceipt();
        return receipt?.event_reward_count > 0 ? {} : { message: unknown };
    }
    const { data: reward } = response.data;
    if (response.data.code !== 0 || !reward) return { message: unknown };
    if (reward.reason || !(reward.points > 0 || reward.boxcoin > 0)) return { message: noReward };
    return reward.goods_pending ? { warning: "部分贺卡商品尚未到账，请联系管理员补发" } : {};
}

async function readList(request) {
    try {
        const { data } = await request();
        const rows = data.data?.list ?? data.data;
        if (data.code === 0 && Array.isArray(rows)) return rows;
    } catch {
        // 资产接口彼此独立，单项查询失败不能覆盖其他已确认到账的奖励。
    }
    return null;
}

async function readBadges() {
    const [medals, honors] = await Promise.all([readList(getBirthdayMedals), readList(getBirthdayHonors)]);
    return {
        1: medals?.some((row) => row.medal === key),
        2: honors?.some((row) => Number(row.honor_id) === honorId),
    };
}

async function checkOwnership(current) {
    const [badges, decorations] = await Promise.all([readBadges(), readList(() => getBirthdayDecorations(key))]);
    // 中奖后可能才追加了称号或勋章。只有查到明确缺项才补领，接口超时也要复查实际持有。
    if (current() && (badges[1] === false || badges[2] === false)) {
        try {
            await claimBirthdayBadges(cardId);
        } catch {
            // 补领可能已提交，最终以个人中心记录为准。
        }
        if (current()) {
            const latest = await readBadges();
            for (const id of [1, 2]) {
                if (badges[id] !== true) badges[id] = latest[id];
            }
        }
    }
    const parts = new Set(decorations?.filter((row) => row.val === key).map((row) => row.type));
    return {
        ...badges,
        3: decorations && parts.has("avatar"),
        4: decorations && themeParts.every((part) => parts.has(part)),
    };
}

// 同一次结算和点击共用请求。流水成功后只复查资产，不重复触发贺卡。
export function createCardClaim() {
    let pending;
    let owner;
    let received = false;
    return function ensureCard() {
        const uid = User.getInfo()?.uid;
        if (!uid) return Promise.resolve({ message: "请登录后领取" });
        if (pending && owner === uid) return pending;
        if (uid !== owner) received = false;
        owner = uid;
        const current = () => pending === request && User.getInfo()?.uid === uid;
        const request = (received ? Promise.resolve({}) : claimCard())
            .then(async ({ message, warning }) => {
                if (!current()) return { message: unknown };
                if (message) return { message };
                received = true;
                const owned = await checkOwnership(current);
                return current() ? { owned, warning } : { message: unknown };
            })
            .catch(() => ({ message: unknown }))
            .finally(() => {
                if (pending === request) pending = null;
            });
        pending = request;
        return pending;
    };
}
