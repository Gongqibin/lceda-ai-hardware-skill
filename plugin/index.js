import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const SKILL_FILE = new URL('./assets/SKILL.md', import.meta.url);
const ASSET_DIR = fileURLToPath(new URL('./assets/', import.meta.url)).replace(/\\/g, '/');

const SKILL_NAME = 'lceda-schematic-layout';
const DESCRIPTION = '嘉立创EDA专业版原理图排版设计（立创EDA原理图排版设计）：画板/原理图前先输出元器件使用清单和封装清单供用户选择，确认后按参考模板按功能分区重排原理图，绘制模块框与标题，用网络标号重建连接并逐网络校验网表不变。需要 easyeda-api 技能与 EDA 桥接。';
const WHEN_TO_USE = '当用户提出“画某块电路板/原理图”，或说“按这个模板排版”“调整原理图布局”“画分区框/模块标题”“重排最小系统原理图”，或要求把参考图/PDF 的分区方案应用到嘉立创EDA工程时使用。收到画板/原理图请求后先给选型清单，等用户确认后再操作 EDA。';

function stripFrontmatter(raw) {
  const match = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/u.exec(raw);
  return match ? raw.slice(match[0].length).trim() : raw.trim();
}

export const name = 'lceda-schematic-layout';
export const inject = ['skills'];

export function apply(ctx) {
  ctx.skills.register({
    name: SKILL_NAME,
    description: DESCRIPTION,
    whenToUse: WHEN_TO_USE,
    source: 'runtime',
    resourceBase: { kind: 'directory', path: ASSET_DIR },
    content: stripFrontmatter(readFileSync(SKILL_FILE, 'utf8')),
  });
}
