import { groupBy, keyBy, mapValues, partition, sortBy, uniq } from "lodash";
import xf from "@jx3box/jx3box-data/data/xf/xf.json";
import { __cdn } from "@/utils/config";

function formatArticle(item, year, covers) {
    const type = item.link?.split("/")[0];
    const [headline, summary] = (item.desc || "").split("|");
    const school = item.bgcolor && Object.keys(covers).find((key) => key.includes(item.bgcolor));
    const skill = item.color && Object.keys(xf).find((key) => key.includes(item.color));
    return {
        ...item,
        type,
        href: "/" + item.link,
        headline: headline || item.title,
        summary,
        title: (item.title || "JBSCI").replace(/\|/g, "\n"),
        cover: item.img || covers[year <= 2023 ? type : school]?.img || covers["通用"]?.img,
        skillName: xf[skill]?.name || item.color,
        skillIcon: skill && __cdn + "design/vector/mount/" + xf[skill].id + ".svg",
        skillLink: skill && "/bps/?subtype=" + skill,
    };
}

export function buildJournal(data) {
    const [articles, settings] = partition(data, (item) => /^\d{4}SCI$/.test(item.subtype));
    const {
        slider = [],
        authors = [],
        year_groups: groups = [],
        cover = [],
        season = [],
    } = groupBy(sortBy(settings, "power"), "subtype");
    const covers = mapValues(groupBy(cover, "icon"), (rows) => keyBy(rows, "title"));
    const seasons = mapValues(groupBy(season, "icon"), (rows) => keyBy(rows, "power"));
    const years = groupBy(articles, (item) => item.subtype.slice(0, 4));
    const issues = mapValues(years, (rows, year) => {
        // 早期期刊按栏目选封面，2024 年起使用门派封面。
        const images = covers[year] || covers[year <= 2023 ? 2023 : 2024] || {};
        return Object.entries(groupBy(rows, "icon")).map(([number, items]) => ({
            title: "JBSCI " + year,
            ...seasons[year]?.[number],
            number,
            articles: items.map((item) => formatArticle(item, year, images)),
        }));
    });

    const invited = groupBy(authors, "icon");
    const signed = keyBy(groups, "title");
    const directories = {};
    for (const year of uniq([...Object.keys(signed), ...Object.keys(invited)])) {
        const special = uniq((invited[year] || []).map((item) => String(item.author)).filter(Number));
        const members = uniq(
            (signed[year]?.desc || "")
                .split(",")
                .map((id) => id.trim())
                .filter(Number)
        );
        directories[year] = { special, members: members.filter((id) => !special.includes(id)) };
    }
    return { issues, directories, slider, authors, groups };
}
