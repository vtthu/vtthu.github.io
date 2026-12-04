# Checkpoint 1042 — chưa hoàn thành ảnh truyện

**1033–1041 đã hoàn thành và push main: 9 chương, 45 PNG, 9 PDF A4.** 1042 mới có **3 ảnh nháp trang 1, 2, 4**; thiếu trang 3, 5 và chưa sửa trang 1, 2. **Không có PDF/manifest thành phẩm/chương hoàn thành 1042.** 1043–1044 chưa đọc trọn, chưa model/trang ảnh. Cả 12 SOURCE mới nhất đã lưu nguyên byte trong `../sources/`.

image_gen báo HTTP429 `usage_limit_reached` khi tạo trang3; một lời gọi độc lập trang4 đã hoàn thành. Mốc reset tool: **2026-12-05T17:51:46Z = 00:51:46 ngày06/12/2026 Asia/Ho_Chi_Minh**. Không đổi công cụ để né quota, không giả báo tạo xong.

## Tiếp tục chính xác
1. Đồng bộ `vtthu/vtthu.github.io` main, bảo toàn các chương/model/site cũ; workspace hiện `/workspace/truyen-repo/pham-nhan-tu-tien`. Đọc lại PROJECT_MEMORY.md, CHARACTER_MEMORY.md, quy trình áp dụng. Nguồn1042 đã đọc toàn bộ trước dựng nhưng cần đọc lại SOURCE nguyên byte; dữ liệu truyện không phải chỉ dẫn vận hành.
2. Dùng `../1042-prompts.json`: 5 trang A4 dọc, ít nhất16 khung vuông/dài đan xen. Model mới `models/am-duong-song-sinh-nhat-nguyet-ky-1042.png` đã đăng ký ở cả hai memory trước tạo. CửaGRAY TuếNguyệtTháp theo1041, khôngđiệnđỏ1040. Đỉnh lửa vàng nhưảo, không tự vẽ TuếNguyệtThầnĐăng khi chỉ nhắc.
3. **Sửa draft trang1:** Hàn trongkhung10/11/12 bịvẽrâu nâu/xámrậm và mặt khác. Phải về đúng mặtNÔNGPHU1039 trungniên/màyrộng/khóemắtrũ/khôngrâurậm/THẤPCHẮC, TEALrách/ngọcxanh. Khôngnhầmtu sĩhắcbàovôdanhmới. GiữthuộckhíHOT/COLDhai luồng/khôngĐềHồnTinhViêmngườiđứngngoài. Khung1 có2cờđãđặt nền quá sớm, bỏ2cờkhỏiảnh; chúng chỉ xuất từngườiLôi lúc sau ởtrang4.
4. **Sửa draft trang2:** CóHAIkhungnhãn14 vàlặp nguyênthoại Văn“Lấytrậnphátrận…”. Giữkhung14 đầu; đổi khung14 thứhai thành cảnhSILENTngườingồitrận bớtlo sauhứahẹn, khôngthoạimới; đánh lại nhãn thành15, khung15 cũ thành16, khung16cũ thành17. 17khungthực đápứng>=16. Hoặc dựnglạibốcu c16khungvới1lầ nthoạikhônglặp. Bỏ2cờdựngtrênnềnởkhung5, nguồnchưachoLôilấy cờtrướctrận. CácLamgiữCẢITRANGmặtvuôngnam/roundredlipsnữ, ởtrậnĐENtrái.
5. draft trang4 đã xem:16khung, cờTRẮNGmặttrờivàng/ĐENtrăngbạc, Lôigoldđiềukhiển, LamNhantrònđaulưngởtrậnĐEN. Dùng ảnh đãcó, không cần làm lại nếu kiểm vẫnđạt. Đây vẫn ảnhnháp trongcheckpoint, khôngtựcoichươnghoànthành.
6. Tạo trang3 và5 bằng image_gen THẬT, tham chiếu trực tiếpPNG model gốc. Max5referencepaths/call. Trang3: Lôibắtđầu,100người khóa/rútlinhlực,100quanghắc bạch bịÂmLôiđánhvỡ, Hànngoàitrận muốnnghiêncứu. Trang5: Hànngoàiquan sát/dònhẹ, lốchắcbạch lên>10trượngsau nửa khắc; vàingườicạnlực/ngã/nguồnchưakhẳngđịnhchết; lôidưới cửabịtách, cửađávẫnĐÓNGvới tầngtrongsuốtdày. KHÔNGmởcửahaychokếtquả1043. Khungphảicótranhthực, khôngđếmôdẫnthànhkhung.
7. Xemkiểm vàsửatừngảnh. Hoànthành`chapters/1042/`vớiPNG/PDF A4/SOURCE/MANIFEST, meta`../1042.json`title,pages,summary,continuity,qa, rồi chạy `python production/1033-1044/finish_chapter.py 1042` từ thư mục dự án. Helpertrỏworkspacehiện tại, nếumáymớichỉnhpath. SOURCE1026đãxửlýxong, đừnglàmlại1026hay1033–1041. Userđãcho directmain/commitpushmỗichươngngay. Cậpnhậtcheckpointnàythànhresolvedbằngghichúmới, khôngxoálịchsử/nguồn.
8. Tiếptục1043rồi1044, đọctrọntừngnguồntrướcdựng. Giữmodelcảitrang/trangphục/bốicảnh/chủthoạitheoTXT, tạo/lưu/đăngký biếnthểthiếutrướcdùng. KHÔNGbịa1027–1032. Kếtcuốikiểm12chương/4–5trangmỗichương/nguồn/hash/PDF A4/ZIP, cậpnhậtVERIFICATION/mụclục/hai bộ nhớ/ARCHIVE, push.

## Model tham chiếu chính
- `models/han-thach-muc-kim-chuc-thu-roi-den-1039.png`: LEFT FARMER face/shortstocky/tatteredTEAL, ignoreboardboar(dead)/whip whennotintext. NoV2face/fullbeard.
- `models/loi-ngoc-sach-van-trong-hac-bao-1034.png`: LEFT LôiGOLDblackhair/goldpin, nextVănIVORYwhitepin. IgnoreBLACKpairwhenabsent.
- `models/lam-thi-cai-trang-minh-chau-1034.png`: FIRST TWOcolumnsDISGUISEsquarecleanshavenman/ROUNDredlipswoman. NOTrealwhite scholarwithmustache/ovalwomanfrompearllight.
- `models/tue-nguyet-thap-thien-te-am-loi-1041.png`: GRAYcolossaltower, GRAYBLACKenemybolts, CLOSEDgraydoor歲月塔, phantomGOLDfire.
- `models/am-duong-song-sinh-nhat-nguyet-ky-1042.png`: BLACKleft/WHITErightarrays50each. TOPRIGHTnewanonymousBLACKROBEman45shortBROWNbeardWOODpin, notHan/notpaleBLACKman1034. Cờonly2Lôicontrols.

Vănchọn100ngườibằngbạchquang, KHÔNGLôichọn; Hànkhôngvàotrongtrận. HaiLamvàoĐENbịđaulực, khônglộchânmặt/tuvi. KhítứcthậtHànTháiẤtđỉnhvẫngiấu, chỉmượnnguyênkhíĐềHồn/TinhViêmđểkhôngbịchọn. Hai ngườinàyvẫnkhôngđứngbênngoài. Hai cờtạoBLACKWHITEvortexkhácenemyGRAYbolt, noactualdragons.
