#!/usr/bin/env python3
"""
Bilibili 视频学习助手 — 读取本地 cookie，获取视频信息 + 字幕 + 分析。

用法:
  python bili_learn.py info BV1DgdhBGEq2          # 获取视频基本信息
  python bili_learn.py subtitle BV1DgdhBGEq2       # 获取完整字幕
  python bili_learn.py learn BV1DgdhBGEq2          # 完整学习（信息+字幕+标签）
  python bili_learn.py recommend [N]               # 首页推荐 N 个视频
"""

import json, os, sys, urllib.request, urllib.error

COOKIE_FILE = os.path.expanduser("~/.claude-cookies.json")

def get_cookie_header():
    data = json.load(open(COOKIE_FILE, encoding="utf-8"))
    bili = {c["name"]: c["value"] for c in data.get("bilibili.com", [])}
    needed = ["SESSDATA", "bili_jct", "DedeUserID", "buvid3"]
    parts = [f"{k}={bili[k]}" for k in needed if k in bili]
    return "; ".join(parts)

def api(url, cookie):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Cookie": cookie,
        "Referer": "https://www.bilibili.com/",
    })
    return json.loads(urllib.request.urlopen(req, timeout=15).read())

def get_video_info(bvid):
    cookie = get_cookie_header()
    view = api(f"https://api.bilibili.com/x/web-interface/view?bvid={bvid}", cookie)
    vd = view["data"]
    cid = vd["cid"]
    stat = vd["stat"]
    tags = vd.get("tags", [])

    info = {
        "bvid": bvid,
        "title": vd["title"],
        "owner": f"{vd['owner']['name']} (UID: {vd['owner']['mid']})",
        "duration": f"{vd['duration']//60}:{vd['duration']%60:02d}",
        "desc": vd.get("desc", "")[:300],
        "stats": {
            "view": stat.get("view", 0),
            "danmaku": stat.get("danmaku", 0),
            "like": stat.get("like", 0),
            "coin": stat.get("coin", 0),
            "favorite": stat.get("favorite", 0),
            "share": stat.get("share", 0),
        },
        "tags": [t.get("tag_name", "") for t in tags[:8]],
        "cid": cid,
        "aid": vd.get("aid", 0),
    }
    return info

def get_subtitle(bvid, cid=None):
    cookie = get_cookie_header()
    if not cid:
        view = api(f"https://api.bilibili.com/x/web-interface/view?bvid={bvid}", cookie)
        cid = view["data"]["cid"]

    wbi = api(f"https://api.bilibili.com/x/player/wbi/v2?bvid={bvid}&cid={cid}", cookie)
    subs = wbi["data"]["subtitle"]["subtitles"]
    if not subs:
        return None

    signed_url = f"https:{subs[0]['subtitle_url']}"
    req = urllib.request.Request(signed_url, headers={
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Cookie": cookie,
        "Referer": f"https://www.bilibili.com/video/{bvid}",
    })
    sub_data = json.loads(urllib.request.urlopen(req, timeout=10).read())
    segments = sub_data["body"]
    full_text = " ".join(s["content"] for s in segments)
    return {
        "segments": len(segments),
        "total_chars": len(full_text),
        "full_text": full_text,
        "language": subs[0].get("lan", ""),
    }

def get_recommend(ps=10):
    cookie = get_cookie_header()
    data = api(f"https://api.bilibili.com/x/web-interface/index/top/rcmd?ps={ps}", cookie)
    items = data.get("data", {}).get("item", [])
    result = []
    for v in items:
        stat = v.get("stat", {})
        result.append({
            "bvid": v.get("bvid", ""),
            "title": v.get("title", ""),
            "owner": v.get("owner", {}).get("name", ""),
            "view": stat.get("view", 0),
            "danmaku": stat.get("danmaku", 0),
            "like": stat.get("like", 0),
        })
    return result

def print_info(info):
    print(f"标题: {info['title']}")
    print(f"UP主: {info['owner']}")
    print(f"时长: {info['duration']}")
    s = info['stats']
    print(f"播放: {s['view']} | 弹幕: {s['danmaku']} | 点赞: {s['like']} | 投币: {s['coin']} | 收藏: {s['favorite']} | 转发: {s['share']}")
    if info['tags']:
        print(f"标签: {', '.join(info['tags'])}")
    if info['desc']:
        print(f"简介: {info['desc'][:200]}")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    cmd = sys.argv[1]

    if cmd == "info":
        info = get_video_info(sys.argv[2])
        print_info(info)

    elif cmd == "subtitle":
        bvid = sys.argv[2]
        info = get_video_info(bvid)
        sub = get_subtitle(bvid, info["cid"])
        if sub:
            print(f"字幕: {sub['segments']} 段, {sub['total_chars']} 字")
            print(sub['full_text'])
        else:
            print("无字幕")

    elif cmd == "learn":
        bvid = sys.argv[2]
        info = get_video_info(bvid)
        print_info(info)
        print()
        sub = get_subtitle(bvid, info["cid"])
        if sub:
            print(f"\n字幕 ({sub['segments']} 段, {sub['total_chars']} 字):")
            print(sub['full_text'][:500] + ("..." if len(sub['full_text']) > 500 else ""))
        else:
            print("\n无字幕")

    elif cmd == "recommend":
        n = int(sys.argv[2]) if len(sys.argv) > 2 else 10
        items = get_recommend(n)
        for i, v in enumerate(items, 1):
            print(f"[{i}] {v['title']}")
            print(f"    {v['bvid']} | {v['owner']} | 👁{v['view']} 💬{v['danmaku']} 👍{v['like']}")
            print()

    else:
        print(f"未知命令: {cmd}")
        print(__doc__)
