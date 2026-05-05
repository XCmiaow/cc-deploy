---
name: bilibili-learn
description: 从B站视频学习内容。自动读取本地cookie，获取视频信息、字幕（含WBI绕过反爬）、评论等，给出结构化学习笔记。使用场景：用户说"学B站视频"、"看看这个视频讲了什么"、"总结这个视频"等涉及B站内容理解的请求。
---

# Bilibili 视频学习

使用本地 cookie 认证（走 Edge 扩展 + 中转服务器，零自动化特征），调用 Bilibili API 获取视频内容并给出结构化学习笔记。

## 数据来源

- **Cookie 文件**: `~/.claude-cookies.json`（Edge 扩展每小时自动更新）
- **API 基础地址**: `https://api.bilibili.com/x/web-interface/`

## 核心流程

1. 从 `~/.claude-cookies.json` 读取 Bilibili cookie
2. 调用 B站 API 获取视频信息
3. 通过 WBI 签名接口获取字幕 URL（绕过反爬）
4. 下载完整字幕 JSON
5. 输出结构化学习笔记

## Cookie 格式

```
SESSDATA=YOUR_VALUE; bili_jct=YOUR_VALUE; DedeUserID=YOUR_VALUE; buvid3=YOUR_VALUE
```

## API 接口

| 用途 | 接口 |
|------|------|
| 视频基本信息 | `GET /x/web-interface/view?bvid={bvid}` |
| 首页推荐 | `GET /x/web-interface/index/top/rcmd?ps=N` |
| WBI 字幕签名 | `GET /x/player/wbi/v2?bvid={bvid}&cid={cid}` |
| 视频标签 | `GET /x/web-interface/view/detail?bvid={bvid}` |
| 评论（需WBI签名） | `GET /x/v2/comment/wbi/main?type=1&oid={aid}&mode=3&ps=10` |

## 字幕获取（反爬绕过）

1. 先调 `player/wbi/v2`（不是 `player/v2`）拿到带 `auth_key` 的签名 URL
2. 用签名 URL 下载完整字幕 JSON
3. 直接请求 `aisubtitle.hdslb.com` 会返回 403

## 助手脚本

```bash
python3 ~/.claude/skills/bilibili-learn/scripts/bili_learn.py info BVxxxxx
python3 ~/.claude/skills/bilibili-learn/scripts/bili_learn.py subtitle BVxxxxx
python3 ~/.claude/skills/bilibili-learn/scripts/bili_learn.py learn BVxxxxx
python3 ~/.claude/skills/bilibili-learn/scripts/bili_learn.py recommend 5
```
