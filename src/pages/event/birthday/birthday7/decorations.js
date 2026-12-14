import { decorationCheck, decorationReceive } from "@/service/event/birthday";

const key = "jx3box-birthday-7";
const theme = ["atcard", "homebg", "sidebar", "calendar", "comment"];
const types = [...theme, "avatar"];

export const decorationRewards = { 3: ["avatar"], 4: theme };

export async function checkDecorations() {
    const response = await decorationCheck({ key, type: types.join(",") }, { mute: true });
    const owned = response.data.data;
    if (!Array.isArray(owned)) throw new Error("暂时无法查询装扮领取状态，请稍后重试");
    return owned;
}

export async function claimDecorations(rewards, owned) {
    const missing = types.filter((type) =>
        !owned.includes(type) && rewards.some((reward) => decorationRewards[reward]?.includes(type))
    );
    if (!missing.length) return false;
    try {
        await decorationReceive({ key, type: missing.join(",") }, { mute: true });
        return true;
    } catch (error) {
        const data = error?.response?.data || error?.data;
        // 另一页面可能在检查之后已领完本次请求的全部装扮。
        if (Number(data?.code) === 20025) return false;
        throw error;
    }
}
