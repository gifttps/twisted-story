import json, re, pathlib
P = {  # film: [(old_th, [(new_th, new_en), ...]), ...]  empty list = delete line
'09-borrowed-smile': [
 ("ส่วนของตาผม คือหน้ายักษ์ คิ้วขมวด เขี้ยวงอก", [("ส่วนของตาผม คือหน้ายักษ์ เขี้ยวงอก", "My grandpa's is a giant's face, with fangs.")]),
 ("วันแรกที่เจอ ผมกลัวจนร้องไห้", []),
 ("ตาพูดน้อย เสียงห้าว เด็กๆ เห็นก็วิ่งหนี ร้านค้าไม่ยอมขายของให้ตา", [("ตาเสียงห้าว เด็กๆ เห็นก็วิ่งหนี ผมเองก็กลัวตา", "His voice was gruff. Kids ran from him. I was scared of him too.")]),
 ("แต่ทุกเช้า ตาจะลูบหน้ากากยิ้มของผมเบาๆ แล้วพึมพำว่า \"ยังยิ้มอยู่ ดีแล้ว\"", [("แต่ทุกเช้า ตาจะลูบหน้ากากของผม แล้วพึมพำว่า \"ยังยิ้มอยู่ ดีแล้ว\"", "But every morning he'd stroke my mask and murmur, \"Still smiling. Good.\"")]),
 ("คืนหนึ่ง ตาเข้ามายืนข้างเตียง เอามือมาแตะหน้าผม", [("คืนหนึ่ง ตาเอามือมาแตะหน้าผม ตอนผมนอน", "One night, he touched my face while I was in bed.")]),
 ("วันรุ่งขึ้น ผมแอบเปิดตู้ พลิกรูปใบนั้นขึ้นมา", [("วันรุ่งขึ้น ผมแอบพลิกรูปในตู้ขึ้นมา", "The next day, I secretly turned the photo over.")]),
 ("ส่วนผู้ชายที่อุ้มอยู่ ใส่หน้ากากยิ้มกว้าง แบบเดียวกับผมทุกวันนี้", [("ส่วนคนที่อุ้มอยู่ ใส่หน้ากากยิ้ม แบบเดียวกับผม", "And the man holding him wore a smiling mask. The same as mine.")]),
 ("ลูบหน้าผมทุกเช้า เพราะอยากรู้ว่ารอยยิ้มที่เคยเป็นของตา ยังอยู่ดี", [("ลูบหน้าผมทุกเช้า เพื่อดูว่ารอยยิ้มของตา ยังอยู่ดี", "He touched my face every morning to see his smile was still all right.")]),
 ("ส่วนเรื่องตีคน ป้าร้านค้าเล่าว่า วันนั้นตาเข้าไปห้ามคนเมา ที่กำลังทำร้ายผู้หญิงคนหนึ่ง", [("ส่วนเรื่องตีคน ความจริงคือ ตาเข้าไปห้ามคนเมา ที่กำลังทำร้ายผู้หญิง", "And the beating? The truth is, Grandpa stopped a drunk man hurting a woman.")]),
 ("คนที่ดูดี เรามักคิดว่าเขาดีไปทุกเรื่อง", [("คนที่ดูดี เรามักคิดว่าเขาดีไปหมด", "If someone looks good, we assume they're good at everything.")]),
 ("คนที่ดูน่ากลัว เรามักคิดว่าเขาแย่ไปทุกเรื่อง ทั้งที่ยังไม่รู้จักเขาเลย", [("คนที่ดูน่ากลัว เรามักคิดว่าเขาแย่ไปหมด ทั้งที่ยังไม่รู้จักเขา", "If they look scary, we assume the worst, before we even know them.")]),
 ("ครั้งหน้า ถ้ารู้สึกชอบหรือไม่ชอบใครตั้งแต่แรกเห็น ลองทำสามอย่าง", [("ครั้งหน้า ถ้าชอบหรือไม่ชอบใครตั้งแต่แรกเห็น ลองทำสามอย่าง", "Next time you like or dislike someone at first sight, try three things.")]),
 ("สอง ได้ยินเรื่องเล่าเกี่ยวกับใคร ถามว่าเราเห็นเอง หรือแค่ได้ยินต่อกันมา", [("สอง ได้ยินเรื่องเล่าเกี่ยวกับใคร ถามว่าเห็นเอง หรือแค่ได้ยินมา", "Two: when you hear a story about someone, ask: did I see it, or just hear it?")]),
 ("บางคนที่หน้าตาน่ากลัวที่สุด อาจเคยยอมสละรอยยิ้มของตัวเอง ให้คนอื่นมาแล้ว", [("บางคนที่หน้าตาน่ากลัวที่สุด อาจเคยสละรอยยิ้มของตัวเอง ให้ใครมาแล้ว", "Some of the scariest faces may belong to people who once gave their smile away.")]),
],
'07-one-light': [
 ("หนึ่ง ใครมองเราอย่างตั้งใจ จะมีจุดแสงติดตัวเราหนึ่งจุด จนพระอาทิตย์ตก", [("หนึ่ง ใครมองเราอย่างตั้งใจ จะมีจุดแสงติดตัวเรา จนพระอาทิตย์ตก", "One: when someone really looks at you, a dot sticks to you until sunset.")]),
 ("บนตัวพลอยแทบไม่มีจุดแสง เพราะไม่ค่อยมีใครมองพลอย", [("บนตัวพลอยแทบไม่มีจุดแสง เพราะไม่ค่อยมีใครมอง", "Ploy hardly ever has dots, because hardly anyone looks at her.")]),
 ("ฉันมั่นใจว่า ทั้งโรงเรียนกำลังจ้องฉันอยู่", [("ฉันมั่นใจว่า ทั้งโรงเรียนจ้องฉันอยู่", "I was sure the whole school was staring at me.")]),
 ("ฉันคิดว่าพลอยโกหก และคิดว่าพลอยอายที่ต้องเดินกับฉัน", [("ฉันคิดว่าพลอยโกหก และอายที่ต้องเดินกับฉัน", "I thought she was lying, and ashamed to be seen with me.")]),
 ("เย็นหนึ่ง ฉันให้น้องภูมิ เจ็ดขวบ ช่วยนับจุดแสงบนตัวฉัน", [("เย็นหนึ่ง ฉันให้น้องภูมิ ช่วยนับจุดแสงบนตัว", "One evening I asked my little brother Phum to count my dots.")]),
 ("แล้วฉันก็เพิ่งเห็นว่า บนตัวพลอย ไม่มีจุดแสงเลยสักจุด", [("แล้วฉันก็เพิ่งเห็นว่า บนตัวพลอย ไม่มีจุดแสงเลย", "And only then did I see Ploy didn't have a single dot.")]),
 ("เราคิดว่าคนอื่นสังเกตความพลาดของเรา มากกว่าที่เป็นจริงมาก", [("เราคิดว่าคนอื่นสังเกตความพลาดของเรา มากกว่าที่เป็นจริง", "We think others notice our mistakes far more than they really do,")]),
 ("หนึ่ง เตือนตัวเองว่า ความร้อนนั้นมาจากความอายของเรา ไม่ใช่สายตาทุกคน", [("หนึ่ง เตือนตัวเองว่า ความร้อนนั้นคือความอายของเรา ไม่ใช่สายตาทุกคน", "One: remind yourself the heat is your embarrassment, not everyone's eyes.")]),
 ("สอง อย่าซ้ำเติมความพลาดของใคร เพราะเขาก็กลัวเหมือนกัน", [("สอง อย่าซ้ำเติมความพลาดของใคร", "Two: don't pile on anyone else's mistake.")]),
 ("สาม มองหาคนที่ยังอยู่ข้างเรา ในวันที่แย่ที่สุด แล้วมองเขากลับบ้าง", [("สาม มองหาคนที่อยู่ข้างเรา ในวันที่แย่ที่สุด แล้วมองเขากลับบ้าง", "Three: find who stays by you on your worst day, and look back at them.")]),
],
'08-one-minute-hug': [
 ("ผมรำคาญ ผมโตแล้ว แต่แม่ไม่ยอมปล่อย จนกว่าจะนับถึงหกสิบ", [("ผมรำคาญ แต่แม่ไม่ยอมปล่อย จนกว่าจะนับถึงหกสิบ", "It annoyed me. But she never let go until sixty.")]),
 ("ช่วงนั้นแม่เปลี่ยนไป ใจร้อน ทำกับข้าวไหม้ ตะคอกใส่พ่อเรื่องเล็กๆ", [("ช่วงนั้นแม่เปลี่ยนไป ใจร้อน ทำกับข้าวไหม้ ตะคอกใส่พ่อ", "Mom changed. Short-tempered, burning the food, snapping at Dad.")]),
 ("ป้าข้างบ้านกระซิบว่า \"แม่แกเครียดเรื่องค่าเทอมแกนั่นแหละ\"", [("ป้าข้างบ้านบอกว่า \"แม่แกเครียดเรื่องค่าเทอมแก\"", "The aunty next door said, \"She's stressed about your school fees.\"")]),
 ("และเช้าวันต่อมา แม่กลับมาเป็นสีเหลือง เป็นครั้งแรกในรอบหลายเดือน", [("เช้าวันต่อมา แม่กลับมาเป็นสีเหลือง ครั้งแรกในรอบหลายเดือน", "The next morning, Mom was yellow again. For the first time in months.")]),
 ("แม่ไม่ได้เทาเพราะผมเป็นภาระ แต่เพราะแม่เลือกเป็นสีเทาแทนผม ทุกวัน", [("แม่ไม่ได้เทาเพราะผมเป็นภาระ แม่เลือกเป็นสีเทาแทนผม ทุกวัน", "She wasn't grey because I was a burden. She chose to be grey instead of me. Every day.")]),
 ("แล้วตอนแม่กลับจากตลาด ผมยืนรออยู่หน้าประตู กอดแม่ แล้วนับถึงหกสิบ", [("ตอนแม่กลับจากตลาด ผมยืนรอที่ประตู", "When Mom came home from the market, I was waiting at the door."), ("กอดแม่ แล้วนับถึงหกสิบ", "I hugged her and counted to sixty.")]),
 ("ครั้งหน้า ถ้าคนในบ้านหงุดหงิดโดยไม่มีเหตุผล ลองทำสามอย่าง", [("ครั้งหน้า ถ้าคนในบ้านหงุดหงิดไม่มีเหตุผล ลองทำสามอย่าง", "Next time someone at home is irritable for no reason, try three things.")]),
 ("หนึ่ง ถามว่าเขารับอารมณ์ของใครมา บางทีอาจเป็นของเราเอง", [("หนึ่ง ถามว่าเขารับอารมณ์ของใครมา บางทีอาจเป็นของเรา", "One: ask whose mood they picked up. Maybe yours.")]),
 ("สอง ก่อนเข้าบ้าน หายใจลึกๆ สักนาที อย่าเอาสีเข้มไปโยนใส่คนที่รัก", [("สอง ก่อนเข้าบ้าน หายใจลึกๆ สักนาที อย่าเอาสีเข้มไปใส่คนที่รัก", "Two: breathe for a minute before you walk in. Don't bring your dark colour to the people you love.")]),
 ("คนที่หงุดหงิดที่สุดในบ้าน อาจกำลังแบกอารมณ์ของคนที่เขารักที่สุดอยู่", [("คนที่หงุดหงิดที่สุดในบ้าน อาจกำลังแบกอารมณ์ของคนที่เขารักอยู่", "The most irritable person at home may be carrying the mood of someone they love.")]),
],
'06-the-label': [
 ("พอเราเชื่ออะไรแล้ว สมองจะหาแต่หลักฐานที่เข้ากับมัน และมองข้ามสิ่งที่ค้าน", [("พอเราเชื่ออะไรแล้ว สมองจะหาแต่หลักฐานที่เข้ากับมัน", "Once we believe something, our brain looks for evidence that fits,"), ("และมองข้ามสิ่งที่ค้าน", "and overlooks what doesn't.")]),
 ("สาม ถามเจ้าตัวตรงๆ ด้วยน้ำเสียงที่อยากรู้ ไม่ใช่ตัดสินไปแล้ว", [("สาม ถามเจ้าตัวตรงๆ ด้วยความอยากรู้ ไม่ใช่ตัดสินไปแล้ว", "Three: ask them directly, wanting to know, not having decided.")]),
 ("ป้ายที่เราแปะให้ใคร เขาต้องแบกมันไว้ ทั้งที่ไม่รู้เลยว่ามันมาจากเรา", [("ป้ายที่เราแปะให้ใคร เขาต้องแบกไว้ โดยไม่รู้ว่ามันมาจากเรา", "The labels we stick on others, they carry, never knowing they came from us.")]),
],
}
for film, edits in P.items():
    p = pathlib.Path(film) / 'scenes.json'; sc = json.loads(p.read_text(encoding='utf-8'))
    for old, new in edits:
        hit = [(s, i) for s in sc for i, l in enumerate(s['th']) if l == old]; assert len(hit) == 1, (film, old)
        s, i = hit[0]
        s['th'][i:i + 1] = [a for a, b in new]; s['en'][i:i + 1] = [b for a, b in new]
    p.write_text(json.dumps(sc, ensure_ascii=False, indent=1), encoding='utf-8')
for film in ['05-unread-flowers', '06-the-label', '07-one-light', '08-one-minute-hug', '09-borrowed-smile']:
    sc = json.loads((pathlib.Path(film) / 'scenes.json').read_text(encoding='utf-8'))
    n = sum(len(re.sub(r'[\s"“”]', '', l)) for s in sc for l in s['th'])
    print(film, n, 'chars ~%.0f s' % (n / 9.9), 'max line', max(len(l) for s in sc for l in s['th']))
