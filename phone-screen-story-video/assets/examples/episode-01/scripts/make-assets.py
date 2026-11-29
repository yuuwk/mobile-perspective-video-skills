from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parents[1] / 'assets'
ICONS = ROOT / 'marks'
PHOTOS = ROOT / 'photos'
ICONS.mkdir(exist_ok=True)
FONT = ROOT / 'fonts/NotoSansSC.ttf'


def font(size, weight=400):
    face = ImageFont.truetype(str(FONT), size)
    face.set_variation_by_axes([weight])
    return face


def app(name, bg, paint):
    icon = Image.new('RGBA', (148, 148))
    brush = ImageDraw.Draw(icon)
    brush.rounded_rectangle((0, 0, 147, 147), radius=33, fill=bg)
    paint(brush)
    icon.save(ICONS / f'{name}.png')


def bank(d):
    d.polygon([(24, 69), (74, 38), (124, 69)], fill='#f2fffc')
    for x in (42, 65, 89):
        d.rounded_rectangle((x, 73, x + 16, 105), radius=3, fill='#f2fffc')
    d.rounded_rectangle((31, 111, 117, 119), radius=4, fill='#f2fffc')


def chat(d):
    d.rounded_rectangle((28, 42, 120, 99), radius=25, fill='#ffffff')
    d.polygon([(49, 92), (45, 115), (72, 98)], fill='#ffffff')
    for x in (52, 74, 96):
        d.ellipse((x - 4, 66, x + 4, 74), fill='#24844e')


def school(d):
    d.polygon([(22, 64), (74, 42), (126, 64), (74, 87)], fill='#f5f3ff')
    d.arc((43, 59, 103, 113), start=0, end=180, fill='#f5f3ff', width=9)
    d.line((119, 67, 119, 101), fill='#f5f3ff', width=6)


def browser(d):
    d.ellipse((23, 23, 124, 124), fill='#e7f4ff')
    d.polygon([(48, 98), (64, 65), (102, 46), (86, 84)], fill='#218dc8')
    d.polygon([(48, 98), (64, 65), (86, 84)], fill='#ec6b83')
    d.ellipse((70, 70, 78, 78), fill='#f5ffff')


def buttons(d):
    d.rounded_rectangle((36, 25, 113, 122), radius=13, fill='#e7ebf2')
    d.rounded_rectangle((47, 37, 102, 59), radius=5, fill='#52697e')
    for x in (54, 74, 94):
        for y in (75, 94, 107):
            d.ellipse((x - 4, y - 4, x + 4, y + 4), fill='#3b4d60')


def notes(d):
    d.rounded_rectangle((31, 27, 117, 124), radius=12, fill='#fffbeb')
    d.rectangle((31, 43, 117, 51), fill='#f6cd63')
    for y in (67, 84, 101):
        d.line((49, y, 98, y), fill='#a09162', width=4)

def game(d):
    d.rounded_rectangle((29, 35, 119, 113), radius=19, outline='#f0d99d', width=9)
    d.rounded_rectangle((49, 53, 99, 95), radius=7, outline='#f0d99d', width=7)


def journal(d):
    d.rounded_rectangle((32, 29, 117, 121), radius=12, fill='#f2f6ff')
    d.rounded_rectangle((46, 46, 99, 64), radius=4, fill='#446bc4')
    for y in (78, 91, 104):
        d.line((48, y, 94, y), fill='#7485a3', width=4)


def photos(d):
    for i, color in enumerate(('#fd8a85', '#ffce8a', '#7cc7aa', '#7f99e7', '#b68de0', '#edf0fa')):
        angle = i * math.pi / 3
        x, y = round(74 + 28 * math.cos(angle)), round(74 + 28 * math.sin(angle))
        d.ellipse((x - 23, y - 23, x + 23, y + 23), fill=color)


for args in (('bank', '#18786e', bank), ('chat', '#238754', chat), ('school', '#6a55b4', school),
             ('browser', '#315e8e', browser), ('calc', '#465669', buttons), ('notes', '#d5a853', notes),
             ('news', '#4266b2', journal), ('photos', '#4c6176', photos), ('game', '#492d31', game)):
    app(*args)

receipt = Image.new('RGB', (900, 790), '#151d26')
d = ImageDraw.Draw(receipt)
d.rectangle((0, 0, 900, 137), fill='#1b2633')
d.text((448, 68), '资金记录', anchor='mm', font=font(43, 590), fill='#eaf0f5')
d.text((450, 275), '¥1,280.00', anchor='mm', font=font(110, 650), fill='#ecf4f7')
d.line((47, 414, 853, 414), fill='#334251', width=2)
d.text((56, 485), '单号尾号', anchor='lm', font=font(36), fill='#a6b4c5')
d.text((843, 485), '0472', anchor='rm', font=font(41, 620), fill='#eef5fb')
d.line((47, 548, 853, 548), fill='#334251', width=2)
d.text((56, 614), '状态', anchor='lm', font=font(38), fill='#a6b4c5')
d.rounded_rectangle((610, 570, 845, 656), radius=18, fill='#352e21')
d.text((728, 612), '待审核', anchor='mm', font=font(42, 640), fill='#efca86')
d.line((47, 683, 853, 683), fill='#334251', width=2)
d.text((56, 739), '资金类型', anchor='lm', font=font(33), fill='#a6b4c5')
d.text((843, 739), '提现申请', anchor='rm', font=font(35), fill='#e3eaf0')
receipt.save(PHOTOS / 'receipt.png')
receipt.crop((0, 0, 900, 548)).save(PHOTOS / 'receipt-crop.png')
