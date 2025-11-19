
import http from 'http';
let inv = [
    { name: '可乐', price: 3.5, stock: 20 },
    { name: '雪碧', price: 3.5, stock: 15 },
    { name: '薯片', price: 6, stock: 10 },
    { name: '巧克力', price: 8.5, stock: 8 }
];
const page = () => `
<html>
<head><meta charset="utf-8"><title>自动售货系统</title>
<style>body{font-family:Arial;margin:2rem}table{border-collapse:collapse;width:100%}th,td{border:1px solid #999;padding:6px;text-align:center}input{width:80px}button{margin:4px}</style>
</head>
<body>
<h2>自动售货系统</h2>
<h3>当前商品列表</h3>
<table><tr><th>商品名称</th><th>单价(元)</th><th>库存(件)</th></tr>
${inv.map(i => `<tr><td>${i.name}</td><td>${i.price}</td><td>${i.stock}</td></tr>`).join('')}
</table>
<hr>
<h3>补货操作</h3>
<input id="n" placeholder="商品名称">
<input id="q" type="number" min="1" placeholder="补货数量">
<button onclick="fetch('/do?act=restock&name='+n.value+'&qty='+q.value).then(()=>location.reload())">确认补货</button>
<hr>
<h3>购买商品</h3>
<input id="n2" placeholder="商品名称">
<input id="q2" type="number" min="1" placeholder="购买数量">
<input id="money" type="number" min="0" step="0.01" placeholder="支付金额">
<button onclick="fetch('/do?act=sell&name='+n2.value+'&qty='+q2.value+'&money='+money.value).then(r=>r.text()).then(alert);">确认购买</button>
</body>
</html>`;

const server = http.createServer((req, res) => {
    if (req.url === '/') {
        res.writeHead(200, { 'Content-Type': 'text/html;charset=utf-8' });
        res.end(page());
    } else if (req.url.startsWith('/do')) {
        const u = new URL(req.url, 'http://localhost');
        const act = u.searchParams.get('act');
        const name = u.searchParams.get('name');
        const qty = Number(u.searchParams.get('qty'));
        const money = Number(u.searchParams.get('money'));
        const p = inv.find(x => x.name === name);
        if (!p) return res.end('❌ 无此商品');
        if (act === 'restock') { p.stock += qty; res.end('✅ 补货成功'); }
        if (act === 'sell') {
            if (p.stock < qty) return res.end('❌ 库存不足');
            const total = p.price * qty;
            if (money < total) return res.end('❌ 金额不足');
            p.stock -= qty;
            res.end(`✅ 购买成功，找零￥${(money - total).toFixed(2)}`);
        }
    } else { res.writeHead(404); res.end() }
});
server.listen(8080, () => {
    console.log('售货机已启动 → http://localhost:8080');
});