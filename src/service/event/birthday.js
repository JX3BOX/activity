import { $cms, $pay, $next } from "@jx3box/jx3box-common/js/api";
import axios from "axios";
import { __cdn } from "@/utils/config";

// 检查用户是否拥有该勋章
function medalCheck(params) {
    return $cms().get("/api/cms/user/medal/check", {
        params,
    });
}

// 领取生日勋章
function medalReceive(data, options) {
    return $cms(options).post("/api/cms/user/medal/receive", data);
}

// 领取流水和实际持有的物品可能不同，七周年按个人中心的持有列表确认到账。
export function getMyMedals() {
    return $cms({ mute: true }).get("/api/cms/user/medal");
}

export function getMyDecorations(val) {
    return $cms({ mute: true }).get("/api/cms/user/decoration", { params: { val } });
}

export function getMedalCatalog() {
    return $cms({ mute: true }).get("/api/cms/config/medal", { params: { type: "user", _no_page: 1 } });
}

export function getAvatarCatalog() {
    return $cms({ mute: true }).get("/api/cms/config/avatar");
}

export function getSkinCatalog() {
    return axios.get(__cdn + "design/skin/index.json");
}

export function getHonorCatalog() {
    return $cms({ mute: true }).get("/api/cms/config/honor", { params: { _no_page: 1 } });
}

export function getMyHonors() {
    return $cms({ mute: true }).get("/api/cms/user/honor", { params: { _no_page: 1 } });
}

export function getBirthdayCardSetting(key) {
    return $cms({ mute: true }).get("/api/cms/config", { params: { key } });
}

export function getBirthdayCard(id) {
    return $pay({ mute: true }).get(`/api/event/${id}/info`);
}

export function triggerBirthdayCard(id) {
    return $pay({ mute: true }).get(`/api/event/${id}/trigger`);
}

// 检查用户是否拥有某装扮
function decorationCheck(params, options) {
    return $cms(options).get("/api/cms/user/decoration/check", {
        params,
    });
}

// 领取某个装扮
function decorationReceive(data, options) {
    return $cms(options).post("/api/cms/user/decoration/receive", data);
}

// 领取会员
function receiveVip(params) {
    return $cms().get("/api/cms/user/vip/receive", {
        params,
    });
}

// 获取签约作者列表
function superAuthor(params) {
    return $cms().get("/api/cms/user/list/super_author", {
        params,
    });
}
// 获取用户信息
function getMyInfo() {
    return $cms().get(`/api/cms/user/my/info`, {
        params: {
            __no_cache: 1,
        },
    });
}
// ------------------------------------------------------------
// 获取地址列表
function getAddress(params) {
    return $pay().get(`/api/mall/ship-address`, { params });
}
// 添加地址
function addAddress(data) {
    return $pay().post(`/api/mall/ship-address`, data);
}
// -------------------------------------------------
// 同步年费会员福利可领取的次数
function mallGoodsAwardChanceSync(id, data) {
    return $pay().post(`/api/jx3box/event/${id}/pay-order-award/mall-goods-award/chance/sync`, data);
}
// 获取用户可以进行领取的年费会员福利列表
function mallGoodsAwardChanceList(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/pay-order-award/mall-goods-award/chance/list`, { params });
}
// 领取年费会员福利
function mallGoodsAwardApply(id, recordId, data) {
    return $pay().post(`/api/jx3box/event/${id}/pay-order-award/mall-goods-award/award/${recordId}/apply`, data);
}
// 积分兑换会员
function pointsExchangeVip(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/points-exchange-vip`, { params });
}
// 积分兑换会员-已领取次数
function pointsExchangeVipChance(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/points-exchange-vip/chance`, { params });
}
// 活跃会员已领取VIP次数
function activityUserApplyVipChance(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/activity-user/apply-vip/chance`, { params });
}
// 活跃会员领取VIP
function activityUserApplyVipApplyVip(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/activity-user/apply-vip`, { params });
}
// 老用户已领取VIP次数
function oldUserApplyVipChance(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/old-user/apply-vip/chance`, { params });
}
// 老用户领取VIP
function oldUserApplyVip(id, params) {
    return $pay().get(`/api/jx3box/event/${id}/old-user/apply-vip`, { params });
}
// -------------------------------------------------
// 获取周年福利商品详情
function eventRecordItem(id, params) {
    return $next().get(`/api/next2/event-record/item/${id}`, { params });
}

// 获取周年赠礼次数
function getEventGiftRecord(id) {
    return $pay().get(`/api/jx3box/event/${id}/pay-order-award/mall-goods-award/chance/list`, {
        params: {
            got: 0,
        },
    });
}

export {
    medalCheck,
    medalReceive,
    superAuthor,
    decorationCheck,
    decorationReceive,
    addAddress,
    getAddress,
    getMyInfo,
    pointsExchangeVip,
    activityUserApplyVipChance,
    activityUserApplyVipApplyVip,
    oldUserApplyVipChance,
    oldUserApplyVip,
    eventRecordItem,
    mallGoodsAwardChanceSync,
    mallGoodsAwardChanceList,
    mallGoodsAwardApply,
    getEventGiftRecord,
    pointsExchangeVipChance,
    receiveVip,
};
