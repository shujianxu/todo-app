#!/bin/bash

DIR="$(cd "$(dirname "$0")" && pwd)"
GIT="/usr/bin/git"
FSWATCH="/opt/homebrew/bin/fswatch"

echo "✅ 自动部署已启动，保存文件后网站会自动更新..."
echo "   关闭此窗口即可停止。"
echo ""

$FSWATCH -o "$DIR/index.html" "$DIR/script.js" "$DIR/styles.css" | while read; do
  sleep 1
  cd "$DIR"
  $GIT add index.html script.js styles.css
  $GIT commit -m "自动更新 $(date '+%Y-%m-%d %H:%M:%S')" 2>&1 | grep -E "master|main|已|nothing"
  $GIT push 2>&1 | grep -E "main|error|up-to-date"
  echo "🚀 已部署！等约 1 分钟后刷新网站查看效果"
  echo ""
done
