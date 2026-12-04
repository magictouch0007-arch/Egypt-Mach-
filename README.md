# Egypt-Mach-

## TikTok Auto Scroll

### على الموبايل (تطبيق TikTok)
التطبيق فيه الخاصية جاهزة:
1. افتح أي فيديو في صفحة **For You**.
2. اضغط ضغطة مطوّلة على الفيديو.
3. اختار **Auto scroll** (التمرير التلقائي).
4. عشان تقفلها: اضغط مطوّل تاني واختار **Turn off auto scroll**، أو اسحب بإيدك.

لو مش ظاهرة: حدّث التطبيق لآخر نسخة.

### على الكمبيوتر (tiktok.com)
السكريبت `tiktok-auto-scroll.user.js` بيعدّي للفيديو اللي بعده أول ما الفيديو الحالي يخلص.

1. نزّل إضافة **Tampermonkey** أو **Violentmonkey** للمتصفح.
2. اعمل سكريبت جديد والصق فيه محتوى `tiktok-auto-scroll.user.js` واحفظ.
3. افتح https://www.tiktok.com — هيظهر زرار **Auto scroll: ON** تحت على اليمين.
4. اضغط الزرار أو **Alt+A** عشان تشغّل/تقفل.

How it works: TikTok videos loop, so the script watches the playhead of the visible video;
when it reaches the end (or loops back to the start) it clicks TikTok's "next" button, or
scrolls to the next feed item, or sends an ArrowDown key as a last resort.
