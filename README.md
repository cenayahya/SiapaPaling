# Siapa Paling?
Permainan undi untuk satu skrin admin dan sehingga 60 telefon pemain. 45 soalan, 3–24 calon, 5/10/15 pusingan.

Jalankan `node server.js` dengan Node.js 22+ dan buka http://localhost:19329 pada skrin admin. Pemain guna alamat Wi-Fi yang dipaparkan. Guna rangkaian peribadi yang membenarkan peranti berhubung sesama sendiri. Admin boleh turut mengundi dengan menyertai melalui telefon lain.

Bilik disimpan dalam memori sehingga admin menutup bilik, pelayan dimatikan atau admin tidak aktif selama dua jam. Satu undi setiap sesi pemain setiap pusingan. Kod bilik boleh dikongsi dan identiti tidak disahkan. Jangan guna untuk undian rasmi. LAN menggunakan HTTP. Untuk pemasangan PWA pada telefon dan capaian internet gunakan hos Node dengan HTTPS, tetapkan PUBLIC_URL serta PORT. GitHub Pages sahaja tidak menjalankan pelayan ini.
