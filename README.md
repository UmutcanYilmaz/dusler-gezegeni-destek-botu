# Düşler Gezegeni — Destek Talebi Botu (Discord Ticket Bot)

Türkçe topluluk sunucuları için `discord.js` v13 ve `gcommands` ile geliştirilmiş, buton tabanlı destek talebi (ticket) oluşturma, sahiplenme, kapatma ve arşivleme botu.

## Özellikler / Features
- **Tek Tıkla Destek Kanalı**: `/panelolustur` komutu ile gönderilen etkileşimli buton üzerinden kullanıcıya özel destek kanalı açar.
- **Yetkili İş Akışı**: Talebi üstlenme (claim), kapatma, arşivleme ve sohbet dökümü alma akışları.
- **Ortam Değişkeni Tabanlı Yapılandırma**: Tüm token, kategori ve rol ID'leri `.env` üzerinden yönetilir.

## Kurulum / Setup
```bash
pnpm install
cp .env.example .env
# .env içine kendi DISCORD_TOKEN ve kanal/rol ID'lerinizi girin
node index.js
```

> **Arşiv Notu**: 2021 yılında Düşler Gezegeni topluluğu için geliştirilmiş ve açık kaynak arşivi olarak yayımlanmıştır.
