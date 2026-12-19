# 七周年领奖配置

在 [OS 活动配置](https://www.jx3box.com/os/#/dev/event/config) 维护「魔盒七周年」，活动标识用 `jx3box-birthday-7`。勋章和装扮接口按这个标识查找活动，开放范围从开始日期当天零点到结束日期当天结束。这里的「需要购买 ID」「赠送实物 IDs」只用于购买赠品流程。

七周年允许登录后直接领取。游戏结算也会尝试领取对应奖励，前两款游戏失利时同样适用。[活动任务](https://www.jx3box.com/os/#/dev/event/activity-task) 目前只支持按通识已读篇数判定，不适用于这四款游戏。

| 游戏 | OS 入口 | 配置要点 |
| --- | --- | --- |
| 打本梆梆锤 | [勋章管理](https://www.jx3box.com/os/#/design/theme/medal) | 启用个人勋章，标识为 `jx3box-birthday-7`，发布同名图片。 |
| 矿跑冲冲鸭 | [称号管理](https://www.jx3box.com/os/#/design/theme/honor) | 创建称号并记下数字 ID。按下文绑定贺卡。 |
| 萌宠连连看 | [相框管理](https://www.jx3box.com/os/#/design/theme/avatar-frame) | 公开标识为 `jx3box-birthday-7` 的相框，同时发布同名图片。 |
| 美人拼拼图 | [主题管理](https://www.jx3box.com/os/#/design/theme/decoration) | 套装标识为 `jx3box-birthday-7`。发布 `atcard`、`homebg`、`sidebar`、`calendar`、`comment` 后构建主题，核对 [主题索引](https://cdn.jx3box.com/design/skin/index.json)。 |

## 称号发放

现有贺卡接口会同时发放积分或盒币，并受中奖概率、奖池和独立活动时间限制。即使填 100，也不能保证每位用户首次触发都中奖。确认接受这些条件后再启用。

1. 在 [节日贺卡](https://www.jx3box.com/os/#/dev/event/festival) 建立专用贺卡，活动别名填 `jx3box-birthday-7`。奖励称号只填一个称号 ID，奖励勋章、装扮奖励留空，避免单领称号时一并发出其他奖品。
2. 单独设置贺卡起止时间，结束时间精确到秒。设置发放类型、中奖概率和奖池，中奖范围须有正权重，每档奖励值均须大于零。保存并记下贺卡 ID。
3. 在 [全局配置](https://www.jx3box.com/os/#/dev/system/config) 增加输入框设置 `birthday7_honor_event_id`，值填上一步的**贺卡 ID**。此设置仅供七周年页面使用，留空则不触发。无需更改首页的 `festival_id`。

## 验收

用测试账号分别验证单领、结算、一键领取和移动端领取并返回。刷新后对照个人中心的持有记录，主题五件齐全才算领完。若某项未开放，其他已配置的奖品应可单独到账。若提示已有领取记录但未查到奖励，请核对该账号的领取流水和持有记录，避免重复触发贺卡。
