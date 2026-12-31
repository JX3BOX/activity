const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const babel = require("@babel/core");

const { code } = babel.transformFileSync(require.resolve("../src/pages/event/birthday/birthday7/rewards"), {
    babelrc: false,
    configFile: false,
    plugins: ["@babel/plugin-transform-modules-commonjs"],
});
const key = "jx3box-birthday-7";
const receipt = { event_id: 36, trigger_status: 1, event_reward_count: 20 };
const parts = ["avatar", "atcard", "homebg", "sidebar", "calendar", "comment"].map((type) => ({ type, val: key }));
const reply = (data) => ({ data: { code: 0, data } });

function setup(overrides = {}) {
    const profile = { uid: 7 };
    const calls = { history: 0, trigger: 0 };
    const service = {
        getBirthdayCardHistory: () => {
            calls.history++;
            return reply({ list: [receipt] });
        },
        getFestivalSettings: () => reply([{ key: "festival_enable", val: "1" }, { key: "festival_id", val: "36" }]),
        triggerBirthdayCard: (id) => {
            assert.equal(id, 36);
            calls.trigger++;
            return reply({ points: 20 });
        },
        getBirthdayMedals: () => reply([{ medal: key }]),
        getBirthdayHonors: () => reply([{ honor_id: "52" }]),
        getBirthdayDecorations: () => reply(parts),
        ...overrides,
    };
    const exports = {};
    vm.runInNewContext(code, {
        exports,
        require(name) {
            if (name === "@/service/event/birthday") return service;
            if (name === "@jx3box/jx3box-common/js/user") return { getInfo: () => profile, isSuperAdmin: () => false };
            throw new Error(name);
        },
    });
    return { claim: exports.createCardClaim(), calls, profile, service };
}

test("已有积分流水只核对资产到账，头像框和五个主题部位分别判断，补发后可重新核对", async () => {
    const { claim, calls, service } = setup({ getBirthdayDecorations: () => reply([]) });
    assert.deepEqual({ ...(await claim()).owned }, { 1: true, 2: true, 3: false, 4: false });
    service.getBirthdayDecorations = () => reply([...parts.slice(0, -1), { type: "comment", val: "other" }]);
    assert.deepEqual({ ...(await claim()).owned }, { 1: true, 2: true, 3: true, 4: false });
    service.getBirthdayDecorations = () => reply(parts);
    assert.deepEqual({ ...(await claim()).owned }, { 1: true, 2: true, 3: true, 4: true });
    assert.deepEqual(calls, { history: 1, trigger: 0 });
});

test("首次进入乐园时结算和一键领取共用请求，切换账户后重新查流水", async () => {
    const { claim, calls, profile } = setup({ getBirthdayCardHistory: () => reply({ list: [] }) });
    const request = claim();
    assert.equal(claim(), request);
    assert.equal((await request).owned[4], true);
    await claim();
    assert.equal(calls.trigger, 1);
    profile.uid++;
    await claim();
    assert.equal(calls.trigger, 2);
});

test("接口不可用时仅标记该类资产无法核实，商品发放异常会提示", async () => {
    const { claim } = setup({
        getBirthdayCardHistory: () => reply({ list: null }),
        triggerBirthdayCard: () => reply({ points: 20, goods_pending: true }),
        getBirthdayDecorations: () => Promise.reject(new Error("timeout")),
    });
    const { owned, warning } = await claim();
    assert.deepEqual({ ...owned }, { 1: true, 2: true, 3: null, 4: null });
    assert.match(warning, /补发/);
});

test("首页抢先完成后按流水核对，未中奖或活动切换时不显示成功", async () => {
    let attempt = 0;
    const raced = setup({
        getBirthdayCardHistory: () => reply({ list: attempt++ ? [receipt] : [] }),
        triggerBirthdayCard: () => Promise.reject({ data: { code: 60004 } }),
    });
    assert.equal((await raced.claim()).owned[3], true);
    const empty = setup({ getBirthdayCardHistory: () => reply({ list: [{ ...receipt, event_reward_count: 0 }] }) });
    assert.match((await empty.claim()).message, /未获得/);
    const other = setup({
        getBirthdayCardHistory: () => reply({ list: [] }),
        getFestivalSettings: () => reply([{ key: "festival_enable", val: 1 }, { key: "festival_id", val: 37 }]),
    });
    assert.match((await other.claim()).message, /未开放/);
    assert.equal(other.calls.trigger, 0);
});

test("提前中奖已有勋章，正常领取补齐称号，连续点击不重发积分或称号", async () => {
    let issued = false;
    let attempts = 0;
    const { claim, calls } = setup({
        getBirthdayHonors: () => reply(issued ? [{ honor_id: 52 }] : [{ honor_id: 35 }]),
        claimBirthdayBadges: (id) => {
            assert.equal(id, 36);
            attempts++;
            issued = true;
            return reply({ issued_count: 1 });
        },
    });
    const first = claim();
    assert.equal(claim(), first);
    assert.deepEqual({ ...(await first).owned }, { 1: true, 2: true, 3: true, 4: true });
    assert.equal((await claim()).owned[2], true);
    assert.equal(attempts, 1);
    assert.deepEqual(calls, { history: 1, trigger: 0 });
});

test("补领后实际仍缺勋章不能标记成功，下一次可以重试，超时后按真实记录确认", async () => {
    let attempts = 0;
    const { claim, calls } = setup({
        getBirthdayMedals: () => reply(attempts === 2 ? [{ medal: key }] : []),
        claimBirthdayBadges: async () => {
            attempts++;
            if (attempts === 2) throw new Error("timeout");
            return reply({ issued_count: 0 });
        },
    });
    assert.equal((await claim()).owned[1], false);
    assert.equal((await claim()).owned[1], true);
    assert.equal(attempts, 2);
    assert.equal(calls.trigger, 0);
});

test("称号查询失败和查询中切换账号均不发起补领", async () => {
    let attempts = 0;
    const { claim, service, profile } = setup({
        getBirthdayHonors: () => Promise.reject(new Error("timeout")),
        claimBirthdayBadges: () => attempts++,
    });
    assert.equal((await claim()).owned[2], undefined);
    service.getBirthdayHonors = () => {
        profile.uid++;
        return reply([]);
    };
    assert.match((await claim()).message, /无法确认/);
    assert.equal(attempts, 0);
});
