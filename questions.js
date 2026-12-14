const levels = [
  { title: "基本的な単語", entries: `
水|nước
ご飯（炊いた米）|cơm
パン|bánh mì
牛乳|sữa
コーヒー|cà phê
砂糖|đường
塩|muối
卵|trứng
魚|cá
鶏肉|thịt gà
野菜|rau
バナナ|chuối
りんご|táo
家|nhà
学校|trường học
市場|chợ
病院|bệnh viện
バス|xe buýt
自転車|xe đạp
電話|điện thoại` },
  { title: "日常生活で使う単語", entries: `
傘|ô
鍵|chìa khóa
冷蔵庫|tủ lạnh
扇風機|quạt điện
洗濯機|máy giặt
歯ブラシ|bàn chải đánh răng
タオル|khăn tắm
せっけん|xà phòng
鏡|gương
くつ|giày
帽子|mũ
財布|ví
現金|tiền mặt
レシート|hóa đơn
薬局|hiệu thuốc
郵便局|bưu điện
交差点|ngã tư
エレベーター|thang máy
階段|cầu thang
横断歩道|vạch qua đường` },
  { title: "簡単な日常会話", entries: `
こんにちは。|Xin chào.
ありがとうございます。|Cảm ơn.
すみません。|Xin lỗi.
お元気ですか？|Bạn khỏe không?
元気です。|Tôi khỏe.
お名前は何ですか？|Bạn tên là gì?
私は日本から来ました。|Tôi đến từ Nhật Bản.
いくらですか？|Bao nhiêu tiền?
トイレはどこですか？|Nhà vệ sinh ở đâu?
もう少しゆっくり話してください。|Bạn nói chậm hơn một chút được không?
もう一度言ってください。|Bạn nói lại được không?
わかりません。|Tôi không hiểu.
お水を一杯ください。|Cho tôi một cốc nước.
お会計をお願いします。|Cho tôi thanh toán.
カードで払えますか？|Tôi có thể trả bằng thẻ không?
今日は何曜日ですか？|Hôm nay là thứ mấy?
今何時ですか？|Bây giờ là mấy giờ?
また会いましょう。|Hẹn gặp lại.
手伝ってもらえますか？|Bạn có thể giúp tôi không?
少し待ってください。|Đợi một chút nhé.` },
  { title: "文章と文法", entries: `
私は昨日バスで学校へ行きました。|Hôm qua tôi đã đi xe buýt đến trường.|đã は、すでに起きた出来事を表せます。
私は今ベトナム語を勉強しています。|Bây giờ tôi đang học tiếng Việt.|đang は進行中の動作を表します。
私は明日市場に行きます。|Ngày mai tôi sẽ đi chợ.|sẽ は未来の予定などを表します。
私は辛いものを食べません。|Tôi không ăn đồ cay.|動詞の前の không は否定です。
私はまだ朝ご飯を食べていません。|Tôi chưa ăn sáng.|chưa は「まだ～していない」です。
姉はもう仕事を終えました。|Chị tôi làm xong việc rồi.|文末の rồi は完了などを表します。
このかばんはあのかばんより軽いです。|Cái túi này nhẹ hơn cái túi kia.|形容詞の後の hơn は比較に使います。
明日早く起きなければなりません。|Ngày mai tôi phải dậy sớm.|phải ＋動詞は「～しなければならない」です。
私はベトナム語を少し話せます。|Tôi có thể nói một chút tiếng Việt.|có thể ＋動詞は「～できる」です。
私はコーヒーを飲みたいです。|Tôi muốn uống cà phê.|muốn ＋動詞は「～したい」です。
ここでは写真を撮らないでください。|Xin đừng chụp ảnh ở đây.|đừng ＋動詞は「～しないで」です。
雨が降ったので家にいました。|Vì trời mưa nên tôi ở nhà.|vì A nên B は「AなのでB」です。
時間があれば電話します。|Nếu có thời gian, tôi sẽ gọi điện.|nếu は「もし～なら」です。
疲れていましたが、仕事に行きました。|Tôi mệt nhưng vẫn đi làm.|nhưng は「しかし」、vẫn は「それでも」です。
私の自転車は赤いです。|Xe đạp của tôi màu đỏ.|của tôi は「私の」です。
机の上に本が2冊あります。|Có hai quyển sách trên bàn.|quyển は、本やノートを数える語です。
この店は朝7時から開いています。|Cửa hàng này mở cửa từ bảy giờ sáng.|từ は時刻の前で「～から」です。
私は朝7時に起きることが多いです。|Tôi thường dậy lúc bảy giờ sáng.|thường は「ふだん」「よく」です。
あなたは電車とバスのどちらで行きますか？|Bạn đi tàu hay đi xe buýt?|質問の hay は選択肢をつなぐ「それとも」です。
食べる前に手を洗ってください。|Hãy rửa tay trước khi ăn.|trước khi ＋動詞は「～する前に」です。` },
  { title: "リスニングと応用問題", entries: `
出口は左側です。|Lối ra ở bên trái.
次の駅で降りてください。|Bạn xuống ở ga tiếp theo nhé.
店は午後9時に閉まります。|Cửa hàng đóng cửa lúc chín giờ tối.
バスはあと10分で来ます。|Mười phút nữa xe buýt sẽ đến.
今日は予約でいっぱいです。|Hôm nay đã kín chỗ.
小さいサイズは売り切れです。|Cỡ nhỏ đã hết hàng.
ここで靴を脱いでください。|Vui lòng cởi giày ở đây.
入口でお待ちください。|Vui lòng đợi ở lối vào.
このエレベーターは故障しています。|Thang máy này bị hỏng.
こちらの席は空いています。|Chỗ này còn trống.
辛い料理が苦手です。お店の人に「唐辛子は入れないでください」と伝えましょう。|Xin đừng cho ớt.
テイクアウトしたいです。「持ち帰りでお願いします」と伝えましょう。|Cho tôi mang về.
ホテルで「チェックアウトは何時ですか？」と聞きましょう。|Mấy giờ trả phòng?
友達との待ち合わせに「少し遅れます」と伝えましょう。|Tôi sẽ đến muộn một chút.
市場で「これを1キロください」と頼みましょう。|Cho tôi một cân cái này.
タクシーで「ここで止めてください」と伝えましょう。|Cho tôi xuống ở đây.
店員に「試着してもいいですか？」と聞きましょう。|Tôi thử cái này được không?
初対面の人に「お会いできてうれしいです」と伝えましょう。|Rất vui được gặp bạn.
道に迷いました。「ここはどこですか？」と聞きましょう。|Đây là đâu?
体調を伝えます。「頭が痛いです」と言いましょう。|Tôi bị đau đầu.` }
].map((level, index) => ({
  title: level.title,
  questions: level.entries.trim().split("\n").map((line, position) => {
    const [ja, vi, note] = line.split("|");
    return {
      id: `${index + 1}-${position + 1}`,
      ja, vi, note,
      format: index === 4 ? (position < 10 ? "listen" : "situate") : "translate"
    };
  })
}));
