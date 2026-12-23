# Horeca Black serveri

Login, rollar va umumiy baza. Node 22.13 yoki yangiroq kerak, boshqa paket kerak emas. Baza bitta faylda (`horeca.db`).

Sinab ko'rish (o'ylab topilgan ma'lumot bilan, parol hammasida `namuna-2026`, ega raqami `90 000 00 01`):

    DEMO=1 DB=demo.db node server.js

Haqiqiy server:

    DB=/var/lib/horeca/horeca.db node server.js owner +998901234567 "Ism"   # ega ochish yoki parolini tiklash
    DB=/var/lib/horeca/horeca.db SECURE=1 PROXY=1 PORT=8080 node server.js

`SECURE=1` faqat HTTPS bilan, `PROXY=1` faqat `X-Forwarded-For` ni o'zi yozadigan bitta proksi (masalan Caddy) ortida yoqiladi. Haqiqiy bazada `DEMO` yoqilmaydi, baza fayli har kuni zaxiralanadi.

Testlar: `node --test test.js`
