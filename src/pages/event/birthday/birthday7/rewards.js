import User from "@jx3box/jx3box-common/js/user";
import { getBirthdayCardHistory, getFestivalSettings, triggerBirthdayCard } from "@/service/event/birthday";

// 对应 UC 的节日贺卡 36。首页切换到其他节日后，乐园不能触发其他贺卡。
const cardId = 36;
const unknown = "暂时无法确认贺卡领取情况，请稍后重试";
const noReward = "本次未获得贺卡奖励";

async function findReceipt() {
    const { data } = await getBirthdayCardHistory();
    const records = data.data?.list;
    if (records == null && data.code === 0) return null;
    if (!Array.isArray(records)) throw new Error(unknown);
    return records.find((item) => Number(item.event_id) === cardId && Number(item.trigger_status) === 1);
}

async function claimCard() {
    // 首页在创建 iframe 前已发奖，查看收藏后再进乐园也只需要核对流水。
    const record = await findReceipt();
    if (record) return record.event_reward_count > 0 ? "" : noReward;

    // 直接进入乐园的用户，首次领奖或游戏结算时才需要触发同一张贺卡。
    const { data } = await getFestivalSettings();
    const config = Object.fromEntries(data.data.map(({ key, val }) => [key, Number(val)]));
    const enabled = config.festival_enable || (config.festival_test && User.isSuperAdmin());
    if (!enabled || config.festival_id !== cardId) return "七周年贺卡暂未开放领取";

    let response;
    try {
        response = await triggerBirthdayCard(cardId);
    } catch (error) {
        const failure = error?.response?.data || error?.data;
        // 首页或其他标签页可能已在查询和触发之间完成发放。超时后同样先核对流水。
        if (failure?.code && Number(failure.code) !== 60004) return failure.msg || unknown;
        const receipt = await findReceipt();
        return receipt?.event_reward_count > 0 ? "" : unknown;
    }
    const { data: reward, msg } = response.data;
    if (!reward) return unknown;
    if (reward.reason || !(reward.points > 0 || reward.boxcoin > 0)) return noReward;
    if (msg && !/^success$/i.test(msg)) return "部分贺卡奖励发放异常，请在个人中心核对";
    return "";
}

// 同一账号的结算、单领和一键领取共享一次请求。失败后允许重新核对。
export function createCardClaim() {
    let pending;
    let owner;
    return function ensureCard() {
        const uid = User.getInfo()?.uid;
        if (!uid) return Promise.resolve("请登录后领取");
        if (pending && owner === uid) return pending;
        owner = uid;
        pending = claimCard()
            .catch(() => unknown)
            .then((message) => {
                if (message && owner === uid) pending = null;
                return message;
            });
        return pending;
    };
}
