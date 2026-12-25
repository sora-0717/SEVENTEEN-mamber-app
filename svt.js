"use strict";

const express = require("express");
const app = express();

app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

let members = [
    { id: 1, name: "S.COUPS", unit: "HIPHOP", birthday: "1995-08-08" },
    { id: 2, name: "JEONGHAN", unit: "VOCAL", birthday: "1995-10-04" },
    { id: 3, name: "JOSHUA", unit: "VOCAL", birthday: "1995-12-30" },
    { id: 4, name: "JUN", unit: "PERFORMANCE", birthday: "1996-06-10" },
    { id: 5, name: "HOSHI", unit: "PERFORMANCE", birthday: "1996-06-15" },
    { id: 6, name: "WONWOO", unit: "HIPHOP", birthday: "1996-07-17" },
    { id: 7, name: "WOOZI", unit: "VOCAL", birthday: "1996-11-22" },
    { id: 8, name: "THE 8", unit: "PERFORMANCE", birthday: "1997-11-07" },
    { id: 9, name: "MINGYU", unit: "HIPHOP", birthday: "1997-04-06" },
    { id: 10, name: "DK", unit: "VOCAL", birthday: "1997-02-18" },
    { id: 11, name: "SEUNGKWAN", unit: "VOCAL", birthday: "1998-01-16" },
    { id: 12, name: "VERNON", unit: "HIPHOP", birthday: "1998-02-18" },
    { id: 13, name: "DINO", unit: "PERFORMANCE", birthday: "1999-02-11" }
];

let nextId = 14;

function findMember(id) {
    return members.find(m => m.id === Number(id));
}

function fields(body) {
    return {
        name: String(body.name || "").trim(),
        unit: String(body.unit || "").trim(),
        birthday: String(body.birthday || "").trim()
    };
}

function valid(m) {
    return m.name.length > 0 &&
           m.unit.length > 0 &&
           /^\d{4}-\d{2}-\d{2}$/.test(m.birthday) &&
           !Number.isNaN(Date.parse(m.birthday));
}

// 一覧表示
app.get("/", (req, res) => {
    res.redirect("/svt");
});

app.get("/svt", (req, res) => {
    res.render("svt", { members: members });
});

// 新規登録画面
app.get("/svt/new", (req, res) => {
    res.render("svt_new");
});

// 編集画面
app.get("/svt/:id/edit", (req, res) => {
    const member = findMember(req.params.id);

    if (!member) {
        return res.status(404).send("メンバーが見つかりません");
    }

    res.render("svt_edit", { member: member });
});

// 詳細表示
app.get("/svt/:id", (req, res) => {
    const member = findMember(req.params.id);

    if (!member) {
        return res.status(404).send("メンバーが見つかりません");
    }

    res.render("svt_detail", { member: member });
});

// 新規登録
app.post("/svt", (req, res) => {
    const member = fields(req.body);

    if (!valid(member)) {
        return res.status(400).send("入力内容を確認してください");
    }

    members.push({
        id: nextId++,
        ...member
    });

    res.redirect("/svt");
});

// 編集
app.post("/svt/:id/update", (req, res) => {
    const member = findMember(req.params.id);

    if (!member) {
        return res.status(404).send("メンバーが見つかりません");
    }

    const input = fields(req.body);

    if (!valid(input)) {
        return res.status(400).send("入力内容を確認してください");
    }

    Object.assign(member, input);

    res.redirect("/svt/" + member.id);
});

// 削除
app.post("/svt/:id/delete", (req, res) => {
    const index = members.findIndex(
        m => m.id === Number(req.params.id)
    );

    if (index < 0) {
        return res.status(404).send("メンバーが見つかりません");
    }

    members.splice(index, 1);

    res.redirect("/svt");
});

// REST API

// 全件取得
app.get("/api/members", (req, res) => {
    res.json(members);
});

// 1件取得
app.get("/api/members/:id", (req, res) => {
    const member = findMember(req.params.id);

    if (!member) {
        return res.status(404).json({ error: "Not found" });
    }

    res.json(member);
});

// データ追加
app.post("/api/members", (req, res) => {
    const input = fields(req.body);

    if (!valid(input)) {
        return res.status(400).json({ error: "Invalid input" });
    }

    const member = {
        id: nextId++,
        ...input
    };

    members.push(member);

    res.status(201).json(member);
});

// データ変更
app.put("/api/members/:id", (req, res) => {
    const member = findMember(req.params.id);

    if (!member) {
        return res.status(404).json({ error: "Not found" });
    }

    const input = fields(req.body);

    if (!valid(input)) {
        return res.status(400).json({ error: "Invalid input" });
    }

    Object.assign(member, input);

    res.json(member);
});

// データ削除
app.delete("/api/members/:id", (req, res) => {
    const index = members.findIndex(
        m => m.id === Number(req.params.id)
    );

    if (index < 0) {
        return res.status(404).json({ error: "Not found" });
    }

    members.splice(index, 1);

    res.status(204).end();
});

app.listen(3000, () => {
    console.log("http://localhost:3000/svt");
});