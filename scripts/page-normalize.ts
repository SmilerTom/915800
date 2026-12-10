// 判断“页面内容有没有变”时共用的规则：scripts/search-ping.ts（决定通知搜索引擎哪些网址）
// 和 scripts/prerender.ts（决定网站地图里每个网址的修改日期）都用它，保证两边对“变了”的看法一致。
// 这个文件不要 import 别的模块。

/** 去掉每次构建都会变、但和页面内容无关的部分 */
export const normalize = (html: string) =>
  html
    // 带哈希的资源文件名（/assets/index-xxxx.js）：改一行代码所有页面的这个名字都会变
    .replace(/\/assets\/[\w.-]+?-[\w-]{8}\.(js|css)/g, '/assets/X.$1')
    // 顶部跑马灯定时就换一批新闻，不算页面内容变化
    .replace(/<!--news-->[\s\S]*?<!--\/news-->/g, '')
    .replace(/\s+/g, ' ')
    .trim()
